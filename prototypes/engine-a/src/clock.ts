import { weekdays, type Weekday } from '@prototype/contract';

/**
 * Wall-clock arithmetic in the policy's time zone, never the laptop's own.
 * Assumes a zone changes its offset at most once in a local day, and never steps back from after midnight to before it.
 */
export type Wall = { date: string; weekday: Weekday; time: string; offsetMs: number };
export type Day = { date: string; weekday: Weekday; start: number; end: number };

const HOUR = 3_600_000;
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let found = formatters.get(timeZone);
  if (!found) {
    found = new Intl.DateTimeFormat('en-GB', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    formatters.set(timeZone, found);
  }
  return found;
}

/** Milliseconds since 1970. Throws on nonsense, because comparing with NaN would quietly allow or block. */
export function parseInstant(instant: string): number {
  const ms = Date.parse(instant);
  if (Number.isNaN(ms)) throw new Error('Not a moment in time: ' + instant);
  return ms;
}
export const toInstant = (ms: number): string => new Date(ms).toISOString();

export function wallAt(ms: number, timeZone: string): Wall {
  const part: Record<string, string> = {};
  for (const { type, value } of formatter(timeZone).formatToParts(ms)) part[type] = value;
  const date = `${part.year}-${part.month}-${part.day}`;
  const time = `${part.hour}:${part.minute}`;
  const asUtc = Date.parse(`${date}T${time}:${part.second}Z`);
  return { date, weekday: weekdayOf(date), time, offsetMs: asUtc - Math.floor(ms / 1000) * 1000 };
}

const weekdayOf = (date: string): Weekday => weekdays[(new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7]!;

/** The first whole second in (low, high] where the test holds. It must not hold at low, and must stay true once true. */
function firstSecond(low: number, high: number, test: (ms: number) => boolean): number {
  while (high - low > 1000) {
    const middle = low + Math.floor((high - low) / 2000) * 1000;
    if (test(middle)) high = middle; else low = middle;
  }
  return high;
}

/** The last day looked up in each zone. Saves a search on nearly every call, and cannot change an answer. */
const lastDay = new Map<string, Day>();

/** The local day a moment falls in. 23 or 25 hours long when the clocks change. */
export function dayAt(ms: number, timeZone: string): Day {
  const known = lastDay.get(timeZone);
  if (known && known.start <= ms && ms < known.end) return known;
  const { date, weekday } = wallAt(ms, timeZone);
  const midnightUtc = Date.parse(date + 'T00:00:00Z');
  const start = firstSecond(midnightUtc - 15 * HOUR, midnightUtc + 15 * HOUR, (t) => wallAt(t, timeZone).date >= date);
  const end = firstSecond(start, start + 27 * HOUR, (t) => wallAt(t, timeZone).date > date);
  const day = { date, weekday, start, end };
  lastDay.set(timeZone, day);
  return day;
}

/**
 * Every moment in this day when the wall clock might show one of these times, or might jump over one.
 * Includes a few false alarms on days when the clocks change.
 */
export function momentsIn(day: Day, times: readonly string[], timeZone: string): number[] {
  const before = wallAt(day.start, timeZone).offsetMs;
  const after = wallAt(day.end - 1000, timeZone).offsetMs;
  const moments = times.filter((time) => time !== '24:00').flatMap((time) => {
    const asUtc = Date.parse(`${day.date}T${time}:00Z`);
    return before === after ? [asUtc - before] : [asUtc - before, asUtc - after];
  });
  if (before !== after) moments.push(firstSecond(day.start, day.end, (t) => wallAt(t, timeZone).offsetMs === after));
  return [...moments, day.end];
}
