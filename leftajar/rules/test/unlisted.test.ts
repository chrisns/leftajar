import { addUp, costOf, dayUsed, mostToGiveBack, playDay, pot, Rules, type Answer, type Button, type Claim, type Counted, type Order } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { describe, expect, test } from 'vitest';
import { decide, stopsAt, warn } from '../src/index.ts';

// The two ways the parents may choose between for a site on no list. Neither is switched on: see `unlistedAfter`.
const old: Rules = exampleRules.juniper;
const usesFun: Rules = { ...old, unlistedAfter: 'uses-fun', trustMinutes: 45 };
const staysFree: Rules = { ...old, unlistedAfter: 'stays-free', trustMinutes: 45 };
const day = '2026-12-08';
const T = (clock: string) => `${day}T${clock}:00Z`;
const [races, doodle, game] = ['https://tableracers.example/go', 'https://doodle.example/', 'https://games.example/play'];
const claim = (button: Button | null): Claim | null => button && { id: 'k', button, from: T('00:00'), to: T('23:59'), pressedAt: T('15:30'), finishedAt: null, words: null, page: null };
type Run = [url: string, from: string, minutes: number];
type Here = Counted & { deviceId: string };
const school = (from: string, minutes: number, by = 'Alex', at = T('17:35')): Answer =>
  ({ id: `${by} ${from}`, childId: 'child-1', deviceId: 'a', from: T(from), to: new Date(Date.parse(T(from)) + minutes * 60_000).toISOString(), says: 'school', by, at });

/** Minute by minute, as a laptop and home would do it between them. An answer counts from the moment it is given. */
function evening(rules: Rules, runs: Run[], pressed: Button | null = null, answers: Answer[] = []) {
  const counted: Here[] = [];
  let shut: string | null = null;
  const used = (at: number) => addUp(counted, rules.timeZone, answers.filter((a) => Date.parse(a.at) <= at)).find((u) => u.day === day) ?? null;
  for (const [url, from, minutes] of runs) for (let i = 0; i < minutes; i += 1) {
    const at = Date.parse(T(from)) + i * 60_000;
    const now = new Date(at).toISOString();
    const verdict = decide({ rules, now, url, orders: [], used: used(at), claim: claim(pressed) });
    if (verdict.shut) { shut ??= `${new URL(url).host} ${now.slice(11, 16)}`; continue; }
    if (verdict.uses) counted.push({ at: now, as: verdict.uses, seconds: 60, claimId: null, deviceId: 'a' });
  }
  return { shut, left: pot(rules, day, [], used(Infinity)).funLeft / 60, counted };
}
const runs: Run[] = [[doodle, '15:45', 45], [races, '16:40', 20], [game, '17:05', 110]];

test('45 of doodles, 20 of races set by school, then a game: one tap to give back on one, nothing to give on the other', () => {
  expect(evening(usesFun, runs).shut).toBe('games.example 17:45');
  expect(evening(usesFun, runs, null, [school('16:40', 20)]).shut).toBe('games.example 18:05');
  expect(evening(usesFun, runs, null, [school('16:40', 20), school('16:40', 20, 'Sam')]).shut).toBe('games.example 18:05');
  expect(evening(staysFree, runs).shut).toBe('games.example 18:05');
});
test('twenty minutes of homework are worth twenty, wherever they fall among the free ones', () => {
  const evenings: [Run[], string][] = [
    [[[races, '16:00', 20], [doodle, '16:20', 45]], '16:00'],
    [[[doodle, '16:00', 20], [races, '16:20', 20], [doodle, '16:40', 25]], '16:20'],
    [[[doodle, '16:00', 45], [races, '16:45', 20]], '16:45'],
  ];
  for (const [r, from] of evenings) expect([evening(usesFun, r).left, evening(usesFun, r, null, [school(from, 20)]).left]).toEqual([40, 60]);
});
test('and no more than they cost can go to a later day', () => {
  const { counted } = evening(usesFun, runs.slice(0, 2));
  const next = '2026-12-09';
  const late = school('16:40', 20, 'Alex', `${next}T08:00:00Z`);
  const about = { id: 'c', deviceId: 'a', from: late.from, to: late.to, day: next };
  const most = (rules: Rules, today = next) => mostToGiveBack(about, { answers: [{ ...late, at: today === day ? T('18:55') : late.at }], claims: [], counted, earlier: [], rules, today });
  expect([most(usesFun), most(usesFun, day), most(staysFree)]).toEqual([20, 20, 0]);
  // Moved to tomorrow, they stay spent today.
  const moved = { ...about, childId: 'child-1', answerId: late.id, way: 'give-back' as const, minutes: 12, by: 'Alex', at: T('18:55') };
  expect(costOf(usesFun, dayUsed(day, counted, usesFun, { answers: [late], corrections: [moved] })) / 60).toBe(12);
});

describe.each([['uses fun', usesFun], ['stays free', staysFree]] as const)('%s', (_, rules) => {
  test('one button, and a press changes no count while there are minutes', () => {
    const played: Run[] = [[races, '15:45', 60], [game, '16:50', 20], [doodle, '17:15', 10]];
    expect(evening(rules, played, 'for-school')).toEqual(evening(rules, played));
    expect(decide({ rules, now: T('17:00'), url: races, orders: [], used: null, claim: null }).buttons).toEqual(['for-school']);
    expect(decide({ rules, now: T('17:00'), url: races, orders: [], used: null, claim: claim('finding-out') })).toMatchObject({ uses: 'trust', shut: null });
  });
  test('when fun ends it is covered with the button, one press opens it free, and a listed game stays shut', () => {
    const stop: Order = { id: 's', by: 'Alex', at: T('16:00'), what: { kind: 'stop-fun', from: T('16:00'), to: T('20:00') } };
    const gone = { day, funSeconds: 3600, trustSeconds: 45 * 60 };
    const cases: { now: string; orders?: Order[]; used?: typeof gone; why: string }[] = [{ now: T('19:00'), why: 'fun-closed' }, { now: T('16:30'), orders: [stop], why: 'stopped' }];
    if (rules === usesFun) cases.push({ now: T('17:00'), used: gone, why: 'no-time-left' });
    else expect(decide({ rules, now: T('17:00'), url: races, orders: [], used: gone, claim: null })).toMatchObject({ shut: null, uses: 'trust' });
    for (const { now, orders = [], used = null, why } of cases) {
      const question = { rules, now, url: races, orders, used };
      expect(decide({ ...question, claim: null })).toMatchObject({ shut: why, buttons: ['for-school'] });
      expect(decide({ ...question, claim: claim('for-school') })).toMatchObject({ shut: null, uses: 'school', deadline: null });
      expect(decide({ ...question, url: game, claim: claim('for-school') }).shut).toBe(why);
    }
  });
});
test('one deadline over free time and fun together, and none once pressed; where it stays free, the hour fun closes', () => {
  const question = { now: T('16:00'), url: races, orders: [], used: { day, funSeconds: 40 * 60, trustSeconds: 25 * 60 }, claim: null };
  expect(decide({ ...question, rules: usesFun }).deadline).toBe('2026-12-08T16:40:00.000Z');
  expect(stopsAt({ ...question, rules: usesFun })?.at).toBe('2026-12-08T16:40:00.000Z');
  expect(stopsAt({ ...question, rules: usesFun, claim: claim('for-school') })).toBeNull();
  expect(stopsAt({ ...question, rules: staysFree })?.at).toBe('2026-12-08T19:00:00.000Z');
  // Four minutes free and four of fun: one warning, for the eight there are.
  const nearly = { ...question, rules: usesFun, used: { day, funSeconds: 56 * 60, trustSeconds: 41 * 60 } };
  expect(warn(nearly, null).say).toEqual({ secondsLeft: 8 * 60, why: 'no-time-left', at: '2026-12-08T16:08:00.000Z' });
});
test('left out, all is as it was, and what an older version does not know it drops', () => {
  expect(old.unlistedAfter).toBeUndefined();
  expect(decide({ rules: old, now: T('17:00'), url: races, orders: [], used: null, claim: null })).toMatchObject({ uses: 'fun', buttons: ['for-school', 'finding-out'] });
  expect(Rules.parse({ ...old, unlistedAfter: 'uses-fun', somethingNew: 1 })).toEqual({ ...old, unlistedAfter: 'uses-fun' });
  expect(playDay(T('17:00'), old.timeZone)).toBe(day);
});
