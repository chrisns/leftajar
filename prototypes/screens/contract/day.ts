import * as z from 'zod';
import { CaptureEvent } from './capture.ts';
import { Flag, Highlight, Hold, Look, PageMessages } from './care.ts';
import { Label, MinutesCorrection, Suggestion } from './judging.ts';
import { Id, LocalDate, PersonName } from './primitives.ts';
import { Session, StoredEvent } from './timeline.ts';

/** Settled by the parents, not by code. The first values are the studies' suggestions. */
export const FamilyChoices = z.strictObject({
  /** Days an ordinary picture and its text last. Printed on the child's card, so change it only with the children told. */
  keepDays: z.number().int().min(1).max(30),
  mayTakeMinutes: z.boolean(),
  maySearch: z.boolean(),
});
export type FamilyChoices = z.infer<typeof FamilyChoices>;
export const suggestedChoices: FamilyChoices = { keepDays: 7, mayTakeMinutes: false, maySearch: false };

/** One child's day. Parents and child get this same shape with the same contents. There is no private parents' version. */
export const Day = z.strictObject({
  childId: Id, childName: PersonName, localDate: LocalDate, choices: FamilyChoices,
  sessions: z.array(Session), events: z.array(StoredEvent),
  messages: z.array(PageMessages), highlights: z.array(Highlight),
  labels: z.array(Label), suggestions: z.array(Suggestion), corrections: z.array(MinutesCorrection),
  flags: z.array(Flag), holds: z.array(Hold), looks: z.array(Look),
  /** "Some pictures are put away. A grown-up will talk to you." Nothing says when or which page. */
  putAway: z.number().int().min(0),
  /** Said once for the day, with no times. Separate from gaps. */
  picturesBroken: z.boolean(),
  /** Whether a computer has read the words in the pictures. Left out means nobody asked it to say. A page must show it. */
  reading: z.strictObject({ turnedOn: z.boolean(), notReadYet: z.number().int().min(0), couldNotRead: z.number().int().min(0) }).optional(),
}).superRefine((day, ctx) => {
  const known = new Set(day.events.map((e) => e.id));
  const named = [
    ...day.sessions.flatMap((s) => [...s.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : [])), ...s.strips.flatMap((t) => t.eventIds)]),
    ...day.messages.flatMap((m) => m.rows.flatMap((r) => r.eventIds)),
    ...day.highlights.map((h) => h.eventId),
    ...day.suggestions.flatMap((s) => s.reasons.flatMap((r) => r.eventIds)),
  ];
  if (named.some((id) => !known.has(id))) ctx.addIssue({ code: 'custom', message: 'Names an event that is not in the day' });
  if ([...day.labels, ...day.corrections, ...day.flags, ...day.holds, ...day.looks].some((x) => x.childId !== day.childId)) {
    ctx.addIssue({ code: 'custom', message: 'Holds a record about another child' });
  }
});
export type Day = z.infer<typeof Day>;

/** The child's page: the same day, plus what is still on this laptop ("Not sent home yet"). */
export const ChildView = z.strictObject({ day: Day, notSentYet: z.array(CaptureEvent) });
export type ChildView = z.infer<typeof ChildView>;
