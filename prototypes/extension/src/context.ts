import { isConfidential, localNow, type BlockReason, type EngineInput, type FetchHandler, type Policy, type Verdict } from '@prototype/contract';
import type { Engine } from './engine.ts';
import { Store } from './store.ts';
import type { Timers } from './timers.ts';
import { askInPerson, coverFor, type Cover } from './words.ts';

/** What a wait gives when it was cut short. */
export const late = Symbol('late');
/** A page that did not answer is asked again after this, in case we were never told that it came back. */
const askAgainMs = 60_000;

/** An address no rule can name, to ask what happens to everything else. .invalid never resolves (RFC 2606). */
export const unlisted = 'https://unlisted.invalid/';

export const newId = (): string => crypto.randomUUID();
export const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** What every part of the worker shares. */
export class Context {
  readonly store = new Store();
  readonly engine: Engine;
  readonly fetch: FetchHandler;
  /** The laptop's own clock, in milliseconds. */
  readonly now: () => number;
  /** Milliseconds since some moment, always forwards, whatever is done to the clock. */
  readonly steady: () => number;
  readonly timers: Timers;
  /** This worker's life. steady() from two lives cannot be compared. */
  readonly run = newId();
  /** The latest stop recorded in each tab. Lost with the worker: at worst one stop is listed twice. */
  readonly lastStop = new Map<number, string>();
  /** Tabs whose page is not answering, and when to try again by the steady clock. */
  readonly stuck = new Map<number, number>();
  /** What a blank tab was last found to hold. Memory only: it may be private. */
  readonly inside = new Map<number, string>();
  /** Asks for another look. The worker fills it in. */
  again: () => void = () => undefined;
  readonly #patienceMs: number;
  constructor(options: { engine: Engine; fetch: FetchHandler; now: () => number; steady: () => number; timers: Timers; patienceMs: number }) {
    this.#patienceMs = options.patienceMs;
    this.engine = options.engine;
    this.fetch = options.fetch;
    this.now = options.now;
    this.steady = options.steady;
    this.timers = options.timers;
  }

  /** Waits for Chrome, but not for ever. The work itself cannot be stopped. */
  async within<T>(work: Promise<T>, times = 1): Promise<T | typeof late> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<typeof late>((resolve) => { timer = setTimeout(() => { resolve(late); }, this.#patienceMs * times); });
    try { return await Promise.race([work, limit]); } finally { clearTimeout(timer); }
  }

  /**
   * Work on one page. A page showing alert(), or still on its way, answers nothing until that is over, and must not hold up
   * the rest. Work that is late must check inTime() before each step: what was decided then may not hold now.
   */
  async patiently<T>(tabId: number, work: (inTime: () => boolean) => Promise<T>): Promise<T | typeof late> {
    if ((this.stuck.get(tabId) ?? 0) > this.steady()) return late;
    let inTime = true;
    const running = work(() => inTime);
    const result = await this.within(running);
    if (result !== late) return result;
    inTime = false;
    const until = this.steady() + askAgainMs;
    this.stuck.set(tabId, until);
    const over = (): void => { if (this.stuck.get(tabId) === until) { this.stuck.delete(tabId); this.again(); } };
    running.then(over, over);
    return late;
  }

  /** Saves everything that changed. A full or failing disk is noted, and all of it is tried again next time. */
  async save(): Promise<void> {
    const why = await this.store.save();
    if (why !== null) this.problem('Could not save on this laptop: ' + why);
  }

  /** The pause in force now, if any. One that has run out is kept until the server's clock agrees. */
  lock(): { until: string | null; note: string | null } | null {
    const { lock } = this.store.data;
    return lock && (lock.until === null || Date.parse(lock.until) > this.time()) ? { until: lock.until, note: lock.note } : null;
  }

  /** Server-corrected time. */
  time(): number { return this.now() + this.store.data.clockOffsetMs; }
  stamp(): string { return new Date(this.time()).toISOString(); }
  today(policy: Policy): string { return localNow(this.stamp(), policy.timeZone).localDate; }

  /** Leisure used today, in seconds. */
  used(policy: Policy): { localDate: string; here: number; everywhere: number } {
    const { ledger, elsewhere } = this.store.data;
    const localDate = this.today(policy);
    const here = Math.min(86_400, Math.floor((ledger[localDate] ?? 0) / 1000));
    return { localDate, here, everywhere: Math.min(86_400, here + (elsewhere[localDate] ?? 0)) };
  }

  #question(policy: Policy, url: string, at: number): EngineInput {
    const { extraGrants, lock } = this.store.data;
    const { localDate, everywhere } = this.used(policy);
    return {
      policy, now: new Date(at).toISOString(), url, extraGrants, lock: lock && { until: lock.until }, leisureUsed: { localDate, seconds: everywhere },
    };
  }

  /** What the child reads over a stopped page. */
  cover(policy: Policy, url: string, reason: BlockReason): Cover {
    const note = this.store.data.lock?.note ?? null;
    const plain = coverFor(reason, this.judge(policy, url).category, note);
    const text = reason === 'locked' && note ? null : this.outlook(policy, url)?.text;
    return text ? { ...plain, body: plain.body.endsWith(askInPerson) ? text + ' ' + askInPerson : text } : plain;
  }
  outlook(policy: Policy, url: string): { text: string; playableSecondsToday: number } | null {
    try { return this.engine.outlook?.(this.#question(policy, url, this.time())) ?? null; } catch (error) {
      this.problem('The engine had no words: ' + messageOf(error)); // only words: enforcing does not depend on it
      return null;
    }
  }

  /** The engine's verdict, at some other moment if asked. A confidential page never depends on the engine. */
  judge(policy: Policy, url: string, at = this.time()): Verdict {
    const ask = (address: string): Verdict => this.engine.decide(this.#question(policy, address, at));
    if (!isConfidential(policy, url)) return ask(url);
    return { ...ask(unlisted), outcome: 'allow', category: 'confidential', reason: null, charged: false, recheckAt: null };
  }

  /** Tells the child, now and in the popup's list. */
  async tell(text: string, options: { id?: string; quiet?: boolean; keep?: boolean } = {}): Promise<void> {
    if (options.keep !== false) this.store.data.notices = [...this.store.data.notices, { at: this.stamp(), text }].slice(-20);
    try {
      // One with the same id that is still up would only have its words changed, and on ChromeOS nothing would pop up.
      if (options.id) await chrome.notifications.clear(options.id);
      await chrome.notifications.create(options.id ?? newId(), {
        type: 'basic', iconUrl: chrome.runtime.getURL('icon.png'), title: 'Leftajar', message: text, silent: options.quiet ?? false,
      });
    } catch (error) {
      this.problem('A notification could not be shown: ' + messageOf(error)); // must never get in the way of enforcing
    }
  }

  /** Nothing fails silently: it is in the popup until 20 newer things have gone wrong. */
  problem(what: string): void {
    const { problems } = this.store.data;
    if (problems.at(-1)?.what === what) problems.pop();
    this.store.data.problems = [...problems, { at: this.stamp(), what }].slice(-20);
  }
}
