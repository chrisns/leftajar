/**
 * A hand-written stand-in for the parts of Chrome that enforce/ uses. It copies what catches people out: listeners die with the
 * worker, session rules and session storage go with the browser, a page may have no script of ours, and Chrome calls a child
 * with a controller idle. It judges a navigation by the rules it was given, as Chrome would. Anything not here throws.
 */
type Rule = chrome.declarativeNetRequest.Rule;
export type FakePage = {
  hidden: boolean; playing: boolean; floating: boolean; boxed: boolean; touched: boolean;
  /** Who opened a blank tab, and what is framed in it. */
  opener: string; frames: string[];
  /** Can hold our script, and has it. */
  canHold: boolean; script: boolean; typed: boolean;
  /** Until when it was last told it may stay open. As page/main.ts does, it ignores a fault of ours until then. */
  until: number;
  /** Shows an alert, so it answers nothing. */
  stuck: boolean;
  /** The address of each frame a script of ours was sent into. */
  entered: string[];
  /** Everything our worker told it. */
  heard: { kind: string; cover?: { title: string; buttons: string[]; ask: string | null; fault: boolean; code?: boolean; help?: string } | null; stop?: { inMs: number; at: number; cover: { help?: string } } | null; say?: { id: string; text: string; wait?: boolean }[]; strip?: { counts?: string; time: string; buttons: string[]; claim: { button: string } | null } | null; game?: boolean }[];
};
export type FakeTab = { id: number; windowId: number; url: string; title: string; active: boolean; audible: boolean; discarded: boolean; autoDiscardable: boolean; splitViewId: number; mutedInfo: { muted: boolean }; page: FakePage };
type FakeWindow = { id: number; left: number; top: number; width: number; height: number; state: string; focused: boolean; alwaysOnTop: boolean };
export const home = 'chrome-extension://fake/';
/** Does an address fit one of Chrome's match patterns? */
export function matches(pattern: string, url: string): boolean {
  const [, scheme, host, path] = /^(\*|https?):\/\/([^/]+)(\/.*)$/.exec(pattern) ?? [];
  if (!scheme || !host || !path) throw new Error('Not a match pattern: ' + pattern);
  const { protocol, hostname, pathname, search } = new URL(url);
  const hostFits = host === '*' || hostname === host.replace(/^\*\./, '') || (host.startsWith('*.') && hostname.endsWith(host.slice(1)));
  return (scheme === '*' || protocol === scheme + ':') && hostFits && new RegExp('^' + path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*') + '$').test(pathname + search);
}
const copy = <T>(value: T): T => (value === undefined ? value : JSON.parse(JSON.stringify(value)) as T);

class Event<A extends unknown[]> {
  #listeners: ((...args: A) => unknown)[] = [];
  addListener = (listener: (...args: A) => unknown): void => { this.#listeners.push(listener); };
  emit(...args: A): unknown[] { return this.#listeners.map((l) => l(...args)); }
  forget(): void { this.#listeners = []; }
}
class Area {
  kept: Record<string, unknown> = {};
  writes = 0;
  get = async (key: string | null): Promise<Record<string, unknown>> => copy(key === null ? this.kept : key in this.kept ? { [key]: this.kept[key] } : {});
  set = async (values: Record<string, unknown>): Promise<void> => { this.writes += 1; Object.assign(this.kept, copy(values)); };
  remove = async (key: string): Promise<void> => { delete this.kept[key]; };
}

export class FakeChrome {
  windows: FakeWindow[] = [];
  tabs: FakeTab[] = [];
  /** Of our extension. */
  version = '0.2.0';
  idle: 'active' | 'idle' | 'locked' = 'active';
  alarms = new Map<string, { scheduledTime: number; periodInMinutes?: number }>();
  local = new Area();
  session = new Area();
  floor: Rule[] = [];
  now: Rule[] = [];
  marks: chrome.scripting.RegisteredContentScript[] = [];
  /** How often Chrome was asked whether it can take one pattern. */
  asked = 0;
  #next = 1;
  readonly clock: () => number;
  constructor(clock: () => number) { this.clock = clock; }

  readonly events = {
    onAlarm: new Event<[{ name: string }]>(), onStartup: new Event<[]>(), onInstalled: new Event<[]>(),
    onMessage: new Event<[unknown, { id: string; url: string; tab?: unknown }, (r: never) => void]>(),
    onStateChanged: new Event<[string]>(), onFocusChanged: new Event<[number]>(), onRemoved: new Event<[number]>(),
    onActivated: new Event<[{ tabId: number }]>(), onUpdated: new Event<[number, { url?: string; audible?: boolean; status?: string }]>(),
    onCommitted: new Event<[{ tabId: number; frameId: number }]>(), onHistoryStateUpdated: new Event<[{ tabId: number; frameId: number }]>(),
    onReferenceFragmentUpdated: new Event<[{ tabId: number; frameId: number }]>(),
  };
  #tab(id: number): FakeTab {
    const tab = this.tabs.find((t) => t.id === id);
    if (!tab) throw new Error('No tab with id: ' + id);
    return tab;
  }
  /** Chrome's limit is 2 KB once compiled. Chromium 151 refused our pattern for any address over 114 characters. */
  static #fits = (pattern: string): boolean => { new RegExp(pattern); return pattern.length <= 150; };
  /** A plain filter with an address in it: "|" holds an end, "*" is anything, "^" is anything but a letter, a digit or one of _-.% */
  static #plain(filter: string, url: string, exactCase: boolean): boolean {
    const middle = filter.replace(/^\|/, '').replace(/\|$/, '').replace(/[.+?${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*').replaceAll('^', '[^\\w.%-]');
    return new RegExp((filter.startsWith('|') ? '^' : '') + middle + (filter.endsWith('|') ? '$' : ''), exactCase ? '' : 'i').test(url);
  }
  /** All of a change or none of it, as in Chrome. */
  static #update(rules: Rule[], { removeRuleIds, addRules }: { removeRuleIds: number[]; addRules: Rule[] }): Rule[] {
    const left = rules.filter((r) => !removeRuleIds.includes(r.id));
    if (new Set([...left, ...addRules].map((r) => r.id)).size !== left.length + addRules.length) throw new Error('Rule ids must be unique');
    for (const { id, condition } of addRules) if (condition.regexFilter && !(/^[ -~]*$/.test(condition.regexFilter) && FakeChrome.#fits(condition.regexFilter))) throw new Error(`Rule with id ${id} was skipped because of its "regexFilter".`);
    return [...left, ...copy(addRules)];
  }

  readonly api = {
    runtime: {
      id: 'fake', getURL: (path: string) => home + path, getManifest: () => ({ version: this.version }),
      onStartup: this.events.onStartup, onInstalled: this.events.onInstalled, onMessage: this.events.onMessage,
    },
    storage: { local: this.local, session: this.session },
    alarms: {
      onAlarm: this.events.onAlarm, get: async (name: string) => copy(this.alarms.get(name)),
      create: async (name: string, { when, periodInMinutes }: { when?: number; periodInMinutes?: number }) => {
        this.alarms.set(name, { scheduledTime: when ?? this.clock() + periodInMinutes! * 60_000, ...(periodInMinutes ? { periodInMinutes } : {}) });
      },
    },
    idle: { queryState: async () => this.idle, onStateChanged: this.events.onStateChanged },
    windows: { onFocusChanged: this.events.onFocusChanged, getAll: async () => copy(this.windows) },
    webNavigation: {
      onCommitted: this.events.onCommitted, onHistoryStateUpdated: this.events.onHistoryStateUpdated, onReferenceFragmentUpdated: this.events.onReferenceFragmentUpdated,
      getAllFrames: async ({ tabId }: { tabId: number }) => { const t = this.#tab(tabId); return [t.url, ...t.page.frames].map((url, frameId) => ({ url, frameId, parentFrameId: frameId === 0 ? -1 : 0 })); },
    },
    declarativeNetRequest: {
      isRegexSupported: async ({ regex }: { regex: string }) => { this.asked += 1; return FakeChrome.#fits(regex) ? { isSupported: true } : { isSupported: false, reason: 'memoryLimitExceeded' }; },
      getSessionRules: async () => copy(this.now), getDynamicRules: async () => copy(this.floor),
      updateSessionRules: async (change: { removeRuleIds: number[]; addRules: Rule[] }) => { this.now = FakeChrome.#update(this.now, change); },
      updateDynamicRules: async (change: { removeRuleIds: number[]; addRules: Rule[] }) => { this.floor = FakeChrome.#update(this.floor, change); },
    },
    scripting: {
      getRegisteredContentScripts: async () => copy(this.marks),
      registerContentScripts: async (scripts: chrome.scripting.RegisteredContentScript[]) => { this.marks.push(...copy(scripts)); },
      unregisterContentScripts: async ({ ids }: { ids: string[] }) => { this.marks = this.marks.filter((m) => !ids.includes(m.id)); },
      executeScript: async ({ target: { tabId, allFrames, frameIds }, func, files }: { target: { tabId: number; allFrames?: boolean; frameIds?: number[] }; func?: { name: string }; files?: string[] }) => {
        const { url, page } = this.#tab(tabId);
        if (!page.canHold || !/^(https?:|about:blank)/.test(url)) throw new Error('Cannot access contents of url "' + url + '"');
        const all = [url, ...page.frames];
        page.entered.push(...(frameIds?.map((id) => { if (all[id] === undefined) throw new Error('No frame with id ' + id + ' in tab ' + tabId); return all[id]; }) ?? (allFrames ? all : [url])));
        if (frameIds && !frameIds.includes(0)) return frameIds.map((frameId) => ({ frameId, result: null }));
        if (files) { page.script = true; return [{ frameId: 0, result: null }]; }
        const { hidden, playing, floating, boxed, touched } = page;
        switch (func?.name) {
          case 'lookInside': return [{ frameId: 0, result: { hidden, playing, floating, boxed, touched } }];
          case 'whoOpenedThis': return [{ frameId: 0, result: page.opener }];
          case 'hold': page.playing = page.floating = page.boxed = false; return [];
          default: throw new Error('Not known here: ' + func?.name);
        }
      },
    },
    tabs: {
      onRemoved: this.events.onRemoved, onActivated: this.events.onActivated, onUpdated: this.events.onUpdated,
      get: async (id: number) => copy(this.#tab(id)), query: async () => copy(this.tabs),
      update: async (id: number, { url, muted, autoDiscardable }: { url?: string; muted?: boolean; autoDiscardable?: boolean }) => {
        const tab = this.#tab(id);
        if (url !== undefined) tab.url = url;
        if (muted !== undefined) tab.mutedInfo.muted = muted;
        if (autoDiscardable !== undefined) tab.autoDiscardable = autoDiscardable;
      },
      sendMessage: async (id: number, message: FakePage['heard'][number]) => {
        const { page } = this.#tab(id);
        if (!page.script || !page.canHold) throw new Error('Could not establish connection. Receiving end does not exist.');
        if (message.kind === 'leftajar-typed') return page.typed;
        if (page.stuck) return new Promise<never>(() => undefined);
        page.heard.push(copy(message));
        if (message.cover?.fault && page.until > this.clock()) return false;
        page.until = message.cover ? 0 : this.clock() + (message.stop?.inMs ?? 0);
        return true;
      },
    },
  };

  /** A new window in front of the others, filling the screen unless told otherwise. */
  open(url: string, page: Partial<FakePage> = {}, place: Partial<FakeWindow> = {}): FakeTab {
    const w = { id: 100 + this.#next, left: 0, top: 0, width: 1366, height: 728, state: 'normal', focused: true, alwaysOnTop: false, ...place };
    this.windows.forEach((o) => { o.focused = false; });
    this.windows.push(w);
    return this.tab(url, page, w.id);
  }
  /** A new tab in a window, in front of the others there. */
  tab(url: string, page: Partial<FakePage> = {}, windowId = this.windows[0]!.id): FakeTab {
    this.tabs.filter((t) => t.windowId === windowId).forEach((t) => { t.active = false; t.page.hidden = true; });
    const tab: FakeTab = { id: this.#next++, windowId, url: 'about:blank', title: 'A page', active: true, audible: false, discarded: false, autoDiscardable: true, splitViewId: -1, mutedInfo: { muted: false },
      page: { hidden: false, playing: false, floating: false, boxed: false, touched: false, opener: 'null/', frames: [], canHold: true, script: true, typed: false, entered: [], until: 0, stuck: false, heard: [], ...page } };
    this.tabs.push(tab);
    this.go(tab, url);
    return tab;
  }
  show(tab: FakeTab): void {
    for (const t of this.tabs) if (t.windowId === tab.windowId) { t.active = t === tab; t.page.hidden = t !== tab; }
    this.events.onActivated.emit({ tabId: tab.id });
  }
  /** Where Chrome's own rules send an address. The strongest rule wins, and of two as strong, "allow". */
  routed(url: string): string {
    const { hostname } = new URL(url.startsWith('blob:') ? 'about:blank' : url);
    const fits = [...this.floor, ...this.now].filter(({ condition: c }) =>
      (!c.requestDomains || c.requestDomains.some((d) => hostname === d || hostname.endsWith('.' + d)))
      && (!c.urlFilter || FakeChrome.#plain(c.urlFilter, url, c.isUrlFilterCaseSensitive ?? false))
      && (!c.regexFilter || (/^https?:/.test(url) && new RegExp(c.regexFilter, c.isUrlFilterCaseSensitive ? '' : 'i').test(url))));
    const best = fits.sort((a, b) => b.priority! - a.priority! || Number(b.action.type === 'allow') - Number(a.action.type === 'allow'))[0];
    return best?.action.type === 'redirect' ? best.action.redirect!.regexSubstitution!.replace('\\0', () => url) : url;
  }
  /** An ordinary navigation. */
  go(tab: FakeTab, url: string): void { tab.page.until = 0; this.slip(tab, this.routed(url)); }
  /** One that Chrome's rules never see: a move inside a page, or a page served from the site's own store. */
  slip(tab: FakeTab, url: string): void {
    tab.url = url;
    this.events.onHistoryStateUpdated.emit({ tabId: tab.id, frameId: 0 });
    this.events.onUpdated.emit(tab.id, { url });
  }
  close(tab: FakeTab): void {
    this.tabs = this.tabs.filter((t) => t !== tab);
    if (!this.tabs.some((t) => t.windowId === tab.windowId)) this.windows = this.windows.filter((w) => w.id !== tab.windowId);
    this.events.onRemoved.emit(tab.id);
  }
  /** From a page's script, or with no tab from our own page. `id` is which extension Chrome says is speaking. */
  send(message: unknown, tab?: FakeTab, id = 'fake'): Promise<{ ok: boolean; value?: unknown; message?: string } | 'ignored'> {
    return new Promise((resolve) => {
      const sender = { id, url: tab ? tab.url : home + 'not-open.html', ...(tab ? { tab: copy(tab) } : {}) };
      if (!this.events.onMessage.emit(message, sender, resolve as (r: never) => void).includes(true)) resolve('ignored');
    });
  }

  killWorker(): void { Object.values(this.events).forEach((e) => { e.forget(); }); }
  /** Chrome closing: windows, session storage and session rules go. Saved things and the floor stay. */
  closeBrowser(): void { this.killWorker(); this.session.kept = {}; this.now = []; this.tabs = []; this.windows = []; }
}
