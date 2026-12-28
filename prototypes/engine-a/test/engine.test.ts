import { describe, expect, test } from 'vitest';
import { exampleHousehold, Instant, LeisureUsed, localNow, Policy, type Grant, type OpenCategory } from '@prototype/contract';
import { advance, createEngine, longestGapMs, whatCounts, type LogEvent, type Mark, type Reading } from '../src/index.ts';
import { forSeeds, HOUR, iso, MINUTE } from './random.ts';

const juniper = exampleHousehold.policies[0]!;
const game = 'https://scratch.mit.edu/';
const docs = 'https://docs.google.com/document/d/1';
const five = '2026-12-08T17:00:00Z';
const at = (minutes: number): string => iso(Date.parse(five) + minutes * MINUTE);

const has = (policy: Policy = juniper): LogEvent => ({ type: 'policy', policy });
const used = (id: string, minutes: number, endedAt = five, deviceId = 'here', category: OpenCategory = 'leisure'): LogEvent =>
  ({ type: 'used', id, deviceId, category, endedAt, ms: minutes * MINUTE });
const engineWith = (...log: LogEvent[]) => createEngine({ deviceId: 'here', log: [has(), ...log] });
const more = (id: string, minutes: number, issuedAt = five): Grant => ({ id, issuedAt, kind: 'time', localDate: '2026-12-08', minutes });

test('no policy is an error, not an open laptop', () => {
  expect(() => createEngine({ deviceId: 'here', log: [] })).toThrow('No policy yet');
});
test('a broken time is an error', () => {
  expect(() => engineWith().decide(game, 'yesterday')).toThrow('Not a moment');
  expect(() => engineWith(used('s', 1, 'yesterday'))).toThrow('Not a moment');
});

describe('two laptops, one allowance', () => {
  test('the server\'s total for the other laptop is added', () => {
    const engine = engineWith(used('s', 20), { type: 'elsewhere', used: { localDate: '2026-12-08', seconds: 1500 } });
    expect(engine.status(game, five).leisure).toEqual({ usedSeconds: 2700, allowanceSeconds: 3600, secondsLeft: 900 });
    expect(engine.leisureHere(five)).toEqual({ localDate: '2026-12-08', seconds: 1200 });
  });
  test('use known both ways counts once', () => {
    const engine = engineWith(used('s', 20), used('t', 25, five, 'there'), { type: 'elsewhere', used: { localDate: '2026-12-08', seconds: 1500 } });
    expect(engine.decide(game, five).leisureSecondsLeft).toBe(900);
  });
  test('an old total arriving late gives nothing back', () => {
    const total = (seconds: number): LogEvent => ({ type: 'elsewhere', used: { localDate: '2026-12-08', seconds } });
    expect(engineWith(total(1500), total(300)).decide(game, five).leisureSecondsLeft).toBe(2100);
  });
  test('KNOWN LIMIT: both offline can spend the allowance twice, then both see none left', () => {
    const [a, b] = [used('a', 60, at(60), 'here'), used('b', 60, at(60), 'there')];
    const here = engineWith(a);
    const there = createEngine({ deviceId: 'there', log: [has(), b] });
    here.record({ type: 'elsewhere', used: there.leisureHere(at(60)) });
    there.record({ type: 'elsewhere', used: here.leisureHere(at(60)) });
    expect(here.status(game, at(60)).leisure).toEqual({ usedSeconds: 7200, allowanceSeconds: 3600, secondsLeft: 0 });
    expect(there.status(game, at(60)).leisure).toEqual(here.status(game, at(60)).leisure);
  });
});

describe('policy, grants and locks arriving in any order', () => {
  test('an older policy does not replace a newer one', () => {
    const newer = Policy.parse({ ...juniper, version: 2, defaultCategory: 'blocked' });
    expect(createEngine({ deviceId: 'here', log: [has(newer), has()] }).decide('https://unlisted.example/', five).reason).toBe('blocked');
  });
  test('a grant by command works at once, and once', () => {
    const engine = engineWith(used('s', 60), { type: 'grant', grant: more('g', 15) }, { type: 'grant', grant: more('g', 15) });
    expect(engine.decide(game, five).leisureSecondsLeft).toBe(900);
    engine.record(has(Policy.parse({ ...juniper, version: 2, issuedAt: at(1), grants: [more('g', 15)] })));
    expect(engine.decide(game, at(1)).leisureSecondsLeft).toBe(900);
  });
  test('a grant the next policy leaves out was taken back', () => {
    const engine = engineWith(used('s', 60), { type: 'grant', grant: more('g', 15) }, has(Policy.parse({ ...juniper, version: 2, issuedAt: at(1) })));
    expect(engine.decide(game, at(1)).reason).toBe('no-time-left');
  });
  test('the latest lock or unlock wins, whatever arrives last', () => {
    const lock: LogEvent = { type: 'lock', commandId: 'l', issuedAt: at(-5), until: null };
    const unlock: LogEvent = { type: 'unlock', commandId: 'u', issuedAt: at(-1) };
    expect(engineWith(lock).decide(docs, five).reason).toBe('locked');
    expect(engineWith(unlock, lock).decide(docs, five).outcome).toBe('allow');
  });
  test('a parent moving the zone keeps every minute used', () => {
    const engine = engineWith(used('s', 30));
    engine.record(has(Policy.parse({ ...juniper, version: 2, timeZone: 'Europe/Madrid' })));
    expect(engine.status(game, five).leisure.usedSeconds).toBe(1800);
  });
});

describe('warnings', () => {
  const warned = (w: { ending: string; minutes: number } | null, when: string): LogEvent => {
    if (!w) throw new Error('No warning was due');
    return { type: 'warned', at: when, ending: w.ending, minutes: w.minutes };
  };
  test('each shows once, and wakeAt lands on the next', () => {
    const engine = engineWith(used('s', 45));
    expect(engine.status(game, five)).toMatchObject({ warning: null, wakeAt: iso(Date.parse(at(5))) });
    engine.record(used('s', 50, at(5)));
    const { warning } = engine.status(game, at(5));
    expect(warning).toMatchObject({ minutes: 10, secondsLeft: 600, text: '10 minutes of leisure time left today.' });
    engine.record(warned(warning, at(5)));
    expect(engine.status(game, at(5))).toMatchObject({ warning: null, wakeAt: iso(Date.parse(at(10))) });
    expect(createEngine({ deviceId: 'here', log: engine.log() }).status(game, at(5)).warning).toBeNull();
  });
  test('a jump past two warnings shows only the nearer, with the true time', () => {
    const engine = engineWith(used('s', 57));
    const { warning } = engine.status(game, five);
    expect(warning).toMatchObject({ minutes: 5, text: '3 minutes of leisure time left today.' });
    engine.record(warned(warning, five));
    expect(engine.status(game, five).warning).toBeNull();
  });
  test('more time brings the warnings back', () => {
    const engine = engineWith(used('s', 59));
    engine.record(warned(engine.status(game, five).warning, five), { type: 'grant', grant: more('g', 15) }, used('s2', 6, at(6)));
    expect(engine.status(game, at(6)).warning).toMatchObject({ minutes: 10, secondsLeft: 600 });
  });
  test('an earlier warning written down late does not bring back a later one', () => {
    const engine = engineWith(used('s', 57));
    const { warning } = engine.status(game, five);
    engine.record(warned(warning, five), { type: 'warned', at: at(-7), ending: warning!.ending, minutes: 10 });
    expect(engine.status(game, five).warning).toBeNull();
  });
  test('closing hours warn too', () => {
    expect(engineWith().status(game, '2026-12-08T19:25:00Z').warning).toMatchObject({ minutes: 5, text: '5 minutes until leisure sites close.' });
  });
  test('homework is not nagged about leisure', () => {
    expect(engineWith(used('s', 58)).status(docs, five).warning).toBeNull();
  });
});

test('the log holds no addresses, and what we send fits the contract', () => {
  const engine = engineWith(used('s', 1.25));
  engine.decide('https://www.childline.org.uk/secret', five);
  engine.status('https://www.childline.org.uk/secret', five);
  expect(engine.log()).toEqual([has(), used('s', 1.25)]);
  expect(() => engineWith({ ...used('s', 1), ms: 0.5 } as LogEvent)).toThrow('whole milliseconds');
  expect(LeisureUsed.parse(engineWith(used('s', 0.5)).leisureHere(five)).seconds).toBe(30);
  expect(Instant.parse(engine.status(game, five).wakeAt)).toBeTruthy();
});

describe('what counts', () => {
  const page = (url: string, minutesUsed = 0) => engineWith(used('s', minutesUsed)).decide(url, five);
  const [leisure, homework, spent, help] = [page(game), page(docs), page(game, 60), page('https://www.childline.org.uk/')];
  test.each([
    ['leisure in use', 'active', leisure, [], 'leisure'],
    ['homework in use', 'active', homework, [], 'homework'],
    ['homework with a leisure tab playing', 'active', homework, [leisure], 'leisure'],
    ['homework with a homework video playing', 'active', homework, [homework], 'homework'],
    ['watching without touching', 'idle', leisure, [leisure], 'leisure'],
    ['gone away', 'idle', leisure, [], null],
    ['screen locked, music on', 'locked', leisure, [leisure], null],
    ['a stopped page', 'active', spent, [], null],
    ['a help site', 'active', help, [], null],
    ['another program in front, leisure playing', 'active', null, [leisure], 'leisure'],
    ['another program in front', 'active', null, [], null],
  ] as const)('%s', (_name, screen, front, playing, expected) => expect(whatCounts({ screen, front, playing })).toBe(expected));
});

describe('the meter', () => {
  const read = (seconds: number, counts: OpenCategory | null, more: Partial<Reading> = {}): Reading =>
    ({ at: iso(Date.parse(five) + seconds * 1000), monotonicMs: seconds * 1000, runId: 'run', counts, ...more });
  function meter(...readings: Reading[]): LogEvent[] {
    let mark: Mark | null = null;
    const events: LogEvent[] = [];
    readings.forEach((reading, i) => {
      const step = advance(mark, reading, { deviceId: 'here', newId: 'span' + i });
      mark = step.mark;
      if (step.event) events.push(step.event);
    });
    return events;
  }
  const total = (...readings: Reading[]): number => engineWith(...meter(...readings)).leisureHere(five).seconds;

  test('a steady page is one growing span', () => {
    const events = meter(read(0, 'leisure'), read(30, 'leisure'), read(60, 'leisure'));
    expect(events.map((e) => e.type === 'used' && [e.id, e.ms])).toEqual([['span0', 30_000], ['span0', 60_000]]);
  });
  test('quick switching is still counted', () => {
    expect(total(...Array.from({ length: 21 }, (_, i) => read(i * 10, i % 2 ? 'homework' : 'leisure')))).toBe(100);
  });
  test('a closed lid costs at most a minute', () => {
    expect(total(read(0, 'leisure'), read(8 * 3600, 'leisure'))).toBe(longestGapMs / 1000);
    expect(total(read(0, 'leisure'), read(8 * 3600, 'leisure', { monotonicMs: 5000 }))).toBe(5);
  });
  test('moving the clock neither adds nor removes time', () => {
    const jump = (seconds: number) => ({ at: iso(Date.parse(five) + seconds * 1000) });
    expect(total(read(0, 'leisure'), read(30, 'leisure', jump(-3570)), read(60, 'leisure', jump(-3540)))).toBe(60);
    expect(total(read(0, 'leisure'), read(30, 'leisure', jump(3630)), read(60, 'leisure', jump(3660)))).toBe(60);
  });
  test('time banked on a wrong date stays there when the clock is put right', () => {
    const tomorrow = (seconds: number) => ({ at: iso(Date.parse(five) + 24 * HOUR + seconds * 1000) });
    const engine = engineWith(...meter(read(0, 'leisure', tomorrow(0)), read(30, 'leisure', tomorrow(30)), read(60, 'leisure'), read(90, 'leisure')));
    expect([engine.leisureHere(five).seconds, engine.leisureHere(tomorrow(0).at).seconds]).toEqual([30, 60]);
  });
  test('a worker restart uses the clock on the wall', () => {
    expect(total(read(0, 'leisure'), read(20, 'leisure', { runId: 'next', monotonicMs: 3 }))).toBe(20);
  });
});

/** Two laptops, 30-second ticks over a midnight and a clock change, with crashes, tidying and slow syncs. */
test('simulated: the engines agree with a stopwatch kept outside them', () => forSeeds(12, (r) => {
  const start = Date.parse(r.pick(['2026-12-08T20:00:00Z', '2027-03-27T20:00:00Z', '2027-10-30T20:00:00Z']));
  const allDay = [{ from: '00:00', to: '24:00' }];
  const plan = { leisureMinutes: 90, leisureWindows: allDay, homeworkWindows: allDay };
  const policy = Policy.parse({ ...juniper, calendar: [], plans: { school: plan, weekend: plan } });
  const stopwatch = new Map<string, number>();
  const laptops = ['a', 'b'].map((deviceId) => ({ deviceId, engine: createEngine({ deviceId, log: [has(policy)] }), mark: null as Mark | null, runId: 'r0', runStart: start, url: docs }));
  let spans = 0;
  let stopped = 0;

  for (let now = start; now <= start + 10 * HOUR; now += 30_000) {
    const date = localNow(iso(now - 1), policy.timeZone).localDate;
    for (const laptop of laptops) {
      if (r.chance(0.02)) {
        laptop.runId = 'r' + now;
        laptop.runStart = now;
        laptop.engine = createEngine({ deviceId: laptop.deviceId, log: JSON.parse(JSON.stringify(laptop.engine.log())) as LogEvent[] });
      }
      // The stopwatch: whatever was charging at the last tick has now run for 30 seconds.
      if (laptop.mark?.counts === 'leisure') stopwatch.set(date, (stopwatch.get(date) ?? 0) + 30);
      if (r.chance(0.05)) laptop.url = r.pick([game, game, docs]);

      const reading = (counts: OpenCategory | null): Reading => ({ at: iso(now), monotonicMs: now - laptop.runStart, runId: laptop.runId, counts });
      const context = { deviceId: laptop.deviceId, newId: laptop.deviceId + '-' + spans++ };
      // Bank the time so far, then judge, then start the next stretch.
      const banked = advance(laptop.mark, reading(laptop.mark?.counts ?? null), context);
      if (banked.event) laptop.engine.record(banked.event);
      const verdict = laptop.engine.decide(laptop.url, iso(now));
      if (verdict.reason === 'no-time-left') stopped++;
      laptop.mark = advance(banked.mark, reading(whatCounts({ screen: 'active', front: verdict, playing: [] })), context).mark;
      if (r.chance(0.01)) laptop.engine.tidy(iso(now));
    }
    // An exact sync every tick, so the two together must stop at the allowance.
    const [a, b] = laptops as [typeof laptops[number], typeof laptops[number]];
    a.engine.record({ type: 'elsewhere', used: b.engine.leisureHere(iso(now)) });
    b.engine.record({ type: 'elsewhere', used: a.engine.leisureHere(iso(now)) });

    const today = localNow(iso(now), policy.timeZone).localDate;
    const seen = a.engine.leisureHere(iso(now)).seconds + b.engine.leisureHere(iso(now)).seconds;
    expect(seen).toBe(stopwatch.get(today) ?? 0);
  }
  expect(stopped).toBeGreaterThan(0);
  for (const seconds of stopwatch.values()) expect(seconds).toBeLessThanOrEqual(90 * 60 + 60);
}));
