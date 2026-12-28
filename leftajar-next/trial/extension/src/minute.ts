import { limits, type Area, type GapReason, type MinuteUpload, type Page, type PageWords, type PictureUpload } from '@leftajar/contract';
import { copyWords } from '@leftajar/find/copy';
import { lookAt, type Look } from './page.ts';
import { newId, within, words } from './small.ts';
import { recall } from './state.ts';
import { onShow, type Placed } from './windows.ts';

/** Chrome allows two pictures a second for the whole extension. */
const spacingMs = 550;
/** Well inside a minute, so one never runs into the next. */
const mostMs = 40_000;
const idleSeconds = 120;

export type Tools = {
  now: () => number;
  wait: (ms: number) => Promise<void>;
  /** The server's time for a moment on this laptop's clock. */
  stamp: (ms: number) => string;
  shrink: (base64: string) => Promise<string | null>;
  problem: (what: string) => void;
};
/** ordinary: did pages that may be pictured work? 'none' if there were not any. */
export type Outcome = ({ minute: MinuteUpload; /** Of those pages, where there were any to copy. */ words: PageWords[] } | { gap: GapReason }) & { ordinary: 'worked' | 'failed' | 'none' };
type Window = MinuteUpload['windows'][number];
type Open = Placed & { tab: chrome.tabs.Tab; split: boolean };

export async function takeMinute(id: string, tools: Tools): Promise<Outcome> {
  const began = tools.now();
  const quiet = await chrome.idle.queryState(idleSeconds);
  if (quiet === 'locked') return { gap: 'not-in-use', ordinary: 'none' };

  const [open, screens, order] = await Promise.all([openWindows(), displays(), recall('windowOrder')]);
  const looks = new Map(await Promise.all(open.map(async (w): Promise<[number, Look]> => [w.id, await lookAt(w.tab, tools.now())])));
  // A page says it is hidden when it is on another desk or wholly covered.
  const showing = onShow(open.filter((w) => !looks.get(w.id)?.hidden), order ?? [], screens) as Open[];

  // Chrome calls a child watching a film idle, so sound or a moving video counts as use.
  const inUse = quiet === 'active' || showing.some((w) => looks.get(w.id)?.playing) || (await chrome.tabs.query({ audible: true })).length > 0;
  if (!inUse) return { gap: 'not-in-use', ordinary: 'none' };
  const otherAppInFront = !open.some((w) => w.focused);

  const front = showing.find((w) => w.focused)?.id;
  const camera = new Camera(tools, began + mostMs);
  const windows: Window[] = [];
  for (const w of showing.slice(0, 40)) {
    const source = { kind: 'window' as const, windowId: w.id, area: w.area, front: w.id === front };
    const shot = await camera.picture(w);
    windows.push(shot ? { pictured: true, source, ...shot } : { pictured: false, source });
    // Chrome pictures one half of a split window. The other half is always listed as not pictured, whatever it is.
    if (w.split) windows.push({ pictured: false, source: { ...source, front: false } });
  }
  const ordinary = camera.taken > 0 ? 'worked' : camera.failed > 0 ? 'failed' : 'none';
  if (camera.taken > 0) return { minute: { id, at: tools.stamp(began), screens, windows, otherAppInFront }, words: camera.words, ordinary };
  if (camera.failed > 0) return { gap: 'failed', ordinary };
  return { gap: otherAppInFront ? 'other-app' : 'not-pictured', ordinary };
}

class Camera {
  taken = 0;
  failed = 0;
  readonly words: PageWords[] = [];
  #last = -Infinity;
  #characters = 0;
  #waited = false;
  readonly #tools: Tools;
  readonly #stopAt: number;
  constructor(tools: Tools, stopAt: number) { this.#tools = tools; this.#stopAt = stopAt; }

  /** null means no picture. A failure is counted, and a page left out is not mentioned anywhere. */
  async picture(w: Open): Promise<{ page: Extract<Window, { pictured: true }>['page']; picture: PictureUpload } | null> {
    if (this.taken >= limits.picturesInAMinute || this.#tools.now() > this.#stopAt) return null;
    let before = await this.#look(w);
    if (before?.verdict.may === 'not-yet' && !this.#waited) {
      this.#waited = true; // once a minute, not once a window
      await this.#tools.wait(3000);
      before = await this.#look(w);
    }
    if (before?.verdict.may !== 'yes') return null;

    let full: string | null = null;
    let why = 'the picture was too big';
    for (const quality of [60, 30]) {
      try { full = await this.#capture(w.id, quality); } catch (error) { why = words(error); break; }
      if (full.length <= limits.picture) break;
      full = null;
    }
    const takenAt = this.#tools.stamp(this.#tools.now());
    // The page may have changed while the picture was taken, and then it could be of either.
    const after = await this.#look(w);
    if (after?.verdict.may !== 'yes' || after.verdict.page.url !== before.verdict.page.url || after.url !== before.url || after.tabId !== before.tabId) return null;
    if (!full) {
      this.failed += 1;
      this.#tools.problem('Chrome could not take a picture: ' + why);
      return null;
    }
    const small = await this.#tools.shrink(full);
    this.#characters += full.length + (small?.length ?? 0);
    if (this.#characters > limits.minute) return null;
    this.taken += 1;
    const id = newId();
    // Google documents only. It asks the same judge again, before and after, and any failure costs only the words.
    if (after.tabId !== undefined) {
      const words = await copyWords(after.tabId, { id, page: after.verdict.page }, (tabId) => this.#mayBePictured(tabId)).catch(() => null);
      if (words) this.words.push(words);
    }
    return { page: after.verdict.page, picture: { id, takenAt, mime: 'image/jpeg', full, small } };
  }

  async #mayBePictured(tabId: number): Promise<Page | null> {
    const { verdict } = await lookAt(await chrome.tabs.get(tabId), this.#tools.now());
    return verdict.may === 'yes' ? verdict.page : null;
  }

  async #look(w: Open): Promise<(Look & { url: string | undefined; tabId: number | undefined }) | null> {
    const [tab] = await chrome.tabs.query({ windowId: w.id, active: true }).catch(() => []);
    return tab ? { ...await lookAt(tab, this.#tools.now()), url: tab.url, tabId: tab.id } : null;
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
    const split = (tab.splitViewId ?? -1) >= 0;
    return [{ id, area: { left, top, width, height }, focused: w.focused, alwaysOnTop: w.alwaysOnTop, tab, split }];
  });
}
/** Empty if Chrome will not say. Every window is then taken to be on a screen. */
async function displays(): Promise<Area[]> {
  const found = await within(chrome.system.display.getInfo(), 1500).catch(() => []);
  return found.slice(0, 8).map(({ bounds: { left, top, width, height } }) => ({ left, top, width, height }));
}
