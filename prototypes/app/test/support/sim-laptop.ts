import type { ActivitySpan, ChildRequest, EngineInput, Verdict } from '@prototype/contract';
import { Unreachable, type CreateMachine, type Machine, type World } from '@prototype/sim';
import type { Engine } from '@prototype/extension';
import { createEngine } from '../../src/engine/index.ts';
import { strays } from './chromes.ts';
import { Laptop } from './laptop.ts';

type SimLaptop = Machine['laptop'];
type Page = Parameters<SimLaptop['open']>[0];
type State = ReturnType<SimLaptop['state']>;
type Minutes = { homework: number; always: number; leisure: number };
type Judged = { input: EngineInput; verdict: Verdict };
const heartbeatMs = 25_000;
const tickMs = 30_000;
const minute = 60_000;

/** Lets the simulator's scripts move the real extension worker instead of the simulator's own model of a laptop. */
class ExtensionLaptop implements SimLaptop {
  readonly label: string;
  readonly real: Laptop;
  readonly #world: World;
  readonly #engine: Engine;
  readonly #judged = new Map<string, Judged>();
  lidOpen = false;
  openMs = 0;
  readonly truth: SimLaptop['truth'] = new Map<string, Minutes>();
  readonly history: SimLaptop['history'] = [];
  #front: { page: Page; tab: number } | null = null;
  #playing: { page: Page; tab: number } | null = null;
  #idle = false;
  #state: State = 'allow';
  #playingStopped = false;
  #since: number;

  constructor(options: { label: string; name: string; world: World; decide: Engine['decide']; fetch: (request: Request) => Promise<Response> }) {
    this.label = options.label;
    this.#world = options.world;
    this.#since = options.world.now;
    const engine: Engine = {
      ...createEngine(),
      // Remembers the answers about this moment. The extension also asks about later ones, to give warnings.
      decide: (input) => {
        const verdict = options.decide(input);
        if (input.now === this.stamp()) this.#judged.set(input.url, { input, verdict });
        return verdict;
      },
    };
    this.#engine = engine;
    this.real = new Laptop({ name: options.name, now: () => options.world.now, server: options.fetch, engine });
  }

  get #now(): number { return this.#world.now; }
  stamp(): string { return new Date(this.#now + this.real.clockErrorMs + (this.real.saved<number | undefined>('clockOffsetMs') ?? 0)).toISOString(); }
  get leisure(): Map<string, number> { return new Map(Object.entries(this.real.saved<Record<string, number> | undefined>('ledger') ?? {})); }
  get front(): SimLaptop['front'] {
    const page = this.#front?.page;
    if (!page) return null;
    const judged = this.#judged.get(page.url);
    if (judged) return { page, ...judged };
    // The extension opens help sites without asking the engine, so ask here for the script to look at.
    const input: EngineInput = {
      policy: this.real.saved('policy'), now: this.stamp(), url: page.url, extraGrants: [], lock: null, leisureUsed: { localDate: this.stamp().slice(0, 10), seconds: 0 },
    };
    return { page, input, verdict: this.#engine.decide(input) };
  }
  state(): State {
    if (!this.#front) throw new Error(this.label + ' has nothing open');
    return this.#state;
  }

  // ---------- The child ----------
  open(page: Page): Promise<void> {
    return this.#act(async () => {
      this.#idle = false;
      this.real.chrome.idleState = 'active';
      if (this.#front) { await this.real.use(this.#front.tab); await this.real.go(this.#front.tab, page.url); }
      const tab = this.#front?.tab ?? await this.real.visit(page.url);
      const same = this.#front?.page.url === page.url;
      this.#front = { page, tab };
      this.real.chrome.tab(tab).title = page.title;
      if (!same) { this.#state = await this.#seen(); this.#note(page, this.#state, 'opens'); }
    });
  }
  play(page: Page | null): Promise<void> {
    return this.#act(async () => {
      const { chrome } = this.real;
      if (this.#playing) await this.real.inside(() => chrome.api.tabs.remove(this.#playing!.tab));
      this.#playing = null;
      if (page) {
        const tab = this.real.inside(() => chrome.open(page.url, { audible: true, title: page.title }));
        this.#playing = { page, tab };
        this.#playingStopped = false;
        if (this.#front) await this.real.use(this.#front.tab);
      }
      await this.real.quiet();
    });
  }
  async walkAway(): Promise<void> { await this.#setIdle(true); this.#world.say(this.label, 'nobody at the keyboard'); }
  async comeBack(): Promise<void> { await this.#setIdle(false); this.#world.say(this.label, 'back at the keyboard'); }
  #setIdle(idle: boolean): Promise<void> {
    return this.#act(async () => {
      this.#idle = idle;
      this.real.chrome.idleState = idle ? 'idle' : 'active';
      this.real.inside(() => { this.real.chrome.events.onStateChanged.emit(this.real.chrome.idleState); });
      await this.real.quiet();
    });
  }
  /** Nothing tells the extension. It has to notice. */
  async turnClock(minutes: number): Promise<void> {
    await this.#act(async () => undefined);
    this.real.clockErrorMs += minutes * minute;
    this.#world.say(this.label, `device clock moved by ${minutes} minutes`);
    await this.tick();
  }
  setLid(open: boolean): Promise<void> {
    return this.#act(async () => {
      this.#front = null;
      this.#playing = null;
      this.#idle = false;
      this.real.inside(() => { for (const { id } of this.real.chrome.tabsOpen) void this.real.chrome.api.tabs.remove(id); });
      this.real.chrome.idleState = open ? 'active' : 'locked';
      this.lidOpen = open;
      await this.real.quiet();
      this.#world.say(this.label, open ? 'lid opened' : 'lid closed');
    });
  }

  // ---------- Time ----------
  nextAt(): number { return Math.min((Math.floor(this.#now / tickMs) + 1) * tickMs, Math.max(this.#now, this.real.deadline ?? Infinity)); }
  tick(): Promise<void> {
    return this.#act(async () => {
      const { deadline } = this.real;
      if (deadline !== null && deadline <= this.#now) await this.real.ringDeadline();
      if (this.#now % tickMs === 0 || deadline === null || deadline > this.#now) await this.real.tick();
    });
  }

  /** Books the true time since last time, does the thing, then writes down what the child now sees. */
  async #act(work: () => Promise<void>): Promise<void> {
    this.#book();
    await work();
    await this.look();
    const [fault] = [...this.real.faults, ...strays.map((s) => s.message)];
    if (fault) throw new Error(this.label + ', the worker caught and saved: ' + fault);
  }
  async look(): Promise<void> {
    if (this.#playing && !this.#playingStopped) {
      const stopped = this.real.screen(this.#playing.tab);
      if (stopped !== 'open') { this.#playingStopped = true; this.history.push({ at: this.#now, url: this.#playing.page.url, state: this.#judged.get(this.#playing.page.url)?.verdict.reason ?? 'allow' }); }
    }
    if (!this.#front) return;
    const seen = await this.#seen();
    if (seen === this.#state) return;
    this.#state = seen;
    this.#note(this.#front.page, seen, 'still on');
  }
  #note(page: Page, state: State, how: string): void {
    this.history.push({ at: this.#now, url: page.url, state });
    this.#world.say(this.label, `${how} ${page.title}: ${state === 'allow' ? 'open' : 'stopped, ' + state}`);
  }
  async #seen(): Promise<State> {
    const { tab, page } = this.#front!;
    const screen = this.real.screen(tab);
    if (screen === 'open') return 'allow';
    if (screen !== 'stopped') return screen as State;
    const { cover } = await this.real.why(tab, page.url);
    if (!cover) throw new Error(`${this.label}: Chrome's rules stop ${page.url} but the extension says it is open`);
    return cover.reason;
  }
  #book(): void {
    const ms = this.#now - this.#since;
    const day = this.#world.localDate(this.#since);
    this.#since = this.#now;
    if (!this.lidOpen || ms === 0) return;
    this.openMs += ms;
    const used = (held: { page: Page } | null, stopped: boolean): Verdict['category'] | null =>
      (held && !stopped ? this.#judged.get(held.page.url)?.verdict.category ?? null : null);
    const front = this.#idle ? null : used(this.#front, this.#state !== 'allow');
    const category = front === 'leisure' ? front : used(this.#playing, this.#playingStopped) === 'leisure' ? 'leisure' : front;
    if (category !== 'homework' && category !== 'always' && category !== 'leisure') return;
    const total = this.truth.get(day) ?? { homework: 0, always: 0, leisure: 0 };
    total[category satisfies ActivitySpan['category']] += ms / minute;
    this.truth.set(day, total);
  }
}

/** The scenarios cut the network on purpose, and the worker says so each time. Anything else is news. */
export const outOfReach = (error: unknown): boolean => error instanceof Unreachable || (error instanceof Error && error.message === 'Failed to fetch');

export const extensionMachine: CreateMachine = async ({ world, decide, childName, name, code, connect }) => {
  const label = `${childName}/${name}`;
  const laptop: ExtensionLaptop = new ExtensionLaptop({ label, name, world, decide, fetch: (request) => network(request) });
  const asks: ChildRequest[] = [];
  const machine: Machine = {
    laptop, link: 'up', deviceId: '',
    uplink: {
      dueAt: 0,
      ask: (request) => { asks.push(request); },
      async sync() {
        this.dueAt = world.now + heartbeatMs;
        for (const ask of asks.splice(0)) {
          if (ask.kind === 'time') await laptop.real.askForTime(ask.minutes, ask.reason);
          else await laptop.real.askForSite(ask.url, ask.reason);
        }
        await laptop.real.tick();
        await laptop.look();
      },
    },
  };
  const network = connect(label, () => machine.link);
  await laptop.real.setUp(code);
  machine.deviceId = laptop.real.saved<{ deviceId: string }>('enrolment').deviceId;
  return machine;
};
