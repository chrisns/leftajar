import {
  bestMatch, isConfidential, localNow, planFor, readAddress, type Category, type Decide, type Verdict, type Window,
} from '@prototype/contract';

/** The least that can play the part of an engine, so the simulator can be tried without one. Not a fourth contender. */
export const decide: Decide = ({ policy, now, url, leisureUsed, extraGrants, lock }) => {
  const at = Date.parse(now);
  const today = localNow(now, policy.timeZone);
  const plan = planFor(policy, today);
  const grants = [...policy.grants, ...extraGrants.filter((g) => !policy.grants.some((p) => p.id === g.id))];
  const isLive = (g: { from: string; until: string }): boolean => Date.parse(g.from) <= at && at < Date.parse(g.until);
  const isOpen = (windows: readonly Window[]): boolean => windows.some((w) => w.from <= today.time && today.time < w.to);

  let allowance = plan.leisureMinutes * 60;
  for (const g of grants) if (g.kind === 'time' && g.localDate === today.localDate) allowance += g.minutes * 60;
  const left = Math.max(0, allowance - (leisureUsed.localDate === today.localDate ? leisureUsed.seconds : 0));

  // Every window and midnight falls on a whole minute. Grants, locks and running out may not.
  const edges = [
    (Math.floor(at / 60_000) + 1) * 60_000,
    ...(left > 0 ? [at + left * 1000] : []),
    ...grants.flatMap((g) => (g.kind === 'time' ? [] : [Date.parse(g.from), Date.parse(g.until)])),
    ...(lock?.until ? [Date.parse(lock.until)] : []),
  ].filter((edge) => edge > at);
  const answer = (category: Verdict['category'], reason: Verdict['reason'] = null): Verdict => ({
    outcome: reason ? 'block' : 'allow', category, reason, charged: category === 'leisure' && !reason,
    leisureSecondsLeft: left, recheckAt: new Date(Math.min(...edges)).toISOString(),
  });

  if (readAddress(url).kind === 'system') return answer('system');
  if (isConfidential(policy, url)) return answer('confidential');
  const sites = grants.filter((g) => g.kind === 'site').filter(isLive);
  const category: Category = (bestMatch(sites, url) ?? bestMatch(policy.rules, url))?.category ?? policy.defaultCategory;
  if (lock && (lock.until === null || at < Date.parse(lock.until))) return answer(category, 'locked');
  if (category === 'ask' || category === 'blocked') return answer(category, category);
  if (category === 'homework' && !isOpen(plan.homeworkWindows)) return answer(category, 'outside-hours');
  if (category !== 'leisure') return answer(category);
  if (!isOpen(plan.leisureWindows) && !grants.some((g) => g.kind === 'hours' && isLive(g))) return answer(category, 'outside-hours');
  return answer(category, left === 0 ? 'no-time-left' : null);
};
