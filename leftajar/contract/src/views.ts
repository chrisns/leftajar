import * as z from 'zod';
import { CallRules, CallView, TellView } from './calls.ts';
import { Minute, ShownGap } from './laptop.ts';
import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { Version } from './version.ts';

/** Pictures a parent holds past their days. Both parents and the child get all of it, so the note is facts only. */
export const Kept = z.object({
  keepId: Id, by: ShortText, keptAt: Instant, /** null if they gave no reason. */ note: ShortText.nullable(),
  /** A parent who asked for it to be kept longer, and one who would let it go. It takes both parents to end it early. */
  extendedBy: ShortText.nullable(), letGoBy: ShortText.nullable(),
  /** The first and the last moment held, and how many pictures are there now. */
  from: Instant, to: Instant, pictures: Count,
  /** When a parent has promised to look again, and when they are deleted if nobody does. */
  reviewOn: LocalDate, goesOn: LocalDate,
});
export type Kept = z.infer<typeof Kept>;

/** One child, one day. The child's own view is this same shape, so neither side can see more than the other. */
export const DayView = z.object({
  childName: ShortText, localDate: LocalDate, today: LocalDate,
  /** Days that still hold something, newest first. */
  days: z.array(LocalDate),
  timeZone: z.string(), keptDays: Count,
  /** Apart, because two laptops can be on at once. Oldest first within each. */
  laptops: z.array(z.object({ deviceId: Id, name: ShortText, minutes: z.array(Minute), gaps: z.array(ShownGap) })),
  /** Everything kept for this child, whichever day it is. Left out by an older server. */
  kept: z.array(Kept).optional(),
  /** Some pictures are locked away. Nothing else about them, not even how many. Left out by an older server. */
  putAway: z.boolean().optional(),
  /** That day's calls, and each time the child said that one upset them. All left out by an older server. */
  calls: z.array(CallView).optional(), tells: z.array(TellView).optional(),
  callRules: CallRules.nullable().optional(),
  /** Have the parents turned messages on for this child? Left out by a server that cannot say. */
  copyMessages: z.boolean().optional(),
  /** What the child's pages say about somebody else to talk to: help-line.ts. Left out by an older server. */
  helpLine: ShortText.optional(),
});
export type DayView = z.infer<typeof DayView>;

export const LaptopView = z.object({
  deviceId: Id, name: ShortText,
  /** When it first joined. One that nobody remembers joining should be cut off. Left out by an older server. */
  joinedAt: Instant.optional(),
  /** The version running when last heard from. */
  version: Version,
  /** null until the first heartbeat. Silence is the main sign that something has stopped. */
  lastHeardAt: Instant.nullable(), lastPictureAt: Instant.nullable(),
  waiting: Count, picturesFailing: z.boolean(),
  /** Left out until the laptop has said. */
  chrome: z.object({ version: z.string(), firstSeen: Instant }).optional(),
  /** False for a version that cannot tell of calls or limit them. Left out by an older server. */
  watchesCalls: z.boolean().optional(),
});
export type LaptopView = z.infer<typeof LaptopView>;

export const Overview = z.object({
  serverTime: Instant,
  /** The newest that any child's laptops are offered. Only for a page or a server from before each child had their own. */
  newestVersion: Version.nullable(),
  /** The parent who is signed in here. Missing from an older server, which does not say. */
  you: ShortText.optional(),
  children: z.array(z.object({
    childId: Id, name: ShortText, laptops: z.array(LaptopView),
    /** What this child's laptops are offered, null for nothing. Left out by an older server. */
    newestVersion: Version.nullable().optional(),
    /** Only what no parent has said they have seen. Left out by an older server. */
    calls: z.array(CallView).optional(), tells: z.array(TellView).optional(),
    callRules: CallRules.nullable().optional(),
  })),
  /**
   * Once for each press of "Lock this away". Never the title, nor when it was on screen. Left out by an older server.
   * The addresses are for parents only: without them nobody could report one, or have it pictured again.
   */
  lockedAway: z.array(z.object({ childId: Id, at: Instant, by: ShortText, pictures: Count, addresses: z.array(z.string()) })).optional(),
  /** Pages that home keeps no new picture of since a lock. Left out by an older server. */
  notPictured: z.array(z.object({ childId: Id, address: z.string() })).optional(),
  /** Soon there will be no room for pictures. Left out by an older server. */
  homeNearlyFull: z.boolean().optional(),
});
export type Overview = z.infer<typeof Overview>;
