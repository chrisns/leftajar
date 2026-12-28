import { expect, test } from 'vitest';
import { exampleHousehold, PolicyDraft, type DayPlan, type Policy } from '@prototype/contract';
import {
  applyPlan, draftOf, edgeLimits, extraHours, giveTime, openUntil, readSite, sayChange, sayDays, siteNotes, sourceFor, specials,
  windowProblem, withRule,
} from '../src/plan.ts';
import { instantAt, sayClock, weekdayOf } from '../src/time.ts';

const juniper = exampleHousehold.policies[0]!;
const rowan = exampleHousehold.policies[1]!;
let n = 0;
const id = (): string => 'id-' + ++n;
const edited: DayPlan = { ...juniper.plans['school']!, leisureWindows: [{ from: '16:00', to: '20:30' }] };
const valid = (d: unknown): boolean => PolicyDraft.safeParse(d).success;
const as = (p: Policy, d: PolicyDraft): Policy => ({ ...p, ...d });

test('clock to instant, across zones and the spring change', () => {
  expect(instantAt('2026-12-08', 1440, 'Europe/London')).toBe('2026-12-09T00:00:00.000Z');
  expect(instantAt('2027-06-08', 960, 'Europe/London')).toBe('2027-06-08T15:00:00.000Z');
  expect(instantAt('2027-03-28', 1200, 'Europe/London')).toBe('2027-03-28T19:00:00.000Z');
  expect(instantAt('2027-03-28', 0, 'Europe/London')).toBe('2027-03-28T00:00:00.000Z');
  expect(weekdayOf('2026-12-22')).toBe('tue');
  expect(sayClock(1440)).toBe('midnight');
});

test('changing one school day leaves the school plan alone', () => {
  const draft = applyPlan(juniper, { kind: 'date', localDate: '2026-12-08' }, edited);
  expect(valid(draft)).toBe(true);
  expect(sourceFor(draft, '2026-12-08')).toMatchObject({ oneDay: true, plan: edited });
  expect(sourceFor(draft, '2026-12-09').plan).toEqual(juniper.plans['school']);
});
test('changing one day of a holiday splits it, and the page still shows one holiday', () => {
  const draft = applyPlan(juniper, { kind: 'date', localDate: '2026-12-22' }, edited);
  expect(valid(draft)).toBe(true);
  expect(sourceFor(draft, '2026-12-21').name).toBe('holiday');
  expect(sourceFor(draft, '2026-12-23').name).toBe('holiday');
  expect(specials(draft, '2026-12-22').map((s) => [s.label, s.from, s.to])).toEqual([
    ['Christmas holidays', '2026-12-19', '2027-01-04'], ['Screen-free day', '2027-02-14', '2027-02-14']]);
});
test('changing the same day twice, and a one-day holiday, stay valid; old one-day plans are cleared', () => {
  const once = as(juniper, applyPlan(juniper, { kind: 'date', localDate: '2026-12-22' }, edited));
  const twice = applyPlan(once, { kind: 'date', localDate: '2026-12-22' }, juniper.plans['school']!);
  expect(valid(twice)).toBe(true);
  expect(twice.calendar.filter((e) => e.from === '2026-12-22')).toHaveLength(1);
  expect(valid(applyPlan(juniper, { kind: 'date', localDate: '2027-02-14' }, edited))).toBe(true);
  const later = applyPlan(once, { kind: 'date', localDate: '2026-12-29' }, edited);
  expect(Object.keys(later.plans)).not.toContain('only-2026-12-22');
  expect(valid(later)).toBe(true);
});
test('one weekday, or every day with the plan', () => {
  const friday = applyPlan(juniper, { kind: 'weekday', day: 'fri' }, edited);
  expect(valid(friday)).toBe(true);
  expect([sayDays(friday, 'school'), sayDays(friday, 'own-fri')]).toEqual(['Mon to Thu', 'Fri']);
  const all = applyPlan(juniper, { kind: 'plan', name: 'school' }, edited);
  expect(all.plans['school']).toEqual(edited);
  expect([sayDays(all, 'school'), sayDays(all, 'weekend'), sayDays(all, 'holiday')]).toEqual(['Mon to Fri', 'Sat and Sun', 'Christmas holidays']);
  expect(sayChange(juniper.plans['school']!, edited)).toBe('play 16:00 to 20:30 (was 16:00 to 19:30)');
});

test('edges stop at the neighbour and overlaps are refused', () => {
  const weekend = juniper.plans['weekend']!.leisureWindows;
  expect(edgeLimits(weekend, 0, 'to')).toEqual({ min: 555, max: 840 });
  expect(edgeLimits(weekend, 1, 'from')).toEqual({ min: 720, max: 1185 });
  expect(windowProblem(weekend)).toBeNull();
  expect(windowProblem([{ from: '14:00', to: '20:00' }, { from: '09:00', to: '15:00' }])).toMatch(/overlap/);
  expect(windowProblem([{ from: '14:00', to: '14:00' }])).toMatch(/ends before/);
});

test('more time while play is open adds minutes only', () => {
  const gift = giveTime(juniper, '2026-12-08T17:10:00Z', 28 * 60, 15, id);
  expect(gift.grants.map((g) => g.kind)).toEqual(['time']);
  expect(gift).toMatchObject({ leftAfter: 43, closesAt: 1170, opensUntil: null });
});
test('more time that would run into closing adds just enough hours', () => {
  const gift = giveTime(juniper, '2026-12-08T19:20:00Z', 40 * 60, 15, id);
  expect(gift).toMatchObject({ opensUntil: 1185, closesAt: 1185 });
  const policy = { ...juniper, grants: gift.grants };
  expect(PolicyDraft.safeParse(draftOf(policy)).success).toBe(true);
  expect(extraHours(policy, '2026-12-08')).toEqual([{ from: 1170, to: 1185 }]);
  expect(openUntil(policy, '2026-12-08', 1160)).toBe(1185);
});
test('more time after hours opens play from now, never past midnight', () => {
  const now = '2026-12-08T20:15:30Z';
  const gift = giveTime(rowan, now, 4 * 60, 15, id);
  expect(gift.grants.map((g) => g.kind)).toEqual(['time', 'hours']);
  expect(gift.grants[1]).toMatchObject({ from: now, until: '2026-12-08T20:31:00.000Z' });
  expect(giveTime(rowan, '2026-12-08T23:50:00Z', 0, 30, id).opensUntil).toBe(1440);
});
test('on a screen-free day the minutes still work', () => {
  expect(giveTime(juniper, '2027-02-14T10:00:00Z', 0, 30, id)).toMatchObject({ leftAfter: 30, opensUntil: 631 });
});

test('pasted addresses', () => {
  const site = (text: string, part: 'whole' | 'part' = 'part'): unknown => {
    const read = readSite(text, part);
    return read.ok ? [read.match.domain, read.match.path] : read.problem;
  };
  expect(site(' https://WWW.Maths.example/numbers/?q=1#top ')).toEqual(['maths.example', '/numbers']);
  expect(site('maths.example/numbers', 'whole')).toEqual(['maths.example', null]);
  expect(site('http://me:pw@maths.example:8080//a//b/')).toEqual(['maths.example', '/a/b']);
  for (const bad of ['', 'maths', 'javascript:alert(1)', 'file:///etc', '10.0.0.1', 'not a site']) expect(typeof site(bad), bad).toBe('string');
});
test('a site rule replaces its twin and warns about what is inside', () => {
  const match = { domain: 'youtube.com', path: null };
  const draft = withRule(draftOf(juniper), match, 'homework', 'new');
  expect(valid(draft)).toBe(true);
  expect(draft.rules).toHaveLength(juniper.rules.length);
  expect(siteNotes(juniper, match).join(' ')).toMatch(/is play.*\/shorts stays blocked.*Every video/);
  expect(siteNotes(juniper, { domain: 'youtube.com', path: '/@science' }).join(' ')).toMatch(/that page only/);
  expect(siteNotes(juniper, { domain: 'childline.org.uk', path: null })[0]).toMatch(/always open/);
});
