import {
  bestMatch, isConfidential, planFor, readAddress,
  type Category, type DayPlan, type Decide, type EngineInput, type Grant, type Policy, type Verdict, type Window,
} from '@prototype/contract';
import { dayAt, momentsIn, parseInstant, toInstant, wallAt } from './clock.ts';

type Timed = Extract<Grant, { from: string }>;

/** The policy's copy of a grant wins over the command's. Newcomers go last, so they win a tie. */
const allGrants = (policy: Policy, extra: readonly Grant[]): Grant[] => {
  const known = new Map(policy.grants.map((g) => [g.id, g]));
  for (const grant of extra) if (!known.has(grant.id)) known.set(grant.id, grant);
  return [...known.values()];
};

const isLive = (grant: Timed, at: number): boolean => parseInstant(grant.from) <= at && at < parseInstant(grant.until);
const isOpen = (windows: readonly Window[], time: string): boolean => windows.some((w) => w.from <= time && time < w.to);
const windowsFor = (category: Category, plan: DayPlan): readonly Window[] =>
  category === 'leisure' ? plan.leisureWindows : category === 'homework' ? plan.homeworkWindows : [];

export const allowanceSeconds = (policy: Policy, extra: readonly Grant[], at: number): number => {
  const { date, weekday } = wallAt(at, policy.timeZone);
  const granted = allGrants(policy, extra).reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === date ? g.minutes : 0), 0);
  return (planFor(policy, { localDate: date, weekday }).leisureMinutes + granted) * 60;
};

export const decide: Decide = ({ policy, now, url, leisureUsed, extraGrants, lock }: EngineInput): Verdict => {
  const at = parseInstant(now);
  const day = dayAt(at, policy.timeZone);
  const { time } = wallAt(at, policy.timeZone);
  const plan = planFor(policy, { localDate: day.date, weekday: day.weekday });
  const grants = allGrants(policy, extraGrants);
  const usedMs = leisureUsed.localDate === day.date ? Math.round(leisureUsed.seconds * 1000) : 0;
  const leftMs = Math.max(0, allowanceSeconds(policy, extraGrants, at) * 1000 - usedMs);

  /** Moments that could change the answer. The end of the day always can: the time left starts again. */
  const verdict = (category: Verdict['category'], reason: Verdict['reason'], moments: readonly number[] = []): Verdict => {
    const charged = reason === null && category === 'leisure';
    const upcoming = [day.end, ...moments, ...(charged ? [at + leftMs] : [])].filter((moment) => moment > at);
    return {
      outcome: reason === null ? 'allow' : 'block', category, reason, charged,
      leisureSecondsLeft: leftMs / 1000, recheckAt: toInstant(Math.min(...upcoming)),
    };
  };

  if (readAddress(url).kind === 'system') return verdict('system', null);
  if (isConfidential(policy, url)) return verdict('confidential', null);

  const siteGrants = grants.filter((g) => g.kind === 'site');
  const hoursGrants = grants.filter((g) => g.kind === 'hours');
  const category = bestMatch(siteGrants.filter((g) => isLive(g, at)), url)?.category
    ?? bestMatch(policy.rules, url)?.category ?? policy.defaultCategory;
  const windows = windowsFor(category, plan);
  const lockEnd = lock?.until ? parseInstant(lock.until) : null;
  const moments = [
    ...momentsIn(day, windows.flatMap((w) => [w.from, w.to]), policy.timeZone),
    ...[...siteGrants, ...hoursGrants].flatMap((g) => [parseInstant(g.from), parseInstant(g.until)]),
    ...(lockEnd === null ? [] : [lockEnd]),
  ];

  if (lock && (lockEnd === null || at < lockEnd)) return verdict(category, 'locked', moments);
  switch (category) {
    case 'blocked': case 'ask': return verdict(category, category, moments);
    case 'always': return verdict(category, null, moments);
    case 'homework': return verdict(category, isOpen(windows, time) ? null : 'outside-hours', moments);
    case 'leisure': {
      const inHours = isOpen(windows, time) || hoursGrants.some((g) => isLive(g, at));
      return verdict(category, !inHours ? 'outside-hours' : leftMs === 0 ? 'no-time-left' : null, moments);
    }
  }
};

export type Change = { at: string; verdict: Verdict };
const HORIZON_DAYS = 8;

/**
 * When this page next opens or closes, if the child stays on it and nothing else happens.
 * null when it does not within eight days. Time spent on another laptop meanwhile would bring it forward.
 */
export function nextChange(input: EngineInput): Change | null {
  const { timeZone } = input.policy;
  const first = decide(input);
  const horizon = parseInstant(input.now) + HORIZON_DAYS * 86_400_000;
  let step = input;
  let verdict = first;
  while (verdict.recheckAt !== null && parseInstant(verdict.recheckAt) <= horizon) {
    const from = parseInstant(step.now);
    const localDate = wallAt(from, timeZone).date;
    const before = step.leisureUsed.localDate === localDate ? step.leisureUsed.seconds : 0;
    const spent = verdict.charged ? (parseInstant(verdict.recheckAt) - from) / 1000 : 0;
    step = { ...step, now: verdict.recheckAt, leisureUsed: { localDate, seconds: before + spent } };
    verdict = decide(step);
    if (verdict.outcome !== first.outcome) return { at: step.now, verdict };
  }
  return null;
}
