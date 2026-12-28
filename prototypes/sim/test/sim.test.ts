import { describe, expect, test } from 'vitest';
import { engineCases, localNow, type Decide, type EngineInput } from '@prototype/contract';
import { createModelHome } from '../src/home.ts';
import { printLog } from '../src/print.ts';
import { run } from '../src/run.ts';
import { scenarios } from '../src/scenarios/index.ts';
import { decide as stub } from '../src/stub.ts';
import { localMoment } from '../src/world.ts';

const play = (name: string, decide: Decide) => run(scenarios.find((s) => s.name === name)!, { decide, createHome: createModelHome });
const failures = async (name: string, decide: Decide): Promise<string[]> =>
  (await play(name, decide)).checks.filter((c) => !c.ok).map((c) => `${c.label}: ${c.detail}`);

describe('the stub', () => {
  for (const c of engineCases) test(c.name, () => expect(stub(c.input)).toMatchObject(c.expected));
});

describe('scenarios with the stub', () => {
  for (const s of scenarios) test(s.name, async () => expect(await failures(s.name, stub)).toEqual([]));
});

/** Each is wrong in one way. A scenario that lets it through is not testing what it says. */
const broken: { wrong: string; caughtBy: string; saying: RegExp; decide: Decide }[] = [
  { wrong: 'charges homework', caughtBy: 'homework-evening', saying: /only leisure is charged/, decide: (i) => { const v = stub(i); return { ...v, charged: v.charged || v.category === 'homework' }; } },
  { wrong: 'never forgets yesterday', caughtBy: 'game-binge', saying: /Sunday starts afresh/, decide: stale() },
  { wrong: 'lock stops help sites', caughtBy: 'both-parents', saying: /help site opens on a locked laptop/, decide: (i) => { const v = stub(i); return i.lock && v.category === 'confidential' ? { ...v, outcome: 'block', reason: 'locked' } : v; } },
  { wrong: 'treats a help site as an ordinary one', caughtBy: 'school-week', saying: /help site opens/, decide: (i) => { const v = stub(i); return v.category === 'confidential' ? stub({ ...i, url: 'https://unlisted.example/' }) : v; } },
  { wrong: 'never asks to be asked again', caughtBy: 'homework-evening', saying: /recheckAt was too late/, decide: (i) => ({ ...stub(i), recheckAt: null }) },
  { wrong: 'counts a grant twice', caughtBy: 'bonus-time', saying: /17:20/, decide: (i) => stub({ ...i, extraGrants: i.policy.grants.flatMap((g) => (g.kind === 'time' ? [{ ...g, id: g.id + '-again' }] : [])) }) },
  { wrong: 'thinks in UTC', caughtBy: 'clocks-change', saying: /09:00/, decide: (i) => stub({ ...i, policy: { ...i.policy, timeZone: 'UTC' } }) },
  { wrong: 'ignores the calendar', caughtBy: 'half-term', saying: /09:00/, decide: (i) => stub({ ...i, policy: { ...i.policy, calendar: [] } }) },
  { wrong: 'hours close before homework does', caughtBy: 'homework-evening', saying: /still open after leisure hours/, decide: (i) => { const v = stub(i); return v.category === 'homework' && localNow(i.now, 'Europe/London').time >= '19:30' ? { ...v, outcome: 'block', reason: 'outside-hours' } : v; } },
];
function stale(): Decide {
  const today = (i: EngineInput): string => localNow(i.now, i.policy.timeZone).localDate;
  let most = 0; // the highest total ever seen, whatever day it belonged to
  return (i) => { most = Math.max(most, i.leisureUsed.seconds); return stub({ ...i, leisureUsed: { localDate: today(i), seconds: most } }); };
}
describe('a wrong engine is caught', () => {
  for (const b of broken) test(`${b.wrong}, by ${b.caughtBy}`, async () => expect((await failures(b.caughtBy, b.decide)).join('\n')).toMatch(b.saying));
});

test('an engine that throws is reported with the question it was asked', async () => {
  const throws: Decide = (i) => { if (i.url.includes('scratch')) throw new Error('no idea'); return stub(i); };
  await expect(play('homework-evening', throws)).rejects.toThrow(/no idea.*Juniper v1.*scratch\.mit\.edu/);
});

test('the same run twice gives the same log', async () => {
  const [one, two] = [await play('both-parents', stub), await play('both-parents', stub)];
  expect(printLog(one)).toBe(printLog(two));
});

test('wall-clock times follow the clocks', () => {
  const at = (text: string): string => new Date(localMoment(text, 'Europe/London')).toISOString();
  expect(at('2026-12-08 16:00')).toBe('2026-12-08T16:00:00.000Z');
  expect(at('2027-06-08 16:00')).toBe('2027-06-08T15:00:00.000Z');
  expect(() => at('2027-03-28 01:30')).toThrow('not a time');
});
