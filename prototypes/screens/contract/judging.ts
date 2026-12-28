import * as z from 'zod';
import { Id, inSpan, Instant, LocalDate, Minute, minutesBetween, PersonName, ShortText, Span } from './primitives.ts';

// Homework or own interest. People label, software may suggest, and only a parent's correction touches minutes.

export const LabelName = z.enum(['homework', 'personal', 'not-sure']);
export type LabelName = z.infer<typeof LabelName>;

/** Never changed or deleted while the pictures last. A new answer is a new label. Software cannot be the setter. */
export const Label = z.strictObject({
  id: Id, childId: Id, span: Span, label: LabelName, at: Instant,
  setBy: z.discriminatedUnion('who', [
    /** words are the child's own: "volcano poster". */
    z.strictObject({ who: z.literal('child'), words: ShortText.nullable() }),
    z.strictObject({ who: z.literal('parent'), name: PersonName }),
  ]),
});
export type Label = z.infer<typeof Label>;

/**
 * The answer that stands for one minute. Each person's newest answer counts. A parent beats the child, "homework" beats
 * "personal" when parents differ, and a parent's "not sure" leaves the child's word standing. Null: nobody has said.
 */
export function standingLabel(labels: readonly Label[], deviceId: string, minute: string): Label | null {
  const newest = new Map<string, Label>();
  for (const label of labels.filter((l) => inSpan(l.span, deviceId, minute))) {
    const person = label.setBy.who === 'child' ? 'child' : 'parent ' + label.setBy.name;
    const before = newest.get(person);
    if (!before || Date.parse(before.at) <= Date.parse(label.at)) newest.set(person, label);
  }
  const child = newest.get('child') ?? null;
  const parents = [...newest.values()].filter((l) => l !== child);
  return parents.find((l) => l.label === 'homework') ?? parents.find((l) => l.label === 'personal') ?? child ?? parents[0] ?? null;
}

/** A plain fact from titles, addresses and times, with the pictures that show it. Never "the picture looks like". */
export const Reason = z.strictObject({
  kind: z.enum([
    'pages-match-topic', 'returned-to-schoolwork', 'opened-from-school-page',
    'no-school-page', 'no-page-matches-topic',
  ]),
  /** The sentence shown: "Went back to the Vikings report twice". */
  text: ShortText,
  eventIds: z.array(Id).min(1),
});
export type Reason = z.infer<typeof Reason>;
export const pointsTo = (kind: Reason['kind']): 'homework' | 'personal' =>
  kind === 'no-school-page' || kind === 'no-page-matches-topic' ? 'personal' : 'homework';

/**
 * Software's guess. There is no score and no minutes field, so a suggestion cannot move time. To suggest anything it needs
 * five pictures and two kinds of reason that agree; otherwise it says "cannot-tell" and still lists the facts.
 */
export const Suggestion = z.strictObject({
  span: Span,
  says: z.enum(['homework', 'personal', 'changed-part-way', 'cannot-tell']),
  /** For changed-part-way only: where it seems to stop being homework. */
  changedAt: Minute.nullable(),
  pictures: z.number().int().min(0),
  reasons: z.array(Reason).max(10),
}).superRefine((s, ctx) => {
  const problem = (message: string): void => { ctx.addIssue({ code: 'custom', message }); };
  const kinds = (side: 'homework' | 'personal'): number =>
    new Set(s.reasons.filter((r) => pointsTo(r.kind) === side).map((r) => r.kind)).size;
  if ((s.says === 'changed-part-way') !== (s.changedAt !== null)) problem('changedAt goes with changed-part-way only');
  if (s.changedAt !== null && !(s.span.from < s.changedAt && s.changedAt < s.span.to)) problem('changedAt must be inside the stretch');
  if (s.says === 'cannot-tell') return;
  if (s.pictures < 5) problem('Five pictures are needed to suggest anything');
  const enough = s.says === 'homework'
    ? kinds('homework') >= 2 && kinds('personal') === 0
    : kinds('personal') >= 2 && (s.says === 'changed-part-way' || kinds('homework') === 0);
  if (!enough) problem('Two kinds of reason must agree');
});
export type Suggestion = z.infer<typeof Suggestion>;

/** What a parent presses. "take" is refused unless FamilyChoices.mayTakeMinutes is true. */
const correctionFields = {
  id: Id, childId: Id, span: Span,
  /** The parent's own label this follows from. homework gives back; personal may take. */
  labelId: Id,
  kind: z.enum(['give-back', 'take']),
  minutes: z.number().int().min(1).max(1440),
  /** The day whose play time changes. */
  appliesOn: LocalDate,
  /** What the software was suggesting when the parent chose, if anything. Kept so a bad suggestion can be traced. */
  suggestionShown: Suggestion.nullable(),
};
const fits = (c: { minutes: number; span: Span }): boolean => c.minutes <= minutesBetween(c.span.from, c.span.to);
export const CorrectionInput = z.strictObject(correctionFields).refine(fits, 'More minutes than the stretch has');
export type CorrectionInput = z.infer<typeof CorrectionInput>;
/** A separate line in the record. The minutes first counted are never rewritten. */
export const MinutesCorrection = z.strictObject({ ...correctionFields, by: PersonName, at: Instant }).refine(fits, 'More minutes than the stretch has');
export type MinutesCorrection = z.infer<typeof MinutesCorrection>;

/** Null if allowed, or what is wrong. The store must also check against the minutes really charged, which live elsewhere. */
export function correctionProblem(c: CorrectionInput, labels: readonly Label[], mayTakeMinutes: boolean): string | null {
  const label = labels.find((l) => l.id === c.labelId);
  if (!label || label.childId !== c.childId || label.setBy.who !== 'parent') return 'A correction needs a parent\'s own label';
  if (label.span.deviceId !== c.span.deviceId || c.span.from < label.span.from || c.span.to > label.span.to) return 'Outside the labelled stretch';
  if (c.kind === 'give-back') return label.label === 'homework' ? null : 'Giving back needs the label homework';
  if (!mayTakeMinutes) return 'Taking minutes is turned off';
  return label.label === 'personal' ? null : 'Taking needs the label personal';
}
