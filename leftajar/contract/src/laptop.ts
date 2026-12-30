import * as z from 'zod';
import { Page } from './address.ts';
import { CallRules } from './calls.ts';
import { Count, Id, Instant, ShortText } from './primitives.ts';
import { Version } from './version.ts';

// ---------- Joining a laptop ----------

/** No letters or numbers that look alike. */
export const PairingCode = z.string().regex(/^[A-HJ-NP-Z2-9]{8}$/);
/** For a code typed by hand: "abcd-2345" is fine. */
export const tidyCode = (typed: string): string => typed.toUpperCase().replace(/[\s-]/g, '');

export const PairRequest = z.object({
  code: PairingCode,
  /** Made once by the extension and kept. Pairing again with it, for the same child, replaces the token and adds no second laptop. */
  installId: Id,
  laptopName: ShortText,
  version: Version,
});
export const PairReply = z.object({
  deviceId: Id, token: z.string().min(32), childName: ShortText, keptDays: Count,
  /** So that a laptop joined again for the same child, but as a new laptop, still sends what was waiting. */
  childId: Id.optional(),
  /** So that the first picture has the right time even if the laptop's clock is wrong. */
  serverTime: Instant.optional(),
  timeZone: ShortText.optional(),
});
export type PairReply = z.infer<typeof PairReply>;

// ---------- One minute ----------

/** In screen pixels as Chrome gives them. May be off the edge or on a second screen. */
export const Area = z.object({ left: z.number().int(), top: z.number().int(), width: Count, height: Count });
export type Area = z.infer<typeof Area>;

/** Where a picture came from. A whole screen would be another kind. */
export const Source = z.object({
  kind: z.literal('window'), windowId: z.number().int(), area: Area,
  /** The window in use. */
  front: z.boolean(),
});
export type Source = z.infer<typeof Source>;

export const limits = {
  /** Chrome takes two a second, so eight is about four seconds. */
  picturesInAMinute: 8,
  /** Characters of base64, for one picture and for a whole minute. Send a picture that is too big as not pictured. */
  picture: 4_000_000, minute: 16_000_000, small: 60_000,
  /** The server must accept a body this big. */
  bodyBytes: 17_000_000,
} as const;

const taken = { id: Id, takenAt: Instant };
export const PictureUpload = z.object({
  ...taken, mime: z.literal('image/jpeg'),
  /** Full width, never shrunk: small words are the point. */
  full: z.base64().min(1).max(limits.picture),
  /** About 320 wide, for the strip. null if the laptop could not make one. */
  small: z.base64().min(1).max(limits.small).nullable(),
});
export type PictureUpload = z.infer<typeof PictureUpload>;
/** The same picture in a day: fetch the image itself with picturePath(). */
export const PictureRef = z.object({ ...taken, hasSmall: z.boolean() });
export type PictureRef = z.infer<typeof PictureRef>;

/**
 * One window on show. A window that was not pictured says where it was and nothing else, whatever the cause: help site,
 * bank, password, new tab, Chrome's own page, still loading, or the ninth window. The unseen half of a split window is
 * a second entry with the same windowId.
 */
const windowIn = <P extends z.ZodType>(picture: P) => z.discriminatedUnion('pictured', [
  z.object({ pictured: z.literal(true), source: Source, page: Page, picture }),
  z.object({ pictured: z.literal(false), source: Source }),
]);
const minuteOf = <W extends z.ZodType>(window: W) => z.object({
  id: Id,
  /** When the minute's work began, corrected by the server's clock. */
  at: Instant,
  /** Every display, so that positions can be drawn. Empty if Chrome would not say. */
  screens: z.array(Area).max(8),
  windows: z.array(window).min(1).max(50),
  /** No Chrome window was in use: an Android app, the launcher or the view of all open windows. Files and Settings count as Chrome windows. */
  otherAppInFront: z.boolean(),
});

/** Sent whole, so a minute is either all there or not. With nothing pictured it is a gap, not a minute. */
export const MinuteUpload = minuteOf(windowIn(PictureUpload)).superRefine((minute, ctx) => {
  const pictures = minute.windows.flatMap((w) => (w.pictured ? [w.picture] : []));
  const refuse = (message: string): void => { ctx.addIssue({ code: 'custom', path: ['windows'], message }); };
  if (pictures.length === 0) refuse('A minute with no picture is a gap');
  if (pictures.length > limits.picturesInAMinute) refuse('Too many pictures');
  if (new Set(pictures.map((p) => p.id)).size !== pictures.length) refuse('Two pictures share an id');
  if (pictures.reduce((sum, p) => sum + p.full.length + (p.small?.length ?? 0), 0) > limits.minute) refuse('Pictures too big together');
});
export type MinuteUpload = z.infer<typeof MinuteUpload>;
export const Minute = minuteOf(windowIn(PictureRef));
export type Minute = z.infer<typeof Minute>;

// ---------- Gaps ----------

/**
 * Why there is no picture. 'not-pictured' MUST be the answer for every page we leave out, help sites and new tabs alike,
 * and parents and children must be shown the same words for all of them. Never split it: a finer reason would tell
 * a parent that a child had asked for help.
 */
export const GapReason = z.enum([
  /** Locked, asleep, or nobody there and nothing playing. */
  'not-in-use',
  'not-pictured',
  /** No Chrome window was in use: an Android app, the launcher or an empty desk. Files and Settings are 'not-pictured'. */
  'other-app',
  /** An ordinary page, but Chrome or our own code failed. */
  'failed',
  /** Taken, then dropped because the queue was full or the picture too old. */
  'no-room',
]);
export type GapReason = z.infer<typeof GapReason>;
const span = { from: Instant, to: Instant };
const forwards = (gap: { from: string; to: string }): boolean => Date.parse(gap.from) < Date.parse(gap.to);
/** One missed minute runs to where the next would start. Send the same id again with a later `to` as it grows. */
export const Gap = z.object({ id: Id, ...span, reason: GapReason }).refine(forwards, 'A gap must end after it starts');
export type Gap = z.infer<typeof Gap>;
/** The server adds 'no-word' for time the laptop has said nothing about: off, offline, or not running. It may be filled in later. */
export const ShownGap = z.object({ ...span, reason: z.enum([...GapReason.options, 'no-word']) }).refine(forwards, 'A gap must end after it starts');
export type ShownGap = z.infer<typeof ShownGap>;

// ---------- Heartbeat ----------

/** Once a minute while awake, on a help site as anywhere else. Never add what is on screen now. */
export const Heartbeat = z.object({
  sentAt: Instant, version: Version,
  /** Minutes in the queue. */
  waiting: Count,
  /** Ordinary pages have failed for ten minutes, or Chrome has let us look inside none for half an hour. Pages we leave out must never set this. */
  picturesFailing: z.boolean(),
  /** Which Chrome, as in "160". A new one can stop us. Anything odd is dropped, because a heartbeat must never fail for it. */
  chrome: z.string().regex(/^\d{1,5}$/).optional().catch(undefined),
  /** This version tells of calls and keeps to the rules for them. An older one says nothing, and a parent must know that. */
  watchesCalls: z.boolean().optional().catch(undefined),
});
export type Heartbeat = z.infer<typeof Heartbeat>;
/** The one reply every old version must always be able to read, or it can never be told to update. */
export const HeartbeatReply = z.object({
  serverTime: Instant,
  /** null until there has been a release. */
  newestVersion: Version.nullable(),
  /** The child is told this number. */
  keptDays: Count,
  /** The household's, so that the child's page has the right times when the server cannot be reached. */
  timeZone: ShortText.optional(),
  /** What a parent allows, or null for no limits. Left out by an older server. One we cannot read must not cost us the rest. */
  callRules: CallRules.nullable().optional().catch(undefined),
  /** May this laptop copy the comments shown in Google documents? Only a plain yes counts. Left out by an older server. */
  copyMessages: z.boolean().optional().catch(undefined),
  /** Will home read the words in this child's pictures, once the child has been told? Left out by a server from before 0.2.3. */
  readPictures: z.boolean().optional().catch(undefined),
});
export type HeartbeatReply = z.infer<typeof HeartbeatReply>;
