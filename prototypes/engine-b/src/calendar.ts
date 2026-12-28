import { weekdays, type Weekday, type Window } from '@prototype/contract';
import { intersect, union, type Spans } from './spans.ts';

const minute = 60_000;
const hour = 60 * minute;

export type LocalDay = {
  localDate: string;
  weekday: Weekday;
  /** When this date is showing on the wall: 23 or 25 hours on clock-change days. */
  spans: Spans;
  /** The moments a wall clock shows a time inside these windows. */
  during: (windows: readonly Window[]) => Spans;
};
export type Calendar = {
  day: (localDate: string, timeZone: string) => LocalDay;
  dateAt: (at: number, timeZone: string) => string;
};

export function nextDate(localDate: string): string {
  return new Date(Date.parse(localDate) + 24 * hour).toISOString().slice(0, 10);
}

/** Remembers time zone sums already done. That is its only state, and it cannot change an answer. */
export function createCalendar(): Calendar {
  const formatters = new Map<string, Intl.DateTimeFormat>();
  const days = new Map<string, LocalDay>();

  /** Wall-clock time minus UTC. */
  function offsetAt(at: number, timeZone: string): number {
    let formatter = formatters.get(timeZone);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
        hour: 'numeric', minute: 'numeric', second: 'numeric',
      });
      formatters.set(timeZone, formatter);
    }
    const parts = formatter.formatToParts(at);
    const get = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find((p) => p.type === type)?.value);
    const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    if (Number.isNaN(wall)) throw new Error('Could not read the wall clock');
    return wall - Math.floor(at / 1000) * 1000;
  }

  /** Cuts a stretch of time wherever the clocks change. Finds any change that lasts three hours or more. */
  function steadyStretches(from: number, to: number, timeZone: string): { spans: Spans; offset: number }[] {
    const stretches: { spans: Spans; offset: number }[] = [];
    let start = from;
    let offset = offsetAt(from, timeZone);
    for (let at = from; at < to; at += 3 * hour) {
      let after = Math.min(at + 3 * hour, to);
      const nextOffset = offsetAt(after, timeZone);
      if (nextOffset === offset) continue;
      let before = at;
      while (after - before > 1) {
        const middle = Math.floor((before + after) / 2);
        if (offsetAt(middle, timeZone) === offset) before = middle; else after = middle;
      }
      stretches.push({ spans: [{ from: start, to: after }], offset });
      start = after;
      offset = nextOffset;
    }
    return [...stretches, { spans: [{ from: start, to }], offset }];
  }

  function makeDay(localDate: string, timeZone: string): LocalDay {
    const midnight = Date.parse(localDate + 'T00:00:00Z');
    if (Number.isNaN(midnight)) throw new Error('Not a date: ' + localDate);
    const stretches = steadyStretches(midnight - 16 * hour, midnight + 40 * hour, timeZone);
    const wallSpans = (from: number, to: number): Spans => union(...stretches.map((stretch) =>
      intersect(stretch.spans, [{ from: midnight + from - stretch.offset, to: midnight + to - stretch.offset }])));
    const clock = (time: string): number => Number(time.slice(0, 2)) * hour + Number(time.slice(3)) * minute;
    return {
      localDate,
      weekday: weekdays[(new Date(midnight).getUTCDay() + 6) % 7]!,
      spans: wallSpans(0, 24 * hour),
      during: (windows) => union(...windows.map((w) => wallSpans(clock(w.from), clock(w.to)))),
    };
  }

  return {
    day(localDate, timeZone) {
      const key = timeZone + ' ' + localDate;
      const known = days.get(key);
      if (known) return known;
      if (days.size >= 100) days.clear();
      const day = makeDay(localDate, timeZone);
      days.set(key, day);
      return day;
    },
    dateAt: (at, timeZone) => new Date(at + offsetAt(at, timeZone)).toISOString().slice(0, 10),
  };
}
