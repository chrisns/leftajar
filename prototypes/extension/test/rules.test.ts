import { engineCases, readAddress } from '@prototype/contract';
import { describe, expect, test } from 'vitest';
import { compile } from '../src/rules.ts';
import { FakeChrome } from './fake-chrome.ts';
import { plainDecide } from './plain-engine.ts';

test.each(engineCases)('the test engine agrees: $name', (c) => { expect(plainDecide(c.input)).toMatchObject(c.expected); });

describe('network rules give the engine\'s answer', () => {
  for (const { name, input } of engineCases) {
    if (readAddress(input.url).kind !== 'web') continue; // never reaches the network
    test(name, () => {
      const chrome = new FakeChrome();
      chrome.netRules = compile(input.policy, input.extraGrants, Date.parse(input.now), (url) => plainDecide({ ...input, url })).rules;
      const wanted = plainDecide(input).outcome === 'allow' ? 'open' : 'redirect';
      // Chrome compares the address as written, so these are left for the cover to catch.
      const leftToCover = ['percent-encoding does not dodge a rule', 'a doubled slash does not dodge a rule'].includes(name);
      expect(chrome.network(input.url)).toBe(leftToCover ? 'open' : wanted);
    });
  }
});
test('only top-level pages are touched, and every rule has its own priority', () => {
  const { input } = engineCases[0]!;
  const { rules } = compile(input.policy, [], Date.parse(input.now), (url) => plainDecide({ ...input, url }));
  expect(rules.every((r) => r.condition.resourceTypes?.join() === 'main_frame')).toBe(true);
  expect(new Set(rules.map((r) => r.priority)).size).toBe(rules.length);
});
