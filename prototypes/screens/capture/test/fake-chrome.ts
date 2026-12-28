import type { Seen } from '../src/in-page.ts';

/**
 * A hand-written stand-in for the parts of Chrome we use. It copies behaviour that catches people out: listeners die with the
 * worker, storage copies by value, alarms outlive the worker, and a third picture in one second is refused. Anything we call
 * that is not here throws. What it says about pages is made up by each test; test/browser.ts asks real pages.
 */
type FakeFrame = { frameId: number; parentFrameId: number; url: string; errorOccurred: boolean; seen: Partial<Seen> | null };
export type FakeTab = {
  id: number; windowId: number; url: string; title: string; active: boolean; audible: boolean; status: 'loading' | 'complete';
  pendingUrl?: string; frames: FakeFrame[]; document: number; video: boolean; docsText: unknown; splitViewId: number;
  /** What this page would answer, where it differs from an ordinary one. */
  inside?: Partial<Seen>; lastAccessed?: number;
};
type FakeWindow = { id: number; left: number; top: number; width: number; height: number; focused: boolean; state: string; type: string };
const copy = <T>(value: T): T => (value === undefined ? value : JSON.parse(JSON.stringify(value)) as T);

class Event<A extends unknown[]> {
  #listeners: ((...args: A) => unknown)[] = [];
  addListener = (listener: (...args: A) => unknown): void => { this.#listeners.push(listener); };
  emit(...args: A): void { for (const listener of this.#listeners) listener(...args); }
  forget(): void { this.#listeners = []; }
}
class Area {
  kept: Record<string, unknown> = {};
  get = async (key: string | null): Promise<Record<string, unknown>> => copy(key === null ? this.kept : key in this.kept ? { [key]: this.kept[key] } : {});
  set = async (values: Record<string, unknown>): Promise<void> => { Object.assign(this.kept, copy(values)); };
  remove = async (key: string): Promise<void> => { delete this.kept[key]; };
}

/** The smallest thing jpegSize accepts: 1366 by 650. `mark` makes one picture differ from another. */
export const tinyJpeg = (mark: number): Uint8Array<ArrayBuffer> =>
  new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 650 >> 8, 650 & 255, 1366 >> 8, 1366 & 255, 1, 0, 0, 0, mark >> 8, mark & 255]);

export class FakeChrome {
  tabs: FakeTab[] = [];
  windows: FakeWindow[] = [{ id: 1, left: 0, top: 0, width: 1366, height: 720, focused: true, state: 'normal', type: 'normal' }];
  idle: 'active' | 'idle' | 'locked' = 'active';
  alarm: { name: string; scheduledTime: number; periodInMinutes: number } | null = null;
  local = new Area(); session = new Area(); managed = new Area();
  captures: { windowId: number; at: number }[] = [];
  picture: (windowId: number) => Promise<Uint8Array> | Uint8Array = () => tinyJpeg(1);
  title = ''; badge = '';
  #next = 10;

  readonly on = {
    alarm: new Event<[{ name: string }]>(), installed: new Event<[]>(), startup: new Event<[]>(), focus: new Event<[number]>(),
    activated: new Event<[{ tabId: number; windowId: number }]>(), updated: new Event<[number, object]>(), removed: new Event<[number]>(),
    committed: new Event<[{ tabId: number; frameId: number; url: string }]>(), history: new Event<[{ tabId: number; frameId: number; url: string }]>(),
    target: new Event<[{ sourceTabId: number; tabId: number; url: string }]>(),
  };

  readonly api = {
    alarms: {
      onAlarm: this.on.alarm, get: async () => copy(this.alarm ?? undefined),
      create: async (name: string, { when, periodInMinutes }: { when: number; periodInMinutes: number }) => { this.alarm = { name, scheduledTime: when, periodInMinutes }; },
    },
    runtime: { onInstalled: this.on.installed, onStartup: this.on.startup },
    storage: { local: this.local, session: this.session, managed: this.managed },
    idle: { queryState: async (seconds: number) => { if (seconds !== 120) throw new Error('Two minutes was agreed'); return this.idle; } },
    system: { display: { getInfo: async () => [{ id: 'd1', bounds: { left: 0, top: 0, width: 1366, height: 768 } }] } },
    action: {
      setBadgeText: async ({ text }: { text: string }) => { this.badge = text; }, setBadgeBackgroundColor: async () => undefined,
      setTitle: async ({ title }: { title: string }) => { this.title = title; },
    },
    windows: {
      WINDOW_ID_NONE: -1, onFocusChanged: this.on.focus,
      getAll: async () => copy(this.windows.map((w) => ({ ...w, tabs: this.tabs.filter((t) => t.windowId === w.id).map((t) => this.#tab(t)) }))),
      getLastFocused: async () => copy(this.windows.find((w) => w.focused) ?? this.windows[0]),
    },
    tabs: {
      onActivated: this.on.activated, onUpdated: this.on.updated, onRemoved: this.on.removed,
      get: async (id: number) => copy(this.#tab(this.tab(id))),
      query: async ({ windowId, active }: { windowId?: number; active?: boolean }) =>
        copy(this.tabs.filter((t) => (windowId === undefined || t.windowId === windowId) && (active === undefined || t.active === active)).map((t) => this.#tab(t))),
      captureVisibleTab: async (windowId: number) => {
        const now = Date.now();
        if (this.captures.filter((c) => now - c.at < 1000).length >= 2) throw new Error('This request exceeds the MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND quota.');
        // As measured in Chromium 151: it refuses about:blank, whatever is drawn on it.
        if (this.tabs.find((t) => t.windowId === windowId && t.active)?.url === 'about:blank') throw new Error('Cannot access contents of url "".');
        this.captures.push({ windowId, at: now });
        return 'data:image/jpeg;base64,' + Buffer.from(await this.picture(windowId)).toString('base64');
      },
    },
    webNavigation: {
      onCommitted: this.on.committed, onHistoryStateUpdated: this.on.history, onCreatedNavigationTarget: this.on.target,
      getAllFrames: async ({ tabId }: { tabId: number }) => {
        const tab = this.tab(tabId);
        const main = tab.url.startsWith('blob:') ? [] : [{ frameId: 0, parentFrameId: -1, url: tab.url, errorOccurred: false }]; // Chrome leaves a blob: page out
        return copy([...main, ...tab.frames]
          .map(({ frameId, parentFrameId, url, errorOccurred }) => ({ frameId, parentFrameId, url, errorOccurred, documentId: 'doc-' + tab.document + '-' + frameId, documentLifecycle: 'active' })));
      },
    },
    scripting: {
      executeScript: async ({ target, func }: { target: { tabId: number }; func: { name: string } }) => {
        const tab = this.tab(target.tabId);
        if (!/^(https?:|blob:https?:|about:blank$)/.test(tab.url)) throw new Error('Cannot access contents of the page');
        if (/childline/.test(tab.url)) throw new Error('TEST: we must never run anything inside a help site');
        const main: Seen = { secretBox: false, outOfSight: false, framesShowing: tab.frames.length, ready: true, ageMs: 9_000, hidden: false, painted: true, origin: 'https://opener.example', empty: tab.url === 'about:blank' && tab.frames.length === 0, ...this.main, ...tab.inside };
        if (func.name === 'inspectFrame') {
          return [{ frameId: 0, documentId: 'doc-' + tab.document + '-0', result: main }, ...tab.frames.filter((f) => f.seen).map((f) => ({ frameId: f.frameId, result: { ...main, framesShowing: 0, secretBox: false, ...f.seen } }))];
        }
        if (func.name === 'isHidden') return [{ frameId: 0, result: main.hidden }];
        if (func.name === 'videoPlaying') return [{ frameId: 0, result: tab.video }];
        if (func.name === 'readDocs') return [{ frameId: 0, result: tab.docsText }];
        throw new Error('A script the fake does not know');
      },
    },
  };
  /** What the front page would answer, where it differs from an ordinary page. */
  main: Partial<Seen> = {};

  #tab({ frames: _f, document: _d, video: _v, docsText: _t, inside: _i, ...tab }: FakeTab): object { return tab; }
  tab(id: number): FakeTab {
    const tab = this.tabs.find((t) => t.id === id);
    if (!tab) throw new Error('No tab with id: ' + id);
    return tab;
  }
  open(url: string, more: Partial<FakeTab> = {}): FakeTab {
    const tab: FakeTab = { id: this.#next, windowId: 1, url, title: 'A page', active: true, audible: false, status: 'complete', frames: [], document: this.#next, video: false, docsText: null, splitViewId: -1, ...more };
    this.#next += 1;
    if (tab.active) for (const t of this.tabs) if (t.windowId === tab.windowId) t.active = false;
    this.tabs.push(tab);
    return tab;
  }
  addWindow(more: Partial<FakeWindow>): FakeWindow {
    const window = { id: this.#next++, left: 0, top: 0, width: 600, height: 700, focused: false, state: 'normal', type: 'normal', ...more };
    this.windows.push(window);
    return window;
  }
  go(tab: FakeTab, url: string): void {
    Object.assign(tab, { url, document: tab.document + 1000, frames: [] });
    this.on.committed.emit({ tabId: tab.id, frameId: 0, url });
  }
  use(tab: FakeTab): void {
    for (const t of this.tabs) if (t.windowId === tab.windowId) t.active = t === tab;
    this.on.activated.emit({ tabId: tab.id, windowId: tab.windowId });
  }
  frame(url: string, seen: FakeFrame['seen'] = {}, more: Partial<FakeFrame> = {}): FakeFrame {
    return { frameId: this.#next++, parentFrameId: 0, url, errorOccurred: false, seen, ...more };
  }
  /** Chrome stopping our code: listeners and memory go, everything else stays. */
  killWorker(): void { for (const event of Object.values(this.on)) event.forget(); }
}
