import {
  bestMatch, isConfidential, localNow, planFor, readAddress, type Category, type EngineInput, type Verdict, type Window,
} from '@prototype/contract';

/**
 * A second opinion for the random tests. It knows nothing about spans: it reads the wall clock at one moment and
 * applies the contract's rules line by line. It cannot say when things change, only what is true now.
 */
export function readAt(input: EngineInput): Omit<Verdict, 'recheckAt'> {
  const { policy, url, lock } = input;
  const now = Date.parse(input.now);
  const wall = localNow(input.now, policy.timeZone);
  const plan = planFor(policy, wall);
  const grants = [...policy.grants, ...input.extraGrants.filter((x) => !policy.grants.some((g) => g.id === x.id))];
  const live = (g: { from: string; until: string }): boolean => now >= Date.parse(g.from) && now < Date.parse(g.until);
  const inside = (windows: Window[]): boolean => windows.some((w) => wall.time >= w.from && wall.time < w.to);

  let minutes = plan.leisureMinutes;
  for (const g of grants) if (g.kind === 'time' && g.localDate === wall.localDate) minutes += g.minutes;
  const used = input.leisureUsed.localDate === wall.localDate ? input.leisureUsed.seconds : 0;
  const leisureSecondsLeft = Math.max(0, minutes * 60 - used);
  const answer = (category: Verdict['category'], reason: Verdict['reason']): Omit<Verdict, 'recheckAt'> =>
    ({ outcome: reason === null ? 'allow' : 'block', category, reason, charged: category === 'leisure' && reason === null, leisureSecondsLeft });

  if (readAddress(url).kind === 'system') return answer('system', null);
  if (isConfidential(policy, url)) return answer('confidential', null);
  const granted = bestMatch(grants.filter((g) => g.kind === 'site').filter(live), url);
  const category: Category = (granted ?? bestMatch(policy.rules, url))?.category ?? policy.defaultCategory;
  if (lock !== null && (lock.until === null || now < Date.parse(lock.until))) return answer(category, 'locked');
  switch (category) {
    case 'ask': case 'blocked': return answer(category, category);
    case 'always': return answer(category, null);
    case 'homework': return answer(category, inside(plan.homeworkWindows) ? null : 'outside-hours');
    case 'leisure': {
      const open = inside(plan.leisureWindows) || grants.some((g) => g.kind === 'hours' && live(g));
      return answer(category, !open ? 'outside-hours' : leisureSecondsLeft === 0 ? 'no-time-left' : null);
    }
  }
}
