import type { Decide, Used } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { decide } from '@leftajar/rules';
import { vi } from 'vitest';
import type { Line } from '../../src/enforce/link.ts';
import type { Data } from '../../src/enforce/state.ts';
import { startEnforcing, type Enforcer } from '../../src/enforce/worker.ts';
import { FakeGuard } from './fake-guard.ts';
import { FakeChrome, type FakeTab } from './fake-chrome.ts';

export const homework = 'https://docs.google.com/document/d/castles/edit';
export const help = 'https://www.childline.org.uk/get-support/';
export const cloudgame = 'https://cloudgame.example/game/race';
export const video = 'https://www.youtube.com/watch?v=abc';
export const hamsters = 'https://hamsters.example/care';
export const start = Date.parse('2026-12-08T17:00:00Z');
export const { juniper, rowan } = exampleRules;

/** One laptop, with the real rules engine and a clock the test moves. It starts with a child's rules saved, cut off from home. */
export class Laptop {
  /** The real time. */
  time = start;
  /** How wrong this laptop's own clock is. */
  wrongBy = 0;
  /** Seconds that home may hold a check-in open. */
  hold = 0;
  readonly now = (): number => this.time + this.wrongBy;
  readonly guard = new FakeGuard(() => this.time);
  guardAddress: string | undefined;
  readonly chrome = new FakeChrome(this.now);
  line: () => Promise<Line | null> = async () => { throw new TypeError('Failed to fetch'); };
  decide: Decide = decide;
  /** Not joined, on an account whose limits are live. null: Chrome has not said. */
  mustJoin: () => Promise<boolean | null> = async () => false;
  messagesOn: () => Promise<boolean> = async () => false;
  helpLine: () => Promise<string | null> = async () => null;
  enforcer!: Enforcer;
  #steadyFrom = 0;
  constructor(saved: Partial<Data> = { rules: [juniper] }) {
    vi.stubGlobal('chrome', this.chrome.api);
    for (const [key, value] of Object.entries(saved)) this.chrome.local.kept['enforce.' + key] = structuredClone(value);
  }

  async boot(): Promise<this> {
    this.#steadyFrom = this.time;
    this.enforcer = startEnforcing({
      decide: (question) => this.decide(question), line: () => this.line(), mustJoin: () => this.mustJoin(), messagesOn: () => this.messagesOn(), helpLine: () => this.helpLine(), serverOffsetMs: async () => 0, guardSocket: this.guard.open, guardAddress: async () => this.guardAddress, now: this.now, steady: () => this.time - this.#steadyFrom, holdSeconds: this.hold,
    });
    await this.enforcer.settled();
    return this;
  }
  /** Time passing with the laptop awake: alarms fire when due. */
  async pass(seconds: number, { kill = false } = {}): Promise<void> {
    const end = this.now() + seconds * 1000;
    for (;;) {
      const [name, alarm] = [...this.chrome.alarms].filter(([, a]) => a.scheduledTime <= end).sort(([, a], [, b]) => a.scheduledTime - b.scheduledTime)[0] ?? [];
      if (!name || !alarm) break;
      this.time = Math.max(this.time, alarm.scheduledTime - this.wrongBy);
      if (alarm.periodInMinutes) alarm.scheduledTime += alarm.periodInMinutes * 60_000; else this.chrome.alarms.delete(name);
      if (kill) { this.chrome.killWorker(); await this.boot(); }
      this.chrome.events.onAlarm.emit({ name });
      await this.enforcer.settled();
    }
    this.time = Math.max(this.time, end - this.wrongBy);
    await this.look();
  }
  /** Something happened in the browser. */
  async look(): Promise<void> { this.chrome.events.onFocusChanged.emit(1); await this.enforcer.settled(); }
  /** Asleep: nothing runs, and on waking a missed alarm fires once. */
  async sleep(minutes: number): Promise<void> {
    this.time += minutes * 60_000;
    for (const a of this.chrome.alarms.values()) if (a.scheduledTime < this.now()) a.scheduledTime = this.now();
    await this.pass(0);
  }
  async act(what: object, tab?: FakeTab): Promise<unknown> {
    const reply = await this.chrome.send({ kind: 'leftajar-page', do: what }, tab);
    await this.enforcer.settled();
    if (reply === 'ignored') return reply;
    return reply.ok ? reply.value : 'Error: ' + reply.message;
  }
  get saved(): Data { return Object.fromEntries(Object.entries(this.chrome.local.kept).map(([k, v]) => [k.replace('enforce.', ''), v])) as unknown as Data; }
  /** Seconds counted here and not yet home. */
  get counted(): Record<string, number> {
    const sums: Record<string, number> = {};
    for (const m of this.saved.unsent ?? []) sums[m.as] = (sums[m.as] ?? 0) + m.seconds;
    for (const n of this.saved.notes ?? []) sums[n.as] = (sums[n.as] ?? 0) + Math.round(n.ms / 1000);
    return sums;
  }
}
export const told = (tab: FakeTab) => tab.page.heard.at(-1);
export const said = (tab: FakeTab): string[] => [...new Map(tab.page.heard.flatMap((h) => h.say ?? []).map((s) => [s.id, s.text])).values()];
/** Only this many minutes of fun are left today. */
export const leaving = (minutes: number, day = '2026-12-08'): Used[] => [{ day, funSeconds: (60 - minutes) * 60, trustSeconds: 0 }];
