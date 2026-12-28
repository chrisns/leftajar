import { expect, test } from 'vitest';
import { outlook } from '../../src/engine/index.ts';
import { randomFrom, randomInput } from './random.ts';
import { walk } from './walk.ts';

test('jumping between moments finds exactly what walking every minute finds (400 made-up households)', { timeout: 60_000 }, () => {
  let found = 0;
  for (let seed = 1; seed <= 400; seed += 1) {
    const input = randomInput(randomFrom(seed * 7919));
    const slow = walk(input, 30);
    const fast = outlook(input).nextChange;
    if (slow) {
      found += 1;
      expect(fast, 'seed ' + seed).toMatchObject(slow);
    } else if (fast) expect(Date.parse(fast.at) - Date.parse(input.now), 'seed ' + seed).toBeGreaterThan(30 * 3_600_000 - 60_000);
  }
  expect(found).toBeGreaterThan(80);
});
