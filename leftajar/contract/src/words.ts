import * as z from 'zod';
import { forwards } from './times.ts';
import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { Page } from './address.ts';

// ---------- Copied from the page by the laptop ----------

/** As the page shows it. Never the box somebody is still typing in. A name is a lead, not proof. */
export const Posted = z.object({
  kind: z.enum(['comment', 'reply', 'suggestion', 'chat']),
  author: z.string().min(1).max(200).nullable(),
  /** The page's own words: "4:12 PM Today". */
  timeShown: z.string().min(1).max(100).nullable(),
  text: z.string().min(1).max(5000),
});
export type Posted = z.infer<typeof Posted>;
/** 'read' with no messages is the ONLY one that means none were showing. */
export const Panel = z.discriminatedUnion('state', [
  z.object({ state: z.literal('read'), messages: z.array(Posted).max(300), cutShort: z.boolean() }),
  z.object({ state: z.literal('shut') }),
  z.object({ state: z.literal('unreadable') }),
]);
export type Panel = z.infer<typeof Panel>;
/**
 * The words of one picture's page. Sent after its minute, so a failure here never costs a picture. The server drops it
 * without complaint if it does not hold that picture, seals it, and deletes it with the picture.
 * A picture with none of these was NOT READ. All of 0.1's are so. It must never be shown as "no messages".
 */
export const PageWords = z.object({ pictureId: Id, comments: Panel, chat: Panel });
export type PageWords = z.infer<typeof PageWords>;
/** The whole message. The laptop cuts a very long page to fit, and sets cutShort. */
export const mostWordsBytes = 400_000;

// ---------- Worked out when a day is opened, never stored ----------

const seen = { deviceId: Id, pictureIds: z.array(Id).min(1), first: Instant, last: Instant };
export const FoundMessage = z.discriminatedUnion('from', [
  z.object({
    ...seen, from: z.literal('page'), message: Posted,
    /** Most on show at once: the same insult ten times is not one insult. */
    copies: z.number().int().min(1),
    /** A later reading did not show it. Never say "deleted": it may only have scrolled away. */
    noLongerOnPage: z.boolean(),
  }),
  /** Read out of the picture because the page's words failed. We cannot tell who wrote it. */
  z.object({ ...seen, from: z.literal('picture'), line: ShortText }),
]);
export type FoundMessage = z.infer<typeof FoundMessage>;
export const PageMessages = z.object({
  page: Page, messages: z.array(FoundMessage),
  /** Pictures of this page whose words failed, or were never sent. More than none must be shown, even with no messages. */
  notRead: Count,
});
export type PageMessages = z.infer<typeof PageMessages>;

/** Points at something and says why. No score, no alert, no claim about who wrote it, and it never changes the order. */
export const Mark = z.object({
  pictureId: Id,
  because: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('listed-word'), word: ShortText, message: Posted }),
    z.object({ kind: z.literal('new-name'), name: ShortText }),
    z.object({ kind: z.literal('new-site'), site: ShortText }),
  ]),
});
export type Mark = z.infer<typeof Mark>;

const ReasonKind = z.enum(['pages-match-topic', 'returned-to-schoolwork', 'opened-from-school-page', 'no-school-page', 'no-page-matches-topic']);
export const Reason = z.object({ kind: ReasonKind, /** The sentence shown: "Went back to the Vikings report twice". */ text: ShortText, pictureIds: z.array(Id).min(1) });
export type Reason = z.infer<typeof Reason>;
export const pointsTo = (kind: Reason['kind']): 'school' | 'own-interest' => (kind === 'no-school-page' || kind === 'no-page-matches-topic' ? 'own-interest' : 'school');
/** Software's guess. It has no minutes and no score, so it cannot move time. Without five pictures and two kinds of reason that agree it says 'cannot-tell'. */
export const Suggestion = z.object({
  deviceId: Id, from: Instant, to: Instant,
  says: z.enum(['school', 'own-interest', 'changed-part-way', 'cannot-tell']),
  /** For 'changed-part-way' only. */
  changedAt: Instant.nullable(),
  pictures: Count, reasons: z.array(Reason).max(10),
  /** One plain sentence on why it could or could not suggest anything. */
  because: ShortText,
}).refine(forwards, 'Must end after it starts').superRefine((s, ctx) => {
  const wrong = (message: string): void => { ctx.addIssue({ code: 'custom', message }); };
  const kinds = (side: 'school' | 'own-interest'): number => new Set(s.reasons.filter((r) => pointsTo(r.kind) === side).map((r) => r.kind)).size;
  if ((s.says === 'changed-part-way') !== (s.changedAt !== null)) wrong('changedAt goes with changed-part-way only');
  if (s.changedAt !== null && !(Date.parse(s.from) < Date.parse(s.changedAt) && Date.parse(s.changedAt) < Date.parse(s.to))) wrong('changedAt must be inside');
  if (s.says === 'cannot-tell') return;
  if (s.pictures < 5) wrong('Five pictures are needed');
  const agree = s.says === 'school' ? kinds('school') >= 2 && kinds('own-interest') === 0
    : kinds('own-interest') >= 2 && (s.says === 'changed-part-way' || kinds('school') === 0);
  if (!agree) wrong('Two kinds of reason must agree');
});
export type Suggestion = z.infer<typeof Suggestion>;

/** The family's own words. The children can see both lists. */
export const FamilyWords = z.object({ /** Marked in messages. "*" is any one word. */ marked: z.array(ShortText).max(500), /** From the school's note this term. */ topics: z.array(ShortText).max(60) });
export type FamilyWords = z.infer<typeof FamilyWords>;

// ---------- Searching ----------

/** Written down before it is answered. The child sees who looked for what, on the day they looked. */
export const Searched = z.object({ by: ShortText, at: Instant, words: ShortText });
export type Searched = z.infer<typeof Searched>;
export const SearchResult = z.object({
  found: z.array(z.object({ pictureId: Id, localDate: LocalDate, foundIn: z.enum(['page-name', 'message', 'picture']), line: ShortText })),
  more: z.boolean(),
  /** Pictures nobody has read the words of. Must be shown beside the result: not found is not "it was never there". */
  notRead: Count,
});
export type SearchResult = z.infer<typeof SearchResult>;

// ---------- Flags: raised by a person ----------

/** Five choices and no typing, so a child need not find words. Nothing is sent until they say yes. */
export const Trouble = z.enum(['someone-was-horrible', 'saw-something-upsetting', 'asked-for-photo-or-secret', 'did-something-i-regret', 'something-else']);
export type Trouble = z.infer<typeof Trouble>;
export const Flag = z.object({
  id: Id, deviceId: Id, at: Instant, pictureId: Id.nullable(),
  raised: z.discriminatedUnion('who', [z.object({ who: z.literal('child'), what: Trouble }), z.object({ who: z.literal('parent'), by: ShortText, words: ShortText })]),
  /** Until a parent opens it, tell the child to go and find someone. */
  seen: z.object({ by: ShortText, at: Instant }).nullable(),
});
export type Flag = z.infer<typeof Flag>;
