import type { Answer, Claim, Correction, CorrectionInput } from './claims.ts';
import { addUp, costOf, type Counted, type Used } from './pot.ts';
import { planFor, type RulesDraft } from './rules.ts';
import { playDay, within } from './times.ts';

// Minutes come back in one of two ways, and never in both. While a day lasts, it is added up again without what a parent has called
// school. What comes too late for that day is moved to a later one by a correction.

type Here = Counted & { deviceId: string };
const sumOn = (day: string, minutes: readonly Here[], timeZone: string, answers: readonly Answer[]): Used =>
  addUp(minutes, timeZone, answers).find((u) => u.day === day) ?? { day, funSeconds: 0, trustSeconds: 0 };
/** Seconds of that day's play already moved to later ones. */
const movedFrom = (day: string, timeZone: string, corrections: readonly Correction[]): number =>
  corrections.filter((c) => c.way === 'give-back' && playDay(c.from, timeZone) === day && c.day > day).reduce((sum, c) => sum + c.minutes * 60, 0);

type Costs = Pick<RulesDraft, 'timeZone' | 'trustMinutes' | 'unlistedAfter'>;
/** What a day has cost, over every laptop. Minutes moved to a later day stay spent on their own, or they could be played on both. */
export function dayUsed(day: string, minutes: readonly Here[], rules: Costs, said: { answers: readonly Answer[]; corrections: readonly Correction[] }): Used {
  const { timeZone } = rules;
  const now = sumOn(day, minutes, timeZone, said.answers);
  const freed = costOf(rules, sumOn(day, minutes, timeZone, [])) - costOf(rules, now);
  return { ...now, funSeconds: now.funSeconds + Math.min(freed, movedFrom(day, timeZone, said.corrections)) };
}

const mayCost = (rules: Costs, m: Counted): boolean => m.as === 'fun' || (m.as === 'trust' && rules.unlistedAfter === 'uses-fun');

type Known = {
  /** Every parent's, over the whole of the days in the stretch, in the order they were given. */
  answers: readonly Answer[];
  claims: readonly (Claim & { deviceId: string })[];
  /** On every laptop, and outside this stretch as well: one real minute cost at most 60 seconds over all of them. */
  counted: readonly Here[];
  /** In the order they were made. */
  earlier: readonly Correction[]; rules: RulesDraft; today: string;
};

/**
 * The most minutes of this stretch that may still go to `c.day`, once a parent has called it school. Only what was played on a day
 * before that one: the rest came back by itself. Nor what was called school while its own day lasted, by either parent.
 */
export function mostToGiveBack(c: Pick<CorrectionInput, 'id' | 'deviceId' | 'from' | 'to' | 'day'>, { answers, counted, earlier, rules, today }: Known): number {
  const { timeZone } = rules;
  const here = counted.filter((m) => mayCost(rules, m) && m.deviceId === c.deviceId && within(c, m.at));
  let seconds = 0;
  for (const day of new Set(here.map((m) => playDay(m.at, timeZone)))) {
    if (day >= c.day) continue;
    const thatDay = counted.filter((m) => playDay(m.at, timeZone) === day);
    // Under a name of its own, so that thinking again later does not make it unpaid.
    const inTime = day === today ? [] : answers.filter((a) => a.says === 'school' && playDay(a.at, timeZone) === day).map((a) => ({ ...a, by: 'in time, ' + a.id }));
    const freed = costOf(rules, sumOn(day, thatDay, timeZone, inTime)) - costOf(rules, sumOn(day, thatDay, timeZone, [...inTime, ...answers]));
    const left = freed - movedFrom(day, timeZone, earlier.filter((e) => e.id !== c.id));
    seconds += Math.max(0, Math.min(left, here.filter((m) => playDay(m.at, timeZone) === day).reduce((sum, m) => sum + m.seconds, 0)));
  }
  return Math.ceil(seconds / 60);
}

/** null if it may be done, or what to tell the parent. */
export function whatIsWrongWithCorrection(c: CorrectionInput, by: string, known: Known): string | null {
  const answer = known.answers.find((a) => a.id === c.answerId);
  if (!answer || answer.childId !== c.childId || answer.by !== by) return 'First say what it was';
  if (answer.deviceId !== c.deviceId || Date.parse(c.from) < Date.parse(answer.from) || Date.parse(c.to) > Date.parse(answer.to)) return 'Outside the time you answered for';
  if (c.day < known.today) return 'That day is over';
  const here = known.counted.filter((m) => m.deviceId === c.deviceId && within(c, m.at));
  if (c.way === 'give-back') {
    if (answer.says !== 'school') return 'Only time for school is given back';
    if (c.minutes <= mostToGiveBack(c, known)) return null;
    return here.some((m) => mayCost(known.rules, m) && playDay(m.at, known.rules.timeZone) >= c.day) ? 'Calling it school has given that back already' : 'More than was used';
  }
  const minutesOf = (list: typeof here): number => Math.ceil(list.reduce((sum, m) => sum + m.seconds, 0) / 60);
  const before = known.earlier.filter((e) => e.way === c.way && e.id !== c.id);
  const same = before.filter((e) => e.deviceId === c.deviceId && Date.parse(e.from) < Date.parse(c.to) && Date.parse(c.from) < Date.parse(e.to));
  const already = same.reduce((sum, e) => sum + e.minutes, 0);
  if (!known.rules.mayTakeMinutes) return 'You chose never to take minutes';
  if (answer.says !== 'own-interest') return 'Only their own interest can cost minutes';
  // Honesty is never charged for: "just finding out" and the homework list cannot be taken.
  const school = new Set(known.claims.filter((k) => k.deviceId === c.deviceId && k.button === 'for-school').map((k) => k.id));
  if (c.minutes + already > minutesOf(here.filter((m) => m.as === 'trust' && m.claimId !== null && school.has(m.claimId)))) return 'More than was called school';
  const thatDay = before.filter((e) => e.day === c.day).reduce((sum, e) => sum + e.minutes, 0);
  return c.minutes + thatDay <= Math.floor(planFor(known.rules, c.day).funMinutes / 2) ? null : 'Never more than half of a day';
}
