import { isHelpSite, readAddress } from '@leftajar/contract';
import { films, madeElsewhere } from './address.ts';
import type { Judge, Judged } from './judge.ts';
import { within } from './small.ts';
import { onShow, type Placed } from '../windows.ts';

export type OpenTab = {
  id: number; windowId: number; title: string;
  /** As Chrome gives it, and as we judge it. They differ for a blank tab that somebody else filled, and for a page made elsewhere. */
  shown: string; url: string;
  showing: boolean;
  /** Sound, a moving video or a floating one, muted or not; or a controller touched just now. Chrome calls all of these idle. */
  busy: boolean; audible: boolean; muted: boolean; discarded: boolean;
  /** Something of it is in a small box above the rest, moving or not. Paused, it is like a still page on show. */
  boxed: boolean;
};
/** inChrome: one of Chrome's own windows has the keyboard. */
export type Seen = { state: 'active' | 'idle' | 'locked'; inChrome: boolean; tabs: OpenTab[] };

/** The same two minutes as the pictures, so the clock and the pictures agree on "in use". */
export const idleSeconds = 120;
const patienceMs = 2000;

/** Is somebody using this page now? One in the background counts only if it can be heard or floats above the rest. A paused little box needs somebody there. */
export const isUsed = (seen: Seen, tab: OpenTab): boolean => seen.state !== 'locked' && (tab.busy || ((tab.showing || tab.boxed) && seen.state === 'active'));

export async function look(judge: Judge): Promise<Seen> {
  const [state, tabs, windows, order] = await Promise.all([
    chrome.idle.queryState(idleSeconds), chrome.tabs.query({}),
    chrome.windows.getAll({ windowTypes: ['normal', 'popup', 'app', 'panel', 'devtools'] }),
    // Kept by ../worker.ts: window ids, last used first.
    chrome.storage.session.get('windowOrder').then((s) => (s['windowOrder'] ?? []) as number[]),
  ]);
  const front = new Map(tabs.filter((t) => t.active).map((t) => [t.windowId, t]));
  const open = await Promise.all(tabs.map((tab) => inside(tab, judge, front.get(tab.windowId), state === 'idle')));
  const seen = open.filter((t) => t !== null);
  // A page says it is hidden when it is on another desk or wholly covered.
  const placed = windows.flatMap((w): Placed[] => {
    const { id, left, top, width, height } = w;
    if (w.state === 'minimized' || id === undefined || left === undefined || top === undefined || !width || !height) return [];
    if (!seen.some((t) => t.windowId === id && t.inFront && !t.hidden)) return [];
    return [{ id, area: { left, top, width, height }, focused: w.focused, alwaysOnTop: w.alwaysOnTop }];
  });
  const showing = new Set(onShow(placed, order, []).map((w) => w.id));
  return { state, inChrome: windows.some((w) => w.focused && w.state !== 'minimized'), tabs: seen.map(({ inFront, hidden, moving, ...tab }) => {
    const isShown = inFront && !hidden && showing.has(tab.windowId);
    return { ...tab, showing: isShown, busy: tab.busy || (isShown && moving) };
  }) };
}

export const isBlank = (shown: string): boolean => /^about:blank([?#]|$)/.test(shown);
/**
 * The answer for one tab, by the address it is judged as. A blank tab that somebody else filled, or a page made elsewhere, is never
 * pictured. So what the child said with a button about another page does not count there: nobody could look at it later.
 */
export const judgeTab = (judge: Judge, { shown, url }: Pick<OpenTab, 'shown' | 'url'>): Judged => judge.of(url, url === shown);
/** What a running tab is judged as. Everything that judges a tab goes through here, or a page asking for itself hears something softer. */
export async function judgedAs(id: number, shown: string, judge: Judge): Promise<string> {
  const elsewhere = madeElsewhere(shown, chrome.runtime.getURL(''));
  if (elsewhere) return strictest([elsewhere, ...await framed(id)], judge) ?? elsewhere;
  return isBlank(shown) ? await whoseBlank(id, judge) ?? shown : shown;
}

/** null for a tab with no address yet. It is judged when it has one. */
async function inside(tab: chrome.tabs.Tab, judge: Judge, front: chrome.tabs.Tab | undefined, idle: boolean): Promise<(Omit<OpenTab, 'showing'> & { inFront: boolean; hidden: boolean; moving: boolean }) | null> {
  const { id, url: shown } = tab;
  if (id === undefined || !shown) return null;
  // Split view puts two tabs side by side in one window.
  const inFront = tab.active || ((tab.splitViewId ?? -1) >= 0 && tab.splitViewId === front?.splitViewId);
  const discarded = tab.discarded || tab.frozen === true;
  const elsewhere = madeElsewhere(shown, chrome.runtime.getURL(''));
  const url = discarded ? elsewhere ?? shown : await judgedAs(id, shown, judge);
  const audible = tab.audible === true;
  // Looked into only where it can matter: what shows or sounds, and any page that costs time, which may have a video floating.
  const verdict = judgeTab(judge, { shown, url });
  const worth = !discarded && !isHelpSite(url) && (readAddress(url).kind === 'web' || isBlank(shown) || elsewhere !== null) && (inFront || audible || verdict.deadline !== null || verdict.uses !== null);
  // Searching a whole page is slow on a big one. It only finds a moving video, which only matters on a page in front with nobody
  // touching the laptop, and not when it can be heard anyway.
  // Chrome lets nobody put a script in our own page, so the films are asked.
  const frames = !worth ? null : url === films ? await askFilm(id) : await inFrames(id, lookInside, idle && inFront && !audible);
  const main = frames?.find((f) => f.frameId === 0)?.result;
  return {
    id, windowId: tab.windowId, title: tab.title ?? '', shown, url, inFront, hidden: main?.hidden ?? false, discarded,
    audible, muted: tab.mutedInfo?.muted === true,
    busy: audible || (frames?.some((f) => f.result?.floating) ?? false), moving: frames?.some((f) => f.result?.playing || f.result?.touched) ?? false,
    boxed: frames?.some((f) => f.result?.boxed) ?? false,
  };
}

/**
 * A page can open a blank tab and write a whole game into it, and its address stays about:blank. So a blank tab is judged as
 * the strictest of the page that opened it and the sites framed in it. null for one that is really empty.
 */
async function whoseBlank(tabId: number, judge: Judge): Promise<string | null> {
  const [frames, owner] = await Promise.all([
    framed(tabId),
    within(chrome.scripting.executeScript({ target: { tabId }, func: whoOpenedThis, injectImmediately: true }), patienceMs),
  ]);
  const opener = owner?.[0]?.result ?? null;
  // What a help site opens is as private as the site.
  if (opener !== null && isHelpSite(opener)) return opener;
  return strictest([...(opener !== null && readAddress(opener).kind === 'web' ? [opener] : []), ...frames], judge);
}
const framesOf = (tabId: number) => within(chrome.webNavigation.getAllFrames({ tabId }), patienceMs);
/** The address of every frame in a tab, its own included. null if Chrome cannot say. */
export const addressesIn = async (tabId: number): Promise<string[] | null> => (await framesOf(tabId))?.map((f) => f.url) ?? null;
/** The sites in a tab's frames. */
const framed = async (tabId: number): Promise<string[]> => (await addressesIn(tabId) ?? []).filter((url) => readAddress(url).kind === 'web');

/** Runs in every frame of a tab, but never in a help site's or in anything framed in one. */
export async function inFrames<T, A extends unknown[]>(tabId: number, func: (...args: A) => T, ...args: A): Promise<chrome.scripting.InjectionResult<Awaited<T>>[] | null> {
  const run = (target: { allFrames: true } | { frameIds: number[] }) => within(chrome.scripting.executeScript({ target: { tabId, ...target }, func, args, injectImmediately: true }), patienceMs);
  const frames = await framesOf(tabId);
  if (frames && !frames.some((f) => isHelpSite(f.url))) return run({ allFrames: true });
  const isPrivate = (f: { url: string; parentFrameId: number }): boolean => isHelpSite(f.url) || (frames ?? []).some((outer) => outer.frameId === f.parentFrameId && isPrivate(outer));
  const open = frames ? frames.filter((f) => !isPrivate(f)).map((f) => f.frameId) : [0];
  // One call each: Chrome refuses the whole of a call if one frame in it has gone.
  return (await Promise.all(open.map((id) => run({ frameIds: [id] })))).flatMap((found) => found ?? []);
}
function strictest(urls: readonly string[], judge: Judge): string | null {
  const cost = (url: string): number => { const v = judge.of(url, false); return v.shut ? 3 : v.deadline !== null ? 2 : v.site === 'help' ? 0 : 1; };
  return urls.toSorted((a, b) => cost(b) - cost(a))[0] ?? null;
}
/** Runs in the blank page. Chrome's openerTabId is often missing. */
export function whoOpenedThis(): string {
  // A blank page opened from a blank page says nothing of where it came from, but its origin does.
  try { const { href } = (opener as Window).location; if (/^https?:/.test(href)) return href; } catch { /* there is none, or it has moved on to another site */ }
  return self.origin + '/'; // a blank page keeps the origin of whoever opened it
}

export type InPage = ReturnType<typeof lookInside>;
async function askFilm(tabId: number): Promise<{ frameId: number; result: InPage }[] | null> {
  const result = await within(chrome.tabs.sendMessage<{ kind: 'leftajar-film' }, InPage | undefined>(tabId, { kind: 'leftajar-film' }, { frameId: 0 }), patienceMs);
  return result ? [{ frameId: 0, result }] : null;
}
/** Runs inside the page, in each frame, on its own. "Playing" means what it does in ../page.ts. */
/** deep: look for a video in every part of the page with its own root. */
function lookInside(deep: boolean): { hidden: boolean; playing: boolean; floating: boolean; boxed: boolean; touched: boolean } {
  let touched = false;
  // A page may be forbidden to ask, and then it throws.
  try { touched = navigator.getGamepads().some((pad) => pad !== null && performance.now() - pad.timestamp < 120_000); } catch { /* no controller here */ }
  let playing = false;
  const roots: (Document | ShadowRoot)[] = [document];
  for (const root of roots) { // grows as shadow roots are found
    // A silent loop is decoration, not something being watched.
    for (const video of root.querySelectorAll('video')) playing ||= !video.paused && !video.ended && video.readyState > 2 && !(video.muted && video.loop);
    if (!deep || playing || touched) break; // the answer is known
    for (const element of root.querySelectorAll('*')) {
      const inner = element instanceof HTMLElement ? chrome.dom.openOrClosedShadowRoot(element) : null;
      if (inner) roots.push(inner);
    }
  }
  // A moving video in a little box counts with nobody there, like a film. If it is inside a part of the page with its own
  // root, the page names only the part, so we go in after it.
  let small = document.pictureInPictureElement;
  while (small && !(small instanceof HTMLVideoElement)) small = chrome.dom.openOrClosedShadowRoot(small as HTMLElement)?.pictureInPictureElement ?? null;
  const floating = small !== null && !small.paused && !small.ended;
  const boxed = document.pictureInPictureElement !== null || (globalThis as { documentPictureInPicture?: { window: Window | null } }).documentPictureInPicture?.window != null;
  return { hidden: document.visibilityState === 'hidden', playing, floating, boxed, touched };
}
