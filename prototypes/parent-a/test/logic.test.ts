import { engineCases, exampleHousehold, isConfidential, localNow, Policy, readAddress, type Grant } from '@prototype/contract';
import { expect, test } from 'vitest';
import { createFake } from '../src/demo/server.ts';
import { scenario } from '../src/demo/scenarios.ts';
import { ChangedElsewhere, draftOf, editPolicy, removeHomeworkSite, sendGrants, setSite, setWeek } from '../src/edits.ts';
import { feedOf } from '../src/feed.ts';
import { planProblem } from '../src/plan.ts';
import { likelyMatch, readSite, siteName } from '../src/site.ts';
import { categoryOf, endOfDay, hoursOf, timeGrants } from '../src/state.ts';
import { duration, instantAt, iso } from '../src/time.ts';

const juniper = exampleHousehold.policies[0]!;
const rowan = exampleHousehold.policies[1]!;
const ms = Date.parse;
let ids = 0;
const nextId = (): string => 'id-' + ++ids;
const withGrants = (policy: Policy, grants: readonly Grant[]): Policy => Policy.parse({ ...policy, grants: [...policy.grants, ...grants] });

test('agrees with the shared engine cases on category and hours', () => {
  let checked = 0;
  for (const { name, input, expected } of engineCases) {
    if (readAddress(input.url).kind === 'system' || isConfidential(input.policy, input.url)) continue;
    const extra = input.extraGrants.filter((g) => !input.policy.grants.some((p) => p.id === g.id));
    const policy = withGrants(input.policy, extra);
    const now = ms(input.now);
    expect(categoryOf(policy, input.url, now), name).toBe(expected.category);
    if (expected.category === 'leisure' && expected.reason !== 'locked') {
      expect(hoursOf(policy, now, 'leisureWindows').closes === null, name).toBe(expected.reason === 'outside-hours');
    }
    if (expected.category === 'homework' && expected.reason !== 'locked') {
      expect(hoursOf(policy, now, 'homeworkWindows').closes === null, name).toBe(expected.reason === 'outside-hours');
    }
    checked++;
  }
  expect(checked).toBeGreaterThan(30);
});

test('more time in play hours is one grant', () => {
  const { grants, extendsTo } = timeGrants(juniper, ms('2026-12-08T17:00:00Z'), 15, nextId);
  expect([grants.map((g) => g.kind), extendsTo]).toEqual([['time'], null]);
});
test.each([
  ['after hours', '2026-12-08T20:00:00Z', '2026-12-08T20:15:00Z'],
  ['hours about to close', '2026-12-08T19:20:00Z', '2026-12-08T19:35:00Z'],
  ['near midnight it stops at midnight', '2026-12-08T23:55:00Z', '2026-12-09T00:00:00Z'],
])('more time also opens hours: %s', (_name, now, until) => {
  const { grants, extendsTo } = timeGrants(juniper, ms(now), 15, nextId);
  expect(grants.map((g) => g.kind)).toEqual(['hours', 'time']);
  expect(extendsTo).toBe(ms(until));
  expect(hoursOf(withGrants(juniper, grants), ms(now), 'leisureWindows').closes).toBe(ms(until));
});

test('clock changes', () => {
  expect(iso(instantAt('2027-03-28', '02:30', 'Europe/London'))).toBe('2027-03-28T01:30:00.000Z');
  expect(iso(instantAt('2027-06-08', '24:00', 'Europe/London'))).toBe('2027-06-08T23:00:00.000Z');
  expect(iso(endOfDay(juniper, ms('2027-10-31T12:00:00Z')))).toBe('2027-11-01T00:00:00.000Z');
  expect([0, 30, 60, 3600, 3900].map(duration)).toEqual(['0 min', 'under a minute', '1 min', '1 h', '1 h 5 min']);
});

test('reads pasted addresses', () => {
  const names = (text: string) => { const site = readSite(text); return site.ok ? site.matches.map(siteName) : site.problem; };
  expect(names('https://www.bbc.co.uk/bitesize/topics/x?y=1#z')).toEqual(['bbc.co.uk', 'bbc.co.uk/bitesize', 'bbc.co.uk/bitesize/topics/x']);
  expect(names(' Purplemash.com ')).toEqual(['purplemash.com']);
  expect(names('co.uk')).toContain('shared by many');
  for (const bad of ['', 'hello', '192.168.0.1', 'javascript:alert(1)', 'chrome://settings']) expect(readSite(bad).ok, bad).toBe(false);
  const bbc = readSite('bbc.co.uk/newsround/1');
  expect(bbc.ok && siteName(likelyMatch(bbc.matches, [juniper])!)).toBe('bbc.co.uk/newsround');
});

test('neighbouring visits become one line', async () => {
  const { call } = createFake(scenario('afternoon'));
  const day = await call('day', { childId: 'child-rowan', localDate: '2026-12-08' });
  const items = feedOf(day);
  expect(items.map((i) => i.kind)).toEqual(['stopped', 'use', 'use']);
  expect(items[1]).toMatchObject({ category: 'leisure', seconds: 26 * 60 });
  const total = items.reduce((sum, i) => sum + (i.kind === 'use' ? i.seconds : 0), 0);
  expect(total).toBe(day.seconds.homework + day.seconds.always + day.seconds.leisure);
});

test('adding a site survives the other parent saving in between', async () => {
  const fake = createFake(scenario('quiet'));
  let clashed = false;
  const saved = await editPolicy(fake.call, 'child-rowan', (latest) => {
    if (!clashed) { clashed = true; fake.saveAsSam('child-rowan', (p) => ({ ...p, retentionDays: 5 })); }
    return setSite(latest, { domain: 'youtube.com', path: null }, 'homework');
  });
  expect(saved.retentionDays).toBe(5);
  expect(saved.rules.filter((r) => r.match.domain === 'youtube.com').map((r) => r.category)).toEqual(['homework']);
  expect(removeHomeworkSite(saved, { domain: 'youtube.com', path: null }).rules).toHaveLength(saved.rules.length - 1);
});
test('a week changed elsewhere is not overwritten', async () => {
  const fake = createFake(scenario('quiet'));
  fake.saveAsSam('child-rowan', (p) => ({ ...p, week: { ...p.week, fri: 'weekend' } }));
  await expect(editPolicy(fake.call, 'child-rowan', setWeek(rowan, draftOf(rowan)))).rejects.toBeInstanceOf(ChangedElsewhere);
});
test('sending the same grant twice counts once', async () => {
  const fake = createFake(scenario('evening'));
  const { grants } = timeGrants(juniper, fake.now(), 15, nextId);
  await sendGrants(fake.call, 'child-juniper', grants);
  await sendGrants(fake.call, 'child-juniper', grants);
  expect((await fake.call('overview', {})).children[0]!.leisureAllowanceSeconds).toBe(75 * 60);
});
test('the demo server refuses what it does not do', async () => {
  const seen: unknown[] = [];
  const old = console.error;
  console.error = (error) => { seen.push(error); };
  await expect(createFake(scenario('quiet')).call('createEnrolmentCode', { childId: 'child-rowan' })).rejects.toThrow();
  console.error = old;
  expect(String(seen[0])).toContain('createEnrolmentCode');
});
test('plan mistakes are explained', () => {
  const plan = { leisureMinutes: 60, leisureWindows: [{ from: '18:00', to: '16:00' }], homeworkWindows: [] };
  expect(planProblem('school', plan)).toContain('must end after');
  expect(planProblem('school', { ...plan, leisureWindows: [], leisureMinutes: NaN })).toContain('whole number');
  expect(planProblem('school', { ...plan, leisureWindows: [] })).toBeNull();
});
test('the scenarios happen on the days they claim', () => {
  for (const [name, weekday] of [['afternoon', 'tue'], ['holiday', 'tue']] as const) expect(localNow(scenario(name).startsAt, 'Europe/London').weekday).toBe(weekday);
});
