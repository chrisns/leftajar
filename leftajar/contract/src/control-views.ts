import * as z from 'zod';
import { LaptopAppsSeen } from './apps.ts';
import { Ask, AskAnswer } from './asks.ts';
import { Answer, Claim, Correction } from './claims.ts';
import { Arrival, Order } from './orders.ts';
import { CodeView } from './plane-codes.ts';
import { Counted, Used } from './pot.ts';
import { Rules } from './rules.ts';
import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { FamilyWords, Flag, Mark, PageMessages, Searched, Suggestion } from './words.ts';

/** The order of kinds is fixed, then by time. A marked word never moves a row up, or parents would soon read only those. */
export const lookOrder = ['flag', 'messages', 'said-school', 'nobody-said', 'new', 'at-random', 'the-rest'] as const;
export const LookRow = z.object({ kind: z.enum(lookOrder), why: ShortText, deviceId: Id, from: Instant, to: Instant, pictureIds: z.array(Id) });
export type LookRow = z.infer<typeof LookRow>;

/**
 * Everything said and found about one day of PICTURES. It goes beside 0.1's DayView and never inside it, so an older
 * laptop's page is not disturbed. The child gets the same, so neither side can see more than the other.
 */
export const DayNotes = z.object({
  localDate: LocalDate,
  claims: z.array(Claim.safeExtend({ deviceId: Id })), answers: z.array(Answer), corrections: z.array(Correction),
  counted: z.array(Counted.extend({ deviceId: Id })),
  messages: z.array(PageMessages), marks: z.array(Mark), suggestions: z.array(Suggestion), flags: z.array(Flag),
  toLookAt: z.array(LookRow),
  /** "3 more, not shown here." Must be put on the page. */
  notShown: z.array(z.object({ kind: z.enum(lookOrder), rows: Count })),
  /** Has a computer read the words in the pictures? Must be shown: a picture nobody has read is not an empty one. */
  reading: z.object({ on: z.boolean(), notReadYet: Count, couldNotRead: Count }),
  words: FamilyWords,
  /** Made on this day, whatever day they looked through. Not there from a server before 0.3. */
  searches: z.array(Searched).optional(),
  /** The parents have messages off for this child, so none were copied or read, as agreed. Not there otherwise. */
  messagesOff: z.boolean().optional(),
  /** Pictures a parent has opened, by any parent's own tap, never by whom or when. The page fetches many by itself, and those do not count. Not there from a server before 0.2 was finished. */
  opened: z.array(Id).optional(),
  /** What the parents had chosen for sites on no list on this day. Not there if they had chosen nothing, or from a server before 0.2.2. */
  unlistedAfter: z.enum(['uses-fun', 'stays-free']).optional(),
  /** Parents who have looked at this day, by name and no more: never when, or how often. A child is not told who has not. Not there from a server before 0.2.2. */
  lookedBy: z.array(ShortText).optional(),
});
export type DayNotes = z.infer<typeof DayNotes>;

/** One child as a parent's first screen shows it. The numbers come from pot(), with these rules, orders and used. */
export const ChildControl = z.object({
  childId: Id,
  /** The day of play now. */
  day: LocalDate,
  /** Today's and perhaps tomorrow's. Empty until a parent saves some, and then nothing is timed or stopped. */
  rules: z.array(Rules).max(2), used: Used,
  orders: z.array(z.object({ order: Order, laptops: z.array(z.object({ deviceId: Id, arrival: Arrival })) })),
  /** Taken back while some laptop had it, or may have, and not heard of there yet. Not there if there are none, or from a server before 0.3. */
  takenBack: z.array(z.object({ order: Order, by: ShortText, waiting: z.array(Id).min(1) })).optional(),
  /** Unanswered, then today's answered ones. */
  asks: z.array(z.object({ ask: Ask, deviceId: Id, answer: AskAnswer.nullable() })),
  unseenFlags: z.array(Flag),
  laptops: z.array(z.object({
    deviceId: Id,
    /** false for 0.1. Say so: it takes pictures and does nothing else. */
    canObey: z.boolean(),
    /** What it said last. 0 is none. Refused is also why home holds the newest back from it: see new-limits.ts. */
    rulesVersion: Count, rulesRefused: ShortText.nullable(), lastCheckIn: Instant.nullable(),
    /** One-time codes for when it is away. Not there from a server that has none. */
    codes: CodeView.optional(),
    /** Only where the guard app has been heard of. */
    apps: LaptopAppsSeen.optional(),
  })),
});
export type ChildControl = z.infer<typeof ChildControl>;
