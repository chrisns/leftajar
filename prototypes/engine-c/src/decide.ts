import {
  bestMatch, isConfidential, localNow, planFor, readAddress,
  type BlockReason, type Category, type Decide, type EngineInput, type Grant, type Verdict, type Window,
} from '@prototype/contract';
import { iso, isLive, MINUTE, ms, startOfMinute } from './time.ts';

/**
 * Look at the wall clock, run down the house rules in order, and look again within a minute.
 * Nothing works out in advance when a window opens, when midnight falls or when the clocks change.
 */
export const decide: Decide = (input) => {
  const { policy, url, lock } = input;
  const at = ms(input.now);
  const clock = localNow(input.now, policy.timeZone);
  const plan = planFor(policy, clock);
  const grants = allGrants(input);

  const minutesToday = plan.leisureMinutes + extraMinutes(grants, clock.localDate);
  const usedToday = input.leisureUsed.localDate === clock.localDate ? input.leisureUsed.seconds : 0;
  const leisureSecondsLeft = Math.max(0, minutesToday * 60 - usedToday);

  // 1 and 2. The laptop's own pages and help sites are never our business.
  const untouched = (category: 'system' | 'confidential'): Verdict =>
    ({ outcome: 'allow', category, reason: null, charged: false, leisureSecondsLeft, recheckAt: null });
  if (readAddress(url).kind === 'system') return untouched('system');
  if (isConfidential(policy, url)) return untouched('confidential');

  // 3. What kind of site is it?
  const siteGrants = grants.filter((g) => g.kind === 'site').filter((g) => isLive(g, at));
  const category: Category = (bestMatch(siteGrants, url) ?? bestMatch(policy.rules, url))?.category ?? policy.defaultCategory;

  // 4 to 7. Is there a reason to stop it?
  const isOpen = (windows: readonly Window[]): boolean => windows.some((w) => w.from <= clock.time && clock.time < w.to);
  const stop = (): BlockReason | null => {
    if (lock && (lock.until === null || at < ms(lock.until))) return 'locked';
    switch (category) {
      case 'blocked': return 'blocked';
      case 'ask': return 'ask';
      case 'always': return null;
      case 'homework': return isOpen(plan.homeworkWindows) ? null : 'outside-hours';
      case 'leisure': {
        const parentOpenedHours = grants.some((g) => g.kind === 'hours' && isLive(g, at));
        if (!isOpen(plan.leisureWindows) && !parentOpenedHours) return 'outside-hours';
        return leisureSecondsLeft > 0 ? null : 'no-time-left';
      }
    }
  };
  const reason = stop();
  const charged = reason === null && category === 'leisure';

  return {
    outcome: reason === null ? 'allow' : 'block', category, reason, charged, leisureSecondsLeft,
    recheckAt: iso(lookAgain(input, grants, at, charged ? leisureSecondsLeft : null)),
  };
};

/** From the policy and from commands. The same id counts once. */
function allGrants({ policy, extraGrants }: EngineInput): Grant[] {
  return [...new Map([...policy.grants, ...extraGrants].map((g) => [g.id, g])).values()];
}

const extraMinutes = (grants: readonly Grant[], today: string): number =>
  grants.reduce((sum, g) => (g.kind === 'time' && g.localDate === today ? sum + g.minutes : sum), 0);

/** The next minute, or sooner if the time runs out, or a lock or grant starts or ends part way through this one. */
function lookAgain({ lock }: EngineInput, grants: readonly Grant[], at: number, secondsLeft: number | null): number {
  const moments = [startOfMinute(at) + MINUTE];
  if (secondsLeft !== null) moments.push(at + secondsLeft * 1000);
  if (lock?.until) moments.push(ms(lock.until));
  for (const g of grants) if (g.kind !== 'time') moments.push(ms(g.from), ms(g.until));
  return Math.min(...moments.filter((m) => m > at));
}
