import { describePage, isCallSite, isMoneySite, isStreamedGame, mayPicture, type Page } from '@leftajar/contract';
import { within } from './small.ts';

/**
 * May this tab be pictured? The sign and the camera both ask here.
 * 'cannot-tell' is a page too slow to look inside: the camera takes it as a no, and the sign as a yes.
 * 'no' never says why, and nothing here is logged or kept: a reason would be a record of the visit.
 */
export type Verdict = { may: 'yes'; page: Page } | { may: 'no' } | { may: 'not-yet' } | { may: 'cannot-tell' };
/**
 * changedAt: when the tab last changed page. If it differs between two looks, another page may have been shown between them.
 * blind: an address we do picture, and Chrome would not let us look inside. Pages we leave out are never blind. It is only
 * ever counted, over half an hour or more, and never sent, noted or shown for one page.
 */
export type Look = { verdict: Verdict; hidden: boolean; playing: boolean; changedAt: number | undefined; blind: boolean };

/** After a page changes, the last one can stay on the screen for a moment under the new one's address. */
const settleMs = 1000;
const changed = new Map<number, { at: number; url: string }>();
/** Called when a tab shows a new page. In memory only: Chrome keeps us awake far longer than it matters. */
export const pageChanged = (tabId: number, now: number, url: string): void => { changed.set(tabId, { at: now, url }); };
/** Called when a page changes its own address without loading another, as YouTube does. Some pages set the same one again and again. */
export const pageMoved = (tabId: number, now: number, url: string): void => { if (changed.get(tabId)?.url !== url) pageChanged(tabId, now, url); };
/** How often each window has turned to another tab. Both looks at a page can miss a tab that was shown for a moment between them. */
const turns = new Map<number, number>();
export const tabTurned = (windowId: number): void => { turns.set(windowId, turnsOf(windowId) + 1); };
export const turnsOf = (windowId: number): number => turns.get(windowId) ?? 0;
export const tabGone = (tabId: number): void => { changed.delete(tabId); };

/** ours: where our own server is. Its pages show other days, and perhaps another child's, so they are left out like any other. */
export async function lookAt(tab: chrome.tabs.Tab, now: number, ours: readonly string[]): Promise<Look> {
  const id = tab.id;
  const url = tab.url ?? '';
  if (id === undefined) return { verdict: { may: 'no' }, hidden: false, playing: false, changedAt: undefined, blind: false };
  const changedAt = changed.get(id)?.at; // before anything is awaited, so a change during this look shows in the next one
  // Four seconds, because a page busy on a cheap laptop can be slow to answer. That is not Chrome refusing, which it does every time.
  let late = false;
  const ask = <T>(job: Promise<T>): Promise<T | null> => within(job.catch(() => null), 4000).catch(() => { late = true; return null; });
  const frames = await ask(chrome.webNavigation.getAllFrames({ tabId: id }));
  const listed = (frames ?? []).map((f) => f.url);
  // Judged by address first: nothing of ours runs in a page we leave out, or in one with a help site inside, and its videos are nobody's business.
  // Then it cannot tell us that it is on another desk, so it is taken to be on show, like Chrome's own pages.
  if (!byAddress(listed)) return { verdict: { may: 'no' }, hidden: false, playing: false, changedAt, blind: false };
  const seen = await ask(chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: lookInside, injectImmediately: true }));
  const main = seen?.find((s) => s.frameId === 0)?.result;
  const look = { hidden: main?.hidden ?? false, playing: seen?.some((s) => s.result?.playing) ?? false, changedAt };
  // A bank's or a call's frame counts only on show: shops and documents carry hidden ones, and small ones that are only a button. If Chrome will not say, it is on show.
  const others = (frames ?? []).flatMap((f) => (f.frameId !== 0 && (isMoneySite(f.url) || isCallSite(f.url)) ? [f.frameId] : []));
  const other = others.length > 0 && (await ask(chrome.scripting.executeScript({ target: { tabId: id, frameIds: others }, func: frameOnShow, injectImmediately: true })))?.every((s) => s.result === false) !== true;
  /** Somebody's camera or voice, live: a call, whatever the site. Unless it is a game played on a far-off computer. */
  const call = !isStreamedGame(url) && (seen?.some((s) => s.result?.live) ?? false);
  /** A box for a password or a card number, a bank, or a call. */
  const secret = other || call || (seen?.some((s) => s.result?.secret) ?? false);
  const looked = frames !== null && main !== undefined && seen?.every((s) => s.result) === true;
  // Again, as a frame may have come or moved since, or Chrome may not have listed them.
  const page = byAddress([...listed, ...(seen ?? []).flatMap((s) => s.result?.url ?? [])]);
  return { ...look, blind: !looked && !secret && page !== null, verdict: judge() };

  function byAddress(inside: readonly string[]): Page | null {
    if (tab.pendingUrl && !mayPicture(tab.pendingUrl, [])) return null;
    if ([url, tab.pendingUrl, ...inside].some((u) => u && URL.canParse(u) && ours.includes(new URL(u).origin))) return null;
    return describePage(url, tab.title ?? '', inside);
  }
  function judge(): Verdict {
    if (secret || !page || seen?.some((s) => !s.result)) return { may: 'no' };
    // If we could not look inside, we cannot rule out a password box.
    if (!looked) return { may: late ? 'cannot-tell' : 'no' };
    const moved = now - (changed.get(id!)?.at ?? -Infinity);
    const settled = main.ready && main.url === url && !(tab.pendingUrl && tab.pendingUrl !== url) && (moved < 0 || moved >= settleMs);
    return settled ? { may: 'yes', page } : { may: 'not-yet' };
  }
}

/** Runs inside a bank's or a call's frame, on its own. Is it in sight, and big enough to be more than a button? */
function frameOnShow(): boolean | Promise<boolean> {
  if (innerWidth < 250 || innerHeight < 200) return false; // not drawn at all is 0 by 0
  return new Promise((done) => {
    new IntersectionObserver(([seen], watching) => { watching.disconnect(); done(seen!.isIntersecting); }).observe(document.documentElement);
    // Chrome draws nothing in a frame far out of sight, and then never answers.
    setTimeout(() => { done(false); }, 1000);
  });
}

/** Runs inside the page, in each frame, on its own: it cannot use anything outside itself. */
function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; secret: boolean; live: boolean } {
  let found = false;
  let live = false;
  // A floating video that is paused is not in use. Inside a closed part of a page this is the part and not the video, and then we take it to be playing.
  const floating = document.pictureInPictureElement as HTMLVideoElement | null;
  let playing = floating !== null && !floating.paused && !floating.ended;
  // Kept in this page's own memory from one look to the next, out of the page's reach, and gone when it is.
  const once = (globalThis as { passwordBoxes?: WeakSet<Element> }).passwordBoxes ??= new WeakSet();
  const roots: (Document | ShadowRoot)[] = [document];
  for (const root of roots) { // grows as shadow roots are found
    for (const input of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')) {
      if (input.type === 'password') once.add(input);
      // A "show password" button turns the box into an ordinary one, so what it was counts, and what it is called.
      const name = (input.name + ' ' + input.id).replace(/([a-z])(?=[A-Z])/g, '$1 ');
      const own = input.textContent; // what is typed is no part of its label
      const labels = [
        input.ariaLabel, input.placeholder, ...[...input.labels ?? []].map((l) => l.textContent.replace(own, '')),
        ...(input.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => (id ? root.getElementById(id)?.textContent : '')),
      ].map((l) => l ?? '');
      // Words that only stand before it are not tied to it, so they must be nothing but its name.
      let first: Element = input;
      for (let out = 0; out < 2 && !first.previousElementSibling && first.parentElement; out += 1) first = first.parentElement;
      const beside = [input.previousSibling?.textContent, first.previousElementSibling?.textContent];
      const secret = once.has(input) || /password|one-time-code|\bcc-(number|csc)\b/.test(input.autocomplete)
        || (/^(text|tel|number|textarea)$/.test(input.type) && (/passw(or)?d|passcode|passphrase|pwd/i.test([name, ...labels].join(' '))
          // Whole words only: not a compass. A label must be nothing else: not "Find a bus pass", "Drop a pin" or a quiz's "Game PIN".
          || /(^|[^a-z])(pass|pin)([^a-z]|$)/i.test(name) || labels.some((l) => /^\W*(enter )?(your |a )?(new )?(pass|pin)( code| number)?\W*$/i.test(l))
          || beside.some((l) => /^\W*((enter|choose|confirm|repeat) )?(your |a )?((new|old|current) )?(password|passcode|passphrase)\W*$/i.test(l ?? ''))));
      // Only boxes on show: many ordinary pages carry a sign-in form they have not opened.
      if (secret && input.checkVisibility({ visibilityProperty: true }) && input.getClientRects().length > 0) found = true;
    }
    // A silent loop is decoration, not something being watched.
    for (const video of root.querySelectorAll('video')) playing ||= !video.paused && !video.ended && video.readyState > 2 && !(video.muted && video.loop);
    for (const { srcObject } of root.querySelectorAll<HTMLMediaElement>('video, audio')) live ||= srcObject instanceof MediaStream && srcObject.getTracks().some((t) => t.readyState === 'live' && !(t instanceof CanvasCaptureMediaStreamTrack)); // one drawn by the page itself is no camera
    for (const element of root.querySelectorAll('*')) {
      const inner = element instanceof HTMLElement ? chrome.dom.openOrClosedShadowRoot(element) : null;
      if (inner) roots.push(inner);
    }
  }
  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, secret: found, live };
}
