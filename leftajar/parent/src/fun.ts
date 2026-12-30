import {
  addDays, clockAt, dayTurnsAt, localDate, planFor, playDay, pot, readable, rulesFor, within, withCodesCut,
  type ChildControl, type Order, type Pot, type Rules, type Used,
} from '@leftajar/contract';
import { decide, roomForFun } from '@leftajar/rules';

/** What both pages know of one child's time. The parent's comes from `control`, the child's from the laptop. */
export type Held = { /** The day of play now. */ day: string; rules: readonly Rules[]; orders: readonly Order[]; used: Used | null };
export const heldBy = (c: ChildControl): Held => ({ day: c.day, rules: c.rules, orders: readable(c.orders.map((o) => o.order)), used: c.used });

/** "19:00" on a day at home, as a moment. */
export function momentOf(date: string, clock: string, timeZone: string): string {
  const guess = Date.parse(`${date}T${clock}:00Z`);
  const ahead = (ms: number): number => {
    const at = new Date(ms).toISOString();
    return Date.parse(`${localDate(at, timeZone)}T${clockAt(at, timeZone)}:00Z`) - ms;
  };
  // Twice, for the day the clocks change.
  return new Date(guess - ahead(guess - ahead(guess))).toISOString();
}
export const endOfDay = (day: string, timeZone: string): string => momentOf(addDays(day, 1), dayTurnsAt, timeZone);

export type Fun = {
  now: 'stopped' | 'not-yet' | 'shut' | 'used-up' | 'open';
  pot: Pot; rules: Rules; plan: ReturnType<typeof planFor>;
  /** Clock times today, after any order that moves them. */
  opens: string; shuts: string;
  /** In force, or coming in a few minutes. `after`: a code read out later goes over it, and it goes on when the code ends, at `from`. */
  stop: { from: string; until: string; by: string; after: 'code' | null } | null;
  /** Seconds of fun hours still to come today, stops taken off. */
  room: number;
  /** Seconds that can really be used in them. 0 while fun is not open. */
  fits: number;
};
/** Never resolves, and is on no list. */
const aGame = 'https://play.invalid/';
/**
 * rules/ says whether a game would be open, so the card and the laptop cannot differ. The clock times are only for the words. null if no parent has ever saved rules, and then nothing is timed.
 * The minutes are pot()'s, so this cannot tell a different story from the laptop.
 */
export function funNow({ day, rules: held, orders: all, used }: Held, at: string): Fun | null {
  const orders = withCodesCut(all);
  const rules = rulesFor(held, day);
  if (!rules) return null;
  const plan = planFor(rules, day);
  const sum = pot(rules, day, orders, used);
  // Homework hours shut fun too. Hours that never open are a slip, and rules/ takes no notice of them.
  const { laptopOpens, laptopCloses } = plan;
  const slip = laptopOpens !== null && laptopCloses !== null && laptopCloses <= laptopOpens;
  const opens = momentOf(day, laptopOpens !== null && !slip && laptopOpens > plan.funOpens ? laptopOpens : plan.funOpens, rules.timeZone);
  const normally = momentOf(day, laptopCloses !== null && !slip && laptopCloses < plan.funCloses ? laptopCloses : plan.funCloses, rules.timeZone);
  // The newest that has begun today takes the place of those before it, even if it ends sooner.
  const longer = newest(orders, 'fun-until', (o) => Date.parse(o.what.from) <= Date.parse(at) && playDay(o.what.from, rules.timeZone) === day);
  // A code from a grown-up goes over the hours while it runs.
  const codes = ofKind(orders, 'code').filter((o) => within(o.what, at)).map((o) => o.what);
  const shuts = [normally, ...(longer ? [longer.what.to] : []), ...codes.map((c) => c.to)].reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a));
  // As rules/ has it: a code goes over a stop pressed before it. One pressed after it has cut it short, so it does not reach past that.
  const stops = ofKind(orders, 'stop-fun').filter((o) => Date.parse(o.what.to) > Date.parse(at)).flatMap(({ by, what }): NonNullable<Fun['stop']>[] => {
    const over = codes.map((c) => c.to).filter((to) => Date.parse(to) > Math.max(Date.parse(what.from), Date.parse(at))).sort((a, b) => Date.parse(b) - Date.parse(a))[0];
    if (over === undefined) return [{ from: what.from, until: what.to, by, after: null }];
    return Date.parse(over) < Date.parse(what.to) ? [{ from: over, until: what.to, by, after: 'code' }] : [];
  });
  const running = stops.filter((s) => Date.parse(s.from) <= Date.parse(at)).sort((a, b) => Date.parse(b.until) - Date.parse(a.until))[0];
  const stop = running ?? stops.sort((a, b) => Date.parse(a.from) - Date.parse(b.from))[0] ?? null;
  const { shut } = decide({ url: aGame, now: at, rules: { ...rules, unlisted: 'just-play' }, orders, used, claim: null });
  const room = roomForFun({ rules, orders, now: at });
  return {
    now: shut === null ? 'open' : shut === 'no-time-left' ? 'used-up' : running ? 'stopped' : Date.parse(at) < Date.parse(opens) ? 'not-yet' : 'shut',
    pot: sum, rules, plan, opens, shuts, room,
    stop,
    fits: shut === null ? Math.min(sum.funLeft, room) : 0,
  };
}
/** What there would be with this many minutes more. pot()'s sum: after more was used than allowed, not all of a gift is left to use. */
export function withMore({ day, rules: held, orders, used }: Held, fun: Fun, minutes: number, at: string): number {
  const gift: Order = { id: 'not-sent-yet', by: '?', at, what: { kind: 'give', day, minutes } };
  return pot(rulesFor(held, day) ?? fun.rules, day, [...orders, gift], used).funLeft;
}

/** What would be left if fun were stopped from then. The unused minutes of a code that is running go with it. */
export function keptAfter({ day, rules: held, orders, used }: Held, at: string, from: string): number {
  const rules = rulesFor(held, day);
  const stop: Order = { id: 'not-sent-yet', by: '?', at, what: { kind: 'stop-fun', from, to: endOfDay(day, rules?.timeZone ?? 'Europe/London') } };
  return rules ? pot(rules, day, [...orders, stop], used).funLeft : 0;
}

type Kind = Order['what']['kind'];
export type OrderOf<K extends Kind> = Order & { what: Extract<Order['what'], { kind: K }> };
export const ofKind = <K extends Kind>(orders: readonly Order[], kind: K): OrderOf<K>[] => orders.filter((o): o is OrderOf<K> => o.what.kind === kind);
const newest = <K extends Kind>(orders: readonly Order[], kind: K, fits: (o: OrderOf<K>) => boolean): OrderOf<K> | undefined =>
  ofKind(orders, kind).filter(fits).sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).at(-1);
