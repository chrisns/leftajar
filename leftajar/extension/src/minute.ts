import { limits, Page, type Area, type GapReason, type MinuteUpload, type PageWords, type PictureUpload } from '@leftajar/contract';
import { copyWords } from '@leftajar/find/copy';
import { lookAt, turnsOf, type Look } from './page.ts';
import { minuteMs } from './shelf.ts';
import { newId, within, words } from './small.ts';
import { recall } from './state.ts';
import { onShow, type Placed } from './windows.ts';

/** Chrome allows two pictures a second for the whole extension. */
const spacingMs = 550;
/** Well inside a minute, so one never runs into the next. */
const mostMs = 40_000;
const idleSeconds = 120;

/** at: where the window is, in thousandths of its screen. screen: which one, the main one being 0. */
export type AppPicture = { page: Page; jpeg: string; at: Area; screen: number };
export type Apps = { picture: () => Promise<AppPicture | null>; playing: () => boolean };
/** Chrome's own windows count up from 1. */
export const appWindow = -1;
export type Tools = {
  /** Android apps, which Chrome cannot see. Left out where there is no guard app. */
  apps?: Apps | undefined;
  now: () => number;
  wait: (ms: number) => Promise<void>;
  /** The server's time for a moment on this laptop's clock. */
  stamp: (ms: number) => string;
  shrink: (base64: string) => Promise<string | null>;
  problem: (what: string) => void;
  /** Draws that tab's sign. False if it may still say "No pictures" when it should not. */
  showSign: (tabId: number, off: boolean) => Promise<boolean>;
  /** Our own server's addresses. */
  ours: readonly string[];
  /** Have the parents turned messages on for this child? */
  copyMessages: boolean;
};
/**
 * ordinary: did pages that may be pictured work? 'none' if there were not any, and 'failed' if the one in use did not,
 * whatever the others did. 'blind' if nothing was pictured and Chrome would not let us look inside an ordinary page: for the
 * parent and in our notes that is 'not-pictured' like any other. asleep: the lid shut before a picture was taken.
 */
export type Outcome = ({ minute: MinuteUpload; /** Of those pages, where there were any to copy. */ words: PageWords[] } | { gap: GapReason | 'asleep' }) & { ordinary: 'worked' | 'failed' | 'blind' | 'none' };
type Window = MinuteUpload['windows'][number];
/** split: where each half of a window split in two is. */
type Open = Placed & { tab: chrome.tabs.Tab; split: Halves | null };
type Halves = { used: Area; other: Area };

export async function takeMinute(id: string, tools: Tools): Promise<Outcome> {
  const began = tools.now();
  const quiet = await chrome.idle.queryState(idleSeconds);
  if (quiet === 'locked') return { gap: 'not-in-use', ordinary: 'none' };

  const [open, screens, order] = await Promise.all([openWindows(), displays(), recall('windowOrder')]);
  const looks = new Map(await Promise.all(open.map(async (w): Promise<[number, Look]> => [w.id, await lookAt(w.tab, tools.now(), tools.ours)])));
  // A page says it is hidden when it is on another desk or wholly covered.
  const showing = onShow(open.filter((w) => !looks.get(w.id)?.hidden), order ?? [], screens) as Open[];

  // Chrome calls a child watching a film idle, so sound or a moving video counts as use.
  const inUse = quiet === 'active' || showing.some((w) => looks.get(w.id)?.playing) || (await chrome.tabs.query({ audible: true })).length > 0 || tools.apps?.playing();
  if (!inUse) return { gap: 'not-in-use', ordinary: 'none' };
  const otherAppInFront = !open.some((w) => w.focused);

  const front = showing.find((w) => w.focused)?.id;
  const camera = new Camera(tools, began);
  const listed = showing.slice(0, 40);
  const shots = new Map<number, Awaited<ReturnType<Camera['picture']>>>();
  let frontFailed = false;
  for (const w of inTurn(listed, front, began)) {
    const failedBefore = camera.failed;
    shots.set(w.id, await camera.picture(w));
    if (w.id === front && camera.failed > failedBefore) frontFailed = true;
  }
  const windows = listed.flatMap((w): Window[] => {
    const source = { kind: 'window' as const, windowId: w.id, area: w.split?.used ?? w.area, front: w.id === front };
    const shot = shots.get(w.id);
    const seen: Window = shot ? { pictured: true, source, ...shot } : { pictured: false, source };
    // Chrome pictures one half of a split window. The other half is always listed as not pictured, whatever it is.
    return w.split ? [seen, { pictured: false, source: { ...source, area: w.split.other, front: false } }] : [seen];
  });
  const app = await camera.app(screens, otherAppInFront);
  if (app) windows.unshift(app);
  const ordinary = frontFailed || (camera.taken === 0 && camera.failed > 0) ? 'failed' : camera.taken > 0 ? 'worked'
    : showing.some((w) => looks.get(w.id)?.blind) ? 'blind' : 'none';
  if (camera.taken > 0) return { minute: { id, at: tools.stamp(began), screens, windows, otherAppInFront: otherAppInFront && !app }, words: camera.words, ordinary };
  if (camera.asleep) return { gap: 'asleep', ordinary: 'none' };
  if (camera.failed > 0) return { gap: 'failed', ordinary };
  return { gap: otherAppInFront ? 'other-app' : 'not-pictured', ordinary };
}

/**
 * Whose picture is taken first. With more windows on show than a minute has room for, the one in use always comes first and
 * the others take turns, or the same ones would be missed every minute. Goes by the clock, so nothing is kept about any window.
 */
function inTurn(showing: Open[], front: number | undefined, now: number): Open[] {
  if (showing.length <= limits.picturesInAMinute) return showing;
  const first = showing.filter((w) => w.id === front);
  const others = showing.filter((w) => w.id !== front);
  const start = (Math.round(now / minuteMs) * (limits.picturesInAMinute - first.length)) % others.length;
  return [...first, ...others.slice(start), ...others.slice(0, start)];
}

class Camera {
  taken = 0;
  failed = 0;
  readonly words: PageWords[] = [];
  #last = -Infinity;
  #characters = 0;
  #waited = false;
  #again = false;
  readonly #tools: Tools;
  readonly #began: number;
  constructor(tools: Tools, began: number) { this.#tools = tools; this.#began = began; }

  /** All our own waiting ends long before this, so the laptop slept. A picture from then belongs to another minute. */
  get asleep(): boolean { return this.#tools.now() - this.#began > minuteMs; }

  /** null means no picture. A failure is counted, and a page left out is not mentioned anywhere. */
  async picture(w: Open): Promise<{ page: Extract<Window, { pictured: true }>['page']; picture: PictureUpload } | null> {
    const tools = this.#tools;
    if (this.taken >= limits.picturesInAMinute || tools.now() > this.#began + mostMs) return null;
    const turned = turnsOf(w.id);
    let before = await this.#look(w);
    if (before?.verdict.may === 'not-yet' && !this.#waited) {
      this.#waited = true; // once a minute, not once a window
      await tools.wait(3000);
      before = await this.#look(w);
    }
    // A page can change with nothing to tell us, such as a password box closing, so the sign is put right each minute, whatever was found.
    const honest = before?.tabId === undefined || await tools.showSign(before.tabId, before.verdict.may === 'no');
    if (before?.verdict.may !== 'yes') return null;
    /** Still the same page, with no other shown since: a picture could be of either. */
    const same = (now: typeof before): boolean => now.url === before.url
      && now.tabId === before.tabId && now.changedAt === before.changedAt && turnsOf(w.id) === turned;
    if (!honest) {
      const still = await this.#look(w);
      if (still?.verdict.may !== 'yes' || !same(still)) return null; // it moved, perhaps to a page left out, and that is no fault
      this.failed += 1;
      tools.problem('The sign could not be put right, so no picture was taken.');
      return null;
    }

    let full: string | null = null;
    let why = 'the picture was too big';
    for (const quality of [60, 30]) {
      try { full = await this.#capture(w.id, quality); } catch (error) { why = words(error); break; }
      if (full.length <= limits.picture) break;
      full = null;
    }
    const takenAt = tools.stamp(tools.now());
    const after = await this.#look(w);
    if (after?.verdict.may !== 'yes' || this.asleep) return null;
    if (!same(after)) {
      // The second time it is let go and not counted. The other page may be a help site, and a fault would mark the visit.
      if (this.#again) return null;
      this.#again = true; // once a minute too
      await tools.wait(1000);
      return this.picture(w);
    }
    if (!full) {
      this.failed += 1;
      tools.problem('Chrome could not take a picture: ' + why);
      return null;
    }
    // One page that cannot be sent would take the whole minute with it, so only its own window is lost.
    if (!Page.safeParse(after.verdict.page).success) {
      this.failed += 1;
      tools.problem('The address of a page could not be used');
      return null;
    }
    const small = await tools.shrink(full);
    this.#characters += full.length + (small?.length ?? 0);
    if (this.#characters > limits.minute) return null;
    this.taken += 1;
    const id = newId();
    if (tools.copyMessages) {
      // Google documents only. It asks the same judge again, before and after, and any failure costs only the words.
      const words = await copyWords(after.tabId!, { id, page: after.verdict.page }, async (tabId) => {
        const now = await this.#look(w);
        return now?.tabId === tabId && now.verdict.may === 'yes' ? now.verdict.page : null;
      }).catch(() => null);
      if (words) this.words.push(words);
    }
    return { page: after.verdict.page, picture: { id, takenAt, mime: 'image/jpeg', full, small } };
  }

  /** An Android app, after Chrome's own. The guard has looked that nothing else of Android's is over it, and Chrome's windows are never in its picture. */
  async app(screens: readonly Area[], front: boolean): Promise<Extract<Window, { pictured: true }> | null> {
    const tools = this.#tools;
    if (!tools.apps || this.taken >= limits.picturesInAMinute || tools.now() > this.#began + mostMs) return null;
    const seen = await tools.apps.picture().catch(() => null);
    if (!seen || this.asleep || seen.jpeg.length > limits.picture || !Page.safeParse(seen.page).success) return null;
    const takenAt = tools.stamp(tools.now());
    const small = await tools.shrink(seen.jpeg);
    this.#characters += seen.jpeg.length + (small?.length ?? 0);
    if (this.#characters > limits.minute) return null;
    this.taken += 1;
    // A monitor that one of us has seen and the other has not yet: drawn on the last one we know.
    const on = screens[Math.min(seen.screen, screens.length - 1)] ?? { left: 0, top: 0, width: 1000, height: 1000 };
    const across = (n: number): number => Math.round(n * on.width / 1000);
    const down = (n: number): number => Math.round(n * on.height / 1000);
    const area = { left: on.left + across(seen.at.left), top: on.top + down(seen.at.top), width: Math.max(0, across(seen.at.width)), height: Math.max(0, down(seen.at.height)) };
    return { pictured: true, source: { kind: 'window', windowId: appWindow, area, front }, page: seen.page, picture: { id: newId(), takenAt, mime: 'image/jpeg', full: seen.jpeg, small } };
  }

  async #look(w: Open): Promise<(Look & { url: string | undefined; tabId: number | undefined }) | null> {
    const [tab] = await chrome.tabs.query({ windowId: w.id, active: true }).catch(() => []);
    return tab ? { ...await lookAt(tab, this.#tools.now(), this.#tools.ours), url: tab.url, tabId: tab.id } : null;
  }

  async #capture(windowId: number, quality: number): Promise<string> {
    const once = async (): Promise<string> => {
      await this.#tools.wait(Math.max(0, this.#last + spacingMs - this.#tools.now()));
      this.#last = this.#tools.now();
      const url = await within(chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality }), 5000);
      const base64 = url?.split(',')[1];
      if (!base64) throw new Error('it was empty');
      return base64;
    };
    try { return await once(); } catch (error) {
      if (!String(error).includes('PER_SECOND')) throw error;
      await this.#tools.wait(1100);
      return once();
    }
  }
}

async function openWindows(): Promise<Open[]> {
  const all = await chrome.windows.getAll({ populate: true, windowTypes: ['normal', 'popup', 'app', 'panel', 'devtools'] });
  return all.flatMap((w) => {
    const tab = w.tabs?.find((t) => t.active);
    const { id, left, top, width, height } = w;
    if (!tab || w.state === 'minimized' || id === undefined || left === undefined || top === undefined || !width || !height) return [];
    const area = { left, top, width, height };
    const split = (tab.splitViewId ?? -1) >= 0 ? halves(area, tab, w.tabs?.find((t) => !t.active && t.splitViewId === tab.splitViewId)) : null;
    return [{ id, area, focused: w.focused, alwaysOnTop: w.alwaysOnTop, tab, split }];
  });
}
/** Near enough: Chrome gives the size of each half and not its place. Both get the whole window if the sizes are missing or cannot be right. */
function halves(area: Area, used: chrome.tabs.Tab, other: chrome.tabs.Tab | undefined): Halves {
  const whole = { used: area, other: area };
  if (!other || !used.width || !used.height || !other.width || !other.height) return whole;
  const usedFirst = used.index < other.index;
  const [one, two] = usedFirst ? [used, other] : [other, used];
  const stacked = used.width + other.width > area.width + 40;
  // Chrome's own bars are above the top half, so one above the other is measured up from the bottom.
  const cut = stacked ? area.height - two.height! : Math.round((area.width * one.width!) / (used.width + other.width));
  if (cut <= 0) return whole;
  const first = stacked ? { ...area, height: cut } : { ...area, width: cut };
  const second = stacked ? { ...area, top: area.top + cut, height: area.height - cut } : { ...area, left: area.left + cut, width: area.width - cut };
  return usedFirst ? { used: first, other: second } : { used: second, other: first };
}
/** The main one first, as Android counts them. Empty if Chrome will not say. Every window is then taken to be on a screen. */
async function displays(): Promise<Area[]> {
  const found = await within(chrome.system.display.getInfo(), 1500).catch(() => []);
  return found.toSorted((a, b) => Number(b.isPrimary) - Number(a.isPrimary)).slice(0, 8).map(({ bounds: { left, top, width, height } }) => ({ left, top, width, height }));
}
