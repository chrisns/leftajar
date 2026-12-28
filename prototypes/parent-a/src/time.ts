import { localNow } from '@prototype/contract';

export const minute = 60_000;
export const iso = (ms: number): string => new Date(ms).toISOString();

/** The moment a wall clock shows this time on this day. 24:00 is the next midnight. */
export function instantAt(localDate: string, time: string, timeZone: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const wanted = Date.parse(localDate + 'T00:00:00Z') + (hours * 60 + minutes) * minute;
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const shown = localNow(iso(guess), timeZone);
    guess += wanted - Date.parse(`${shown.localDate}T${shown.time}:00Z`);
  }
  return guess;
}

export const addDays = (localDate: string, days: number): string =>
  iso(Date.parse(localDate + 'T12:00:00Z') + days * 1440 * minute).slice(0, 10);

export const clockTime = (ms: number, timeZone: string): string => localNow(iso(ms), timeZone).time;

export const dayName = (localDate: string): string =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
    .format(new Date(localDate + 'T12:00:00Z')).replace(',', '');

export function duration(seconds: number): string {
  const total = Math.floor(seconds / 60);
  if (total === 0) return seconds > 0 ? 'under a minute' : '0 min';
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours ? `${hours} h` : '', rest ? `${rest} min` : ''].filter(Boolean).join(' ');
}
