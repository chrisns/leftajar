import * as z from 'zod';
import { Minute, ShownGap } from './laptop.ts';
import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { Version } from './version.ts';

/** One child, one day. The child's own view is this same shape, so neither side can see more than the other. */
export const DayView = z.object({
  childName: ShortText, localDate: LocalDate, today: LocalDate,
  /** Days that still hold something, newest first. */
  days: z.array(LocalDate),
  timeZone: z.string(), keptDays: Count,
  /** Apart, because two laptops can be on at once. Oldest first within each. */
  laptops: z.array(z.object({ deviceId: Id, name: ShortText, minutes: z.array(Minute), gaps: z.array(ShownGap) })),
});
export type DayView = z.infer<typeof DayView>;

export const LaptopView = z.object({
  deviceId: Id, name: ShortText,
  /** The version running when last heard from. */
  version: Version,
  /** null until the first heartbeat. Silence is the main sign that something has stopped. */
  lastHeardAt: Instant.nullable(), lastPictureAt: Instant.nullable(),
  waiting: Count, picturesFailing: z.boolean(),
});
export type LaptopView = z.infer<typeof LaptopView>;

export const Overview = z.object({
  serverTime: Instant, newestVersion: Version.nullable(),
  children: z.array(z.object({ childId: Id, name: ShortText, laptops: z.array(LaptopView) })),
});
export type Overview = z.infer<typeof Overview>;
