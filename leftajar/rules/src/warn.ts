import { isHelpSite, playDay, readAddress, type Question, type WhyShut } from '@leftajar/contract';
import { caseFor } from './case.ts';
import { iso } from './moments.ts';
import { stopsAt } from './outlook.ts';

/** 'trust-ends' does not shut the page: from then on it uses fun time. */
export type WarnedOf = WhyShut | 'trust-ends';

/** What the child has been told today, for each reason. 'here': see below. Plain data: save it, or a restart says it all again. */
export type Told = { day: string; points: Partial<Record<WarnedOf | `${WarnedOf} here`, number[]>> };
export type Warning = { /** The true figure, not the warning point. */ secondsLeft: number; why: WarnedOf; at: string };

/**
 * Call at every look, for the page in front, and keep what comes back.
 *
 * Each point is said once for each reason, and if several are due together it is said once. Going to another page and back
 * says nothing again, even where that page has longer. More time, or a stop taken back, brings the warnings back. Two points
 * passed while the laptop slept are one warning.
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

  /** Seconds left for a reason whatever page is in front. Infinity: not today. null: only a page can tell. */
  function leftFor(why: string): number | null {
    const { funLeft, trustLeft } = house.at(at, question.used, null).pot;
    if (why === 'no-time-left') return funLeft;
    if (why === 'trust-ends') return trustLeft;
    if (why !== 'stopped' && why !== 'fun-closed' && why !== 'laptop-closed') return null;
    const moments = [at, ...house.edges(at)];
    // Fun always ends with the day, whatever tomorrow opens with.
    const next = moments.find((m) => house.hoursAt(m) === why) ?? (why === 'fun-closed' ? moments.at(-1)! : Infinity);
    return (next - at) / 1000;
  }

  let say: Warning | null = null;
  // A point stays said for as long as there is no more time than that, wherever the child goes.
  const points: Told['points'] = {};
  for (const [why, marks] of Object.entries(today.points) as [keyof Told['points'], number[]][]) {
    const left = leftFor(why);
    points[why] = left === null ? marks : marks.filter((minutes) => left <= minutes * 60);
  }
  for (const end of ends) {
    const secondsLeft = Math.ceil((Date.parse(end.at) - at) / 1000);
    if (secondsLeft <= 0) continue; // shut already
    const due = rules.warnAt.filter((minutes) => secondsLeft <= minutes * 60);
    // Trust time keeps a page open past the moment others shut, so it has a countdown of its own. A second allows for rounding.
    const key = secondsLeft > (leftFor(end.why) ?? Infinity) + 1 ? `${end.why} here` as const : end.why;
    const before = points[key] ?? [];
    points[key] = due;
    if (!due.some((minutes) => !before.includes(minutes))) continue;
    say ??= { secondsLeft, why: end.why, at: end.at };
    points[end.why] = due;
  }
  return { say, told: { day, points } };
}
