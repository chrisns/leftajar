import {
  isConfidential, localNow, OpenCategory, reportableUrl,
  type ActivitySpan, type BlockedVisit, type BlockReason, type Decide, type EngineInput, type Grant, type LeisureUsed,
  type Policy, type Tab, type Verdict,
} from '@prototype/contract';
import type { World } from './world.ts';

export type Page = { url: string; title: string };
export type State = 'allow' | BlockReason;
type Held = { page: Page; verdict: Verdict; input: EngineInput };
type OpenSpan = Omit<ActivitySpan, 'endedAt' | 'activeSeconds'> & { ms: number };
export type Minutes = { homework: number; always: number; leisure: number };

const minute = 60_000;
const longestSpanMs = 5 * minute;

/**
 * A model of the extension, written from the README: what is in front, what is playing, who pays for each second.
 * It trusts the engine for every verdict and asks again only when told to, so a late recheckAt shows up as a fault.
 */
export class Laptop {
  readonly label: string;
  readonly childId: string;
  readonly world: World;
  readonly #decide: Decide;

  // Kept over a restart.
  policy: Policy;
  /** Milliseconds by local day. Separate from the upload queue, and by day so that a clock that jumps loses nothing. */
  readonly leisure = new Map<string, number>();
  elsewhere: LeisureUsed | null = null;
  lock: { until: string | null } | null = null;
  extraGrants: Grant[] = [];
  readonly spans: ActivitySpan[] = [];
  readonly blocked: BlockedVisit[] = [];
  /** Added to the device clock to get server time. Learned at each sync. */
  correctionMs = 0;

  // What the child is doing.
  lidOpen = false;
  front: Held | null = null;
  playing: Held | null = null;
  idle = false;
  /** How far the device clock is from the truth. The laptop cannot see this. */
  clockErrorMs = 0;

  // For the checks, not for the laptop: true time, whatever its clock says.
  readonly history: { at: number; url: string; state: State }[] = [];
  readonly truth = new Map<string, Minutes>();
  openMs = 0;

  readonly #tabIds = new Map<string, number>();
  #settledAt = 0;
  #day: string;
  #span: OpenSpan | null = null;

  constructor(options: { world: World; decide: Decide; policy: Policy; name: string }) {
    this.world = options.world;
    this.#decide = options.decide;
    this.policy = options.policy;
    this.childId = options.policy.childId;
    this.label = `${options.policy.childName}/${options.name}`;
    this.#settledAt = this.world.now;
    this.#day = this.today();
  }

  deviceNow(): number { return this.world.now + this.clockErrorMs; }
  now(): number { return this.deviceNow() + this.correctionMs; }
  stamp(): string { return new Date(this.now()).toISOString(); }
  today(): string { return localNow(this.stamp(), this.policy.timeZone).localDate; }
  get locked(): boolean { return this.lock !== null && (this.lock.until === null || this.now() < Date.parse(this.lock.until)); }
  leisureHere(localDate = this.today()): LeisureUsed {
    return { localDate, seconds: Math.min(86_400, Math.floor((this.leisure.get(localDate) ?? 0) / 1000)) };
  }

  // ---------- The child ----------

  open(page: Page): void { this.#act(() => { this.front = this.#hold(page); this.idle = false; }); }
  /** Sound from another tab, or from the one in front. null stops it. */
  play(page: Page | null): void { this.#act(() => { this.playing = page && this.#hold(page); }); }
  walkAway(): void { this.#act(() => { this.idle = true; }); this.world.say(this.label, 'nobody at the keyboard'); }
  comeBack(): void { this.#act(() => { this.idle = false; }); this.world.say(this.label, 'back at the keyboard'); }
  turnClock(minutes: number): void {
    this.world.say(this.label, `device clock moved by ${minutes} minutes`);
    this.#act(() => { this.closeSpan(); this.clockErrorMs += minutes * minute; });
  }
  setLid(open: boolean): void {
    this.#act(() => { this.lidOpen = open; this.front = null; this.playing = null; this.idle = false; this.closeSpan(); });
    this.world.say(this.label, open ? 'lid opened' : 'lid closed');
  }
  /** What the child sees now. */
  state(): State {
    if (!this.front) throw new Error(`${this.label} has nothing open`);
    return this.front.verdict.reason ?? 'allow';
  }

  // ---------- Enforcement ----------

  /** When something is due without the child or the server doing anything. */
  nextAt(): number {
    const next = (Math.floor(this.world.now / minute) + 1) * minute;
    const rechecks = [this.front, this.playing].flatMap((h) => (h?.verdict.recheckAt ? [this.#recheckAt(h)] : []));
    return Math.min(next, ...rechecks);
  }
  #recheckAt(held: Held): number {
    const at = Date.parse(held.verdict.recheckAt!) - this.clockErrorMs - this.correctionMs;
    return Math.max(at, Date.parse(held.input.now) - this.clockErrorMs - this.correctionMs + 1000);
  }

  /** Counts time up to now, checks the engine's promises, then asks it again. */
  tick(): void {
    this.settle();
    for (const held of [this.front, this.playing]) if (held) this.#audit(held);
    this.refresh();
  }

  refresh(): void {
    if (this.playing) {
      const was = this.playing;
      this.playing = this.#hold(was.page);
      if (this.playing.verdict.outcome === 'block') {
        this.world.say(this.label, `${short(was.page)} stops playing: ${this.playing.verdict.reason}`);
        this.history.push({ at: this.world.now, url: was.page.url, state: this.playing.verdict.reason ?? 'allow' });
        this.playing = null;
      }
    }
    if (this.front) this.#show(this.#hold(this.front.page));
  }

  /** Gives the time since the last call to whatever was in use. Call before anything changes. */
  settle(): void {
    const ms = this.world.now - this.#settledAt;
    const day = this.#day;
    const trueDay = this.world.localDate(this.#settledAt);
    this.#settledAt = this.world.now;
    this.#day = this.today();
    if (!this.lidOpen || ms === 0) return;
    this.openMs += ms;
    const counted = this.#counted();
    if (counted?.verdict.charged) this.leisure.set(day, (this.leisure.get(day) ?? 0) + ms);
    this.#record(counted, day, trueDay, ms);
  }

  /** After the correction or the policy changes, the day may be a different one. */
  redate(): void { this.#day = this.today(); }

  closeSpan(): void {
    const span = this.#span;
    this.#span = null;
    if (!span || span.ms < 1000) return;
    const { ms, ...rest } = span;
    this.spans.push({ ...rest, endedAt: new Date(Date.parse(span.startedAt) + ms).toISOString(), activeSeconds: Math.floor(ms / 1000) });
  }

  /** What a parent may be told is open. null hides browser pages, help sites and stopped pages alike. */
  visibleTab(): Tab | null { return this.front?.verdict.outcome === 'allow' ? this.#tab(this.front.page) : null; }

  /** The leisure rule: the tab in use pays if it is leisure, else a leisure tab playing sound, else the tab in use. */
  #counted(): Held | null {
    const front = !this.idle && this.front?.verdict.outcome === 'allow' ? this.front : null;
    if (front?.verdict.category === 'leisure') return front;
    return this.playing?.verdict.category === 'leisure' ? this.playing : front;
  }

  #record(counted: Held | null, localDate: string, trueDay: string, ms: number): void {
    const tab = counted && this.#tab(counted.page);
    if (!counted || !tab) { this.closeSpan(); return; }
    const parsed = OpenCategory.safeParse(counted.verdict.category);
    if (!parsed.success) { this.world.fault('allowed a page in a category that is never open', describe(counted)); return; }
    const category = parsed.data;
    const total = this.truth.get(trueDay) ?? { homework: 0, always: 0, leisure: 0 };
    total[category] += ms / minute;
    this.truth.set(trueDay, total);
    const same = this.#span && this.#span.tab.url === tab.url && this.#span.category === category && this.#span.localDate === localDate;
    if (!same) {
      this.closeSpan();
      this.#span = { id: this.world.id('span'), tab, category, localDate, startedAt: new Date(this.now() - ms).toISOString(), ms: 0 };
    }
    this.#span!.ms += ms;
    if (this.#span!.ms >= longestSpanMs) this.closeSpan();
  }

  #act(change: () => void): void {
    this.settle();
    const before = this.front;
    change();
    this.redate();
    const after = this.front;
    if (after && after !== before) { this.front = null; this.#show(after); }
    this.refresh();
  }

  #show(held: Held): void {
    const before = this.front;
    const state: State = held.verdict.reason ?? 'allow';
    this.front = held;
    const opened = before?.page.url !== held.page.url;
    if (!opened && (before.verdict.reason ?? 'allow') === state) return;
    this.history.push({ at: this.world.now, url: held.page.url, state });
    const words = state === 'allow' ? `allowed, ${held.verdict.category}` : `stopped, ${state}`;
    this.world.say(this.label, `${opened ? 'opens' : 'still on'} ${short(held.page)}: ${words}`);
    const tab = this.#tab(held.page);
    if (held.verdict.reason && tab) {
      this.blocked.push({ id: this.world.id('stop'), at: this.stamp(), localDate: this.today(), tab, reason: held.verdict.reason });
    }
  }

  #hold(page: Page): Held {
    const here = this.leisureHere();
    const elsewhere = this.elsewhere?.localDate === here.localDate ? this.elsewhere.seconds : 0;
    const input: EngineInput = {
      policy: this.policy, now: this.stamp(), url: page.url, extraGrants: this.extraGrants, lock: this.lock,
      leisureUsed: { localDate: here.localDate, seconds: Math.min(86_400, here.seconds + elsewhere) },
    };
    const held = { page, input, verdict: this.#ask(input) };
    const { outcome, reason, recheckAt } = held.verdict;
    if ((outcome === 'block') !== (reason !== null)) this.world.fault('outcome and reason disagree', describe(held));
    if (recheckAt !== null && !(Date.parse(recheckAt) > this.now())) this.world.fault('recheckAt is not in the future', describe(held));
    return held;
  }

  #ask(input: EngineInput): Verdict {
    try { return this.#decide(input); } catch (cause) {
      throw new Error(`The engine threw "${String(cause)}" when ${asked(input)}`, { cause });
    }
  }

  /** The engine said this answer would hold until recheckAt. Early is legal, late is not. */
  #audit(held: Held): void {
    const { recheckAt } = held.verdict;
    if (recheckAt !== null && Date.parse(recheckAt) <= this.now()) return;
    const fresh = this.#hold(held.page);
    const key = ({ verdict: v }: Held): string => [v.outcome, v.category, v.reason, v.charged].join();
    if (key(fresh) !== key(held)) this.world.fault('recheckAt was too late', `${describe(held)} but by now ${JSON.stringify(fresh.verdict)}`);
  }

  #tab(page: Page): Tab | null {
    const url = reportableUrl(page.url);
    if (url === null || isConfidential(this.policy, page.url)) return null;
    if (!this.#tabIds.has(page.url)) this.#tabIds.set(page.url, this.#tabIds.size + 1);
    return { tabId: this.#tabIds.get(page.url)!, url, title: page.title };
  }
}

const short = (page: Page): string => page.title;

/** Enough to repeat the question by hand. The policy is named, not printed. */
function asked({ policy, ...rest }: EngineInput): string {
  return `asked ${JSON.stringify({ policy: `${policy.childName} v${policy.version}`, grants: policy.grants, ...rest })}`;
}
export const describe = ({ input, verdict }: { input: EngineInput; verdict: Verdict }): string =>
  `${asked(input)} answered ${JSON.stringify(verdict)}`;
