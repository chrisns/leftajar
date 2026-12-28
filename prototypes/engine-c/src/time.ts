import { localNow } from '@prototype/contract';

export const MINUTE = 60_000;

/** A moment as a number. Throws on nonsense: an unreadable lock must not quietly count as no lock. */
export function ms(instant: string): number {
  const value = Date.parse(instant);
  if (Number.isNaN(value)) throw new Error('Not a moment in time: ' + instant);
  return value;
}

export const iso = (value: number): string => new Date(value).toISOString();

export const startOfMinute = (value: number): number => Math.floor(value / MINUTE) * MINUTE;

/** Includes "from", excludes "until". */
export const isLive = (span: { from: string; until: string }, at: number): boolean => ms(span.from) <= at && at < ms(span.until);

export const dayOf = (instant: string, timeZone: string): string => localNow(instant, timeZone).localDate;

/** The calendar date after this one. Works on the date alone, so clock changes cannot upset it. */
export const dayAfter = (localDate: string): string => iso(ms(localDate + 'T12:00:00Z') + 24 * 60 * MINUTE).slice(0, 10);
