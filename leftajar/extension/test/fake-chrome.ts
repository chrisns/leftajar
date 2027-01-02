import type { JoinMessage, JoinReply, TellMessage, TellReply } from '../src/messages.ts';

/**
 * A hand-written stand-in for the parts of Chrome the worker uses. It copies documented behaviour that catches people out:
 * listeners die with the worker, storage copies by value, session storage goes with the browser and with a restart of the
 * extension, an update clears alarms, a waiting update goes in when the worker stops, and only two pictures a second are
 * allowed. Anything not here throws.
 */
/** inFrames: what is found inside a frame, by its address. Nothing, unless said. onShow: it is in sight, and more than a button. */
export type FakePage = { frames: string[]; inFrames: Record<string, { password?: boolean; onShow?: boolean; live?: boolean }>; password: boolean; playing: boolean; /** A camera or a voice, live: a call. */ live?: boolean; hidden: boolean; ready: boolean; canLook: boolean; /** What find/ reads in a document. */ words?: unknown };
type FakeTab = { id: number; windowId: number; index: number; url: string; pendingUrl?: string; title: string; active: boolean; audible: boolean; splitViewId: number; page: FakePage };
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
  remove = async (key: string): Promise<void> => { delete this.kept[key]; };
  setAccessLevel = async ({ accessLevel }: { accessLevel: string }): Promise<void> => { this.accessLevel = accessLevel; };
}

export class FakeChrome {
  version = '0.1.0';
  windows: FakeWindow[] = [];
  tabs: FakeTab[] = [];
  idle: 'active' | 'idle' | 'locked' = 'active';
  alarm: { name: string; scheduledTime: number; periodInMinutes: number } | null = null;
  /** Put the clock back and Chrome rings nothing until it passes this again, or the extension or the browser restarts. Seen on ChromeOS. */
  lastRang = -Infinity;
  local = new Area();
  session = new Area();
  managed = new Area();
  badge = '';
  /** A tab's own mark, which hides the one for the whole browser even when it is empty. */
  tabBadges = new Map<number, string>();
  title = '';
  tabSigns = new Map<number, string>();
  /** Empty hides the title for the whole browser on that tab: seen in Chromium 151. */
  tabTitles = new Map<number, string>();
  /** The mark somebody sees on that tab. */
  mark(tab: { id: number }): string { return this.tabBadges.get(tab.id) ?? this.badge; }
  /** Which pages our script was run inside. */
  looked: string[] = [];
  /** And which documents were read for their comments. */
  read: string[] = [];
  /** What pointing at the sign shows on that tab. */
  shown(tab: { id: number }): string { return this.tabTitles.get(tab.id) ?? this.title; }
  captures: { windowId: number; at: number }[] = [];
  capture: (tab: FakeTab) => Promise<string> = async (tab) => btoa('picture of ' + tab.url);
  updateChecks: number[] = [];
  /** null: the update address does not answer, and nor does Chrome. */
  updateAnswer: string | null = 'update_available';
  reloads = 0;
  /** As Chrome lists them, which need not be the main one first. */
  screens: object[] = [{ isPrimary: true, bounds: { left: 0, top: 0, width: 1366, height: 768 } }];
  /** Fetched, and going in as soon as the worker stops, whatever the child is doing. Seen on ChromeOS. */
  waitingUpdate: string | null = null;
  #next = 1;
  readonly now: () => number;
  constructor(now: () => number) { this.now = now; }

  readonly events = {
    onAlarm: new Event<[{ name: string }]>(), onStartup: new Event<[]>(), onInstalled: new Event<[{ reason: string }]>(),
    onUpdateAvailable: new Event<[{ version: string }]>(), onMessage: new Event<[JoinMessage | TellMessage, { id: string; url: string }, (r: never) => void]>(),
    onStateChanged: new Event<[string]>(), onClicked: new Event<[]>(), onFocusChanged: new Event<[number]>(),
    onCommitted: new Event<[{ tabId: number; frameId: number; url: string }]>(), onHistoryStateUpdated: new Event<[{ tabId: number; frameId: number; url: string }]>(),
    onReferenceFragmentUpdated: new Event<[{ tabId: number; frameId: number; url: string }]>(), onRemoved: new Event<[number]>(),
    onActivated: new Event<[{ tabId: number; windowId: number }]>(), onUpdated: new Event<[number, { status?: string; url?: string }]>(),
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
      onClicked: this.events.onClicked, setBadgeText: async ({ tabId, text }: { tabId?: number; text?: string }) => {
        if (tabId === undefined) this.badge = text ?? ''; else if (text === undefined) this.tabBadges.delete(tabId); else this.tabBadges.set(tabId, text);
      }, setBadgeBackgroundColor: async () => undefined,
      setTitle: async ({ tabId, title }: { tabId?: number; title: string }) => { if (tabId === undefined) this.title = title; else this.tabTitles.set(tabId, title); },
      getTitle: async ({ tabId }: { tabId?: number }) => (tabId === undefined ? this.title : this.tabTitles.get(tabId) ?? this.title),
      setIcon: async ({ tabId, path }: { tabId: number; path: Record<string, string> }) => { this.tabSigns.set(tabId, path[16]!.includes('off') ? 'off' : 'on'); },
    },
    system: { display: { getInfo: async () => this.screens } },
    windows: {
      onFocusChanged: this.events.onFocusChanged,
      getAll: async () => copy(this.windows.map((w) => ({ ...w, tabs: this.tabs.filter((t) => t.windowId === w.id) }))),
      create: async ({ url }: { url: string }) => ({ id: this.open(url).windowId }), update: async (id: number, { focused }: { focused?: boolean }) => { if (focused) this.focus(id); },
    },
    webNavigation: {
      onCommitted: this.events.onCommitted, onHistoryStateUpdated: this.events.onHistoryStateUpdated, onReferenceFragmentUpdated: this.events.onReferenceFragmentUpdated,
      getAllFrames: async ({ tabId }: { tabId: number }) => { const t = this.#tab(tabId); return [t.url, ...t.page.frames].map((url, frameId) => ({ url, frameId })); },
    },
    scripting: {
      executeScript: async ({ func, target: { tabId, allFrames, frameIds } }: { func: { name: string }; target: { tabId: number; allFrames?: boolean; frameIds?: number[] } }): Promise<{ frameId: number; result: unknown }[]> => {
        const { url, page } = this.#tab(tabId);
        this.looked.push(url);
        if (!page.canLook || !/^https?:/.test(url)) throw new Error('Cannot access contents of url "' + url + '"');
        if (frameIds && func.name !== 'liveInside') return frameIds.map((frameId) => ({ frameId, result: page.inFrames[page.frames[frameId - 1]!]?.onShow ?? false }));
        const { hidden, ready, playing, password, live = false } = page;
        if (func.name === 'readDocs') { this.read.push(url); return [{ frameId: 0, result: page.words }]; }
        if (func.name === 'liveInside') return (frameIds ?? []).map((frameId) => { if (frameId > 0) this.looked.push(page.frames[frameId - 1]!); return { frameId, result: frameId === 0 ? live : page.inFrames[page.frames[frameId - 1]!]?.live ?? false }; });
        const inside = [{ url, hidden, ready, playing, secret: password, live }, ...page.frames.map((frame) => ({ url: frame, hidden, ready: true, playing: false, secret: page.inFrames[frame]?.password ?? false, live: page.inFrames[frame]?.live ?? false }))];
        // Chrome runs it in the main frame alone unless asked for them all.
        return (allFrames ? inside : inside.slice(0, 1)).map((result, frameId) => ({ frameId, result }));
      },
    },
    tabs: {
      onRemoved: this.events.onRemoved, onActivated: this.events.onActivated, onUpdated: this.events.onUpdated,
      get: async (id: number) => copy(this.#tab(id)),
      query: async (wanted: { windowId?: number; active?: boolean; audible?: boolean; url?: string }) => copy(this.tabs.filter((t) =>
        Object.entries(wanted).every(([key, value]) => t[key as 'url'] === value))),
      create: async ({ url, windowId = this.windows[0]?.id, active = true }: { url: string; windowId?: number; active?: boolean }) => {
        if (!this.windows.some((w) => w.id === windowId)) throw new Error('No window with id: ' + windowId);
        this.tabs.push({ ...this.#newTab(url), windowId: windowId!, active: false });
        if (active) this.turnTo(this.tabs.at(-1)!);
      },
      update: async (id: number, { active, url }: { active?: boolean; url?: string }) => { if (active) this.turnTo(this.#tab(id)); if (url) this.go(this.#tab(id), url); },
      captureVisibleTab: async (windowId: number) => {
        // Chrome counts these by a steady clock, so ones from before the clock was put back are long past.
        if (this.captures.filter((c) => Math.abs(this.now() - c.at) < 1000).length >= 2) throw new Error('This request exceeds the MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND quota.');
        this.captures.push({ windowId, at: this.now() });
        return 'data:image/jpeg;base64,' + await this.capture(this.tabs.find((t) => t.windowId === windowId && t.active)!);
      },
    },
  };

  #newTab(url: string): FakeTab {
    return { id: this.#next++, windowId: 0, index: 0, url, title: 'A page', active: true, audible: false, splitViewId: -1, page: { frames: [], inFrames: {}, password: false, playing: false, hidden: false, ready: true, canLook: true } };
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
  /** Another tab in the same window, behind the one on show. */
  behind(tab: FakeTab, url: string): FakeTab {
    const made = { ...this.#newTab(url), windowId: tab.windowId, active: false };
    this.tabs.push(made);
    return made;
  }
  turnTo(tab: FakeTab): void {
    for (const t of this.tabs) if (t.windowId === tab.windowId) t.active = t === tab;
    this.events.onActivated.emit({ tabId: tab.id, windowId: tab.windowId });
  }
  /** Somewhere else in the same tab. */
  go(tab: FakeTab, url: string): void { tab.url = url; tab.page.live = false; this.events.onCommitted.emit({ tabId: tab.id, frameId: 0, url }); }
  fetchUpdate(version: string): void { this.waitingUpdate = version; this.events.onUpdateAvailable.emit({ version }); }
  close(tab: FakeTab): void {
    this.tabs = this.tabs.filter((t) => t !== tab);
    this.windows = this.windows.filter((w) => w.id !== tab.windowId);
  }
  async join(message: Partial<JoinMessage> = {}, from = home + 'setup.html'): Promise<JoinReply | 'ignored'> {
    return new Promise((resolve) => {
      const full = { kind: 'join' as const, address: 'home.example', code: 'abcd-2345', laptopName: 'Blue laptop', ...message };
      if (!this.events.onMessage.emit(full, { id: 'fake', url: from }, resolve as (r: never) => void).includes(true)) resolve('ignored');
    });
  }
  async tell(from = home + 'day.html'): Promise<TellReply | 'ignored'> {
    return new Promise((resolve) => { if (!this.events.onMessage.emit({ kind: 'tell' }, { id: 'fake', url: from }, resolve as (r: never) => void).includes(true)) resolve('ignored'); });
  }

  /** Chrome stopping the worker: its memory and listeners go, everything else stays, unless an update was waiting for this. */
  killWorker(): void {
    this.#forget();
    if (this.waitingUpdate) this.restartExtension(this.waitingUpdate);
  }
  #forget(): void { Object.values(this.events).forEach((e) => { e.forget(); }); }
  /** What an update or runtime.reload() does. Our own pages are closed. */
  restartExtension(version = this.version): void {
    this.#forget();
    this.tabs = this.tabs.filter((t) => !t.url.startsWith(home));
    this.windows = this.windows.filter((w) => this.tabs.some((t) => t.windowId === w.id));
    this.waitingUpdate = null; this.session.kept = {}; this.alarm = null; this.lastRang = -Infinity; this.version = version;
  }
  restartBrowser(): void { this.#forget(); this.session.kept = {}; this.lastRang = -Infinity; }
}
