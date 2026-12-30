import { localDate, Minute, type DayView, type GapReason, type ShownGap } from '@leftajar/contract';
import { callRulesOf, callsBetween, tellsBetween } from './calls.ts';
import { iso, keptSince, messagesOn, readingOn, minuteMs, type Core } from './core.ts';
import { all, get } from './db.ts';
import { addDays, dayBounds, type Span } from './days.ts';
import { heldNow, isHeld, keptOf } from './keeps.ts';
import { childNamed, laptopsOf, type LaptopRow } from './laptops.ts';
import { putAway } from './locks.ts';
import { aboutMinute } from './minutes.ts';

/** Minutes are not exactly sixty seconds apart. A whole missing minute is always longer than this. */
const jitterMs = 45_000;
/** The minute now under way has not had time to arrive. */
const stillComingMs = 150_000;

type Stretch = Span & { reason: ShownGap['reason'] };

/** The parent and the child both get exactly this. */
export function dayView(core: Core, childId: string, wanted: string | null): DayView {
  const { timeZone, keptDays } = core.household;
  const today = localDate(iso(core.now()), timeZone);
  const date = wanted ?? today;
  const bounds = dayBounds(date, timeZone);
  const shown = { from: Math.max(bounds.from, keptSince(core) + 1), to: bounds.to };
  const pastKeeping = shown.from >= shown.to; // Then there are only pictures a parent keeps, and nothing is said of the time around them.
  const laptops = laptopsOf(core, childId)
    .map((laptop) => ({ laptop, minutes: minutesIn(core, laptop, bounds), gaps: pastKeeping ? [] : gapsIn(core, laptop, shown) }))
    .map(({ laptop, minutes, gaps }) => ({
      deviceId: laptop.id, name: laptop.name, minutes, inUse: laptop.removed_at === null && date === today,
      gaps: [...gaps, ...(pastKeeping ? [] : silences(core, laptop, shown, minutes, gaps))].sort((a, b) => a.from - b.from)
        .map(({ from, to, reason }) => ({ from: iso(from), to: iso(to), reason })),
    }))
    .filter(({ minutes, gaps, inUse }) => inUse || minutes.length > 0 || gaps.length > 0)
    .map(({ inUse, ...laptop }) => laptop);
  return { childName: childNamed(core, childId), localDate: date, today, days: daysHeld(core, childId, today), timeZone, keptDays, laptops, kept: keptOf(core, childId), putAway: putAway(core, childId),
    calls: callsBetween(core, childId, shown), tells: tellsBetween(core, childId, bounds), callRules: callRulesOf(core, childId), copyMessages: messagesOn(core, childId), readPictures: readingOn(core, childId) };
}

function minutesIn(core: Core, laptop: LaptopRow, { from, to }: Span): Minute[] {
  return all<{ id: string; sealed: Uint8Array }>(core.db,
    `SELECT id, sealed FROM minutes WHERE child_id = ? AND laptop_id = ? AND at >= ? AND at < ? AND ${isHeld('minutes')} ORDER BY at, id`, laptop.child_id, laptop.id, from, to, ...heldNow(core))
    .map(({ id, sealed }) => ({ ...JSON.parse(core.seal.open(sealed, aboutMinute(laptop.id, id)).toString()) as Omit<Minute, 'id'>, id }));
}

/** Cut to the day, and joined where one follows another for the same reason: they are sent a minute at a time. */
function gapsIn(core: Core, laptop: LaptopRow, day: Span): Stretch[] {
  const joined: Stretch[] = [];
  for (const row of all<{ from_at: number; to_at: number; reason: GapReason }>(core.db,
    'SELECT from_at, to_at, reason FROM gaps WHERE child_id = ? AND laptop_id = ? AND to_at > ? AND from_at < ? ORDER BY from_at, id',
    laptop.child_id, laptop.id, day.from, day.to)) {
    const gap = { from: Math.max(row.from_at, day.from), to: Math.min(row.to_at, day.to), reason: row.reason };
    const last = joined.at(-1);
    if (last?.reason === gap.reason && gap.from - last.to < jitterMs) last.to = Math.max(last.to, gap.to);
    else joined.push(gap);
  }
  return joined;
}

/** Time the laptop has said nothing about: off, offline or not running. It fills in if the laptop catches up. */
function silences(core: Core, laptop: LaptopRow, day: Span, minutes: readonly Minute[], gaps: readonly Span[]): Stretch[] {
  const now = core.now();
  const end = Math.min(day.to, now, laptop.removed_at ?? now);
  const spoken = [...minutes.map((m) => ({ from: Date.parse(m.at), to: Date.parse(m.at) + minuteMs })), ...gaps].sort((a, b) => a.from - b.from);
  const silent: Stretch[] = [];
  let heardUpTo = Math.max(day.from, laptop.paired_at);
  const quietUntil = (to: number, shortest: number): void => {
    if (to - heardUpTo >= shortest) silent.push({ from: heardUpTo, to, reason: 'no-word' });
  };
  for (const { from, to } of spoken) {
    quietUntil(Math.min(from, end), jitterMs);
    heardUpTo = Math.max(heardUpTo, to);
  }
  quietUntil(end, end === now ? stillComingMs : jitterMs);
  return silent;
}

/**
 * Newest first, and then the older days that hold only what a parent keeps. A day on which a joined laptop said nothing at all is one of them: silence must be seen.
 * So is a day with nothing but a parent's search, or the child could not reach what is kept there for them to see.
 */
function daysHeld(core: Core, childId: string, today: string): string[] {
  const oldest = keptSince(core);
  const laptops = laptopsOf(core, childId);
  const held: string[] = [];
  for (let date = today; ; date = addDays(date, -1)) {
    const { from, to } = dayBounds(date, core.household.timeZone);
    if (to <= oldest) break;
    const since = Math.max(from, oldest + 1);
    if (laptops.some((l) => l.paired_at < to && (l.removed_at ?? Infinity) > since) || get(core.db, `SELECT 1 WHERE EXISTS (SELECT 1 FROM minutes WHERE child_id = ? AND at >= ? AND at < ?)
      OR EXISTS (SELECT 1 FROM gaps WHERE child_id = ? AND to_at > ? AND from_at < ?)
      OR EXISTS (SELECT 1 FROM searches WHERE child_id = ? AND at >= ? AND at < ?)`, childId, since, to, childId, since, to, childId, since, to)) held.push(date);
  }
  const older = all<{ at: number }>(core.db, `SELECT at FROM minutes WHERE child_id = ? AND at <= ? AND ${isHeld('minutes')} ORDER BY at DESC`, childId, oldest, ...heldNow(core));
  return [...new Set([...held, ...older.map(({ at }) => localDate(iso(at), core.household.timeZone))])];
}
