import { exampleHousehold, Policy, type EngineInput, type Grant } from '@prototype/contract';
import { expect, test } from 'vitest';
import { outlook, warningDue } from '../src/index.ts';

const [juniper, rowan] = exampleHousehold.policies as [Policy, Policy];
const game = 'https://scratch.mit.edu/projects/1';
const doc = 'https://docs.google.com/';
const ask = (url: string, now: string, minutesUsed = 0, more: Partial<EngineInput> = {}) =>
  outlook({ policy: juniper, now, url, leisureUsed: { localDate: now.slice(0, 10), seconds: minutesUsed * 60 }, extraGrants: [], lock: null, ...more });
const siteGrant: Grant = { id: 's', issuedAt: '2026-12-08T16:00:00Z', kind: 'site', match: { domain: 'unlisted.example', path: null }, category: 'homework', from: '2026-12-08T16:00:00Z', until: '2026-12-08T17:20:30Z' };

test.each([
  ['minutes run out first', ask(game, '2026-12-08T17:00:00Z', 20), '2026-12-08T17:40:00.000Z', 2400, 'You have 40 minutes of leisure time left today.'],
  ['hours end first', ask(game, '2026-12-08T19:18:10Z', 20), '2026-12-08T19:30:00.000Z', 710, 'You have 40 minutes of leisure time left today. Hours end at 19:30.'],
  ['summer times are local', ask(game, '2027-06-08T18:18:00Z', 20), '2027-06-08T18:30:00.000Z', 720, 'You have 40 minutes of leisure time left today. Hours end at 19:30.'],
  ['homework all day', ask(doc, '2026-12-08T17:00:00Z', 60), undefined, null, 'This is homework, so it does not use leisure time.'],
  ['homework with hours', ask(doc, '2026-12-08T17:00:00Z', 0, { policy: rowan }), '2026-12-08T19:00:00.000Z', 7200, 'This is homework, so it does not use leisure time. Hours end at 19:00.'],
  ['a site grant ends', ask('https://unlisted.example/', '2026-12-08T17:00:00Z', 0, { extraGrants: [siteGrant] }), '2026-12-08T17:20:30.000Z', 1230, 'This is homework, so it does not use leisure time. Permission for this site ends at 17:20.'],
  ['before hours', ask(game, '2026-12-08T10:00:00Z'), '2026-12-08T16:00:00.000Z', null, 'It is outside leisure hours. Opens at 16:00.'],
  ['spent until tomorrow', ask(game, '2026-12-08T17:00:00Z', 60), '2026-12-09T16:00:00.000Z', null, 'There is no leisure time left today. Opens tomorrow at 16:00.'],
  ['spent on Friday, weekend hours next', ask(game, '2026-12-11T17:00:00Z', 60), '2026-12-12T09:00:00.000Z', null, 'There is no leisure time left today. Opens tomorrow at 09:00.'],
  ['a screen-free day in between', ask(game, '2027-02-13T20:30:00Z'), '2027-02-15T16:00:00.000Z', null, 'It is outside leisure hours. Opens on Monday at 16:00.'],
  ['blocked', ask('https://chat.example/', '2026-12-08T17:00:00Z'), undefined, null, 'A parent has blocked this site. You can still ask about it.'],
  ['ask', ask('https://unlisted.example/', '2026-12-08T17:00:00Z'), undefined, null, 'A parent has not said yes to this site yet. You can ask.'],
  ['locked for a while', ask(game, '2026-12-08T17:00:00Z', 0, { lock: { until: '2026-12-08T18:00:00Z' } }), '2026-12-08T18:00:00.000Z', null, 'A parent has paused this laptop. The pause ends at 18:00. Help sites still work.'],
  ['locked for good', ask(doc, '2026-12-08T17:00:00Z', 0, { lock: { until: null } }), undefined, null, 'A parent has paused this laptop. It stays paused until a parent ends it. Help sites still work.'],
  ['help site', ask('https://www.childline.org.uk/', '2026-12-08T17:00:00Z'), undefined, null, 'This is a help site. It is always open and your visit is not recorded.'],
])('%s', (_name, seen, at, stopsInSeconds, text) => {
  expect(seen.nextChange?.at).toBe(at);
  expect(seen.stopsInSeconds).toBe(stopsInSeconds);
  expect(seen.text).toBe(text);
});

test('a homework grant that turns into leisure with none left still gives its stop', () => {
  const grant: Grant = { ...siteGrant, match: { domain: 'scratch.mit.edu', path: null } };
  const seen = ask(game, '2026-12-08T17:00:00Z', 60, { extraGrants: [grant] });
  expect(seen.verdict.charged).toBe(false);
  expect(seen.nextChange).toEqual({ at: '2026-12-08T17:20:30.000Z', outcome: 'block', reason: 'no-time-left' });
});

test('warnings', () => {
  const at = [10, 5, 1];
  expect(warningDue(at, 601, 600)).toBe(10);
  expect(warningDue(at, 600, 540)).toBeNull(); // not twice
  expect(warningDue(at, 700, 45)).toBe(1); // after a gap, only the nearest
  expect(warningDue(at, null, 240)).toBe(5); // opened a game with four minutes left
  expect(warningDue(at, null, 3000)).toBeNull();
  expect(warningDue(at, 240, 1140)).toBeNull(); // 15 more minutes
  expect(warningDue(at, 1140, 600)).toBe(10); // so it is due again
  expect(warningDue(at, 60, null)).toBeNull();
  expect(warningDue([], 601, 0)).toBeNull();
});

test('driving a page by lookAgainAt gives each warning once, on time, then the stop', () => {
  let now = '2026-12-08T17:00:17Z';
  let before: number | null = null;
  const start = Date.parse(now);
  const seen: [number, number][] = [];
  for (;;) {
    const used = (Date.parse(now) - start) / 1000 + 40 * 60;
    const view = outlook({ policy: juniper, now, url: game, leisureUsed: { localDate: '2026-12-08', seconds: used }, extraGrants: [], lock: null });
    if (view.verdict.outcome === 'block') break;
    const due = warningDue(juniper.warnAtMinutes, before, view.stopsInSeconds);
    if (due !== null) seen.push([due, view.stopsInSeconds!]);
    before = view.stopsInSeconds;
    now = view.lookAgainAt!;
  }
  expect(seen).toEqual([[10, 600], [5, 300], [1, 60]]);
  expect(now).toBe('2026-12-08T17:20:17.000Z');
});

test('a full list of rules is still quick to look ahead over', () => {
  const rules = Array.from({ length: 2000 }, (_, i) => ({ id: 'r' + i, match: { domain: `site${i}.example`, path: null }, category: 'homework' as const }));
  const started = performance.now();
  ask('https://site1999.example/', '2026-12-08T17:00:00Z', 0, { policy: Policy.parse({ ...juniper, rules }) });
  const took = performance.now() - started;
  console.log(`two-day look-ahead with 2000 rules: ${Math.round(took)} ms`);
  expect(took).toBeLessThan(3000);
});
