import * as z from 'zod';

// Zod otherwise probes for eval, which an extension's content security policy forbids and reports as an error.
z.config({ jitless: true });

/** Random, and made by whoever creates the thing, so sending it twice does no harm. */
export const Id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
/** A moment in UTC. Compare with Date.parse, never as text. */
export const Instant = z.iso.datetime();
/** A moment exactly on a minute: 2026-12-15T16:02:00Z. */
export const Minute = z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d:00Z$/).refine((m) => !Number.isNaN(Date.parse(m)), 'Not a real minute');
/** A calendar day where the family lives. */
export const LocalDate = z.iso.date();
export const ShortText = z.string().trim().min(1).max(300);
export const PersonName = z.string().trim().min(1).max(60);
/** SHA-256 of the picture file, lower-case hex. */
export const Sha256 = z.string().regex(/^[0-9a-f]{64}$/);

export const minuteOf = (instant: string): string => new Date(Math.floor(Date.parse(instant) / 60_000) * 60_000).toISOString().replace('.000Z', 'Z');
export const addMinutes = (minute: string, n: number): string => minuteOf(new Date(Date.parse(minute) + n * 60_000).toISOString());
export const minutesBetween = (from: string, to: string): number => Math.round((Date.parse(to) - Date.parse(from)) / 60_000);

/** A stretch of one laptop's day: includes from, excludes to. */
export const Span = z.strictObject({ deviceId: Id, from: Minute, to: Minute })
  .refine((s) => s.from < s.to, 'A stretch must end after it starts')
  .refine((s) => minutesBetween(s.from, s.to) <= 1440, 'A stretch is at most a day');
export type Span = z.infer<typeof Span>;
export const inSpan = (span: Span, deviceId: string, minute: string): boolean =>
  span.deviceId === deviceId && span.from <= minute && minute < span.to;
