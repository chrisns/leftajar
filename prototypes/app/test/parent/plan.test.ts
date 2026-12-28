import { exampleHousehold, PolicyDraft, type DayPlan, type Policy } from '@prototype/contract';
import { expect, test } from 'vitest';
import { timeGrants } from '../../src/parent/model.ts';
import { applyPlan, draftOf, namedPlans, planInScope, planLabel, planNameOn, sayDays, specialDay, windowProblem } from '../../src/parent/plan.ts';
import { homeworkWarning, siteNotes, startsWithPart } from '../../src/parent/sites.ts';

const juniper = exampleHousehold.policies[0]!;
const draft = draftOf(juniper);
const edited: DayPlan = { ...juniper.plans['school']!, leisureWindows: [{ from: '16:00', to: '20:30' }] };
const valid = (d: unknown): boolean => PolicyDraft.safeParse(d).success;

test('changing one school day leaves the others alone', () => {
  const next = applyPlan(draft, { kind: 'date', localDate: '2026-12-08' }, edited);
  expect(valid(next)).toBe(true);
  expect(planInScope(next, { kind: 'date', localDate: '2026-12-08' })).toEqual(edited);
  expect(planInScope(next, { kind: 'date', localDate: '2026-12-09' })).toEqual(juniper.plans['school']);
  expect(namedPlans(next)).toEqual(Object.keys(juniper.plans));
});
test('changing one day of a holiday splits it, and it still reads as one', () => {
  const once = applyPlan(draft, { kind: 'date', localDate: '2026-12-22' }, edited);
  expect(valid(once)).toBe(true);
  expect(['2026-12-21', '2026-12-22', '2026-12-23'].map((d) => planNameOn(once, d))).toEqual(['holiday', 'only-2026-12-22', 'holiday']);
  expect(specialDay(once, '2026-12-21')).toEqual(specialDay(draft, '2026-12-21'));
  const twice = applyPlan(once, { kind: 'date', localDate: '2026-12-22' }, juniper.plans['school']!);
  expect(valid(twice)).toBe(true);
  expect(twice.calendar).toHaveLength(once.calendar.length);
  const later = applyPlan(once, { kind: 'date', localDate: '2026-12-29' }, edited);
  expect(valid(later)).toBe(true);
  expect(Object.keys(later.plans)).not.toContain('only-2026-12-22');
});
test('only Fridays', () => {
  const next = applyPlan(draft, { kind: 'weekday', day: 'fri' }, edited);
  expect(valid(next)).toBe(true);
  expect([sayDays(next, 'school'), sayDays(next, 'own-fri'), planLabel('own-fri')]).toEqual(['Mon to Thu', 'Fri', 'Fridays']);
});
test('hours that overlap, end early or are half typed are refused', () => {
  expect(windowProblem(juniper.plans['weekend']!.leisureWindows)).toBeNull();
  expect(windowProblem([{ from: '14:00', to: '20:00' }, { from: '09:00', to: '15:00' }])).toMatch(/overlap/);
  expect(windowProblem([{ from: '14:00', to: '14:00' }])).toMatch(/ends before/);
  expect(windowProblem([{ from: '', to: '14:00' }])).toMatch(/both times/);
});

test('more time counts what was left, so none of it is lost when hours close', () => {
  const give = (now: string, left: number, minutes: number) => timeGrants(juniper, now, left * 60, minutes);
  expect(give('2026-12-08T17:10:00Z', 28, 15).map((g) => g.kind)).toEqual(['time']);
  // 19:20, hours close at 19:30: ten usable minutes and fifteen new ones.
  expect(give('2026-12-08T19:20:00Z', 40, 15)[0]).toMatchObject({ kind: 'hours', from: '2026-12-08T19:30:00.000Z', until: '2026-12-08T19:45:00.000Z' });
  expect(give('2027-02-14T10:00:00Z', 0, 30)[0]).toMatchObject({ kind: 'hours', until: '2027-02-14T10:30:00.000Z' }); // a screen-free day
});

test('YouTube is not homework by accident', () => {
  for (const domain of ['youtube.com', 'm.youtube.com', 'youtu.be']) expect(homeworkWarning({ domain, path: null }), domain).toMatch(/Every video/);
  expect(homeworkWarning({ domain: 'google.com', path: null })).toMatch(/most of Google/);
  expect(homeworkWarning({ domain: 'bbc.co.uk', path: null })).toBeNull();
  const site = { domain: 'youtube.com', path: null };
  expect(siteNotes(draft, site, 'homework', true, '2026-12-19T12:00:00Z').join()).toContain('youtube.com/shorts stays as it is: blocked');
  expect(siteNotes(draft, site, 'homework', false, '2026-12-19T12:00:00Z').join()).toContain('This covers it too');
  const part = { domain: 'bbc.co.uk', path: '/news' };
  expect(startsWithPart(draft, { whole: { domain: 'bbc.co.uk', path: null }, part })).toBe(true);
  expect(startsWithPart({ ...juniper, rules: [] } as Policy, { whole: { domain: 'bbc.co.uk', path: null }, part })).toBe(false);
});
