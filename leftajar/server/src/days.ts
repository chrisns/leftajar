import { localDate } from '@leftajar/contract';
import { dayMs } from './core.ts';

export type Span = { from: number; to: number };

/** Midnight to midnight in the household: 23 or 25 hours when the clocks change. */
export function dayBounds(date: string, timeZone: string): Span {
  return { from: startOf(date, timeZone), to: startOf(addDays(date, 1), timeZone) };
}
export const addDays = (date: string, days: number): string => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);

/**
 * A time as the page shows it, such as 2026-12-08T17:05. first and last differ only in the hour that happens twice in
 * autumn. null if it is not a time, or is in the hour that never happens in spring.
 */
export function hourMinuteBounds(text: string, timeZone: string): { first: number; last: number } | null {
  const asIfUtc = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(text) ? Date.parse(text + 'Z') : NaN;
  if (Number.isNaN(asIfUtc)) return null;
  // Sweden writes times as 2026-12-08 17:05.
  const shown = new Intl.DateTimeFormat('sv-SE', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const quarterHours = Array.from({ length: 2 * 14 * 4 + 1 }, (_, i) => asIfUtc + (i - 14 * 4) * 15 * 60_000);
  const found = quarterHours.filter((at) => shown.format(at) === text.replace('T', ' '));
  return found.length === 0 ? null : { first: found[0]!, last: found.at(-1)! };
}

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
