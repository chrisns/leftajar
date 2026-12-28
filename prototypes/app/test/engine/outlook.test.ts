import { exampleHousehold, Policy, type EngineInput, type Grant } from '@prototype/contract';
import { expect, test } from 'vitest';
import { outlook } from '../../src/engine/index.ts';

const [juniper, rowan] = exampleHousehold.policies as [Policy, Policy];
const game = 'https://scratch.mit.edu/projects/1';
const doc = 'https://docs.google.com/';
const ask = (url: string, now: string, minutesUsed = 0, more: Partial<EngineInput> = {}) =>
  outlook({ policy: juniper, now, url, leisureUsed: { localDate: now.slice(0, 10), seconds: minutesUsed * 60 }, extraGrants: [], lock: null, ...more });
const siteGrant: Grant = { id: 's', issuedAt: '2026-12-08T16:00:00Z', kind: 'site', match: { domain: 'unlisted.example', path: null }, category: 'homework', from: '2026-12-08T16:00:00Z', until: '2026-12-08T17:20:30Z' };

test.each([
  ['minutes run out first', ask(game, '2026-12-08T17:00:00Z', 20), '2026-12-08T17:40:00.000Z', 2400, 'This site uses free time. You have 40 minutes left today.'],
  ['hours end first', ask(game, '2026-12-08T19:18:10Z', 20), '2026-12-08T19:30:00.000Z', 710, 'This site uses free time. You have 40 minutes left today. Free time closes at 19:30.'],
  ['summer times are local', ask(game, '2027-06-08T18:18:00Z', 20), '2027-06-08T18:30:00.000Z', 720, 'This site uses free time. You have 40 minutes left today. Free time closes at 19:30.'],
  ['homework all day', ask(doc, '2026-12-08T17:00:00Z', 60), undefined, null, 'This is a homework site. It does not use free time.'],
  ['homework with hours', ask(doc, '2026-12-08T17:00:00Z', 0, { policy: rowan }), '2026-12-08T19:00:00.000Z', 7200, 'This is a homework site. It does not use free time. This site closes at 19:00.'],
  ['a site grant ends', ask('https://unlisted.example/', '2026-12-08T17:00:00Z', 0, { extraGrants: [siteGrant] }), '2026-12-08T17:20:30.000Z', 1230, 'This is a homework site. It does not use free time. This site closes at 17:20.'],
  ['before hours', ask(game, '2026-12-08T10:00:00Z'), '2026-12-08T16:00:00.000Z', null, 'Free time is closed now. This site opens at 16:00. Homework sites are still open.'],
  ['spent until tomorrow', ask(game, '2026-12-08T17:00:00Z', 60), '2026-12-09T16:00:00.000Z', null, 'You have used all your free time for today. This site opens at 16:00 tomorrow. Homework sites are still open.'],
  ['spent on Friday, weekend hours next', ask(game, '2026-12-11T17:00:00Z', 60), '2026-12-12T09:00:00.000Z', null, 'You have used all your free time for today. This site opens at 09:00 tomorrow. Homework sites are still open.'],
  ['a screen-free day in between', ask(game, '2027-02-13T20:30:00Z'), '2027-02-15T16:00:00.000Z', null, 'Free time is closed now. This site opens at 16:00 on Monday 15 February. Homework sites are still open.'],
  ['blocked', ask('https://chat.example/', '2026-12-08T17:00:00Z'), undefined, null, 'This site is blocked. You can still ask a parent about it.'],
  ['ask', ask('https://unlisted.example/', '2026-12-08T17:00:00Z'), undefined, null, 'This site needs a yes from a parent. You can ask for it.'],
  ['locked for a while', ask(game, '2026-12-08T17:00:00Z', 0, { lock: { until: '2026-12-08T18:00:00Z' } }), '2026-12-08T18:00:00.000Z', null, 'A parent has paused this laptop until 18:00. Help sites still work.'],
  ['locked for good', ask(doc, '2026-12-08T17:00:00Z', 0, { lock: { until: null } }), undefined, null, 'A parent has paused this laptop. Help sites still work.'],
  ['help site', ask('https://www.childline.org.uk/', '2026-12-08T17:00:00Z'), undefined, null, 'This is a private help site. It is never recorded, blocked or counted.'],
])('%s', (_name, seen, at, stopsInSeconds, text) => {
  expect(seen.nextChange?.at).toBe(at);
  expect(seen.stopsInSeconds).toBe(stopsInSeconds);
  expect(seen.text).toBe(text);
});

test('a homework grant that turns into leisure with none left still gives its stop', () => {
  const grant: Grant = { ...siteGrant, match: { domain: 'scratch.mit.edu', path: null } };
  const seen = ask(game, '2026-12-08T17:00:00Z', 60, { extraGrants: [grant] });
  expect(seen.verdict.charged).toBe(false);
  expect(seen.nextChange).toEqual({ at: '2026-12-08T17:20:30.000Z', outcome: 'block', category: 'leisure', reason: 'no-time-left' });
});

test('a full list of rules is still quick to look ahead over', () => {
  const rules = Array.from({ length: 2000 }, (_, i) => ({ id: 'r' + i, match: { domain: `site${i}.example`, path: null }, category: 'homework' as const }));
  const policy = Policy.parse({ ...juniper, rules });
  // The best of five: other tests share the processor, and that is not what this measures.
  const took = Math.min(...Array.from({ length: 5 }, () => {
    const started = performance.now();
    ask('https://site1999.example/', '2026-12-08T17:00:00Z', 0, { policy });
    return performance.now() - started;
  }));
  console.log(`two-week look-ahead with 2000 rules: ${Math.round(took)} ms`);
  expect(took).toBeLessThan(200);
});

test('the policy\'s copy of a grant beats the one a command brought', () => {
  const base = { id: 'g', issuedAt: '2026-12-08T16:00:00Z', kind: 'time' as const, localDate: '2026-12-08' };
  const seen = ask(game, '2026-12-08T17:00:00Z', 60, { policy: Policy.parse({ ...juniper, grants: [{ ...base, minutes: 5 }] }), extraGrants: [{ ...base, minutes: 60 }] });
  expect(seen.verdict.leisureSecondsLeft).toBe(300);
});
test('a fortnight ahead, and no further', () => {
  const away = (to: string): Policy => Policy.parse({
    ...juniper, plans: { ...juniper.plans, away: { leisureMinutes: 0, leisureWindows: [], homeworkWindows: [] } }, calendar: [{ label: 'Away', from: '2027-02-01', to, plan: 'away' }],
  });
  const opens = (to: string) => ask(game, '2027-02-01T12:00:00Z', 0, { policy: away(to) }).opensAt;
  expect(opens('2027-02-13')).toBe('2027-02-14T09:00:00.000Z');
  expect(opens('2027-02-20')).toBeNull();
});
