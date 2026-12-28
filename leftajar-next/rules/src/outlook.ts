import { rulesFor, type Question, type Rules, type WhyShut } from '@leftajar-next/contract';
import { caseFor, openCase } from './case.ts';
import { dayAt, iso, ms } from './moments.ts';
import { decide } from './decide.ts';

// For showing and warning, not for blocking: these cost more than decide().

/** Far enough to see past a holiday week with no play. */
const daysAhead = 14;

/**
 * When an open page will shut if the child stays on it, and why. It speaks for homework too, where decide() gives no deadline:
 * a laptop that closes at 21:00 must say so beforehand, or half-typed work is lost. null: not before 04:00.
 */
export function stopsAt(question: Question): { at: string; why: WhyShut } | null {
  if (decide(question).askAgainAt === null) return null; // help, Chrome's own pages, or no rules
  const { house, now, said } = caseFor(question)!;
  const stop = house.nextStop(now, question.used, said);
  return stop && { at: iso(stop.at), why: stop.why };
}

/**
 * When a shut page will open by itself, for the "not open" page. null if it is open, or not in the next two weeks.
 * held: all the rules the laptop has, so that tomorrow's hours are tomorrow's.
 */
export function opensAt(question: Question, held: readonly Rules[] = question.rules ? [question.rules] : []): string | null {
  if (decide(question).shut === null) return null;
  const { rules } = question;
  const { said, now } = caseFor(question)!;
  let from = now;
  for (let i = 0; i <= daysAhead; i += 1) {
    const day = dayAt(from, rules!.timeZone);
    const house = openCase({ ...question, rules: (i === 0 ? null : rulesFor(held, day)) ?? rules! });
    if (i > 0 && house.at(from, question.used, said).shut === null) return iso(from);
    const edges = house.edges(from);
    // The last is the start of the next day, which has rules of its own.
    const opens = edges.slice(0, -1).find((m) => house.at(m, question.used, said).shut === null);
    if (opens !== undefined) return iso(opens);
    from = edges.at(-1)!;
  }
  return null;
}

/**
 * Seconds of fun hours still to come today, whatever is left in the pot. Fifteen more minutes ten minutes before closing is
 * ten: show a parent that before they give it.
 */
export function roomForFun({ rules, orders, now }: Pick<Question, 'rules' | 'orders' | 'now'>): number {
  if (!rules) return 0;
  const house = openCase({ rules, orders, url: 'https://play.invalid/' }); // .invalid never resolves
  const from = ms(now);
  const moments = [from, ...house.edges(from)];
  return Math.floor(moments.slice(0, -1).reduce((sum, m, i) => (house.hoursAt(m) === 'open' ? sum + moments[i + 1]! - m : sum), 0) / 1000);
}
