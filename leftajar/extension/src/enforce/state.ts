import { AppId, AppRule, Ask, AskAnswer, Claim, CodeSetting, Counted, Id, Instant, Order, OrderAnswer, readable, Rules, SiteRule, Used } from '@leftajar/contract';
import type { Clock, Note, Told } from '@leftajar/rules';
import * as z from 'zod';
type ReadOrder = import('@leftajar/contract').Order;
import { plain } from './small.ts';

z.config({ jitless: true });

/** A button that has been pressed. What is not in `claim` stays on the laptop. */
export const Claimed = z.object({
  claim: Claim,
  /** null covers every page that could be either. */
  page: z.object({ key: z.string(), url: z.string() }).nullable(),
  lastUsed: z.number(), funMs: z.number(), unsent: z.boolean(),
});
export type Claimed = z.infer<typeof Claimed>;
const Asked = z.object({ ask: Ask, unsent: z.boolean(), answer: AskAnswer.nullable() });
export type Asked = z.infer<typeof Asked>;
const News = z.object({ id: z.string(), at: z.number(), text: z.string(), said: z.boolean() });

/** One bad item costs itself and not the list. */
const list = <T extends z.ZodType>(item: T) => z.array(z.unknown()).catch([]).transform((all) => all.flatMap((one): z.output<T>[] => { const p = item.safeParse(one); return p.success ? [p.data] : []; }));
const Millis = z.number().finite();
const Shape = z.object({
  /** Whose laptop this is. Everything below belongs to it. */
  deviceId: Id.nullable().catch(null),
  /** Google says a grown-up must join this laptop, and nobody has. Fun is shut until then. */
  unjoined: z.boolean().catch(false),
  rules: list(Rules),
  rulesRefused: z.string().nullable().catch(null),
  /** So bad rules are not fetched again every minute. */
  refusedVersion: Millis.catch(0),
  /** The version of us that refused them. The next one may well read them, so it tries once for itself. */
  refusedBy: z.string().catch(''),
  orders: list(Order).transform(readable),
  toAnswer: list(OrderAnswer), answered: list(z.string()),
  used: list(Used), notes: list(z.object({ at: Instant, as: Counted.shape.as, ms: Millis, claimId: Id.nullable() })),
  unsent: list(Counted),
  clock: z.object({ wall: Millis, steady: Millis, run: z.string(), offsetMs: Millis }).nullable().catch(null),
  /** What the time since the last look goes to. */
  inUse: z.object({ as: Counted.shape.as, claimId: Id.nullable() }).nullable().catch(null),
  told: z.object({ day: z.string(), points: z.record(z.string(), z.array(z.number())) }).nullable().catch(null),
  /** One-time codes, for when home is out of reach. The secret never leaves the worker: see codes.ts. */
  codes: CodeSetting.nullable().catch(null),
  /** The step of the newest code taken. No code from then or before is ever taken again, whatever the clock says. */
  lastStep: Millis.catch(0),
  /** Wrong codes in a row, and how long until the next may be tried. Below zero is how long it has been quiet since. */
  tries: z.object({ wrong: Millis, waitMs: Millis }).catch({ wrong: 0, waitMs: 0 }),
  /** What codes gave. Laid beside `orders`, which home replaces each time, until home has told it back to us. */
  given: list(z.object({ order: Order, sent: z.boolean() })).transform((all) => all.filter((g): g is { order: ReadOrder; sent: boolean } => g.order.what !== null)),
  claims: list(Claimed), asks: list(Asked), news: list(News),
  /** Has the child been told, on a page in front of them, that messages are on? Nothing is copied before that. */
  messagesTold: z.boolean().catch(false),
  /** And that some Android apps are pictured? None is before that. */
  appPicturesTold: z.boolean().catch(false),
  /** Give-backs the child has been told of, for as long as home still sends them. */
  gaveBack: list(z.string()),
  /** Tabs we made silent, so that we give their sound back and nobody else's. */
  muted: list(z.number()),
  /** A page that may finish though its time has gone, and until when. Kept, so that the worker stopping does not take it away. */
  grace: z.object({ tab: z.number(), url: z.string(), until: Millis }).nullable().catch(null),
  /** Sites a parent opened as something other than play. An order goes when it is over, and the child's work may still be there. */
  work: list(z.object({ id: Id, domain: z.string(), path: z.string().nullable(), until: Millis })),
  /** The code this laptop's guard app showed. It belongs to the laptop and not to the child. null: none has been joined, and then nothing here is asked about apps. */
  guardKey: z.string().nullable().catch(null),
  /** A parent has turned the guard off, and home may not have heard yet. */
  guardOff: z.boolean().catch(false),
  guardVersion: z.string().nullable().catch(null),
  /** It runs, but has lost a permission. */
  guardBlind: z.boolean().catch(false),
  /** How long the laptop has been in use with no guard that works. */
  guardAway: Millis.catch(0),
  guardApps: list(AppRule.pick({ app: true, name: true })),
  /** The apps in use at the last look, and seconds of each by day of play. */
  inApps: list(AppId), appUse: list(z.object({ day: z.string(), app: AppId, seconds: Millis })),
  /** For a grown-up mending this. Never says which page. */
  trouble: z.string().nullable().catch(null),
});
/** Every order in force: home's, and what codes gave here that home has not told back yet. */
export const allOrders = ({ orders, given }: Pick<Data, 'orders' | 'given'>): Data['orders'] => [...orders, ...given.flatMap(({ order }) => (orders.some((o) => o.id === order.id) ? [] : [order]))];
export type Data = Omit<z.infer<typeof Shape>, 'told'> & { clock: Clock | null; notes: Note[]; told: Told | null };
const prefix = 'enforce.';
/** In session storage, which is memory: what the disk had no room for. It outlives the worker, and goes when Chrome or the extension restarts. */
const unsaved = prefix + 'unsaved';
type Raw = Record<string, unknown>;

async function stored(): Promise<Raw> {
  const all: Raw = await chrome.storage.local.get(null);
  return Object.fromEntries(Object.entries(all).filter(([key]) => key.startsWith(prefix)).map(([key, value]) => [key.slice(prefix.length), value]));
}
const parse = (raw: Raw): Data => Shape.parse(Object.fromEntries(Object.keys(Shape.shape).map((key) => [key, raw[key]])));

/** Beside ../state.ts and never in its way: every key begins "enforce.". Our own pages load one too, and must never save it. */
export class State {
  data: Data;
  /** There are rules and we cannot read them. Not the same as having none: fun shuts. */
  broken: boolean;
  /** What could still be read of the family's list, so homework stays open meanwhile. */
  salvaged: SiteRule[];
  /** What the disk holds, and never what it refused, or that would not be tried again. */
  #written: Raw;
  /** Session storage holds something that the disk does not. */
  #owed: boolean;
  private constructor(disk: Raw, owed: Raw | undefined) {
    const raw = { ...disk, ...owed };
    this.data = parse(raw);
    const held = Array.isArray(raw['rules']) ? raw['rules'] as unknown[] : raw['rules'] === undefined ? [] : [raw['rules']];
    this.broken = held.length > 0 && this.data.rules.length < held.length;
    this.salvaged = this.broken ? held.flatMap((r) => list(SiteRule).parse((r as Raw | null)?.['sites'])) : [];
    // Half of them is worse than none: the other half may be the newer.
    if (this.broken) this.data.rules = [];
    this.#written = disk;
    this.#owed = owed !== undefined;
  }
  static load = async (): Promise<State> => new State(await stored(), (await chrome.storage.session.get(unsaved))[unsaved] as Raw | undefined);

  /**
   * All that changed, in one write: minutes are never gone from one place before they are in the other.
   * A full disk must not stop the counting, a parent's "stop" or a page for homework, so then it is kept in memory until there is room.
   */
  async save(): Promise<void> {
    const changed = Object.entries(this.data).filter(([key, value]) => !(key === 'rules' && this.broken) && JSON.stringify(value) !== JSON.stringify(this.#written[key]));
    if (changed.length === 0 && !this.#owed) return;
    const copy = structuredClone(Object.fromEntries(changed)) as Raw;
    try { await chrome.storage.local.set(Object.fromEntries(Object.entries(copy).map(([key, value]) => [prefix + key, value]))); } catch (error) {
      this.data.trouble = 'The limits could not be saved. The laptop may be full: ' + plain(error);
      await chrome.storage.session.set({ [unsaved]: copy });
      this.#owed = true;
      return;
    }
    this.#written = { ...this.#written, ...copy };
    if (this.#owed) await chrome.storage.session.remove(unsaved);
    this.#owed = false;
  }
  /** Is the disk behind what we hold? Then a restart would forget it. */
  get unsaved(): boolean { return this.#owed; }
  believe(rules: Rules[]): void { this.data.rules = rules; this.broken = false; this.salvaged = []; }
  /** Another child's laptop now. Nothing of the last one's may be shown, obeyed or sent. The time is nobody's, so it stays. */
  forget(deviceId: string | null): void {
    // So does the list of tabs we made silent, or they would stay silent for the next child.
    this.data = { ...parse({}), deviceId, clock: this.data.clock, muted: this.data.muted, guardKey: this.data.guardKey, guardOff: this.data.guardOff, guardVersion: this.data.guardVersion, guardBlind: this.data.guardBlind, guardAway: this.data.guardAway, guardApps: this.data.guardApps };
    this.broken = false;
    this.salvaged = [];
  }
}
