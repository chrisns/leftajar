import { isHelpSite, playDay, readAddress, type Question, type WhyShut } from '@leftajar-next/contract';
import { caseFor } from './case.ts';
import { iso } from './moments.ts';
import { stopsAt } from './outlook.ts';

/** 'trust-ends' does not shut the page: from then on it uses fun time. */
export type WarnedOf = WhyShut | 'trust-ends';

/** What the child has been told today, for each reason. Plain data: save it, or a restart says it all again. */
export type Told = { day: string; points: Partial<Record<WarnedOf, number[]>> };
export type Warning = { /** The true figure, not the warning point. */ secondsLeft: number; why: WarnedOf; at: string };

/**
 * Call at every look, for the page in front, and keep what comes back.
 *
 * Each point is said once for each reason, and if several are due together it is said once. Going to another page and back
 * says nothing again. More time brings the warnings back. Two points passed while the laptop slept are one warning.
 */
export function warn(question: Question, told: Told | null): { say: Warning | null; told: Told | null } {
  const { rules, now } = question;
  if (!rules) return { say: null, told };
  const day = playDay(now, rules.timeZone);
  const today: Told = told?.day === day ? told : { day, points: {} };
  const { house, now: at, said } = caseFor(question)!;
  const trust = isHelpSite(question.url) || readAddress(question.url).kind === 'system' ? null : house.trustEnds(at, question.used, said);
  // Shutting comes first: if both are due, that is the one to say.
  const ends: { at: string; why: WarnedOf }[] = [stopsAt(question), trust === null ? null : { at: iso(trust), why: 'trust-ends' as const }].filter((e) => e !== null);

  let say: Warning | null = null;
  const points = { ...today.points };
  for (const end of ends) {
    const secondsLeft = Math.ceil((Date.parse(end.at) - at) / 1000);
    if (secondsLeft <= 0) continue; // shut already
    const due = rules.warnAt.filter((minutes) => secondsLeft <= minutes * 60);
    const before = points[end.why] ?? [];
    if (due.some((minutes) => !before.includes(minutes))) say ??= { secondsLeft, why: end.why, at: end.at };
    points[end.why] = due;
  }
  return { say, told: { day, points } };
}
