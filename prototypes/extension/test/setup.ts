import {
  ApiError, createFetchHandler, exampleHousehold, Policy, type ActivitySpan, type BlockedVisit, type Command, type Decide, type Handlers, type Input,
  type LeisureUsed, type PolicyDraft,
} from '@prototype/contract';
import { vi } from 'vitest';
import type { View, Why } from '../src/messages.ts';
import { startWorker, type Worker } from '../src/worker.ts';
import { FakeChrome } from './fake-chrome.ts';
import { plainDecide } from './plain-engine.ts';

/** ENGINE=@prototype/engine-a runs the same tests over a real engine. */
const chosen = process.env['ENGINE'];
const testDecide: Decide = chosen ? (await import(chosen) as { decide: Decide }).decide : plainDecide;

export const juniper = exampleHousehold.policies[0]!;
export const game = 'https://scratch.mit.edu/projects/1';
export const homework = 'https://docs.google.com/document/d/1/edit';
export const help = 'https://www.childline.org.uk/get-support/';

/** Just enough of a server, in process, over the real contract. It answers at once: holding is the browser test's job. */
export class FakeServer {
  policy: Policy = juniper;
  commands: Command[] = [];
  elsewhereSeconds = 0;
  online = true;
  codes = new Set(['ABCDEFGH']);
  token = 'test-token-'.padEnd(40, 'x');
  refuseSpan: (span: ActivitySpan) => boolean = () => false;
  clockAheadMs = 0;
  syncs: Input<'sync'>[] = [];
  spans: ActivitySpan[] = [];
  blocked: BlockedVisit[] = [];
  asks: Input<'askParent'>[] = [];
  pictures: Input<'uploadScreenshot'>[] = [];
  /** Every body that left the laptop, as text. */
  sent: string[] = [];
  readonly now: () => number;
  constructor(now: () => number) { this.now = now; }

  time(): string { return new Date(this.now() + this.clockAheadMs).toISOString(); }
  command(body: Command['body'], id: string, more: Partial<Command> = {}): void {
    this.commands.push({ id, issuedAt: this.time(), expiresAt: new Date(Date.parse(this.time()) + 600_000).toISOString(), body, ...more });
  }
  change(draft: Partial<PolicyDraft>): void { this.policy = Policy.parse({ ...this.policy, ...draft, version: this.policy.version + 1 }); }

  readonly fetch = async (request: Request): Promise<Response> => {
    if (!this.online) throw new TypeError('Failed to fetch');
    this.sent.push(await request.clone().text());
    return this.#handle(request);
  };
  readonly #handle = createFetchHandler({
    identify: async (token) => (token === this.token ? { kind: 'device', deviceId: 'laptop', childId: this.policy.childId } : null),
    onInternalError: (error) => { throw error; },
    handlers: {
      enrol: async ({ code }) => {
        if (!this.codes.delete(code)) throw new ApiError('not-found', 'That code does not work');
        return { deviceId: 'laptop', token: this.token, policy: this.policy };
      },
      sync: async (input) => {
        this.syncs.push(input);
        this.commands = this.commands.filter((c) => !input.acks.some((a) => a.commandId === c.id));
        const leisureElsewhere: LeisureUsed = { localDate: input.leisureHere.localDate, seconds: this.elsewhereSeconds };
        return { serverTime: this.time(), policy: input.policyVersion === this.policy.version ? null : this.policy, commands: this.commands, leisureElsewhere };
      },
      reportActivity: async ({ spans, blocked }) => {
        if (spans.some(this.refuseSpan)) throw new ApiError('bad-request', 'Malformed span');
        this.spans.push(...spans);
        this.blocked.push(...blocked);
        return {};
      },
      askParent: async (request) => { this.asks.push(request); return {}; },
      uploadScreenshot: async (picture) => { this.pictures.push(picture); return {}; },
      myDay: async ({ localDate }) => ({ childId: this.policy.childId, localDate, seconds: { homework: 0, always: 0, leisure: 0 }, spans: this.spans, blocked: this.blocked, screenshots: [] }),
    } satisfies Partial<Handlers> as unknown as Handlers, // a parent call would throw, and be seen
  });
}

export class Laptop {
  /** Tuesday in term, 17:00: leisure hours, 60 minutes allowed. */
  at = Date.parse('2026-12-08T17:00:00Z');
  readonly now = (): number => this.at;
  /** How far the child has moved this laptop's clock. The steady clock does not notice. */
  movedMs = 0;
  moveClock(minutes: number): void { this.at += minutes * 60_000; this.movedMs += minutes * 60_000; }
  readonly chrome = new FakeChrome();
  readonly server = new FakeServer(() => this.at);
  worker!: Worker;

  readonly steady = (): number => this.at - this.movedMs;

  constructor() {
    vi.stubGlobal('chrome', this.chrome.api);
    this.chrome.clock = this.now;
    this.chrome.steady = this.steady;
  }
  boot(decide = testDecide): void {
    this.chrome.reloading = false;
    this.worker = startWorker({ engine: { decide }, fetch: (r) => this.server.fetch(r), now: this.now, steady: this.steady, timers: this.chrome.timers, patienceMs: 20 });
  }
  async enrolled(): Promise<this> {
    this.boot();
    await this.chrome.ask({ kind: 'enrol', origin: 'https://home.example', code: 'abcd-efgh', deviceName: 'Kitchen' });
    await this.quiet();
    return this;
  }
  /** Waits until nothing is left to do, network included. */
  async quiet(): Promise<void> {
    for (let i = 0; i < 6; i += 1) { await this.worker.settled(); await new Promise((r) => { setImmediate(r); }); }
    if (this.chrome.reloading) { this.boot(); await this.quiet(); }
  }
  /** Time passing as it really does: whatever Chrome and the worker's own timers would set off, when they would. */
  async pass(minutes: number, options: { killEachTick?: boolean } = {}): Promise<void> {
    for (const end = this.at + Math.round(minutes * 60_000); this.at < end;) {
      if (options.killEachTick) { this.chrome.killWorker(); this.boot(); await this.worker.settled(); }
      const stop = Math.min(end, this.at + 30_000);
      while (this.at + this.chrome.nextIn() <= stop) {
        this.at += this.chrome.nextIn();
        this.chrome.ring();
        await this.quiet();
      }
      this.at = stop;
    }
  }
  async visit(url: string): Promise<number> { const id = this.chrome.open(url); await this.quiet(); return id; }
  /** Something makes the worker look and sync now, whatever the alarms are doing. */
  async sync(): Promise<void> { this.chrome.events.onAlarm.emit({ name: 'tick' }); await this.quiet(); }
  async view(): Promise<Extract<View, { enrolled: true }>> {
    const view = await this.chrome.ask({ kind: 'view' }) as View;
    if (!view.enrolled) throw new Error('Not enrolled');
    return view;
  }
  async left(): Promise<number> { return (await this.view()).leisure.leftSeconds; }
  why(tab: number, url: string | null = null): Promise<Why> {
    return this.chrome.ask({ kind: 'why', url }, { tab, page: 'chrome-extension://fake/blocked.html' }) as Promise<Why>;
  }
  saved<T>(key: string): T { return this.chrome.local.kept[key] as T; }
}
