import * as z from 'zod';

/**
 * How version 0.1.2 of the extension reads each reply. NEVER EDIT THIS AFTER 0.1.2 HAS BEEN RELEASED, and never import it
 * outside the tests. It is a plain copy, and imports nothing of ours, so that a change in contract/src cannot change it too.
 */
const Id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const Instant = z.iso.datetime();
const LocalDate = z.iso.date();
const ShortText = z.string().trim().min(1).max(300);
const Count = z.number().int().min(0);
const Version = z.string()
  .regex(/^(0|[1-9]\d{0,4})(\.(0|[1-9]\d{0,4})){0,3}$/)
  .refine((v) => v.split('.').every((part) => Number(part) <= 65_535))
  .refine((v) => v.split('.').some((part) => part !== '0'));

function reportableUrl(url: string): string | null {
  try {
    const parsed = new URL(url.startsWith('blob:') ? url.slice(5) : url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? (parsed.origin + parsed.pathname).slice(0, 2000) : null;
  } catch { return null; }
}
const Page = z.object({ url: z.string().refine((url) => reportableUrl(url) === url), title: z.string().max(300) });

const Area = z.object({ left: z.number().int(), top: z.number().int(), width: Count, height: Count });
const Source = z.object({ kind: z.literal('window'), windowId: z.number().int(), area: Area, front: z.boolean() });
const Window = z.discriminatedUnion('pictured', [
  z.object({ pictured: z.literal(true), source: Source, page: Page, picture: z.object({ id: Id, takenAt: Instant, hasSmall: z.boolean() }) }),
  z.object({ pictured: z.literal(false), source: Source }),
]);
const Minute = z.object({ id: Id, at: Instant, screens: z.array(Area).max(8), windows: z.array(Window).min(1).max(50), otherAppInFront: z.boolean() });
const ShownGap = z.object({
  from: Instant, to: Instant, reason: z.enum(['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room', 'no-word']),
}).refine((gap) => Date.parse(gap.from) < Date.parse(gap.to));

const ClockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const CallHours = z.union([z.literal('any'), z.literal('none'), z.object({ from: ClockTime, to: ClockTime }).refine((h) => h.from < h.to)]);
const CallRules = z.object({ allowed: z.array(z.enum(['meet', 'teams', 'zoom', 'other'])).max(4), weekdays: CallHours, weekend: CallHours });
const seen = z.object({ by: ShortText, at: Instant }).nullable();

export const replies: Record<string, z.ZodType> = {
  pair: z.object({
    deviceId: Id, token: z.string().min(32), childName: ShortText, keptDays: Count,
    childId: Id.optional(), serverTime: Instant.optional(), timeZone: ShortText.optional(),
  }),
  heartbeat: z.object({ serverTime: Instant, newestVersion: Version.nullable(), keptDays: Count, timeZone: ShortText.optional(), callRules: CallRules.nullable().optional().catch(undefined) }),
  sendCalls: z.object({}),
  tell: z.object({}),
  sendMinute: z.object({}),
  sendGaps: z.object({}),
  myDay: z.object({
    childName: ShortText, localDate: LocalDate, today: LocalDate, days: z.array(LocalDate), timeZone: z.string(), keptDays: Count,
    laptops: z.array(z.object({ deviceId: Id, name: ShortText, minutes: z.array(Minute), gaps: z.array(ShownGap) })),
    kept: z.array(z.object({
      keepId: Id, by: ShortText, keptAt: Instant, note: ShortText.nullable(), extendedBy: ShortText.nullable(), letGoBy: ShortText.nullable(), from: Instant, to: Instant, pictures: Count, reviewOn: LocalDate, goesOn: LocalDate,
    })).optional(),
    putAway: z.boolean().optional(),
    calls: z.array(z.object({ callId: Id, service: ShortText, from: Instant, to: Instant, seen })).optional(),
    tells: z.array(z.object({ tellId: Id, at: Instant, seen })).optional(),
    callRules: CallRules.nullable().optional(),
  }),
};
