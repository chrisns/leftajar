import type { FromOurPages, FromPage, Reply, ToPage } from '../src/messages.ts';

/**
 * A hand-written stand-in for the parts of Chrome the worker uses. It copies documented behaviour that has caught people out:
 * listeners die with the worker, storage copies by value, messages fail where no script is listening, and network rules
 * outlive everything. Anything the worker calls that is not here throws, because it does not exist.
 */
type FakeTab = {
  id: number; windowId: number; url: string; title: string; active: boolean; audible: boolean; status: 'loading' | 'complete'; discarded: boolean;
  mutedInfo: { muted: boolean; extensionId?: string };
  frames: string[];
  openerTabId?: number;
  /** A page showing alert(), or still waiting for its first byte: nothing sent into it is answered until release(). */
  stuck: boolean;
  /** The child answers "Leave site?" with no, so closing it never finishes. */
  staysOpen: boolean;
  /** Is our content script in this page? */
  script: boolean; canScript: boolean; cover: ToPage | null;
  /** Have the frames inside it been told to hold their videos still? */
  framesHeld: boolean;
};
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
  writes: Record<string, unknown>[] = [];
  accessLevel = '';
  get = async (key: string | null): Promise<Record<string, unknown>> => copy(key === null ? this.kept : key in this.kept ? { [key]: this.kept[key] } : {});
  set = async (values: Record<string, unknown>): Promise<void> => { this.writes.push(copy(values)); Object.assign(this.kept, copy(values)); };
  setAccessLevel = async ({ accessLevel }: { accessLevel: string }): Promise<void> => { this.accessLevel = accessLevel; };
}

export class FakeChrome {
  tabsOpen: FakeTab[] = [];
  focusedWindow: number | null = 1;
  idleState: 'active' | 'idle' | 'locked' = 'active';
  /** What popped up. One with an id that is still showing only changes its words: ChromeOS pops nothing up for that. */
  notes: string[] = [];
  #showing = new Set<string>();
  notesFail = false;
  badge = '';
  netRules: chrome.declarativeNetRequest.Rule[] = [];
  alarmsSet = new Map<string, { scheduledTime: number; periodInMinutes?: number }>();
  alarmCreations: string[] = [];
  /** Before Chrome 153 an alarm cannot be set for sooner than this. */
  shortestAlarmMs = 30_000;
  #lastPoll = -Infinity;
  /** For a Chrome whose alarms never ring again, whatever is done. */
  alarmsDead = false;
  /** The laptop's own clock, which the child can change, and one that only goes forwards. Whoever drives this Chrome sets both. */
  clock: () => number = () => { throw new Error('Nobody gave this Chrome a clock'); };
  steady: () => number = () => { throw new Error('Nobody gave this Chrome a steady clock'); };
  #timers: { at: number; every: number | null; work: () => void }[] = [];
  /** Lets a test do something halfway through a capture. */
  duringCapture: () => void = () => undefined;
  captures = 0;
  reloads = 0;
  /** Our pages that reload() closed, and the number each has now that it has been opened again. For a test that only knows the first. */
  #closed: FakeTab[] = [];
  readonly renumbered = new Map<number, number>();
  /** reload() was called, so the worker is dead and a new one is owed. */
  reloading = false;
  local = new Area();
  session = new Area();
  managed = new Area();
  #nextTab = 1;
  #held = new Map<number, (() => void)[]>();

  readonly events = {
    onMessage: new Event<[FromOurPages | FromPage, { id: string; url?: string; tab?: unknown }, (r: Reply) => void]>(),
    onStartup: new Event<[]>(), onInstalled: new Event<[]>(), onUpdateAvailable: new Event<[{ version: string }]>(), onAlarm: new Event<[{ name: string }]>(),
    onBeforeRequest: new Event<[{ tabId: number; url: string }]>(),
    onActivated: new Event<[]>(), onUpdated: new Event<[number, Record<string, unknown>]>(), onRemoved: new Event<[number]>(),
    onFocusChanged: new Event<[number]>(), onCommitted: new Event<[{ frameId: number; tabId: number }]>(),
    onHistoryStateUpdated: new Event<[{ frameId: number; tabId: number }]>(), onStateChanged: new Event<[string]>(),
    onChanged: new Event<[unknown, string]>(),
  };

  readonly api = {
    runtime: {
      id: 'fake', getURL: (path: string) => home + path, getManifest: () => ({ version: '0.0.1' }),
      onMessage: this.events.onMessage, onStartup: this.events.onStartup, onInstalled: this.events.onInstalled, onUpdateAvailable: this.events.onUpdateAvailable,
      // Documented: session storage goes. Seen in Chromium 151: our own pages close, others keep their covers and a script cut off.
      reload: () => {
        this.reloads += 1;
        this.restartBrowser();
        this.#closed = this.tabsOpen.filter((t) => t.url.startsWith(home));
        this.tabsOpen = this.tabsOpen.filter((t) => !t.url.startsWith(home)).map((t) => ({ ...t, script: false }));
        this.#lastPoll = -Infinity;
        this.reloading = true;
      },
      sendMessage: async () => { throw new Error('Could not establish connection. Receiving end does not exist.'); },
    },
    storage: { local: this.local, session: this.session, managed: this.managed, onChanged: this.events.onChanged },
    alarms: {
      onAlarm: this.events.onAlarm,
      get: async (name: string) => { const alarm = this.alarmsSet.get(name); return alarm && { name, ...alarm }; },
      create: async (name: string, { when, periodInMinutes }: { when?: number; periodInMinutes?: number }) => {
        this.alarmCreations.push(name);
        this.alarmsSet.set(name, {
          scheduledTime: Math.max(when ?? this.clock() + (periodInMinutes ?? 0) * 60_000, this.clock() + this.shortestAlarmMs),
          ...(periodInMinutes === undefined ? {} : { periodInMinutes }),
        });
      },
    },
    idle: { queryState: async () => this.idleState, setDetectionInterval: () => undefined, onStateChanged: this.events.onStateChanged },
    action: { setBadgeText: async ({ text }: { text: string }) => { this.badge = text; } },
    notifications: {
      create: async (id: string, options: { message: string }) => {
        if (this.notesFail) throw new Error('Unable to download all specified images.');
        if (!this.#showing.has(id)) this.notes.push(options.message);
        this.#showing.add(id);
      },
      clear: async (id: string) => this.#showing.delete(id),
    },
    windows: {
      onFocusChanged: this.events.onFocusChanged,
      getLastFocused: async () => ({ id: this.focusedWindow ?? 1, focused: this.focusedWindow !== null }),
      create: async ({ url }: { url: string }) => { this.#back(url, this.open(url, { windowId: Math.max(0, ...this.tabsOpen.map((t) => t.windowId)) + 1 })); },
    },
    webRequest: { onBeforeRequest: this.events.onBeforeRequest },
    webNavigation: {
      onCommitted: this.events.onCommitted, onHistoryStateUpdated: this.events.onHistoryStateUpdated,
      getAllFrames: async ({ tabId }: { tabId: number }) => [{ url: this.tab(tabId).url, frameId: 0, parentFrameId: -1 }, ...this.tab(tabId).frames.map((url, i) => ({ url, frameId: i + 1, parentFrameId: 0 }))],
    },
    tabs: {
      onActivated: this.events.onActivated, onUpdated: this.events.onUpdated, onRemoved: this.events.onRemoved,
      create: async ({ url, windowId, active }: { url: string; windowId: number; active: boolean }) => {
        // Chrome closes a window with its last tab.
        if (!this.tabsOpen.some((t) => t.windowId === windowId)) throw new Error('No window with id: ' + windowId + '.');
        const before = this.tabsOpen.find((t) => t.active)?.id;
        this.#back(url, this.open(url, { windowId }));
        if (!active && before !== undefined) this.use(before);
      },
      query: async () => copy(this.tabsOpen), get: async (id: number) => copy(this.tab(id)),
      remove: async (id: number) => { if (this.tab(id).staysOpen) await new Promise(() => undefined); this.tabsOpen = this.tabsOpen.filter((t) => t.id !== id); this.events.onRemoved.emit(id); },
      update: async (id: number, change: { url?: string; muted?: boolean }) => {
        if (change.url !== undefined) this.go(id, change.url);
        if (change.muted !== undefined) this.tab(id).mutedInfo = { muted: change.muted, extensionId: 'fake' };
      },
      sendMessage: async (id: number, message: ToPage) => {
        const tab = this.tab(id);
        await this.#answering(tab);
        if (!tab.script) throw new Error('Could not establish connection. Receiving end does not exist.');
        tab.cover = message.kind === 'cover' ? copy(message) : null;
      },
      captureVisibleTab: async () => { this.captures += 1; this.duringCapture(); return 'data:image/jpeg;base64,' + btoa('pixels'); },
    },
    scripting: { executeScript: async ({ target, func, args }: { target: { tabId: number; allFrames?: boolean }; func?: unknown; args?: unknown[] }) => {
      await this.#answering(this.tab(target.tabId));
      if (!this.tab(target.tabId).canScript) throw new Error('Cannot access contents of the page');
      if (target.allFrames) { this.tab(target.tabId).framesHeld = args?.[0] === true; return []; }
      // The only other function we run asks a blank page who opened it.
      if (func) return [{ result: this.tabsOpen.find((t) => t.id === this.tab(target.tabId).openerTabId)?.url ?? 'null/' }];
      this.tab(target.tabId).script = true;
      return [];
    } },
    declarativeNetRequest: {
      getDynamicRules: async () => copy(this.netRules),
      updateDynamicRules: async ({ removeRuleIds, addRules }: { removeRuleIds: number[]; addRules: chrome.declarativeNetRequest.Rule[] }) => {
        const kept = this.netRules.filter((r) => !removeRuleIds.includes(r.id));
        const all = [...kept, ...addRules];
        if (new Set(all.map((r) => r.id)).size !== all.length) throw new Error('Rule with id does not have a unique ID.');
        this.netRules = copy(all);
      },
    },
  };

  async #answering(tab: FakeTab): Promise<void> {
    if (tab.stuck) await new Promise<void>((resolve) => { this.#held.set(tab.id, [...this.#held.get(tab.id) ?? [], resolve]); });
  }
  /** The dialogue is closed, or the page has arrived. */
  release(id: number): void {
    this.tab(id).stuck = false;
    this.#held.get(id)?.forEach((go) => { go(); });
    this.#held.delete(id);
  }

  tab(id: number): FakeTab {
    const tab = this.tabsOpen.find((t) => t.id === (this.renumbered.get(id) ?? id));
    if (!tab) throw new Error('No tab with id: ' + id);
    return tab;
  }

  /** What Chrome's own rules would do with a top-level visit. Covers only the rule shapes we produce. */
  network(url: string): 'open' | 'redirect' {
    const { hostname, pathname } = new URL(url);
    const under = (domain: string): boolean => hostname === domain || hostname.endsWith('.' + domain);
    const hit = this.netRules.filter(({ condition }) => {
      if (condition.regexFilter) return new RegExp(condition.regexFilter).test(url);
      if (condition.requestDomains) return condition.requestDomains.some(under);
      const [, domain, path] = /^\|\|([^/]+)(\/.*)\^$/.exec(condition.urlFilter ?? '') ?? [];
      if (!domain || !path) throw new Error('A rule shape the fake does not know: ' + JSON.stringify(condition));
      return under(domain) && pathname.startsWith(path) && !/^[\w.%-]/.test(pathname.slice(path.length));
    }).toSorted((a, b) => (b.priority ?? 1) - (a.priority ?? 1))[0];
    return hit?.action.type === 'redirect' ? 'redirect' : 'open';
  }

  open(url: string, options: Partial<FakeTab> = {}): number {
    const id = this.#nextTab++;
    this.tabsOpen.forEach((t) => { t.active = false; });
    this.tabsOpen.push({ id, windowId: 1, url: '', title: '', active: true, audible: false, status: 'complete', discarded: false, mutedInfo: { muted: false }, frames: [], stuck: false, staysOpen: false, script: false, canScript: true, cover: null, framesHeld: false });
    this.go(id, url, options);
    return id;
  }
  #back(url: string, id: number): void {
    const was = this.#closed.findIndex((t) => t.url === url);
    if (was < 0) return;
    const [old] = this.#closed.splice(was, 1);
    const first = [...this.renumbered].find(([, now]) => now === old!.id)?.[0] ?? old!.id;
    this.renumbered.set(first, id);
  }
  /** A real visit: through the network rules, and into a new document. */
  go(id: number, url: string, options: Partial<FakeTab> = {}): void {
    if (/^https?:/.test(url)) this.events.onBeforeRequest.emit({ tabId: id, url });
    const stopped = /^https?:/.test(url) && this.network(url) === 'redirect';
    const shown = stopped ? home + 'blocked.html' : url;
    const isWeb = /^https?:/.test(shown);
    Object.assign(this.tab(id), { url: shown, title: 'A page', script: isWeb, canScript: isWeb, cover: null, framesHeld: false, frames: [], audible: false, status: 'complete' }, stopped ? {} : options);
    this.events.onCommitted.emit({ frameId: 0, tabId: id });
    this.events.onUpdated.emit(id, { url: shown });
  }
  /** An app changing its own address without loading anything. */
  slide(id: number, url: string): void {
    this.tab(id).url = url;
    this.events.onHistoryStateUpdated.emit({ frameId: 0, tabId: id });
  }
  use(id: number): void {
    const { id: wanted } = this.tab(id);
    this.tabsOpen.forEach((t) => { t.active = t.id === wanted; });
    this.events.onActivated.emit();
  }

  /** As our popup or block page would. */
  ask(message: FromOurPages | FromPage, from: { tab?: number; page?: string } = {}): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const sender = {
        id: 'fake', url: from.page ?? home + 'popup.html',
        ...(from.tab === undefined ? {} : { tab: copy(this.tab(from.tab)) }),
      };
      const answers = this.events.onMessage.emit(message, sender, (reply) => { if (reply.ok) resolve(copy(reply.value)); else reject(new Error(reply.message)); });
      if (!answers.includes(true)) reject(new Error('ignored'));
    });
  }

  // ---------- Time ----------
  /** The worker's own timers. They die with it. */
  readonly timers = {
    every: (ms: number, work: () => void): void => { this.#timers.push({ at: this.steady() + ms, every: ms, work }); },
    after: (ms: number, work: () => void): (() => void) => {
      const timer = { at: this.steady() + ms, every: null, work };
      this.#timers.push(timer);
      return () => { this.#timers = this.#timers.filter((t) => t !== timer); };
    },
  };
  /**
   * Chromium's rule (alarm_manager.cc): an alarm rings once its time has come by the laptop's clock, and not within a second of
   * the last time any rang. So after the clock is put back nothing rings, new alarms included, until it has caught up.
   */
  get stalled(): boolean { return this.#lastPoll > this.clock() || (this.alarmsSet.get('tick')?.scheduledTime ?? 0) > this.clock() + 60_000; }
  /** How long until something is due, by either clock. once leaves out what repeats. */
  nextIn(once = false): number {
    const now = this.clock();
    const alarms = this.alarmsDead ? [] : [...this.alarmsSet.values()].filter((a) => !once || a.periodInMinutes === undefined)
      .map((a) => Math.max(a.scheduledTime, this.#lastPoll + 1000) - now);
    return Math.max(0, Math.min(...alarms, ...this.#timers.filter((t) => !once || t.every === null).map((t) => t.at - this.steady())));
  }
  /** Sets off everything that is due, and says which alarms rang. */
  ring(): string[] {
    const now = this.clock();
    const due = this.alarmsDead || this.#lastPoll + 1000 > now ? [] : [...this.alarmsSet].filter(([, a]) => a.scheduledTime <= now);
    if (due.length > 0) this.#lastPoll = now;
    for (const [name, alarm] of due) {
      if (alarm.periodInMinutes === undefined) this.alarmsSet.delete(name);
      else {
        const period = alarm.periodInMinutes * 60_000;
        this.alarmsSet.set(name, { ...alarm, scheduledTime: alarm.scheduledTime + period * (Math.floor((now - alarm.scheduledTime) / period) + 1) });
      }
      this.events.onAlarm.emit({ name });
    }
    for (const timer of this.#timers.filter((t) => t.at <= this.steady())) {
      if (timer.every === null) this.#timers = this.#timers.filter((t) => t !== timer);
      else timer.at = this.steady() + timer.every;
      timer.work();
    }
    return due.map(([name]) => name);
  }

  /** Chrome stopping the worker: its memory, timers and listeners go, everything else stays. */
  killWorker(): void { this.#timers = []; Object.values(this.events).forEach((e) => { e.forget(); }); }
  restartBrowser(): void { this.killWorker(); this.session.kept = {}; }
}
