import { CaptureEvent, messageKey, MOST_WINDOWS, pageKey, type PageText, type WindowOnScreen } from '#contract';
import type { SkipReason } from '#contract/laptop-only';
import { isHidden, videoPlaying } from './in-page.ts';
import { isBlank, nameInside } from './inside.ts';
import { displayOf, onShow } from './layout.ts';
import type { Alike } from './likeness.ts';
import { openedFrom } from './opened-from.ts';
import { addressProblem, type Privacy } from './private.ts';
import { leastUseful, type LastNew, type QueuedMinute, type Shelf } from './shelf.ts';
import { shoot, type ReadText, type Result, type Shot } from './shoot.ts';
import { instantOf, localDateOf, minuteAt, soon } from './time.ts';

/**
 * `why` is for the sign and for tests. It lives only as long as this call: it is never kept, sent or logged. A minute with no
 * picture leaves nothing behind, so on the laptop too a help site looks like a shut lid.
 */
export type Outcome = { kept: true; pictures: number } | { kept: false; why: SkipReason };
export type Tools = { shelf: Shelf; alike: Alike; readText: ReadText | null };

const noInputFor = 120;
const longestMinute = 40_000;
export const hour = 3_600_000;
/** The reasons that mean Chrome failed on a page it was allowed to picture. */
export const faulty: readonly SkipReason[] = ['capture-failed', 'took-too-long', 'check-failed'];
const windowTypes = ['normal', 'popup', 'app', 'panel', 'devtools'] as chrome.windows.WindowType[];

/** The one answer to "is the laptop in use?". The time clock should use this too, so a charged minute never lacks a picture. */
export async function inUse(privacy: Privacy): Promise<boolean> {
  const state = await chrome.idle.queryState(noInputFor);
  if (state !== 'idle') return state === 'active';
  const tabs = await chrome.tabs.query({});
  if (tabs.some((t) => t.audible)) return true;
  // We run nothing at all inside a page that is private by its address.
  const askable = tabs.filter((t) => t.id !== undefined && !t.discarded && t.url && (isBlank(t.url) || !addressProblem(privacy, t.url)));
  const answers = await Promise.all(askable.map((t) =>
    soon(chrome.scripting.executeScript({ target: { tabId: t.id!, allFrames: true }, injectImmediately: true, func: videoPlaying }), 1500)));
  return answers.some((answer) => answer?.some((frame) => frame.result === true));
}

export async function takeMinute(privacy: Privacy, tools: Tools, lastUsed: readonly number[]): Promise<Outcome> {
  const began = Date.now();
  if (await chrome.idle.queryState(noInputFor) === 'locked') return { kept: false, why: 'locked' };
  if (!(await inUse(privacy))) return { kept: false, why: 'not-in-use' };

  const [windows, displays] = await Promise.all([chrome.windows.getAll({ populate: true, windowTypes }), chrome.system.display.getInfo()]);
  type Known = Omit<chrome.windows.Window, 'id'> & { id: number; left: number; top: number; width: number; height: number; state: string };
  const known = windows.filter((w): w is chrome.windows.Window & Known => w.id !== undefined && w.width !== undefined && w.width > 0 && w.height !== undefined && w.height > 0)
    .map((w): Known => ({ ...w, left: w.left ?? 0, top: w.top ?? 0, state: w.state ?? 'normal' }));
  const chromeInFront = known.some((w) => w.focused);
  const elsewhere = await hiddenWindows(privacy, known);
  const showing = onShow(known.filter((w) => !elsewhere.has(w.id)), displays.map((d) => d.bounds), lastUsed);

  const results = new Map<number, Result>();
  for (const window of showing.slice(0, MOST_WINDOWS)) {
    const late = Date.now() - began > longestMinute;
    results.set(window.id, late ? { shot: null, why: 'took-too-long', hidden: false } : await shoot(privacy, window.id, tools.readText));
  }
  if (await chrome.idle.queryState(noInputFor) === 'locked') return { kept: false, why: 'locked' };

  const shots = [...results].flatMap(([windowId, r]) => (r.shot ? [{ windowId, ...r.shot }] : []));
  // Said even beside pictures, because an Android window can sit next to a Chrome one.
  const note = chromeInFront ? null : 'outside-chrome';
  if (shots.length === 0 && note === null) {
    // A picture that failed on an allowed page comes first: only that may count towards "not working".
    const reasons = [...results.values()].flatMap((r) => (r.shot ? [] : [r.why]));
    return { kept: false, why: reasons.find((why) => faulty.includes(why)) ?? reasons[0] ?? 'cannot-check' };
  }

  // Chromium has been seen to say two windows are focused at once.
  const front = showing.find((w) => w.focused)?.id;
  const boxes: WindowOnScreen[] = [];
  for (const w of showing) {
    const result = results.get(w.id);
    if (!result) continue; // More windows than a minute holds. Its page is named below, as on the screen.
    if (!result.shot && result.hidden) continue; // On another desk, so not on the screen at all.
    const { shot } = result;
    const at = Math.max(0, displays.findIndex((d) => d.id === displayOf(w, displays)?.id));
    boxes.push({
      windowId: w.id, displayId: 'display-' + (at + 1), front: w.id === front,
      box: { x: Math.round(w.left), y: Math.round(w.top), width: Math.round(w.width), height: Math.round(w.height) },
      shown: shot && { page: shot.page, pictureId: shot.picture.id, text: shot.text, openedFrom: await openedFrom(privacy, shot.tab) },
    });
  }
  const event = CaptureEvent.parse({
    id: crypto.randomUUID(), why: 'timer', minute: minuteAt(began), takenAt: instantOf(began), localDate: localDateOf(began), note,
    pictures: shots.map((s) => s.picture), windows: shots.length > 0 ? boxes : [],
    ...(shots.length > 0 ? await alsoOpen(privacy, known, results, new Set(showing.map((w) => w.id))) : { alsoOpen: [] }),
  } satisfies CaptureEvent);

  const news = await findNews(tools, event, shots, began);
  const minute: QueuedMinute = {
    head: {
      id: event.id, takenMs: began, pictures: shots.length, bytes: shots.reduce((sum, s) => sum + s.jpeg.length, 0),
      nothingNew: shots.length > 0 && news.length === 0, notBefore: 0, tries: 0,
    },
    event, files: shots.map((s) => ({ pictureId: s.picture.id, jpeg: s.jpeg })),
  };
  await keep(tools.shelf, minute, news);
  return { kept: true, pictures: shots.length };
}

/** Windows whose page says nobody can see it: on another desk, or wholly covered by an app. Left in, they would seem to cover others. */
async function hiddenWindows(privacy: Privacy, windows: { id: number; tabs?: chrome.tabs.Tab[] }[]): Promise<Set<number>> {
  const answers = await Promise.all(windows.map(async (w) => {
    const tab = w.tabs?.find((t) => t.active);
    if (tab?.id === undefined || !tab.url || addressProblem(privacy, tab.url)) return null;
    const said = await soon(chrome.scripting.executeScript({ target: { tabId: tab.id }, injectImmediately: true, func: isHidden }), 1000);
    return said?.[0]?.result === true ? w.id : null;
  }));
  return new Set(answers.filter((id) => id !== null));
}

/** As many as the contract holds. */
const MOST_OPEN = 50;
/**
 * Other pages that are open but not pictured. Private ones are left out without saying so. If there are too many to list, the
 * ones on the screen go first, then those making a sound, then those used last.
 */
async function alsoOpen(privacy: Privacy, windows: { id: number; tabs?: chrome.tabs.Tab[] }[], results: Map<number, Result>, showing: ReadonlySet<number>): Promise<Pick<CaptureEvent, 'alsoOpen' | 'moreOpen'>> {
  const open = windows.flatMap((window) => {
    const front = window.tabs?.find((t) => t.active);
    const result = results.get(window.id);
    const boxed = result !== undefined && (result.shot !== null || !result.hidden);
    // Pictured, or a grey box that must stay unexplained.
    return (window.tabs ?? []).filter((tab) => !(boxed && tab.id === front?.id)).map((tab) => {
      const beside = tab.splitViewId !== undefined && tab.splitViewId !== -1 && tab.splitViewId === front?.splitViewId;
      return { tab, onScreen: result ? Boolean(result.shot) && beside : showing.has(window.id) && (tab.id === front?.id || beside) };
    });
  }).sort((a, b) => Number(b.onScreen) - Number(a.onScreen) || Number(b.tab.audible ?? false) - Number(a.tab.audible ?? false) || (b.tab.lastAccessed ?? 0) - (a.tab.lastAccessed ?? 0));
  const found = (await Promise.all(open.map(async ({ tab, onScreen }) => ({ page: await nameInside(privacy, tab), onScreen })))).flatMap(({ page, onScreen }) => (page ? [{ page, onScreen }] : []));
  return { alsoOpen: found.slice(0, MOST_OPEN), ...(found.length > MOST_OPEN ? { moreOpen: true } : {}) };
}

const textMark = (text: PageText | null): string =>
  JSON.stringify(text && [text.comments, text.chat].map((c) => (c.state === 'read' ? c.messages.map(messageKey) : c.state)));

/** The pictures that show something new, compared with the last one that did. When in doubt it is new. */
async function findNews({ shelf, alike }: Tools, event: CaptureEvent, shots: (Shot & { windowId: number })[], now: number): Promise<LastNew[]> {
  const news: LastNew[] = [];
  for (const shot of shots) {
    const before = await shelf.lastNew(shot.windowId);
    const [page, text] = [pageKey(shot.page), textMark(shot.text)];
    const same = before !== null && before.page === page && before.text === text && now - before.takenMs < hour
      && await alike(before.jpeg, shot.jpeg).catch(() => false);
    if (!same) news.push({ windowId: shot.windowId, page, text, eventId: event.id, takenMs: now, jpeg: shot.jpeg });
  }
  return news;
}

async function keep(shelf: Shelf, minute: QueuedMinute, news: LastNew[]): Promise<void> {
  try { await shelf.keep(minute, news); } catch {
    // Most likely the disk is full. Make real room once, then try again. A second failure is a fault.
    const heads = await shelf.heads();
    const total = heads.reduce((sum, h) => sum + h.bytes, 0);
    await shelf.forget(leastUseful(heads, { pictures: Infinity, bytes: total * 0.9, ageMs: Infinity }), true);
    await shelf.keep(minute, news);
  }
  await shelf.forget(leastUseful(await shelf.heads()), true);
}
