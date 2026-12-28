import { localNow, type Weekday } from '@prototype/contract';

const minute = 60_000;
export const minutesOf = (clock: string): number => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
export const iso = (ms: number): string => new Date(ms).toISOString();

/** The moment a wall-clock time falls on the same local day as now. */
export function onToday(now: string, clock: string, timeZone: string): number {
  const start = Math.floor(Date.parse(now) / minute) * minute;
  const today = localNow(now, timeZone);
  const guess = start + (minutesOf(clock) - minutesOf(today.time)) * minute;
  // On the two days a year when the clocks change, the guess can be an hour out.
  const wanted = clock === '24:00' ? '00:00' : clock;
  for (const shift of [0, -60, 60]) {
    if (localNow(iso(guess + shift * minute), timeZone).time === wanted) return guess + shift * minute;
  }
  return guess;
}
export const endOfDay = (now: string, timeZone: string): number => onToday(now, '24:00', timeZone);

export const clockTime = (moment: string | number, timeZone: string): string =>
  localNow(typeof moment === 'number' ? iso(moment) : moment, timeZone).time;

/** 5640 seconds is "1 h 34 min". Rounds down, as a child's remaining time should. */
export function duration(seconds: number): string {
  if (seconds > 0 && seconds < 60) return 'under 1 min';
  const total = Math.floor(seconds / 60);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours ? hours + ' h' : '', rest || !hours ? rest + ' min' : ''].filter(Boolean).join(' ');
}

const noon = (localDate: string): number => Date.parse(localDate + 'T12:00:00Z');
export const addDays = (localDate: string, days: number): string => iso(noon(localDate) + days * 86_400_000).slice(0, 10);
export const weekdayOf = (localDate: string): Weekday => localNow(iso(noon(localDate)), 'UTC').weekday;
/** "Today", "Yesterday" or "Saturday 19 December". */
export const sayDay = (localDate: string, today: string): string =>
  localDate === today ? 'Today' : localDate === addDays(today, -1) ? 'Yesterday' : `${dayName(weekdayOf(localDate))} ${shortDate(localDate)}`;

const weekdayNames = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
export const dayName = (day: keyof typeof weekdayNames): string => weekdayNames[day];
export const shortDate = (localDate: string): string =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(localDate + 'T12:00:00Z'));
