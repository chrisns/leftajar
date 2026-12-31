import { addDays, LocalDate, type Calendar } from '@leftajar/contract';
import * as z from 'zod';

/** What Home Assistant read in the calendars chosen for a child: see holidays.py there. Both ends are included. */
export const CalendarDays = z.array(z.object({ name: z.string(), from: LocalDate, to: LocalDate })).max(10_000);
type DayOff = Calendar['daysOff'][number];

const isWeekend = (date: string): boolean => [0, 6].includes(new Date(date).getUTCDay());
/** Is there no school day between the end of one and the start of the next? */
function follows(end: string, start: string): boolean {
  let next = addDays(end, 1);
  while (next < start && isWeekend(next)) next = addDays(next, 1);
  return start <= next;
}

/**
 * The days off from `day` on, soonest first. Some schools list each day of a holiday by itself, and those become one stretch. The rules
 * have room for 60: later ones come in as the first go by, because Home Assistant sends them again each day.
 */
export function daysOffFrom(found: z.infer<typeof CalendarDays>, day: string): DayOff[] {
  const daysOff: DayOff[] = [];
  const latest = new Map<string, DayOff>();
  for (const { name: given, from, to } of [...found].sort((a, b) => a.from.localeCompare(b.from) || a.name.localeCompare(b.name))) {
    if (to < from) continue;
    const name = given.trim().slice(0, 300).trim() || 'No school';
    const before = latest.get(name);
    if (before && follows(before.dates.to, from)) { if (to > before.dates.to) before.dates.to = to; continue; }
    const dayOff = { name, dates: { from, to } };
    latest.set(name, dayOff);
    daysOff.push(dayOff);
  }
  return daysOff.filter((d) => d.dates.to >= day).slice(0, 60);
}
