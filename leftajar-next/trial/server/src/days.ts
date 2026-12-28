import { localDate } from '@leftajar/contract';
import { dayMs } from './core.ts';

export type Span = { from: number; to: number };

/** Midnight to midnight in the household: 23 or 25 hours when the clocks change. */
export function dayBounds(date: string, timeZone: string): Span {
  return { from: startOf(date, timeZone), to: startOf(addDays(date, 1), timeZone) };
}
export const addDays = (date: string, days: number): string => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);

/** The first moment that is on this date. No zone is more than 14 hours from UTC. */
function startOf(date: string, timeZone: string): number {
  let before = Date.parse(date) - 15 * 3_600_000;
  let within = Date.parse(date) + 15 * 3_600_000;
  while (within - before > 1) {
    const middle = Math.floor((before + within) / 2);
    if (localDate(new Date(middle).toISOString(), timeZone) >= date) within = middle; else before = middle;
  }
  return within;
}
