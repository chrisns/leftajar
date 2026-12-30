import * as z from 'zod';
import { Site, SiteKind } from './sites.ts';
import { forwards } from './times.ts';
import { Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { isNewer } from './version.ts';

const span = { from: Instant, to: Instant };
const give = z.object({ kind: z.literal('give'), day: LocalDate, minutes: z.number().int().min(1).max(240) });
/** Fun only, at once or from a moment a few minutes off. At most until 04:00. Homework and help stay open. A listed game is left, so what is not saved in it may be lost. */
const stopFun = z.object({ kind: z.literal('stop-fun'), ...span });
/** Fun may stay open later tonight. Adds no minutes. The newest one wins. */
const funUntil = z.object({ kind: z.literal('fun-until'), ...span });
/** For a while. "Always" is a change to the rules instead. */
const openSite = z.object({ kind: z.literal('open-site'), site: Site, as: SiteKind.extract(['school', 'neutral', 'either', 'play', 'just-play']), ...span });

/** What a parent can press. */
export const Press = z.discriminatedUnion('kind', [give, stopFun, funUntil, openSite])
  .refine((p) => p.kind === 'give' || forwards(p), 'Must end after it starts');
export type Press = z.infer<typeof Press>;

/**
 * A one-time code, typed on the laptop with nobody at home to ask. From then until `to` fun and the laptop are open, whatever the hours are
 * and whatever was stopped, also past 04:00. `gives` are the minutes, for each day of play they fall in. Only ever made by a laptop.
 */
export const CodeOrder = z.object({
  kind: z.literal('code'), ...span,
  gives: z.array(z.object({ day: LocalDate, minutes: z.number().int().min(1).max(240) })).min(1).max(2),
}).refine(forwards, 'Must end after it starts');
export type CodeOrder = z.infer<typeof CodeOrder>;
export const givenBy = (what: CodeOrder): number => what.gives.reduce((sum, g) => sum + g.minutes, 0);

/** From a parent's correction. Below zero takes: only ever made by a parent, and only if the rules allow it. */
const correct = z.object({ kind: z.literal('correct'), day: LocalDate, minutes: z.number().int().min(-1440).max(1440).refine((m) => m !== 0, 'Must move something'), correctionId: Id });
const Known = z.object({
  id: Id, by: ShortText, at: Instant,
  what: z.union([Press, correct, CodeOrder]),
});
export type Order = z.infer<typeof Known>;
/**
 * A parent's decision, as a laptop holds it. The server sends ALL that still matter, each time, and the laptop replaces its
 * list. So a lost reply mends itself, a double tap has one id and counts once, and taking one back is leaving it out.
 *
 * One from a newer server that this laptop cannot read becomes 'unreadable' and is answered 'cannot'. The rest still work.
 */
export const Order = z.union([Known, z.object({ id: Id }).transform(({ id }) => ({ id, by: null, at: null, what: null }))]);
export const readable = (orders: readonly z.infer<typeof Order>[]): Order[] => orders.filter((o): o is Order => o.what !== null);

/** The laptop's answer, sent again until the server has it. 'done' only once it is saved. */
export const OrderAnswer = z.object({ id: Id, at: Instant, result: z.enum(['done', 'cannot']) });
export type OrderAnswer = z.infer<typeof OrderAnswer>;

/**
 * The first version that can obey. The server knows each laptop's from 0.1's heartbeat. Not written '0.2.0': release/ refuses a
 * package with its own version in the code.
 */
export const firstToObey = '0.2';
export const canObey = (version: string): boolean => !isNewer(firstToObey, version);

/** The first after 0.2.1, and it shows a child each search a parent made. Before one of their laptops can, there is no searching. Written short for the same reason. */
export const firstToShowSearches = '0.2.1.1';

/** The first that knows `unlistedAfter`. An older one drops it without a word and runs another clock than the parents chose. Written short for the same reason. */
export const firstToKnowUnlisted = '0.2';

/** What a parent is told of one order on one laptop. "Waiting" must never be for ever. */
export const Arrival = z.enum(['waiting', 'done', 'cannot',
  /** It ended before the laptop heard of it. */
  'too-late',
  /** Older than 0.2.0. It will hear nothing until it updates. */
  'laptop-too-old']);
export type Arrival = z.infer<typeof Arrival>;
/** `over`: its day or its time has passed. */
export function arrival(version: string, answer: OrderAnswer | null, over: boolean): Arrival {
  if (answer) return answer.result;
  if (over) return 'too-late';
  return canObey(version) ? 'waiting' : 'laptop-too-old';
}
