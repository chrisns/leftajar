import {
  addDays, coversHelp, playDay, pot, standing, whatIsWrongWithCorrection, within, whatIsWrongWith,
  type Answer, type AnswerInput, type Correction, type CorrectionInput, type Counted, type DayNotes, type RulesDraft,
} from '@leftajar/contract';
import type { Held } from './fun.ts';

// What a parent's answer about a stretch of time would do to the minutes, worked out before they tap. Pure.

export type Span = { deviceId: string; from: string; to: string };
type Notes = Pick<DayNotes, 'claims' | 'answers' | 'corrections' | 'counted'>;
export type Says = AnswerInput['says'];

const overlaps = (a: Span, b: Span): boolean => a.deviceId === b.deviceId && Date.parse(a.from) < Date.parse(b.to) && Date.parse(b.from) < Date.parse(a.to);
export const claimsIn = (notes: Notes, span: Span): DayNotes['claims'] => notes.claims.filter((c) => overlaps(c, span));
export const answersIn = (notes: Notes, span: Span): Answer[] => notes.answers.filter((a) => overlaps(a, span));
export const correctionsIn = (notes: Notes, span: Span): Correction[] => notes.corrections.filter((c) => overlaps(c, span));
const countedIn = (notes: Notes, span: Span): DayNotes['counted'] => notes.counted.filter((m) => m.deviceId === span.deviceId && within(span, m.at));

/** Seconds of each kind. said: past the free minutes, on a page that only the child has called school. */
export function countedAs(notes: Notes, span: Span): Record<Counted['as'] | 'said', number> {
  const sum = { fun: 0, trust: 0, said: 0, school: 0 };
  for (const m of countedIn(notes, span)) sum[m.as === 'school' && m.claimId !== null ? 'said' : m.as] += m.seconds;
  return sum;
}

/** Free minutes come back if a parent has called them school. One real minute counts once, however many laptops. */
function trustSeconds(notes: Notes, answers: readonly Answer[], day: string, timeZone: string): number {
  const byMinute = new Map<string, number>();
  for (const m of notes.counted) {
    if (m.as !== 'trust' || playDay(m.at, timeZone) !== day) continue;
    const stands = standing(notes.claims, answers, m.deviceId, m.at);
    if (stands?.says === 'school' && stands.by !== null) continue;
    byMinute.set(m.at, Math.min(60, (byMinute.get(m.at) ?? 0) + m.seconds));
  }
  return [...byMinute.values()].reduce((sum, s) => sum + s, 0);
}

export type Change = { funLeft: number; trustLeft: number };
export type Outcome = {
  before: Change; after: Change;
  /** The most that may still be given back for this stretch, in minutes. */
  canGive: number;
  /** The most that may be taken from tomorrow. 0 unless the rules allow taking. */
  canTake: number;
};
/**
 * `by` is this parent, or null if the page does not know who is signed in. Then an earlier answer of their own is taken
 * for the other parent's, and the kinder of the two is shown.
 */
export function outcomeOf(options: { says: Says; move: number; span: Span; notes: Notes; held: Held; rules: RulesDraft; by: string | null; at: string }): Outcome {
  const { says, move, span, notes, held, rules, at } = options;
  const by = options.by ?? 'you, not yet known';
  const mine: Answer = { id: 'not-sent-yet', childId: 'not-sent-yet', ...span, says, by, at };
  const answers = [...notes.answers, mine];
  const now = pot(rules, held.day, held.orders, held.used);
  const freed = trustSeconds(notes, notes.answers, held.day, rules.timeZone) - trustSeconds(notes, answers, held.day, rules.timeZone);
  const known = { answers, claims: notes.claims, counted: notes.counted, earlier: notes.corrections, rules, today: held.day };
  /** The rule is the contract's. This only looks for the biggest number it allows. */
  const most = (way: CorrectionInput['way'], day: string): number => {
    let found = 0;
    for (let minutes = 1; minutes <= 1440; minutes += 1) {
      if (whatIsWrongWithCorrection({ id: 'trying', childId: mine.childId, ...span, answerId: mine.id, way, minutes, day }, by, known)) break;
      found = minutes;
    }
    return found;
  };
  const given = says === 'school' ? move : 0;
  const spent = held.used?.day === held.day ? held.used : { day: held.day, funSeconds: 0, trustSeconds: 0 };
  const extra = given > 0 ? [{ id: 'not-sent-yet', by, at, what: { kind: 'correct' as const, day: held.day, minutes: given, correctionId: 'not-sent-yet' } }] : [];
  const after = pot(rules, held.day, [...held.orders, ...extra], { ...spent, trustSeconds: Math.max(0, spent.trustSeconds - freed) });
  return {
    before: { funLeft: now.funLeft, trustLeft: now.trustLeft }, after: { funLeft: after.funLeft, trustLeft: after.trustLeft },
    canGive: most('give-back', held.day), canTake: most('take', addDays(held.day, 1)),
  };
}

/** null if these rules may be saved, or what to tell the parent. The same test as the server's and the laptop's. */
export function problemWith(rules: RulesDraft): string | null {
  if (rules.sites.some(coversHelp)) return 'A help site can have no rule. It is always open and never noted.';
  return whatIsWrongWith(rules);
}
