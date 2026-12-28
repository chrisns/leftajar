import { readdirSync, readFileSync } from 'node:fs';
import { exampleHousehold, localNow, planFor, type EngineInput, type LeisureUsed, type Verdict } from '@prototype/contract';
import { expect, test } from 'vitest';
import { decide, outlook } from '../../src/engine/index.ts';
import { plus, randomFrom, randomGrant, randomInput, urls } from './random.ts';
import { addLaptops, chargeTick } from './ticks.ts';

type Random = ReturnType<typeof randomFrom>;
const ms = Date.parse;
const answer = ({ recheckAt: _, ...rest }: Verdict) => rest;

/** Runs a claim over many made-up households. A failure names the seed that repeats it. */
function always(claim: string, runs: number, check: (input: EngineInput, r: Random) => void): void {
  test(`${claim} (${runs} runs)`, () => {
    for (let seed = 1; seed <= runs; seed += 1) {
      const r = randomFrom(seed);
      const input = randomInput(r);
      try { check(input, r); } catch (error) { throw new Error(`seed ${seed}: ${JSON.stringify({ ...input, policy: '(from seed)' })}`, { cause: error }); }
    }
  });
}

test('the generator reaches every answer', () => {
  const seen = new Set(Array.from({ length: 2000 }, (_, i) => decide(randomInput(randomFrom(i))).reason ?? 'open'));
  expect([...seen].sort()).toEqual(['ask', 'blocked', 'locked', 'no-time-left', 'open', 'outside-hours']);
});

always('nothing changes before recheckAt', 1500, (input, r) => {
  const verdict = decide(input);
  if (verdict.recheckAt === null) return;
  const gap = ms(verdict.recheckAt) - ms(input.now);
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThanOrEqual(60_000);
  for (const wait of [gap - 1, r.int(0, gap - 1), r.int(0, gap - 1)]) {
    expect(answer(decide({ ...input, now: plus(input.now, wait) }))).toEqual(answer(verdict));
  }
});

always('a charged page stops at recheckAt if the time is gone by then', 1500, (input) => {
  const verdict = decide({ ...input, url: urls.leisure });
  if (!verdict.charged || verdict.leisureSecondsLeft >= 60) return;
  expect(ms(verdict.recheckAt!)).toBeLessThanOrEqual(ms(input.now) + verdict.leisureSecondsLeft * 1000);
});

always('help sites open whatever else is set', 1000, (input, r) => {
  const rule = { id: 'oops', match: { domain: 'childline.org.uk', path: null }, category: r.pick(['blocked', 'ask', 'leisure'] as const) };
  const verdict = decide({ ...input, url: urls.help, policy: { ...input.policy, rules: [...input.policy.rules, rule] } });
  expect(verdict).toMatchObject({ outcome: 'allow', category: 'confidential', charged: false, recheckAt: null });
});

always('homework does not depend on leisure', 1000, (input, r) => {
  const homework = { ...input, url: urls.homework };
  const verdict = decide(homework);
  if (verdict.category !== 'homework') return; // a grant made it something else
  const other = decide({ ...homework, leisureUsed: { localDate: localNow(input.now, input.policy.timeZone).localDate, seconds: r.int(0, 86_400) } });
  expect(verdict.charged).toBe(false);
  expect([other.outcome, other.reason]).toEqual([verdict.outcome, verdict.reason]);
});

always('using more never leaves more', 1000, (input, r) => {
  const { localDate } = localNow(input.now, input.policy.timeZone);
  const less = r.int(0, 7200);
  const left = (seconds: number) => decide({ ...input, leisureUsed: { localDate, seconds } }).leisureSecondsLeft;
  expect(left(less)).toBeGreaterThanOrEqual(left(less + r.int(0, 7200)));
  expect(left(86_400)).toBeGreaterThanOrEqual(0);
});

always('a new grant never stops an open page, unless it changes what the page is', 1000, (input, r) => {
  const verdict = decide(input);
  const grant = randomGrant(r, input.now, 'new');
  const after = decide({ ...input, extraGrants: [...input.extraGrants, grant] });
  if (verdict.outcome === 'allow' && after.category === verdict.category) expect(after.outcome).toBe('allow');
  if (grant.kind !== 'time') expect(after.leisureSecondsLeft).toBe(verdict.leisureSecondsLeft);
});

always('a grant heard twice counts once, and input is left alone', 1000, (input) => {
  const before = JSON.stringify(input);
  const twice = decide({ ...input, extraGrants: [...input.extraGrants, ...input.policy.grants, ...input.extraGrants] });
  expect(answer(twice)).toEqual(answer(decide(input)));
  expect(JSON.stringify(input)).toBe(before);
});

always('the outlook names the first moment the answer flips', 100, (input, r) => {
  const { verdict, nextChange } = outlook(input);
  if (!nextChange) return;
  const gap = ms(nextChange.at) - ms(input.now);
  // Step to a moment on a separate walk of uneven ticks, charging as we go.
  let now = input.now;
  let used = input.leisureUsed;
  while (ms(now) < ms(nextChange.at)) {
    const view = decide({ ...input, now, leisureUsed: used });
    expect(view.outcome).toBe(verdict.outcome);
    const next = plus(now, Math.min(ms(nextChange.at) - ms(now), r.int(1, gap > 3_600_000 ? 60 : 10) * 1000));
    if (view.charged) used = chargeTick(used, now, next, input.policy.timeZone);
    now = next;
  }
  expect(decide({ ...input, now, leisureUsed: used }).outcome).toBe(nextChange.outcome);
});

always('two laptops in step share one allowance over two days', 12, (start, r) => {
  // Laptop A does homework throughout, B plays whenever it may, and sometimes A plays too. Totals are shared every tick.
  const { policy } = start;
  let now = start.now.slice(0, 17) + '00.000Z';
  const none: LeisureUsed = { localDate: '2000-01-01', seconds: 0 };
  let [a, b] = [none, none];
  const played = new Map<string, number>();
  for (let tick = 0; tick < 48 * 60; tick += 1) {
    const { localDate } = localNow(now, policy.timeZone);
    const total = addLaptops([a, b], now, policy.timeZone);
    const play = decide({ ...start, lock: null, now, url: urls.leisure, leisureUsed: total });
    const next = plus(now, 60_000);
    if (play.charged) {
      b = chargeTick(b, now, next, policy.timeZone);
      if (r.chance(0.3)) a = chargeTick(a, now, next, policy.timeZone);
    }
    if (localNow(next, policy.timeZone).localDate === localDate) played.set(localDate, addLaptops([a, b], next, policy.timeZone).seconds);
    now = next;
  }
  for (const [localDate, seconds] of played) {
    const { weekday } = localNow(localDate + 'T12:00:00Z', 'UTC');
    const extra = [...policy.grants, ...start.extraGrants].reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === localDate ? g.minutes : 0), 0);
    // At worst both laptops finish the last tick: one spare minute.
    expect(seconds, localDate).toBeLessThanOrEqual((planFor(policy, { localDate, weekday }).leisureMinutes + extra + 1) * 60);
  }
});

test('one whole evening: homework carries on after the game stops', () => {
  const policy = exampleHousehold.policies[0]!;
  let now = '2026-12-08T16:00:00.000Z';
  let used: LeisureUsed = { localDate: '2026-12-08', seconds: 0 };
  let minutesPlayed = 0;
  for (let minute = 0; minute < 240; minute += 1) {
    const see = (url: string) => decide({ policy, now, url, leisureUsed: used, extraGrants: [], lock: null });
    expect(see(urls.homework).outcome).toBe('allow');
    const next = plus(now, 60_000);
    if (minute % 2 === 0 && see(urls.leisure).charged) { used = chargeTick(used, now, next, policy.timeZone); minutesPlayed += 1; }
    now = next;
  }
  expect(minutesPlayed).toBe(60);
});

test('works offline: the source reads no clock, network, storage or browser', () => {
  const dir = new URL('../../src/engine/', import.meta.url);
  for (const name of readdirSync(dir)) {
    expect(readFileSync(new URL(name, dir), 'utf8'), name).not.toMatch(/Date\.now|new Date\(\)|fetch|chrome\.|localStorage|indexedDB|Math\.random|process\./);
  }
});
