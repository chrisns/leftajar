import {
  addDays, costOf, coversHelp, dayUsed, mostToGiveBack, pot, whatIsWrongWithCorrection, within, whatIsWrongWith,
  type Answer, type AnswerInput, type Correction, type Counted, type DayNotes, type Order, type RulesDraft,
} from '@leftajar/contract';
import { splitLanding, type Split } from '@leftajar/rules';
import type { Held } from './fun.ts';

// What a parent's answer about a stretch of time would do to the minutes, worked out before they tap. Pure.

export type Span = { deviceId: string; from: string; to: string };
export type Notes = Pick<DayNotes, 'claims' | 'answers' | 'corrections' | 'counted'>;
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

export type Change = { funLeft: number; trustLeft: number };
export type Outcome = {
  before: Change; after: Change;
  /** What comes back, in minutes, and on which day. `today` can still be played today. */
  back: Split;
  /** The part of it that a correction must send. The rest, played today, comes back by the answer alone, so nobody can choose to leave it. */
  sends: { day: string; minutes: number }[];
  /** The most that may be taken from tomorrow. 0 unless the rules allow taking. */
  canTake: number;
  /** Seconds of today's fun time that come back by the answer alone. */
  freed: number;
  /** How things would stand after it, to ask about the next stretch. */
  next: { notes: Notes; held: Held };
};
/**
 * `by` is this parent, or null if the page does not know who is signed in. Then an earlier answer of their own is taken
 * for the other parent's, and the kinder of the two is shown. `gives` is false for "Leave it".
 */
export function outcomeOf(options: { says: Says; gives?: boolean; span: Span; notes: Notes; held: Held; rules: RulesDraft; by: string | null; at: string }): Outcome {
  const { says, gives = true, span, notes, held, rules, at } = options;
  const by = options.by ?? 'you, not yet known';
  const id = 'not-sent-yet-' + notes.answers.length;
  const mine: Answer = { id, childId: 'not-sent-yet', ...span, says, by, at };
  const answers = [...notes.answers, mine];
  const today = held.day;
  const known = { answers, claims: notes.claims, counted: notes.counted, earlier: notes.corrections, rules, today };
  const toDay = (day: string): number => (says === 'school' ? mostToGiveBack({ id: mine.id, ...span, day }, known) : 0);
  const used = (said: { answers: readonly Answer[]; corrections: readonly Correction[] }) => dayUsed(today, notes.counted, rules, said);
  const [was, is] = [used(notes), used({ answers, corrections: notes.corrections })];
  // By itself, from today. And from a day that is over, which must be sent.
  const freed = says === 'school' ? Math.max(0, costOf(rules, was) - costOf(rules, is)) : 0;
  const itself = Math.ceil(freed / 60);
  const over = gives ? toDay(today) : 0;
  const back = splitLanding(itself + over, { rules: held.rules, orders: held.orders, used: held.used, now: at }) ?? { today: itself, later: null };
  const sends = [
    { day: today, minutes: Math.min(over, Math.max(0, back.today - itself)) },
    ...(back.later ? [{ day: back.later.day, minutes: Math.min(back.later.minutes, toDay(back.later.day)) }] : []),
  ].filter((s) => s.minutes > 0);

  const corrections = [...notes.corrections, ...sends.map((s, i): Correction => ({ ...s, id: `${id}-${i}`, childId: mine.childId, ...span, answerId: mine.id, way: 'give-back', by, at }))];
  const then = used({ answers, corrections });
  const spent = held.used?.day === today ? held.used : { day: today, funSeconds: 0, trustSeconds: 0 };
  // What home last said, changed by as much as this changes it: home may have heard of minutes that these notes have not.
  const orders: Order[] = [...held.orders, ...sends.map(({ day, minutes }, i) => ({ id: `${id}-${i}`, by, at, what: { kind: 'correct' as const, day, minutes, correctionId: `${id}-${i}` } }))];
  const usedThen = { day: today, funSeconds: Math.max(0, spent.funSeconds + then.funSeconds - was.funSeconds), trustSeconds: Math.max(0, spent.trustSeconds + then.trustSeconds - was.trustSeconds) };
  const after = pot(rules, today, orders, usedThen);
  const now = pot(rules, today, held.orders, held.used);
  /** The rule is the contract's. This only looks for the biggest number it allows. */
  const canTake = (): number => {
    let found = 0;
    for (let minutes = 1; minutes <= 1440; minutes += 1) {
      if (whatIsWrongWithCorrection({ id: 'trying', childId: mine.childId, ...span, answerId: mine.id, way: 'take', minutes, day: addDays(today, 1) }, by, known)) break;
      found = minutes;
    }
    return found;
  };
  return { before: { funLeft: now.funLeft, trustLeft: now.trustLeft }, after: { funLeft: after.funLeft, trustLeft: after.trustLeft }, back, sends, canTake: canTake(), freed, next: { notes: { ...notes, answers, corrections }, held: { ...held, orders, used: usedThen } } };
}

/** null if these rules may be saved, or what to tell the parent. The same test as the server's and the laptop's. */
export function problemWith(rules: RulesDraft): string | null {
  if (rules.sites.some(coversHelp)) return 'A help site can have no rule. It is always open and never noted.';
  return whatIsWrongWith(rules);
}
