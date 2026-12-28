import { addDays, clockAt, dayTurnsAt, localDate, playDay } from '@leftajar-next/contract';

export const MINUTE = 60_000;

/** A moment as a number. Throws on nonsense: a stop that cannot be read must not quietly count as no stop. */
export function ms(instant: string): number {
  const value = Date.parse(instant);
  if (Number.isNaN(value)) throw new Error('Not a moment in time: ' + instant);
  return value;
}
export const iso = (value: number): string => new Date(value).toISOString();
export const startOfMinute = (value: number): number => Math.floor(value / MINUTE) * MINUTE;

/** The clock at home, as text that sorts in the order of a day of PLAY: a quarter to one at night is "24:45", after "23:59". */
export function playClock(at: number, timeZone: string): string {
  const clock = clockAt(iso(at), timeZone);
  return clock < dayTurnsAt ? String(Number(clock.slice(0, 2)) + 24) + clock.slice(2) : clock;
}

/** How far the clock at home is ahead of UTC just then. */
const ahead = (at: number, timeZone: string): number =>
  ms(`${localDate(iso(at), timeZone)}T${clockAt(iso(at), timeZone)}:00Z`) - startOfMinute(at);

/** When the clock at home shows this time on this date. If the clocks change just then, a moment next to it. */
export function momentOf(date: string, clock: string, timeZone: string): number {
  const wall = ms(`${date}T${clock}:00Z`);
  return wall - ahead(wall - ahead(wall, timeZone), timeZone);
}

/** Every moment in a stretch at which the clock at home shows one of these times, and the one when the clocks change. */
export function momentsIn(from: number, to: number, date: string, clocks: readonly string[], timeZone: string): number[] {
  const offsets = [...new Set([ahead(from, timeZone), ahead(to, timeZone)])];
  const moments = clocks.flatMap((clock) => offsets.map((offset) => ms(`${date}T${clock}:00Z`) - offset));
  if (offsets.length === 1) return moments;
  let [low, high] = [startOfMinute(from), startOfMinute(to)];
  while (high - low > MINUTE) {
    const middle = startOfMinute((low + high) / 2);
    if (ahead(middle, timeZone) === offsets[0]) low = middle; else high = middle;
  }
  return [...moments, high];
}

/** When this day of play ends: 04:00 the next morning. */
export const endOfDay = (day: string, timeZone: string): number => momentOf(addDays(day, 1), dayTurnsAt, timeZone);
export const dayAt = (at: number, timeZone: string): string => playDay(iso(at), timeZone);
