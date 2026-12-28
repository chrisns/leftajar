import { expect, test } from 'vitest';
import { outlook } from '../../src/engine/index.ts';
import type { EngineInput } from '@prototype/contract';
import { plus, randomFrom, randomInput, urls } from './random.ts';
import { walk } from './walk.ts';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Households where the answer may not change for days: a long lock, grants that end or begin days away, days with no screens. */
function farAhead(seed: number): EngineInput {
  const r = randomFrom(seed * 104_729);
  const input = randomInput(r);
  const { now, policy } = input;
  const later = (): string => plus(now, r.int(30, 13 * 24) * HOUR + r.int(0, 59) * 60_000);
  const none = { leisureMinutes: 0, leisureWindows: [], homeworkWindows: [] };
  const rare = { a: none, b: none, c: r.chance(0.5) ? none : policy.plans['c']! };
  const from = r.chance(0.5) ? now : later();
  return {
    ...input, url: r.pick([urls.ask, urls.homework, urls.leisure, urls.always]),
    policy: { ...policy, plans: rare, grants: [{ id: 'far', issuedAt: now, kind: 'site', match: { domain: 'unlisted.example', path: null }, category: r.pick(['homework', 'always']), from, until: plus(from, r.int(1, 9 * 24) * HOUR) }] },
    extraGrants: r.chance(0.5) ? [{ id: 'hours', issuedAt: now, kind: 'hours', from: later(), until: plus(now, 14 * DAY) }] : [],
    lock: r.chance(0.6) ? { until: later() } : null,
  };
}

test('two whole weeks, minute by minute (60 made-up households)', { timeout: 240_000 }, () => {
  let far = 0;
  let never = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const input = farAhead(seed);
    const slow = walk(input, 14 * 24);
    const fast = outlook(input).nextChange;
    if (slow) {
      expect(fast, 'seed ' + seed).toMatchObject(slow);
      if (Date.parse(slow.at) - Date.parse(input.now) > 30 * HOUR) far += 1;
    } else {
      never += 1;
      // It looks to the end of the last day, so it may see a little further than the walk.
      if (fast) expect(Date.parse(fast.at) - Date.parse(input.now), 'seed ' + seed).toBeGreaterThan(14 * DAY - 60_000);
    }
  }
  console.log(`${far} changed after more than 30 hours, ${never} not at all`);
  expect(far).toBeGreaterThan(20);
  expect(never).toBeGreaterThan(2);
});
