import { setImmediate as turn } from 'node:timers/promises';
import type { FetchHandler } from '@prototype/contract';
import { startWorker, type Engine, type Worker } from '@prototype/extension';
import type { View, Why } from '../../../extension/src/messages.ts';
import { createEngine } from '../../src/engine/index.ts';
import { FakeChrome, withChrome } from './chromes.ts';

export const homeOrigin = 'https://home.test';
export type Link = 'up' | 'down' | 'replies-lost';
export type Sent = { route: string; body: string };

/** Only a line that is down, in the words of House and of the simulator. A server that answers and says no is a fault. */
const outOfReach = /^Could not reach the server: (Failed to fetch|No route to the server|The reply was lost)$/;

/** The real extension worker, in a pretend Chrome, talking to whatever server it is given. */
export class Laptop {
  readonly name: string;
  readonly chrome = new FakeChrome();
  /** True time, shared by the whole household. */
  readonly #trueNow: () => number;
  readonly #server: FetchHandler;
  readonly #engine: Engine;
  worker!: Worker;
  link: Link = 'up';
  /** How far this laptop's own clock is from the truth. */
  clockErrorMs = 0;
  /** How long it has slept. The steady clock stands still meanwhile, as performance.now() does on some systems. */
  sleptMs = 0;
  /** Off: replies come at once, so a test need not wait in real time. On: the server holds as it really does. */
  holding = false;
  readonly sent: Sent[] = [];
  /** Lets a test do something while a request is on its way. */
  during: (route: string) => Promise<void> = async () => undefined;
  /** An answer to give instead of asking the server. */
  refuse: (route: string) => Response | null = () => null;
  /** Faults the worker caught and saved, other than being out of reach. A test that expects none must look. */
  readonly faults = new Set<string>();
  #busy = 0;
  /** What the child wanted in each tab. The block page keeps it after the # in its own address. */
  readonly wanted = new Map<number, string>();

  constructor(options: { name: string; now: () => number; server: FetchHandler; engine?: Engine }) {
    this.name = options.name;
    this.#trueNow = options.now;
    this.#server = options.server;
    this.#engine = options.engine ?? createEngine();
    this.chrome.clock = this.#clock;
    this.chrome.steady = this.#steady;
  }
  readonly #clock = (): number => this.#trueNow() + this.clockErrorMs;
  readonly #steady = (): number => this.#trueNow() - this.sleptMs;

  readonly #fetch: FetchHandler = async (request) => {
    this.#busy += 1;
    try {
      if (this.link === 'down') throw new TypeError('Failed to fetch');
      const route = new URL(request.url).pathname.replace('/api/', '');
      let body = await request.text();
      this.sent.push({ route, body });
      await this.during(route);
      const refusal = this.refuse(route);
      if (refusal) return refusal;
      if (route === 'sync' && !this.holding) body = JSON.stringify({ ...JSON.parse(body) as object, waitSeconds: 0 });
      const answer = await this.#server(new Request(request.url, { method: request.method, headers: request.headers, body, signal: request.signal }));
      if ((this.link as Link) !== 'up') throw new TypeError('Failed to fetch');
      return answer;
    } finally { this.#busy -= 1; }
  };

  inside<T>(work: () => T): T { return withChrome(this.chrome, work); }
  boot(): void {
    this.chrome.reloading = false;
    this.inside(() => {
      this.worker = startWorker({ engine: this.#engine, fetch: this.#fetch, now: this.#clock, steady: this.#steady, timers: this.chrome.timers });
    });
  }
  async setUp(code: string): Promise<void> {
    this.boot();
    await this.inside(() => this.chrome.ask({ kind: 'enrol', origin: homeOrigin, code, deviceName: this.name }));
    await this.quiet();
  }
  /** Until nothing is queued and nothing is on the wire. Not for use while the server is holding. */
  async quiet(): Promise<void> {
    await this.#calm();
    this.#noteFaults();
    // Our block page asks again whenever something changes, and goes to the page once it may (blocked.ts).
    const showing = this.chrome.tabsOpen.find((t) => t.active && t.url.includes('blocked.html'));
    const first = [...this.chrome.renumbered].find(([, now]) => now === showing?.id)?.[0]; // before it was closed and opened again
    const url = showing && this.wanted.get(first ?? showing.id);
    if (!url || (await this.why(showing.id, url)).cover) return;
    this.inside(() => { this.chrome.go(showing.id, url); });
    await this.#calm();
    this.#noteFaults();
  }
  #noteFaults(): void {
    for (const { what } of this.saved<{ what: string }[] | undefined>('problems') ?? []) if (!outOfReach.test(what)) this.faults.add(what);
  }
  /** For a fault the test means to cause. Throws if it did not happen. */
  expectFault(what: string): void {
    if (!this.faults.delete(what)) throw new Error('Expected this fault: ' + what + '. Found: ' + [...this.faults].join(' | '));
  }
  async #calm(): Promise<void> {
    for (let calm = 0; calm < 2;) {
      await this.worker.settled();
      await turn();
      calm = this.#busy === 0 ? calm + 1 : 0;
      if (this.chrome.reloading) { this.boot(); calm = 0; } // it asked to be started again
    }
  }

  // ---------- The browser ----------
  /** Whatever is due, and the regular alarm even if it is not, unless Chrome's alarms are stuck because the clock was put back. */
  async tick(): Promise<void> {
    this.inside(() => { if (!this.chrome.ring().includes('tick') && !this.chrome.stalled) this.chrome.events.onAlarm.emit({ name: 'tick' }); });
    await this.quiet();
  }
  /** The true time when something that happens only once is due. */
  get deadline(): number | null {
    const wait = this.chrome.nextIn(true);
    return Number.isFinite(wait) ? this.#trueNow() + wait : null;
  }
  async ringDeadline(): Promise<void> { this.inside(() => { this.chrome.ring(); }); await this.quiet(); }
  /** Chrome does this whenever it likes. */
  async restartWorker(): Promise<void> { this.chrome.killWorker(); this.boot(); await this.quiet(); }

  // ---------- The child ----------
  async visit(url: string): Promise<number> {
    const id = this.inside(() => this.chrome.open(url));
    this.wanted.set(id, url);
    await this.quiet();
    return id;
  }
  async go(tab: number, url: string): Promise<void> {
    this.wanted.set(tab, url);
    this.inside(() => { this.chrome.go(tab, url); });
    await this.quiet();
  }
  async use(tab: number): Promise<void> { this.inside(() => { this.chrome.use(tab); }); await this.quiet(); }
  async view(): Promise<Extract<View, { enrolled: true }>> {
    const view = await this.inside(() => this.chrome.ask({ kind: 'view' })) as View;
    if (!view.enrolled) throw new Error(this.name + ' is not set up');
    return view;
  }
  async left(): Promise<number> { return (await this.view()).leisure.leftSeconds; }
  why(tab: number, url: string): Promise<Why> {
    return this.inside(() => this.chrome.ask({ kind: 'why', url }, { tab, page: 'chrome-extension://fake/blocked.html' })) as Promise<Why>;
  }
  async askForTime(minutes: number, reason: string | null = null): Promise<void> {
    await this.inside(() => this.chrome.ask({ kind: 'ask-time', minutes, reason }));
    await this.quiet();
  }
  async askForSite(url: string, reason: string | null = null): Promise<void> {
    await this.inside(() => this.chrome.ask({ kind: 'ask-site', url, reason }));
    await this.quiet();
  }
  /** What is on the screen: the page, a cover over it, or our own block page. */
  screen(tab: number): 'open' | string {
    const { url, cover } = this.chrome.tab(tab);
    if (url.includes('blocked.html')) return 'stopped';
    return cover?.kind === 'cover' ? cover.cover.reason : 'open';
  }
  saved<T>(key: string): T { return this.chrome.local.kept[key] as T; }
}
