import { addDays, planFor, playDay, pot, rulesFor, type Correction, type Order, type Rules, type Used } from '@leftajar/contract';
import { roomForFun } from './outlook.ts';

type Now = { /** All that are held: tomorrow may have its own. */ rules: readonly Rules[]; orders: readonly Order[]; used: Used | null; now: string };
export type Landing = { day: string; minutes: number; /** Never carried further. Tell the parent before they press. */ letGo: number };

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
  const usual = (day: string): number => { const r = rulesFor(rules, day); return r ? planFor(r, day).funMinutes : 0; };

  /** A day with some play, given by hand or usual. Not already promised to minutes still in the pot, and not swallowed by an overspend on two laptops apart. A minute over is ordinary. */
  const fitsToday = (r: Rules): boolean => {
    const { funLeft, funSeconds } = pot(r, today, orders, used);
    const over = used?.day === today ? used.funSeconds - funSeconds : 0;
    return funSeconds > 0 && over <= 60 && roomForFun({ rules: r, orders, now }) - funLeft >= minutes * 60;
  };
  if (way === 'give-back') {
    if (todays && fitsToday(todays)) return { day: today, minutes, letGo: 0 };
    for (let i = 1; i <= 14; i += 1) if (usual(addDays(today, i)) > 0) return { day: addDays(today, i), minutes, letGo: 0 };
    return null;
  }

  const day = addDays(today, 1);
  if (!todays?.mayTakeMinutes || !rulesFor(rules, day)?.mayTakeMinutes) return null;
  const once = [...new Map(orders.map((o) => [o.id, o.what])).values()];
  const taken = once.reduce((sum, w) => (w.kind === 'correct' && w.day === day && w.minutes < 0 ? sum - w.minutes : sum), 0);
  const fits = Math.min(minutes, Math.max(0, Math.floor(usual(day) / 2) - taken));
  return fits > 0 ? { day, minutes: fits, letGo: minutes - fits } : null;
}

/** What laptops are sent once a parent has made it. */
export const orderFrom = ({ id, way, minutes, day }: Correction): Order['what'] =>
  ({ kind: 'correct', day, minutes: way === 'take' ? -minutes : minutes, correctionId: id });
