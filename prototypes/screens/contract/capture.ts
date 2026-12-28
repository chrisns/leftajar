import * as z from 'zod';
import { Page, Site } from './page.ts';
import { Id, Instant, LocalDate, Minute, minuteOf, Sha256 } from './primitives.ts';
import { PageText } from './text.ts';

/** The parents' decision. One a minute, on a plain timer. */
export const PICTURE_EVERY_SECONDS = 60;
export const MOST_WINDOWS = 8;

const Box = z.strictObject({ x: z.number().int(), y: z.number().int(), width: z.number().int().min(1), height: z.number().int().min(1) });

export const Picture = z.strictObject({
  id: Id,
  /** One Chrome window, or everything on one display. The second is allowed for but nothing takes it yet. */
  source: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('window') }),
    z.strictObject({ kind: z.literal('whole-screen'), displayId: Id }),
  ]),
  takenAt: Instant,
  mime: z.enum(['image/jpeg', 'image/webp']),
  width: z.number().int().min(1).max(8192), height: z.number().int().min(1).max(8192),
  bytes: z.number().int().min(1).max(3_000_000),
  sha256: Sha256,
});
export type Picture = z.infer<typeof Picture>;

/** A Chrome window on the screen at that minute, front one first. */
export const WindowOnScreen = z.strictObject({
  windowId: z.number().int(), displayId: Id, box: Box, front: z.boolean(),
  /**
   * Null is a plain grey box saying "Not pictured". Help site, password, bank, still loading, browser page and failure
   * all give exactly this. There is no field for which, on purpose: it would tell a parent about a visit to Childline.
   */
  shown: z.strictObject({
    page: Page, pictureId: Id, text: PageText.nullable(),
    /** The page whose link opened this one, if Chrome still knows and it may be named. */
    openedFrom: Page.nullable(),
  }).nullable(),
});
export type WindowOnScreen = z.infer<typeof WindowOnScreen>;

/**
 * One minute that produced something. A minute with no picture sends NOTHING, not an empty event: sending "in use, but no
 * picture" would sort private pages from a shut lid. Never add a count or running number that skipped minutes would show in.
 * The one exception is note "outside-chrome", which says only that something other than Chrome was in front.
 */
export const CaptureEvent = z.strictObject({
  id: Id,
  /** Why it was taken. One value today. Adding another is the parents' decision. */
  why: z.enum(['timer']),
  minute: Minute, takenAt: Instant, localDate: LocalDate,
  note: z.enum(['outside-chrome']).nullable(),
  pictures: z.array(Picture).max(MOST_WINDOWS),
  windows: z.array(WindowOnScreen).max(MOST_WINDOWS),
  /** Other tabs, covered windows and the unpictured half of a split view. Private ones are left out, without saying so. */
  alsoOpen: z.array(z.strictObject({ page: Page, onScreen: z.boolean() })).max(50),
  /** More were open than the list holds. Only pages that may be named count, and the likeliest to matter are in the list. */
  moreOpen: z.literal(true).optional(),
}).superRefine((event, ctx) => {
  const problem = (message: string): void => { ctx.addIssue({ code: 'custom', message }); };
  if (minuteOf(event.takenAt) !== event.minute) problem('minute must be takenAt rounded down');
  if (event.pictures.length === 0) {
    if (event.note === null) problem('A minute with no picture is not sent');
    if (event.windows.length + event.alsoOpen.length > 0) problem('With no picture, send no windows and no pages');
    return;
  }
  const ids = event.pictures.map((p) => p.id);
  if (new Set(ids).size !== ids.length) problem('Two pictures share an id');
  if (event.windows.filter((w) => w.front).length > 1) problem('Only one window can be in front');
  const used = event.windows.flatMap((w) => (w.shown ? [w.shown.pictureId] : []));
  if (used.some((id) => !ids.includes(id))) problem('A window names a picture that is not here');
  for (const picture of event.pictures) {
    const windows = used.filter((id) => id === picture.id).length;
    if (picture.source.kind === 'window' && windows !== 1) problem('A window picture belongs to exactly one window');
  }
  // A whole-screen picture cannot leave one window out, so the laptop skips the minute instead.
  if (event.pictures.some((p) => p.source.kind === 'whole-screen') && event.windows.some((w) => w.shown === null)) {
    problem('Never send a whole-screen picture while a window must not be pictured');
  }
});
export type CaptureEvent = z.infer<typeof CaptureEvent>;

/** What the laptop needs before it may take a picture. Unknown or unreadable rules mean no pictures. */
export const CaptureRules = z.strictObject({
  on: z.boolean(),
  /** When a parent went through the cards with the child. Null means no pictures yet, whatever "on" says. */
  toldAt: Instant.nullable(),
  /** In force as well as helpSites. A help site in any frame counts; one of these counts only if its frame can be seen. */
  neverPictured: z.array(Site).max(2000),
  moreHelpSites: z.array(Site).max(200),
  /** Pages that were locked away. pageKey values. */
  refusedPages: z.array(z.string().max(2100)).max(500),
});
export type CaptureRules = z.infer<typeof CaptureRules>;

/** Sent only when Chrome fails on ordinary, allowed pages for ten minutes. A day, not a time, and never set off by gaps. */
export const PicturesBroken = z.strictObject({ id: Id, localDate: LocalDate });
export type PicturesBroken = z.infer<typeof PicturesBroken>;
