import type { JoinMessage, JoinReply } from '../src/messages.ts';

/**
 * A hand-written stand-in for the parts of Chrome the worker uses. It copies documented behaviour that catches people out:
 * listeners die with the worker, storage copies by value, session storage goes with the browser and with a restart of the
 * extension, an update clears alarms, and only two pictures a second are allowed. Anything not here throws.
 */
export type FakePage = { frames: string[]; password: boolean; playing: boolean; hidden: boolean; ready: boolean; canLook: boolean; /** What find/ reads in a document. */ words?: unknown };
type FakeTab = { id: number; windowId: number; url: string; pendingUrl?: string; title: string; active: boolean; audible: boolean; splitViewId: number; page: FakePage };
type FakeWindow = { id: number; left: number; top: number; width: number; height: number; state: string; focused: boolean; alwaysOnTop: boolean };
const home = 'chrome-extension://fake/';
const copy = <T>(value: T): T => (value === undefined ? value : JSON.parse(JSON.stringify(value)) as T);

class Event<A extends unknown[]> {
  #listeners: ((...args: A) => unknown)[] = [];
  addListener = (listener: (...args: A) => unknown): void => { this.#listeners.push(listener); };
  emit(...args: A): unknown[] { return this.#listeners.map((l) => l(...args)); }
  forget(): void { this.#listeners = []; }
}
class Area {
  kept: Record<string, unknown> = {};
  accessLevel = '';
  get = async (key: string | null): Promise<Record<string, unknown>> => copy(key === null ? this.kept : key in this.kept ? { [key]: this.kept[key] } : {});
  set = async (values: Record<string, unknown>): Promise<void> => { Object.assign(this.kept, copy(values)); };
  setAccessLevel = async ({ accessLevel }: { accessLevel: string }): Promise<void> => { this.accessLevel = accessLevel; };
}

export class FakeChrome {
  version = '0.1.0';
  windows: FakeWindow[] = [];
  tabs: FakeTab[] = [];
  idle: 'active' | 'idle' | 'locked' = 'active';
  alarm: { name: string; scheduledTime: number; periodInMinutes: number } | null = null;
  local = new Area();
  session = new Area();
  managed = new Area();
  badge = '';
  title = '';
  tabSigns = new Map<number, string>();
  captures: { windowId: number; at: number }[] = [];
  capture: (tab: FakeTab) => Promise<string> = async (tab) => btoa('picture of ' + tab.url);
  updateChecks: number[] = [];
  /** null: the update address does not answer, and nor does Chrome. */
  updateAnswer: string | null = 'update_available';
  reloads = 0;
  #next = 1;
  readonly now: () => number;
  constructor(now: () => number) { this.now = now; }

  readonly events = {
    onAlarm: new Event<[{ name: string }]>(), onStartup: new Event<[]>(), onInstalled: new Event<[{ reason: string }]>(),
    onUpdateAvailable: new Event<[{ version: string }]>(), onMessage: new Event<[JoinMessage, { id: string; url: string }, (r: JoinReply) => void]>(),
    onStateChanged: new Event<[string]>(), onClicked: new Event<[]>(), onFocusChanged: new Event<[number]>(),
    onCommitted: new Event<[{ tabId: number; frameId: number }]>(), onRemoved: new Event<[number]>(),
    onActivated: new Event<[{ tabId: number }]>(), onUpdated: new Event<[number, { status?: string; url?: string }]>(),
  };

  #tab(id: number): FakeTab {
    const tab = this.tabs.find((t) => t.id === id);
    if (!tab) throw new Error('No tab with id: ' + id);
    return tab;
  }

  readonly api = {
    runtime: {
      id: 'fake', getURL: (path: string) => home + path, getManifest: () => ({ version: this.version }), getPlatformInfo: async () => ({ os: 'cros' }),
      onStartup: this.events.onStartup, onInstalled: this.events.onInstalled, onUpdateAvailable: this.events.onUpdateAvailable, onMessage: this.events.onMessage,
      requestUpdateCheck: async () => { this.updateChecks.push(this.now()); return this.updateAnswer === null ? new Promise(() => undefined) : { status: this.updateAnswer }; },
      reload: () => { this.reloads += 1; },
    },
    storage: { local: this.local, session: this.session, managed: this.managed },
    alarms: {
      onAlarm: this.events.onAlarm, get: async (name: string) => (this.alarm?.name === name ? copy(this.alarm) : undefined),
      create: async (name: string, { when, periodInMinutes }: { when: number; periodInMinutes: number }) => { this.alarm = { name, scheduledTime: when, periodInMinutes }; },
    },
    idle: { queryState: async () => this.idle, onStateChanged: this.events.onStateChanged },
    action: {
      onClicked: this.events.onClicked, setBadgeText: async ({ text }: { text: string }) => { this.badge = text; }, setBadgeBackgroundColor: async () => undefined,
      setTitle: async ({ tabId, title }: { tabId?: number; title: string }) => { if (tabId === undefined) this.title = title; },
      setIcon: async ({ tabId, path }: { tabId: number; path: Record<string, string> }) => { this.tabSigns.set(tabId, path[16]!.includes('off') ? 'off' : 'on'); },
    },
    system: { display: { getInfo: async () => [{ bounds: { left: 0, top: 0, width: 1366, height: 768 } }] } },
    windows: {
      onFocusChanged: this.events.onFocusChanged,
      getAll: async () => copy(this.windows.map((w) => ({ ...w, tabs: this.tabs.filter((t) => t.windowId === w.id) }))),
      create: async ({ url }: { url: string }) => { this.open(url); }, update: async (id: number) => { this.focus(id); },
    },
    webNavigation: {
      onCommitted: this.events.onCommitted,
      getAllFrames: async ({ tabId }: { tabId: number }) => { const t = this.#tab(tabId); return [t.url, ...t.page.frames].map((url, frameId) => ({ url, frameId })); },
    },
    scripting: {
      executeScript: async ({ target: { tabId }, func }: { target: { tabId: number }; func: { name: string } }) => {
        const { url, page } = this.#tab(tabId);
        if (!page.canLook || !/^https?:/.test(url)) throw new Error('Cannot access contents of url "' + url + '"');
        if (func.name === 'readDocs') return [{ frameId: 0, result: page.words }];
        const { hidden, ready, playing, password } = page;
        return [{ frameId: 0, result: { url, hidden, ready, playing, password } }];
      },
    },
    tabs: {
      onRemoved: this.events.onRemoved, onActivated: this.events.onActivated, onUpdated: this.events.onUpdated,
      get: async (id: number) => copy(this.#tab(id)),
      query: async (wanted: { windowId?: number; active?: boolean; audible?: boolean; url?: string }) => copy(this.tabs.filter((t) =>
        Object.entries(wanted).every(([key, value]) => t[key as 'url'] === value))),
      create: async ({ url }: { url: string }) => {
        if (this.windows.length === 0) throw new Error('No current window');
        this.tabs.push({ ...this.#newTab(url), windowId: this.windows[0]!.id, active: false });
      },
      update: async () => undefined,
      captureVisibleTab: async (windowId: number) => {
        if (this.captures.filter((c) => Math.abs(this.now() - c.at) < 1000 /* Chrome's own count does not mind the clock being moved */).length >= 2) throw new Error('This request exceeds the MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND quota.');
        this.captures.push({ windowId, at: this.now() });
        return 'data:image/jpeg;base64,' + await this.capture(this.tabs.find((t) => t.windowId === windowId && t.active)!);
      },
    },
  };

  #newTab(url: string): FakeTab {
    return { id: this.#next++, windowId: 0, url, title: 'A page', active: true, audible: false, splitViewId: -1, page: { frames: [], password: false, playing: false, hidden: false, ready: true, canLook: true } };
  }
  /** A new window in front of the others, filling the screen unless told otherwise. */
  open(url: string, page: Partial<FakePage> = {}, place: Partial<FakeWindow> = {}): FakeTab {
    const w = { id: 100 + this.#next, left: 0, top: 0, width: 1366, height: 728, state: 'normal', focused: true, alwaysOnTop: false, ...place };
    this.windows.push(w);
    const tab = this.#newTab(url);
    tab.windowId = w.id;
    Object.assign(tab.page, page);
    this.tabs.push(tab);
    this.focus(w.id);
    return tab;
  }
  focus(id: number | null): void {
    this.windows.forEach((w) => { w.focused = w.id === id; });
    this.events.onFocusChanged.emit(id ?? -1);
  }
  close(tab: FakeTab): void {
    this.tabs = this.tabs.filter((t) => t !== tab);
    this.windows = this.windows.filter((w) => w.id !== tab.windowId);
  }
  async join(message: Partial<JoinMessage> = {}, from = home + 'setup.html'): Promise<JoinReply | 'ignored'> {
    return new Promise((resolve) => {
      const full = { kind: 'join' as const, address: 'home.example', code: 'abcd-2345', laptopName: 'Blue laptop', ...message };
      if (!this.events.onMessage.emit(full, { id: 'fake', url: from }, resolve).includes(true)) resolve('ignored');
    });
  }

  /** Chrome stopping the worker: its memory and listeners go, everything else stays. */
  killWorker(): void { Object.values(this.events).forEach((e) => { e.forget(); }); }
  /** What an update or runtime.reload() does. */
  restartExtension(version = this.version): void { this.killWorker(); this.session.kept = {}; this.alarm = null; this.version = version; }
  restartBrowser(): void { this.killWorker(); this.session.kept = {}; }
}
