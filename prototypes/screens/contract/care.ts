import * as z from 'zod';
import { Page } from './page.ts';
import { Id, inSpan, Instant, LocalDate, Minute, PersonName, Sha256, ShortText, Span } from './primitives.ts';
import { PostedMessage } from './text.ts';

// ---------- Flags: raised by a person ----------

export const Flag = z.strictObject({
  id: Id, childId: Id, deviceId: Id, minute: Minute, at: Instant,
  raisedBy: z.discriminatedUnion('who', [
    /** Nothing is sent until the child says yes. The choice is the reason; no typing and no names are asked for. */
    z.strictObject({
      who: z.literal('child'),
      what: z.enum(['someone-was-horrible', 'saw-something-upsetting', 'asked-for-photo-or-secret', 'did-something-i-regret', 'something-else']),
      pictureId: Id.nullable(),
    }),
    z.strictObject({ who: z.literal('parent'), name: PersonName, reason: ShortText }),
  ]),
  /** First opened by a parent. Until then the child is told to go and find someone. */
  seen: z.strictObject({ by: PersonName, at: Instant }).nullable(),
});
export type Flag = z.infer<typeof Flag>;

/**
 * A highlight by software, worked out when viewed and never stored. It marks words or something new, says why, and stops.
 * No score, no alert, and no claim about who wrote it or what it means.
 */
export const Highlight = z.strictObject({
  eventId: Id, windowId: z.number().int(),
  because: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('listed-word'), word: ShortText, message: PostedMessage }),
    z.strictObject({ kind: z.literal('new-name'), name: ShortText }),
    z.strictObject({ kind: z.literal('new-site'), site: ShortText }),
  ]),
});
export type Highlight = z.infer<typeof Highlight>;

// ---------- Messages, joined up over the day ----------

const sighting = { deviceId: Id, eventIds: z.array(Id).min(1), firstMinute: Minute, lastMinute: Minute };
export const MessageRow = z.discriminatedUnion('from', [
  z.strictObject({
    ...sighting, from: z.literal('page'), message: PostedMessage,
    /** Most copies on screen at once: the same insult posted ten times is not one insult. */
    copies: z.number().int().min(1),
    /** A later successful read did not show it. It may be deleted, resolved or scrolled away. Never say "deleted". */
    noLongerOnPage: z.boolean(),
  }),
  /** Read from the picture because the page text failed. No name: we cannot tell who wrote it. */
  z.strictObject({ ...sighting, from: z.literal('picture'), /** As long as a copied message may be. A longer one ends in "…". */ line: z.string().trim().min(1).max(5000) }),
]);
export type MessageRow = z.infer<typeof MessageRow>;
export const PageMessages = z.strictObject({
  page: Page, rows: z.array(MessageRow),
  /** Minutes whose text could not be read. More than none must be shown, even when rows is empty. */
  unreadableMinutes: z.number().int().min(0),
});
export type PageMessages = z.infer<typeof PageMessages>;

// ---------- Keep this, and Lock this away ----------

export const KEEP_MINUTES_BEFORE = 10;
export const KEEP_MINUTES_AFTER = 5;

/** Evidence held past the usual days. The child sees it at once. */
export const Hold = z.strictObject({
  id: Id, childId: Id, span: Span, heldAt: Instant,
  because: z.discriminatedUnion('kind', [
    /** Facts only: what happened, who was told. The child may read it. */
    z.strictObject({ kind: z.literal('parent'), name: PersonName, note: ShortText }),
    z.strictObject({ kind: z.literal('child-flag'), flagId: Id }),
  ]),
  /** Made on arrival. Shows the file has not changed since; does not prove who typed it. */
  fingerprints: z.array(z.strictObject({ pictureId: Id, sha256: Sha256 })),
  /** At most 90 days ahead. Then both parents are asked, and with no answer for seven more days it goes. */
  reviewOn: LocalDate,
  /** Renewed as often as a school or police matter needs. The 90 days count from here. */
  renewedAt: Instant.nullable(),
  released: z.strictObject({ by: PersonName, at: Instant }).nullable(),
}).refine((h) => Date.parse(h.reviewOn) - Date.parse(h.renewedAt ?? h.heldAt) <= 90 * 86_400_000, 'Review within 90 days');
export type Hold = z.infer<typeof Hold>;
/** Clean-up must skip these. Pictures that arrive late into a held stretch are held too. */
export const isHeld = (holds: readonly Hold[], deviceId: string, minute: string): boolean =>
  holds.some((h) => h.released === null && inSpan(h.span, deviceId, minute));

/**
 * For a naked or sexual picture of anyone under 18. Not a kind of Hold: these are never opened, exported or backed up.
 * Parents get this record. The child gets only a count (Day.putAway), and the minutes become ordinary gaps.
 */
export const LockAway = z.strictObject({
  id: Id, childId: Id, lockedBy: PersonName, at: Instant,
  /** Plain text, for a report to the Internet Watch Foundation. Not a link. */
  address: z.string().max(2100),
  pictures: z.number().int().min(1),
  /** The only way out, after advice from the police. */
  closed: z.strictObject({
    outcome: z.enum(['deleted', 'collected']), advisedBy: ShortText, reference: ShortText, advisedOn: LocalDate, by: PersonName, at: Instant,
  }).nullable(),
});
export type LockAway = z.infer<typeof LockAway>;

/** One line for each sitting. Shown to the child as "Mum looked at Tuesday": never how long, or at which picture. */
export const Look = z.strictObject({
  id: Id, childId: Id, by: PersonName, at: Instant, day: LocalDate, what: z.enum(['looked', 'searched', 'exported']),
});
export type Look = z.infer<typeof Look>;
