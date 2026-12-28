import {
  createClient, type Decide, type DecisionInput, type FetchHandler, type Grant, type Input, type OpenCategory, type Output, type ParentCommand, type PolicyDraft, type RouteName,
} from '@prototype/contract';
import type { Home } from './home.ts';
import { describe, Laptop, type Page, type State } from './laptop.ts';
import { Uplink } from './uplink.ts';
import { Wire, type Link } from './wire.ts';
import { localMoment, World } from './world.ts';

export type Check = { ok: boolean; label: string; detail: string };
const origin = 'http://home.invalid';
const untilTomorrow = 86_400_000;

/** What a script and the checks need from a laptop. The model in laptop.ts is one; the real extension in a pretend Chrome is another. */
export type LaptopUnderTest = Pick<Laptop, 'label' | 'lidOpen' | 'leisure' | 'openMs' | 'truth' | 'history' | 'front' | 'state' | 'stamp' | 'nextAt'> & {
  open: (page: Page) => void | Promise<void>;
  play: (page: Page | null) => void | Promise<void>;
  walkAway: () => void | Promise<void>;
  comeBack: () => void | Promise<void>;
  turnClock: (minutes: number) => void | Promise<void>;
  setLid: (open: boolean) => void | Promise<void>;
  tick: () => void | Promise<void>;
};
export type UplinkUnderTest = Pick<Uplink, 'dueAt' | 'ask' | 'sync'>;
/** A laptop and its connection, moved by a script. */
export type Machine = { laptop: LaptopUnderTest; uplink: UplinkUnderTest; link: Link; deviceId: string };
/** Sets a laptop up from a code, as a parent and then a laptop would. connect gives it the simulator's network. */
export type CreateMachine = (options: {
  world: World; decide: Decide; childName: string; name: string; code: string; connect: (label: string, link: () => Link) => FetchHandler;
}) => Promise<Machine>;

/** What a scenario is given: people, laptops, a clock to move, and somewhere to write down what should be true. */
export class Stage {
  readonly world: World;
  readonly wire: Wire;
  readonly machines: Machine[] = [];
  readonly checks: Check[] = [];
  /** What happened where the README gives no rule. Never a pass or a fail. */
  readonly observations: string[] = [];
  readonly #home: Home;
  readonly #decide: Decide;
  readonly #createMachine: CreateMachine;

  constructor(options: { world: World; home: Home; decide: Decide; createMachine?: CreateMachine }) {
    this.world = options.world;
    this.#home = options.home;
    this.#decide = options.decide;
    this.#createMachine = options.createMachine ?? modelMachine;
    this.wire = new Wire(options.world, options.home.fetch);
  }

  // ---------- Time ----------

  /** Runs until "2026-12-08 16:00", or "16:00" today, on the household's wall clock. Never backwards. */
  async at(when: string): Promise<void> {
    const target = this.moment(when);
    if (target < this.world.now) throw new Error(`The script goes back in time: ${when}`);
    for (;;) {
      const open = this.machines.filter((m) => m.laptop.lidOpen);
      const due = (m: Machine): number => Math.max(this.world.now, Math.min(m.laptop.nextAt(), m.uplink.dueAt));
      const next = Math.min(...open.map(due));
      if (next > target) break;
      const ready = open.filter((m) => due(m) === next);
      this.world.now = next;
      for (const m of ready) {
        await m.laptop.tick();
        if (m.uplink.dueAt <= next) await m.uplink.sync();
      }
    }
    this.world.now = target;
  }
  moment(when: string): number { return localMoment(when.includes(' ') ? when : `${this.world.localDate()} ${when}`, this.world.timeZone); }

  // ---------- Laptops ----------

  /** Enrols through the contract, as a parent and then a laptop would. */
  async enrol(childId: string, name: string): Promise<Machine> {
    const { code } = await this.parent('Alex', 'createEnrolmentCode', { childId });
    const { childName } = await this.parent('Alex', 'getPolicy', { childId });
    const machine = await this.#createMachine({
      world: this.world, decide: this.#decide, childName, name, code, connect: (label, link) => this.wire.connect(label, link),
    });
    this.machines.push(machine);
    return machine;
  }
  async openLid(m: Machine): Promise<void> { await m.laptop.setLid(true); await m.uplink.sync(); }
  async closeLid(m: Machine): Promise<void> { await m.laptop.setLid(false); await m.uplink.sync(); }
  setLink(m: Machine, link: Link): void { m.link = link; this.world.say(m.laptop.label, `network: ${link}`); }
  setServer(up: boolean): void { this.wire.serverUp = up; this.world.say('Server', up ? 'back up' : 'down'); }
  async askForTime(m: Machine, minutes: number): Promise<void> {
    this.world.say(m.laptop.label, `asks for ${minutes} more minutes`);
    m.uplink.ask({ kind: 'time', id: this.world.id('ask'), createdAt: m.laptop.stamp(), reason: null, minutes });
    await m.uplink.sync();
  }
  async askForSite(m: Machine, page: Page): Promise<void> {
    this.world.say(m.laptop.label, `asks for ${page.title}`);
    m.uplink.ask({ kind: 'site', id: this.world.id('ask'), createdAt: m.laptop.stamp(), reason: 'For school', url: page.url });
    await m.uplink.sync();
  }

  // ---------- Parents ----------

  /** Any parent call. Laptops with a held sync would hear of a change at once: here, a second later. */
  async parent<R extends RouteName>(name: string, route: R, input: Input<R>): Promise<Output<R>> {
    const token = await this.#home.parentToken(name);
    const answer = await createClient({ origin, token, fetch: this.wire.connect(name, () => 'up') })(route, input);
    if (!['overview', 'day', 'getPolicy'].includes(route)) {
      for (const m of this.machines) m.uplink.dueAt = Math.min(m.uplink.dueAt, this.world.now + 1000);
    }
    return answer;
  }
  async command(name: string, childId: string, body: ParentCommand, forMs = untilTomorrow): Promise<void> {
    this.world.say(name, body.type === 'grant' ? `gives ${childId} ${grantWords(body.grant)}` : `sends ${childId}: ${body.type}`);
    await this.parent(name, 'sendCommand', { childId, deviceId: null, expiresAt: this.world.instant(this.world.now + forMs), body });
  }
  give(name: string, childId: string, grant: Grant): Promise<void> { return this.command(name, childId, { type: 'grant', grant }); }
  moreTime(minutes: number): Grant {
    return { id: this.world.id('grant'), issuedAt: this.world.instant(), kind: 'time', localDate: this.world.localDate(), minutes };
  }
  openUntil(until: string): Grant {
    return { id: this.world.id('grant'), issuedAt: this.world.instant(), kind: 'hours', from: this.world.instant(), until: this.world.instant(this.moment(until)) };
  }
  siteUntil(domain: string, category: OpenCategory, until: string): Grant {
    return { ...this.openUntil(until), kind: 'site', match: { domain, path: null }, category } as Grant;
  }
  /** Answers the oldest open request. */
  async answer(name: string, answer: Pick<DecisionInput, 'grants' | 'addRule'>): Promise<void> {
    const [first] = (await this.parent(name, 'overview', {})).openRequests;
    if (!first) throw new Error('Nobody has asked for anything');
    const yes = answer.grants.length > 0 || answer.addRule !== null;
    this.world.say(name, `${yes ? 'says yes' : 'says no'} (${[...answer.grants.map(grantWords), ...(answer.addRule ? ['a new rule'] : [])].join(', ') || 'nothing given'})`);
    await this.parent(name, 'decide', { requestId: first.request.id, outcome: yes ? 'approved' : 'declined', note: null, ...answer });
  }
  async edit(name: string, childId: string, what: string, change: (draft: PolicyDraft) => PolicyDraft): Promise<void> {
    const { childId: _, childName, version, issuedAt, ...draft } = await this.parent(name, 'getPolicy', { childId });
    await this.parent(name, 'savePolicy', { childId, baseVersion: version, draft: change(draft) });
    this.world.say(name, `changes ${childName}'s policy: ${what}`);
  }

  // ---------- What should be true ----------

  check(label: string, ok: boolean, detail = ''): void {
    this.checks.push({ ok, label, detail });
    this.world.say(ok ? 'ok' : 'FAILED', label + (ok ? '' : `: ${detail}`));
  }
  equal(label: string, actual: unknown, expected: unknown): void {
    const [a, b] = [JSON.stringify(actual), JSON.stringify(expected)];
    this.check(label, a === b, `expected ${b}, got ${a}`);
  }
  near(label: string, actual: number, expected: number, within = 2): void {
    this.check(label, Math.abs(actual - expected) <= within, `expected ${expected} (give or take ${within}), got ${actual}`);
  }
  observe(text: string): void { this.observations.push(text); this.world.say('OBSERVED', text); }

  /** What is on the screen now. */
  sees(m: Machine, state: State, label: string): void {
    const seen = m.laptop.state();
    this.check(label, seen === state, `expected ${state}, got ${seen}; ${describe(m.laptop.front!)}`);
  }
  /** The page changed to this state at this time today. */
  turned(m: Machine, page: Page, state: State, when: string, within = 2): void {
    const today = this.world.localDate();
    const target = this.moment(when);
    const all = m.laptop.history.filter((h) => h.url === page.url && this.world.localDate(h.at) === today);
    const hit = all.some((h) => h.state === state && Math.abs(h.at - target) <= within * 1000);
    this.check(`${page.title} becomes "${state}" at ${when}`, hit, `that day: ${all.map((h) => `${this.world.clock(h.at)} ${h.state}`).join(', ') || 'never opened'}`);
  }
  /** What a parent is shown for a day, in minutes. */
  async dayShows(childId: string, localDate: string, minutes: { homework?: number; leisure?: number }, withinSeconds = 2): Promise<void> {
    const { seconds } = await this.parent('Alex', 'day', { childId, localDate });
    for (const kind of ['homework', 'leisure'] as const) {
      const wanted = minutes[kind];
      if (wanted !== undefined) this.near(`${childId} ${localDate}: parent sees ${wanted} min of ${kind}`, seconds[kind], wanted * 60, withinSeconds);
    }
  }
}

const modelMachine: CreateMachine = async ({ world, decide, name, code, connect }) => {
  const enrolled = await createClient({ origin, token: null, fetch: connect(`laptop ${name}`, () => 'up') })('enrol', { code, deviceName: name, extensionVersion: 'sim' });
  const laptop = new Laptop({ world, decide, policy: enrolled.policy, name });
  const machine: Machine = {
    laptop, link: 'up', deviceId: enrolled.deviceId,
    uplink: new Uplink(laptop, createClient({ origin, token: enrolled.token, fetch: connect(laptop.label, () => machine.link) })),
  };
  return machine;
};

const grantWords = (g: Grant): string => (g.kind === 'time' ? `${g.minutes} more minutes` : g.kind === 'hours' ? 'open hours for a while' : `${g.match.domain} as ${g.category} for a while`);
