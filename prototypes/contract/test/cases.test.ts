import { expect, test } from 'vitest';
import {
  bestMatch, engineCases, isConfidential, localNow, planFor, readAddress,
  type Category, type EngineInput, type Verdict, type Window,
} from '../src/index.ts';

// Not an engine: the plainest reading of the contract's rules, here only to prove the shared cases agree with it.
// It has no recheckAt. Engines should be written from the rules, not from this.
function plainReading({ policy, now, url, leisureUsed, extraGrants, lock }: EngineInput): Omit<Verdict, 'recheckAt'> {
  const at = Date.parse(now);
  const today = localNow(now, policy.timeZone);
  const plan = planFor(policy, today);
  const grants = [...new Map([...extraGrants, ...policy.grants].map((g) => [g.id, g])).values()];
  const live = <G extends { from: string; until: string }>(g: G): boolean => Date.parse(g.from) <= at && at < Date.parse(g.until);

  const extra = grants.reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === today.localDate ? g.minutes : 0), 0);
  const used = leisureUsed.localDate === today.localDate ? leisureUsed.seconds : 0;
  const leisureSecondsLeft = Math.max(0, (plan.leisureMinutes + extra) * 60 - used);
  const verdict = (category: Verdict['category'], reason: Verdict['reason'] = null): Omit<Verdict, 'recheckAt'> => ({
    outcome: reason ? 'block' : 'allow', category, reason, charged: !reason && category === 'leisure', leisureSecondsLeft,
  });

  if (readAddress(url).kind === 'system') return verdict('system');
  if (isConfidential(policy, url)) return verdict('confidential');

  const siteGrants = grants.filter((g) => g.kind === 'site').filter(live);
  const category: Category = bestMatch(siteGrants, url)?.category ?? bestMatch(policy.rules, url)?.category ?? policy.defaultCategory;
  if (lock && (lock.until === null || at < Date.parse(lock.until))) return verdict(category, 'locked');

  const open = (windows: readonly Window[]): boolean => windows.some((w) => w.from <= today.time && today.time < w.to);
  const hoursGrant = grants.filter((g) => g.kind === 'hours').some(live);
  if (category === 'blocked' || category === 'ask') return verdict(category, category);
  if (category === 'homework' && !open(plan.homeworkWindows)) return verdict(category, 'outside-hours');
  if (category === 'leisure' && !hoursGrant && !open(plan.leisureWindows)) return verdict(category, 'outside-hours');
  if (category === 'leisure' && leisureSecondsLeft === 0) return verdict(category, 'no-time-left');
  return verdict(category);
}

for (const c of engineCases) test(c.name, () => expect(plainReading(c.input)).toMatchObject(c.expected));
test('case names are unique', () => expect(new Set(engineCases.map((c) => c.name)).size).toBe(engineCases.length));
