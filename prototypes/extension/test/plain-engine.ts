import {
  bestMatch, isConfidential, localNow, planFor, readAddress, type Category, type Decide, type Verdict,
} from '@prototype/contract';

/** A stand-in for tests only, written from README.md, so they do not depend on which real engine is finished. */
export const plainDecide: Decide = ({ policy, now, url, leisureUsed, extraGrants, lock }) => {
  const at = Date.parse(now);
  const today = localNow(now, policy.timeZone);
  const plan = planFor(policy, today);
  const grants = [...new Map([...policy.grants, ...extraGrants].map((g) => [g.id, g])).values()];
  const live = (g: { from: string; until: string }): boolean => Date.parse(g.from) <= at && at < Date.parse(g.until);
  const granted = grants.filter((g) => g.kind === 'time' && g.localDate === today.localDate).reduce((sum, g) => sum + (g.kind === 'time' ? g.minutes : 0), 0);
  const left = Math.max(0, (plan.leisureMinutes + granted) * 60 - (leisureUsed.localDate === today.localDate ? leisureUsed.seconds : 0));
  const nextMinute = (Math.floor(at / 60_000) + 1) * 60_000; // early is allowed
  const answer = (category: Verdict['category'], reason: Verdict['reason'] = null): Verdict => ({
    outcome: reason ? 'block' : 'allow', category, reason, charged: category === 'leisure' && !reason, leisureSecondsLeft: left,
    recheckAt: category === 'system' || category === 'confidential' ? null : new Date(nextMinute).toISOString(),
  });

  if (readAddress(url).kind === 'system') return answer('system');
  if (isConfidential(policy, url)) return answer('confidential');
  const site = bestMatch(grants.filter((g) => g.kind === 'site').filter(live), url);
  const category: Category = site?.category ?? bestMatch(policy.rules, url)?.category ?? policy.defaultCategory;
  if (lock && (!lock.until || at < Date.parse(lock.until))) return answer(category, 'locked');
  const open = (windows: { from: string; to: string }[]): boolean => windows.some((w) => w.from <= today.time && today.time < w.to);
  switch (category) {
    case 'blocked': case 'ask': return answer(category, category);
    case 'always': return answer(category);
    case 'homework': return answer(category, open(plan.homeworkWindows) ? null : 'outside-hours');
    case 'leisure':
      if (!open(plan.leisureWindows) && !grants.some((g) => g.kind === 'hours' && live(g))) return answer(category, 'outside-hours');
      return answer(category, left > 0 ? null : 'no-time-left');
  }
};
