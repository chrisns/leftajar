import * as z from 'zod';
import { localDate } from './primitives.ts';

// Until we merge there are two copies of zod, ours and 0.1's, and each must be told. See 0.1's primitives.ts.
z.config({ jitless: true });

/**
 * A day of play runs from 04:00 to 04:00 at home, so midnight on New Year's Eve hands out no new time.
 * 0.1's days of PICTURES turn at midnight. They stay apart: never look up one by the other's date.
 */
export const dayTurnsAt = '04:00';
/** At home, by the 24 hour clock. Nothing here is after midnight: a parent's "until" is a moment, and can be. */
export const ClockTime = z.string().regex(/^(0[4-9]|1\d|2[0-3]):[0-5]\d$/, 'Use a time from 04:00 to 23:59');

export const addDays = (date: string, days: number): string => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

const formatters = new Map<string, Intl.DateTimeFormat>();
/** The clock on the wall at home: "16:30". Never the laptop's own zone, which a child can change. */
export function clockAt(instant: string, timeZone: string): string {
  let formatter = formatters.get(timeZone);
  if (!formatter) formatters.set(timeZone, formatter = new Intl.DateTimeFormat('en-GB', { timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' }));
  return formatter.format(new Date(instant));
}
/** Which day's play time this moment belongs to. */
export function playDay(instant: string, timeZone: string): string {
  const date = localDate(instant, timeZone);
  return clockAt(instant, timeZone) < dayTurnsAt ? addDays(date, -1) : date;
}

/** A stretch of time: includes from, excludes to. */
export const forwards = (s: { from: string; to: string }): boolean => Date.parse(s.from) < Date.parse(s.to);
export const within = (s: { from: string; to: string }, at: string): boolean => Date.parse(s.from) <= Date.parse(at) && Date.parse(at) < Date.parse(s.to);
