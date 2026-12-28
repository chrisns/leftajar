import * as z from 'zod';

// Zod otherwise probes for eval, which an extension's content security policy forbids and reports as an error.
z.config({ jitless: true });

/** Random and opaque. Whoever makes the thing makes its id, so sending it twice does no harm. */
export const Id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
/** A moment, in UTC: 2026-12-22T16:30:00Z. Compare with Date.parse, never as text. */
export const Instant = z.iso.datetime();
/** A calendar day in the household's time zone. Only the server works these out: a laptop sends moments. */
export const LocalDate = z.iso.date();
export const ShortText = z.string().trim().min(1).max(300);
export const Count = z.number().int().min(0);

const formatters = new Map<string, Intl.DateTimeFormat>();
/** The household's day at this moment. It does not start at midnight UTC in summer. */
export function localDate(instant: string, timeZone: string): string {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    // Canada writes dates as 2026-12-22.
    formatter = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
    formatters.set(timeZone, formatter);
  }
  return formatter.format(new Date(instant));
}
