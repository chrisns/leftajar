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

const HALF_DAY = 12 * 60 * MINUTE;
/** The wall clock read as if it were UTC, less the moment itself. */
function offset(at: number, timeZone: string): number {
  const { localDate, time } = localNow(iso(at), timeZone);
  return ms(`${localDate}T${time}:00Z`) - startOfMinute(at);
}

/**
 * Every moment on this date when these wall-clock times come round, and any moment the clocks change.
 * A time that happens twice gives both. One that is skipped is covered by the change itself.
 */
export function momentsOn(localDate: string, times: readonly string[], timeZone: string): number[] {
  const noon = ms(localDate + 'T12:00:00Z');
  const before = noon - offset(noon, timeZone) - 2 * HALF_DAY;
  const after = noon - offset(noon, timeZone) + 2 * HALF_DAY;
  const offsets = new Set([offset(before, timeZone), offset(after, timeZone)]);
  const wanted = times.map((time) => (time === '24:00' ? ms(dayAfter(localDate) + 'T00:00:00Z') : ms(`${localDate}T${time}:00Z`)));
  const moments = wanted.flatMap((wall) => [...offsets].map((o) => wall - o));
  return offsets.size === 1 ? moments : [...moments, clockChange(before, after, timeZone)];
}
function clockChange(from: number, to: number, timeZone: string): number {
  const old = offset(from, timeZone);
  let [low, high] = [startOfMinute(from), startOfMinute(to)];
  while (high - low > MINUTE) {
    const middle = startOfMinute((low + high) / 2);
    if (offset(middle, timeZone) === old) low = middle; else high = middle;
  }
  return high;
}
