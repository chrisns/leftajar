import { expect, test } from 'vitest';
import { localNow, weekdays, type Decide, type EngineInput, type Verdict } from '@prototype/contract';
import { compact, createEngine, decide, nextChange, type LogEvent } from '../src/index.ts';
import { dayAt, wallAt } from '../src/clock.ts';
import { forSeeds, HOUR, iso, MINUTE, random, randomInput, shuffled, type Random } from './random.ts';

const RUNS = 400;
const answer = ({ outcome, category, reason, charged }: Verdict) => ({ outcome, category, reason, charged });

/** The child stays on the page for this long. */
function later(input: EngineInput, ms: number, charged: boolean): EngineInput {
  const localDate = localNow(input.now, input.policy.timeZone).localDate;
  const before = input.leisureUsed.localDate === localDate ? input.leisureUsed.seconds : 0;
  return { ...input, now: iso(Date.parse(input.now) + ms), leisureUsed: { localDate, seconds: before + (charged ? ms / 1000 : 0) } };
}

test('our clock agrees with the contract\'s', () => forSeeds(RUNS, (r) => {
  const { now, policy: { timeZone } } = randomInput(r);
  const { date, weekday, time } = wallAt(Date.parse(now), timeZone);
  expect({ localDate: date, weekday, time }).toEqual(localNow(now, timeZone));
  expect(weekdays).toContain(weekday);
}));

test('a day starts and ends on the second its date does', () => forSeeds(RUNS, (r) => {
  const { now, policy: { timeZone } } = randomInput(r);
  const { date, start, end } = dayAt(Date.parse(now), timeZone);
  const dateAt = (ms: number): string => localNow(iso(ms), timeZone).localDate;
  expect([dateAt(start - 1000), dateAt(start), dateAt(end - 1000), dateAt(end)].map((d) => d === date)).toEqual([false, true, true, false]);
}));

test('recheckAt is never late: nothing changes before it', () => forSeeds(RUNS, (r) => {
  const input = randomInput(r);
  const first = decide(input);
  const wait = Date.parse(first.recheckAt!) - Date.parse(input.now);
  expect(wait).toBeGreaterThan(0);
  const probes = [0, wait - 1000, ...Array.from({ length: 40 }, () => r.below(wait))].filter((ms) => ms >= 0 && ms < wait);
  for (const ms of probes) {
    const verdict = decide(later(input, ms, first.charged));
    expect(answer(verdict)).toEqual(answer(first));
    expect(verdict.leisureSecondsLeft).toBeCloseTo(first.leisureSecondsLeft - (first.charged ? ms / 1000 : 0), 2);
  }
}));

test('nextChange matches walking forward a minute at a time', () => {
  let changesSeen = 0;
  forSeeds(80, (r) => {
    const start = randomInput(r);
    // Whole minutes throughout, so that a one-minute walk lands on every change.
    let input: EngineInput = { ...start, now: iso(Math.floor(Date.parse(start.now) / MINUTE) * MINUTE), leisureUsed: { ...start.leisureUsed, seconds: Math.floor(start.leisureUsed.seconds / 60) * 60 } };
    if (input.lock?.until) input = { ...input, lock: { until: iso(Math.floor(Date.parse(input.lock.until) / MINUTE) * MINUTE) } };
    const change = nextChange(input);
    const { outcome, charged } = decide(input);
    let verdict = { outcome, charged };
    let walked: string | null = null;
    for (let i = 0; i < 30 * 60 && !walked; i++) {
      input = later(input, MINUTE, verdict.charged);
      verdict = decide(input);
      if (verdict.outcome !== outcome) walked = input.now;
    }
    if (walked) changesSeen++;
    if (walked) expect(change?.at).toBe(walked);
    else expect(change === null || Date.parse(change.at) > Date.parse(input.now)).toBe(true);
  });
  // Otherwise this could pass by never meeting a change.
  expect(changesSeen).toBeGreaterThan(20);
});

test('time already used never affects anything but leisure', () => forSeeds(RUNS, (r) => {
  const input = randomInput(r);
  const localDate = localNow(input.now, input.policy.timeZone).localDate;
  const using = (seconds: number): Verdict => decide({ ...input, leisureUsed: { localDate, seconds } });
  const none = using(0);
  const lots = using(86_400);
  if (none.category !== 'leisure') expect(answer(lots)).toEqual(answer(none));
  else if (none.outcome === 'block') expect(lots.outcome).toBe('block');
}));

test('more minutes never close a page', () => forSeeds(RUNS, (r) => {
  const input = randomInput(r);
  const more = { id: 'more', issuedAt: input.now, kind: 'time' as const, localDate: localNow(input.now, input.policy.timeZone).localDate, minutes: 30 };
  const before = decide(input);
  const after = decide({ ...input, extraGrants: [...input.extraGrants, more] });
  if (before.outcome === 'allow') expect(after.outcome).toBe('allow');
  expect(after.leisureSecondsLeft).toBeGreaterThanOrEqual(before.leisureSecondsLeft);
}));

test('a help site is open in every state', () => forSeeds(RUNS, (r) => {
  const verdict = decide({ ...randomInput(r), url: 'https://www.childline.org.uk/', lock: { until: null } });
  expect(answer(verdict)).toEqual({ outcome: 'allow', category: 'confidential', reason: null, charged: false });
}));

test('an engine changes nothing it is given', () => forSeeds(50, (r) => {
  const input = randomInput(r);
  const before = JSON.stringify(input);
  (decide satisfies Decide)(input);
  nextChange(input);
  expect(JSON.stringify(input)).toBe(before);
}));

function randomLog(r: Random, input: EngineInput): LogEvent[] {
  const now = Date.parse(input.now);
  const near = (): string => iso(now - r.below(40 * 3600) * 1000);
  const events: LogEvent[] = [{ type: 'policy', policy: input.policy }];
  for (let i = 0; i < 40; i++) {
    const kind = r.below(10);
    if (kind < 6) {
      events.push({ type: 'used', id: 's' + r.below(25), deviceId: r.pick(['a', 'b']), category: r.pick(['leisure', 'leisure', 'homework', 'always']), endedAt: near(), ms: r.below(20 * MINUTE) });
    } else if (kind === 6) events.push({ type: 'elsewhere', used: { localDate: near().slice(0, 10), seconds: r.below(3000) } });
    else if (kind === 7) events.push({ type: 'warned', at: near(), ending: 'e' + r.below(3), minutes: r.pick([1, 5, 10]) });
    else if (r.chance(0.5)) events.push({ type: 'lock', commandId: 'c' + i, issuedAt: near(), until: r.chance(0.5) ? iso(now + r.below(HOUR)) : null });
    else events.push({ type: 'unlock', commandId: 'c' + i, issuedAt: near() });
  }
  return events.concat(input.extraGrants.map((grant) => ({ type: 'grant', grant })));
}

test('order, repeats, restarts and tidying never change the answer', () => forSeeds(200, (r) => {
  const input = randomInput(r);
  const events = randomLog(r, input);
  const ask = (log: LogEvent[]) => {
    const engine = createEngine({ deviceId: 'a', log });
    return { ...engine.status(input.url, input.now), here: engine.leisureHere(input.now) };
  };
  const expected = ask(events);
  expect(ask(shuffled(r, [...events, ...events.slice(0, r.below(events.length))]))).toEqual(expected);
  expect(ask(JSON.parse(JSON.stringify(events)) as LogEvent[])).toEqual(expected);
  expect(ask(compact(events, input.now))).toEqual(expected);

  const oneByOne = createEngine({ deviceId: 'a', log: events.slice(0, 1) });
  for (const event of events.slice(1)) {
    oneByOne.record(event);
    if (r.chance(0.2)) oneByOne.tidy(input.now);
  }
  expect(oneByOne.status(input.url, input.now)).toEqual({ ...expected, here: undefined });
}));

test('a span over midnight is shared out, with none lost', () => forSeeds(RUNS, (r) => {
  const { policy } = randomInput(random(r.below(1e6)));
  const day = dayAt(Date.parse('2027-03-28T12:00:00Z') + r.below(300) * 24 * HOUR, policy.timeZone);
  const ms = (1 + r.below(7200)) * 1000;
  const after = r.below(ms / 1000 + 1) * 1000;
  const engine = createEngine({ deviceId: 'a', log: [{ type: 'policy', policy }, { type: 'used', id: 's', deviceId: 'a', category: 'leisure', endedAt: iso(day.end + after), ms }] });
  expect(engine.leisureHere(iso(day.end - 1000)).seconds).toBe((ms - after) / 1000);
  expect(engine.leisureHere(iso(day.end + 1000)).seconds).toBe(after / 1000);
}));
