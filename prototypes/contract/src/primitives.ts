import * as z from 'zod';

// Zod otherwise probes for eval, which an extension's content security policy forbids and reports as an error.
z.config({ jitless: true });

/** Random, opaque and minted by whoever creates the thing, so a retry carries the same id. */
export const Id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
/** A moment, in UTC: 2026-12-22T16:30:00Z. Compare with Date.parse, never as text. */
export const Instant = z.iso.datetime();
/** A calendar day in the policy's time zone. */
export const LocalDate = z.iso.date();
export const Seconds = z.number().int().min(0).max(86_400);
export const ShortText = z.string().trim().min(1).max(300);

export const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof weekdays)[number];

export type LocalNow = { localDate: string; weekday: Weekday; time: string };

/** One for each zone: making a formatter costs far more than using it, and a laptop asks many times a minute. */
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatterFor(timeZone: string): Intl.DateTimeFormat {
  const kept = formatters.get(timeZone);
  if (kept) return kept;
  const made = new Intl.DateTimeFormat('en-GB', {
    timeZone, hourCycle: 'h23', weekday: 'short',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  });
  formatters.set(timeZone, made);
  return made;
}

/** Wall-clock day and HH:MM for a moment. Budgets reset and windows open on this, not on UTC. */
export function localNow(instant: string, timeZone: string): LocalNow {
  const parts = formatterFor(timeZone).formatToParts(new Date(instant));
  const get = (type: Intl.DateTimeFormatPartTypes): string => {
    const part = parts.find((p) => p.type === type);
    if (!part) throw new Error('Intl gave no ' + type);
    return part.value;
  };
  return {
    localDate: `${get('year').padStart(4, '0')}-${get('month')}-${get('day')}`,
    weekday: get('weekday').toLowerCase() as Weekday,
    time: `${get('hour')}:${get('minute')}`,
  };
}
