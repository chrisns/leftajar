import { localNow, weekdays, type Weekday } from '@prototype/contract';

export const STEP = 15;
export const DAY = 1440;

export const toMinutes = (clock: string): number => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const pad = (n: number): string => String(n).padStart(2, '0');
export const toClock = (minutes: number): string => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
/** For people: 24:00 reads as midnight. */
export const sayClock = (minutes: number): string => (minutes === DAY ? 'midnight' : toClock(minutes));

export function sayDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

const dayNumber = (localDate: string): number => Date.parse(localDate + 'T00:00:00Z') / 86_400_000;
export const addDays = (localDate: string, days: number): string =>
  new Date((dayNumber(localDate) + days) * 86_400_000).toISOString().slice(0, 10);
export const weekdayOf = (localDate: string): Weekday => weekdays[(((dayNumber(localDate) + 3) % 7) + 7) % 7]!;
export const sayDate = (localDate: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(localDate + 'T12:00:00Z'));

export const minutesInto = (instant: string, timeZone: string): number => toMinutes(localNow(instant, timeZone).time);
export const toInstant = (ms: number): string => new Date(ms).toISOString();

/** The moment a wall clock in that zone shows this many minutes after midnight. 1440 is the next midnight. */
export function instantAt(localDate: string, minutes: number, timeZone: string): string {
  const wanted = dayNumber(localDate) * 86_400_000 + minutes * 60_000;
  let guess = wanted;
  // Two passes settle a zone offset, including on the day the clocks change.
  for (let i = 0; i < 2; i++) {
    const seen = localNow(toInstant(guess), timeZone);
    guess += wanted - (dayNumber(seen.localDate) * 86_400_000 + toMinutes(seen.time) * 60_000);
  }
  return toInstant(guess);
}
