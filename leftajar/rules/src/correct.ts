import { addDays, costOf, planFor, playDay, pot, rulesFor, type Correction, type Order, type Rules, type Used } from '@leftajar/contract';
import { roomForFun } from './outlook.ts';

type Now = { /** All that are held: tomorrow may have its own. */ rules: readonly Rules[]; orders: readonly Order[]; used: Used | null; now: string };
export type Landing = { day: string; minutes: number; /** Never carried further. Tell the parent before they press. */ letGo: number };

const usualOn = (rules: readonly Rules[], day: string): number => { const r = rulesFor(rules, day); return r ? planFor(r, day).funMinutes : 0; };
const nextWithPlay = (rules: readonly Rules[], today: string): string | null =>
  Array.from({ length: 14 }, (_, i) => addDays(today, i + 1)).find((day) => usualOn(rules, day) > 0) ?? null;
/** Minutes that can still be played today, on top of those left. None on a day with no play, unless a parent gave some, nor after an overspend on two laptops apart. A minute over is ordinary. */
function roomToday(r: Rules, today: string, { orders, used, now }: Omit<Now, 'rules'>): number {
  const { funLeft, funSeconds } = pot(r, today, orders, used);
  const over = used?.day === today ? costOf(r, used) - funSeconds : 0;
  return funSeconds > 0 && over <= 60 ? Math.max(0, Math.floor((roomForFun({ rules: r, orders, now }) - funLeft) / 60)) : 0;
}

/**
 * The day on which a correction does what the parent means. Offer this; whatIsWrongWithCorrection() has the last word.
 *
 * - Given back: today if all of it can still be played before fun closes, or else on the next day with any play. Never on a day
 *   the parents said has none.
 * - Taken: tomorrow, so the child knows from breakfast and no game stops in the middle. Never more than half of that day in all.
 *   The rest is let go, and with no play tomorrow all of it is.
 *
 * null: there is nowhere to put it.
 */
export function whereItLands(way: Correction['way'], minutes: number, { rules, orders, used, now }: Now): Landing | null {
  const first = rules[0];
  if (!first) return null;
  const today = playDay(now, first.timeZone);
  const todays = rulesFor(rules, today);
  const usual = (day: string): number => usualOn(rules, day);

  if (way === 'give-back') {
    if (todays && roomToday(todays, today, { orders, used, now }) >= minutes) return { day: today, minutes, letGo: 0 };
    const next = nextWithPlay(rules, today);
    return next === null ? null : { day: next, minutes, letGo: 0 };
  }

  const day = addDays(today, 1);
  if (!todays?.mayTakeMinutes || !rulesFor(rules, day)?.mayTakeMinutes) return null;
  const once = [...new Map(orders.map((o) => [o.id, o.what])).values()];
  const taken = once.reduce((sum, w) => (w.kind === 'correct' && w.day === day && w.minutes < 0 ? sum - w.minutes : sum), 0);
  const fits = Math.min(minutes, Math.max(0, Math.floor(usual(day) / 2) - taken));
  return fits > 0 ? { day, minutes: fits, letGo: minutes - fits } : null;
}

export type Split = { /** Can still be played today. */ today: number; later: { day: string; minutes: number } | null };
/**
 * Minutes given back, over today and the next day with any play, so that a parent reads both before they press. Today gets what still
 * fits before fun closes, after the fun time that is left; none after a big overspend, which would swallow it.
 * `used` is from before they are given back. With no day to come in two weeks, all of it is today's.
 */
export function splitLanding(minutes: number, { rules, orders, used, now }: Now): Split | null {
  const first = rules[0];
  if (!first) return null;
  const today = playDay(now, first.timeZone);
  const todays = rulesFor(rules, today);
  const fits = todays ? Math.min(minutes, roomToday(todays, today, { orders, used, now })) : 0;
  const day = nextWithPlay(rules, today);
  return fits === minutes || day === null ? { today: minutes, later: null } : { today: fits, later: { day, minutes: minutes - fits } };
}

/** What laptops are sent once a parent has made it. */
export const orderFrom = ({ id, way, minutes, day }: Correction): Order['what'] =>
  ({ kind: 'correct', day, minutes: way === 'take' ? -minutes : minutes, correctionId: id });
