import { addUp, Counted, Order, playDay, type Answer, type Claim, type Rules, type Used } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { describe, expect, test } from 'vitest';
import {
  decide, finished, heard, look, notAfter, note, orderFrom, timeOf, usedNow, warn, splitLanding, whereItLands, type Clock, type Note, type Reading, type Told,
} from '../src/index.ts';
import { randomFrom } from './random.ts';

const { juniper } = exampleRules;
const zone = juniper.timeZone;
const game = 'https://games.example/play';
const doc = 'https://docs.google.com/document/d/1/edit';
const D = '2026-12-08';
const T = (time: string, day = D): string => `${day}T${time}:00Z`;
const at = (time: string, day = D): number => Date.parse(T(time, day));
const iso = (n: number): string => new Date(n).toISOString();
const used = (fun: number, day = D): Used => ({ day, funSeconds: fun * 60, trustSeconds: 0 });
const order = (id: string, what: object, when = T('16:00')): Order => Order.parse({ id, by: 'Alex', at: when, what }) as Order;
/** What storage does to it. */
const saved = <V>(value: V): V => JSON.parse(JSON.stringify(value)) as V;

describe('warnings', () => {
  /** Walks an evening, saving what was said in between, and lists the warnings as "when: minutes left". */
  function evening(from: string, to: string, page: (time: string) => string, funUsed: number, more: { rules?: Rules; orders?: (time: string) => Order[]; button?: Claim['button'] } = {}): string[] {
    let told: Told | null = null;
    let spent = funUsed * 60;
    let trust = 0;
    const claim: Claim | null = more.button ? { id: 'k', button: more.button, from: T('12:00'), to: T('23:00'), pressedAt: T('12:00'), finishedAt: null, words: null, page: null } : null;
    const heardSo: string[] = [];
    for (let now = at(from); now < at(to); now += 30_000) {
      const time = iso(now).slice(11, 16);
      const question = { rules: more.rules ?? juniper, now: iso(now), url: page(time), orders: more.orders?.(time) ?? [], claim, used: { day: D, funSeconds: spent, trustSeconds: trust } };
      const result = warn(question, saved(told));
      told = result.told;
      if (result.say) heardSo.push(`${time}: ${result.say.secondsLeft / 60} ${result.say.why}`);
      const { uses } = decide(question);
      if (uses === 'fun') spent += 30;
      if (uses === 'trust') trust += 30;
    }
    return heardSo;
  }
  test('one at 10 and one at 3 (E78)', () => expect(evening('16:00', '17:30', () => game, 0)).toEqual(['16:50: 10 no-time-left', '16:57: 3 no-time-left']));
  test('a game opened with 2 minutes left: one, with the true figure (E79)', () => expect(evening('16:00', '16:30', () => game, 58)).toEqual(['16:00: 2 no-time-left']));
  test('away to homework and back: the 10 is not said again (E88)', () =>
    expect(evening('18:55', '19:05', (t) => (t >= '18:56' && t < '18:58' ? doc : game), 0)).toEqual(['18:55: 5 fun-closed', '18:58: 2 fun-closed']));
  test('more time brings them back (E80)', () =>
    expect(evening('16:00', '16:40', () => game, 45, { orders: (t) => (t >= '16:13' ? [order('g', { kind: 'give', day: D, minutes: 15 })] : []) }))
      .toEqual(['16:05: 10 no-time-left', '16:12: 3 no-time-left', '16:20: 10 no-time-left', '16:27: 3 no-time-left']));
  test('stop in five minutes: one at once, one at 3 (E89)', () =>
    expect(evening('16:30', '16:40', () => game, 30, { orders: () => [order('s', { kind: 'stop-fun', from: T('16:35'), to: T('20:00') })] })).toEqual(['16:30: 5 stopped', '16:32: 3 stopped']));
  test('a stop taken back, then another: its own countdown (NR9)', () => {
    const stop = (id: string, from: string): Order[] => [order(id, { kind: 'stop-fun', from: T(from), to: T('20:00') })];
    expect(evening('16:30', '16:50', () => game, 30, { orders: (t) => (t < '16:33' ? stop('a', '16:35') : t < '16:40' ? [] : stop('b', '16:45')) }))
      .toEqual(['16:30: 5 stopped', '16:32: 3 stopped', '16:40: 5 stopped', '16:42: 3 stopped']);
  });
  test('homework while a stop is coming: not said again (NR9)', () =>
    expect(evening('16:30', '16:40', (t) => (t === '16:31' ? doc : game), 30, { orders: () => [order('s', { kind: 'stop-fun', from: T('16:35'), to: T('20:00') })] }))
      .toEqual(['16:30: 5 stopped', '16:32: 3 stopped']));
  test('a page that merely has longer brings nothing back (NR9)', () =>
    expect(evening('16:00', '16:04', (t) => (t === '16:01' ? 'https://vikings.example/' : game), 52, { button: 'finding-out' }))
      .toEqual(['16:00: 8 no-time-left']));
  test('fun used up, then trust time: that page has its own countdown', () =>
    expect(evening('16:00', '16:45', (t) => (t < '16:12' ? game : 'https://vikings.example/'), 50, { button: 'finding-out' }))
      .toEqual(['16:00: 10 no-time-left', '16:07: 3 no-time-left', '16:32: 10 no-time-left', '16:39: 3 no-time-left']));
  test('a little fun left, then trust time: told again before it shuts', () =>
    expect(evening('16:00', '16:45', (t) => (t < '16:08' ? game : 'https://vikings.example/'), 50, { button: 'finding-out' }))
      .toEqual(['16:00: 10 no-time-left', '16:07: 3 no-time-left', '16:28: 10 trust-ends', '16:30: 10 no-time-left', '16:35: 3 trust-ends', '16:37: 3 no-time-left']));
  test('the laptop is closing: said on a trust page, not again on homework', () => {
    const night = { funCloses: '19:00', laptopCloses: '19:00' };
    expect(evening('18:49', '19:05', (t) => (t < '18:52' ? 'https://vikings.example/' : doc), 0, { button: 'finding-out', rules: { ...juniper, nights: { beforeSchool: night, other: night } } }))
      .toEqual(['18:50: 10 laptop-closed', '18:57: 3 laptop-closed']);
  });
  test('no false alarm when closing has been moved (E90)', () =>
    expect(evening('18:45', '19:30', () => game, 0, { orders: () => [order('u', { kind: 'fun-until', from: T('18:40'), to: T('21:00') })] })).toEqual([]));
  test('homework is warned before the laptop closes, or half-typed work is lost (E81)', () => {
    const night = { funCloses: '19:00', laptopCloses: '19:30' };
    expect(evening('19:00', '19:40', () => doc, 60, { rules: { ...juniper, nights: { beforeSchool: night, other: night } } })).toEqual(['19:20: 10 laptop-closed', '19:27: 3 laptop-closed']);
  });
  const vikings = (): string => 'https://vikings.example/';
  test('trust time about to become fun time is said too, then fun running out', () =>
    expect(evening('16:00', '17:00', vikings, 40, { button: 'finding-out' }))
      .toEqual(['16:20: 10 trust-ends', '16:27: 3 trust-ends', '16:40: 10 no-time-left', '16:47: 3 no-time-left']));
  test('if both are close, one message, about shutting', () =>
    expect(evening('16:25', '16:26', vikings, 55, { button: 'finding-out', rules: { ...juniper, trustMinutes: 2 } })).toEqual(['16:25: 7 no-time-left']));
  test('no trust warning where For school stays free, and none where trust time is all there is', () => {
    expect(evening('16:00', '17:00', vikings, 60, { button: 'for-school' })).toEqual([]);
    expect(evening('16:00', '17:00', vikings, 60, { button: 'finding-out' })).toEqual(['16:20: 10 no-time-left', '16:27: 3 no-time-left']);
  });
  test('nothing for homework with no closing time, for help, or without rules', () => {
    expect(evening('18:30', '23:30', () => doc, 60)).toEqual([]);
    expect(evening('18:30', '19:30', () => 'https://www.childline.org.uk/', 60)).toEqual([]);
    expect(warn({ rules: null, now: T('18:59'), url: game, orders: [], claim: null, used: null }, null)).toEqual({ say: null, told: null });
  });
  test('yesterday\'s warnings do not silence today\'s', () => {
    const told: Told = { day: '2026-12-07', points: { 'fun-closed': [10, 3] } };
    expect(warn({ rules: juniper, now: T('18:52'), url: game, orders: [], claim: null, used: null }, told).say?.secondsLeft).toBe(480);
  });
});

describe('the clock', () => {
  const start: Reading = { wall: at('18:55'), steady: 1000, run: 'a' };
  const after = (minutes: number, wallMoved = minutes, run = 'a'): Reading => ({ wall: start.wall + wallMoved * 60_000, steady: start.steady + minutes * 60_000, run });
  const time = (...readings: Reading[]) => iso(timeOf(readings.reduce<Clock | null>((c, r) => saved(look(c, r)), null)!)).slice(11, 16);
  test('put back an hour offline: fun still closes in five minutes (E53)', () => {
    expect(time(start, after(1, -59))).toBe('18:56');
    expect(time(start, after(1, -59), after(5, -55))).toBe('19:00');
  });
  test('put back while our worker was not running: never backwards', () => {
    expect(time(start, after(1, -59, 'b'))).toBe('18:55');
    expect(time(start, after(1, -59, 'b'), { ...after(5, -55), run: 'b' })).toBe('18:59');
  });
  test('started in 1970: carries on from what it knew (E55)', () => {
    const c = look(look(null, start), { wall: 0, steady: 5, run: 'b' });
    expect(iso(timeOf(c))).toBe(iso(start.wall));
  });
  test('put right again after being put back: the true time (NR5)', () => {
    expect(time(start, after(1, -59), after(5, 5))).toBe('19:00');
    expect(time(start, after(1, -59), after(2, -28), after(5, 5))).toBe('19:00'); // in two steps
    expect(time(start, after(1, -59), after(5, 35))).toBe('19:30'); // half an hour too far: believed, as ever
  });
  test('started in 1970, then given the right time: no time in the future (NR5)', () => {
    const boot = look(look(null, start), { wall: 0, steady: 5, run: 'b' });
    const right = look(saved(boot), { wall: at('19:25'), steady: 60_005, run: 'b' }); // off for half an hour
    expect(iso(timeOf(right))).toBe(iso(at('19:25')));
  });
  test('an unseen jump takes off no more than itself, and leaves a clock that ran ahead alone (NR5)', () => {
    const behind = heard(start, at('21:55'));
    expect(iso(timeOf(look(behind, after(1, 61))))).toBe(iso(at('21:56'))); // three hours slow, asleep for one: only the minute awake counts
    expect(iso(timeOf(look(behind, after(1, 1.025))))).toBe('2026-12-08T21:56:01.500Z'); // a nudge from the network takes nothing off
    expect(iso(timeOf(look(heard(start, at('17:55')), after(1, 61))))).toBe(iso(at('18:56')));
  });
  test('the server\'s word moves it either way', () => {
    const wrong = look(look(null, start), after(1, 24 * 60 + 1));
    expect(iso(timeOf(wrong)).slice(0, 10)).toBe('2026-12-09');
    expect(iso(timeOf(heard(wrong, at('18:56'))))).toBe(iso(at('18:56')));
  });
  test('time at home never goes back by itself (300 made-up clocks)', () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const r = randomFrom(seed);
      let [c, real, wrong, steady, run]: [Clock | null, number, number, number, number] = [null, at('12:00'), 0, 0, 0];
      for (let i = 0; i < 60; i += 1) {
        const passed = r.int(1, 60_000);
        real += passed;
        steady = r.chance(0.2) ? 0 : steady + passed;
        if (steady === 0) run += 1;
        if (r.chance(0.2)) wrong = r.int(-86_400_000, 86_400_000);
        const next: Clock = look(saved(c), { wall: real + wrong, steady, run: String(run) });
        if (c) expect(timeOf(next), 'seed ' + seed).toBeGreaterThanOrEqual(timeOf(c));
        c = next;
      }
    }
  });
});

describe('minutes', () => {
  const fun = { as: 'fun' as const, claimId: null };
  const total = (notes: readonly Note[]) => notes.reduce((sum, n) => sum + n.ms, 0) / 1000;
  test('a shut lid costs a minute, on the day it was shut (E23, E27)', () => {
    const notes = note([], at('16:10'), at('17:40', '2026-12-09'), fun);
    expect(total(notes)).toBe(60);
    expect(notes[0]!.at).toBe(iso(at('16:10')));
  });
  test('killed and started at any moment, nothing is lost or doubled (300 evenings)', () => {
    for (let seed = 1; seed <= 300; seed += 1) {
      const r = randomFrom(seed);
      let now = at('16:00') + r.int(0, 59_999);
      const began = now;
      let [notes, sent]: [Note[], Counted[]] = [[], []];
      while (now < at('17:00')) {
        const next = now + r.int(1, 60_000);
        notes = saved(note(notes, now, next, fun));
        now = next;
        if (r.chance(0.3)) { const f = finished(notes, now); sent = saved([...sent, ...f.send]); notes = saved(f.keep); }
      }
      const spent = usedNow(now, zone, [], notes, sent);
      const real = Math.floor((now - began) / 1000);
      expect(spent.funSeconds, 'seed ' + seed).toBeLessThanOrEqual(real);
      expect(spent.funSeconds, 'seed ' + seed).toBeGreaterThanOrEqual(real - 2); // part seconds of the first and last minute
      expect(new Set(sent.map((m) => m.at)).size).toBe(sent.length);
      for (const m of sent) expect(Counted.safeParse(m).success).toBe(true);
    }
  });
  test('a minute is sent only once it is over', () => {
    const notes = note([], at('16:00') + 30_000, at('16:01') + 20_000, fun);
    const { send, keep } = finished(notes, at('16:01') + 20_000);
    expect([send.map((m) => m.seconds), keep.map((n) => n.ms)]).toEqual([[30], [20_000]]);
  });
  test('looking in the middle of an evening and starting again gives the same stop', () => {
    let notes: Note[] = [];
    let now = at('16:00');
    while (decide({ rules: juniper, now: iso(now), url: game, orders: [], claim: null, used: usedNow(now, zone, [], saved(notes), []) }).uses === 'fun') {
      notes = saved(note(notes, now, now + 20_000, fun));
      now += 20_000;
    }
    expect(iso(now)).toBe(iso(at('17:00')));
  });
  test('time left when nothing is to be counted leaves no trace', () => expect(note([], at('16:00'), at('16:01'), { as: null, claimId: null })).toEqual([]));

  const minute = (time: string, as: Counted['as'], deviceId = 'l1', seconds = 60, day = D) => ({ at: T(time, day), as, seconds, claimId: as === 'trust' ? 'k' : null, deviceId });
  test('two laptops in the same minute cost one minute; apart they add up (E56, E57)', () => {
    expect(addUp([minute('16:00', 'fun'), minute('16:00', 'fun', 'l2'), minute('16:01', 'fun', 'l2')], zone)).toEqual([{ day: D, funSeconds: 120, trustSeconds: 0 }]);
    expect(addUp([minute('16:00', 'fun', 'l1', 40), minute('16:00', 'trust', 'l2')], zone)).toEqual([{ day: D, funSeconds: 40, trustSeconds: 20 }]);
  });
  test('sent three times, out of order, some of it shorter: the same (E59)', () => {
    const all = [minute('16:00', 'fun'), minute('16:01', 'trust'), minute('16:02', 'fun', 'l1', 30)];
    expect(addUp([...all.toReversed(), minute('16:02', 'fun', 'l1', 10), ...all, ...all], zone)).toEqual(addUp(all, zone));
  });
  test('the minute before 04:00 belongs to yesterday, in summer too', () => {
    expect(addUp([minute('03:59', 'fun'), minute('04:00', 'fun')], zone).map((u) => u.day)).toEqual(['2026-12-07', D]);
    expect(addUp([minute('02:59', 'fun', 'l1', 60, '2027-06-08'), minute('03:00', 'fun', 'l1', 60, '2027-06-08')], zone).map((u) => u.day)).toEqual(['2027-06-07', '2027-06-08']);
  });
  test('the hour that comes twice is two hours (E49)', () =>
    expect(addUp([minute('00:30', 'fun', 'l1', 60, '2027-10-31'), minute('01:30', 'fun', 'l1', 60, '2027-10-31')], zone)).toEqual([{ day: '2027-10-30', funSeconds: 120, trustSeconds: 0 }]));
  test('a parent\'s "school" tops up trust time; the child\'s own word does not', () => {
    const span = { deviceId: 'l1', from: T('16:00'), to: T('16:30') };
    const answer = (says: Answer['says']): Answer => ({ id: 'a', childId: 'child-1', ...span, says, by: 'Sam', at: T('17:00') });
    const trust = (answers: Answer[]) => addUp([minute('16:05', 'trust'), minute('16:40', 'trust')], zone, answers)[0]!.trustSeconds;
    expect([trust([]), trust([answer('not-sure')]), trust([answer('own-interest')]), trust([answer('school')])]).toEqual([120, 120, 120, 60]);
  });
  test('the server\'s total and ours not yet sent', () => {
    const waiting: Counted[] = [{ at: T('16:30'), as: 'fun', seconds: 60, claimId: null }];
    const known = [used(99, '2026-12-07'), used(20)];
    expect(usedNow(at('16:32'), zone, known, note([], at('16:31'), at('16:31') + 30_000, fun), waiting)).toEqual({ day: D, funSeconds: 1290, trustSeconds: 0 });
    expect(usedNow(at('04:00', '2026-12-09'), zone, known, [], waiting)).toEqual(used(0, '2026-12-09')); // a new day
  });
  test('clock put forward a day for a new pot: the minutes come back to the real day (E54)', () => {
    const cheat = '2026-12-09';
    const notes = [...note([], at('16:00'), at('16:01'), fun), ...Array.from({ length: 30 }, (_, i) => note([], at('16:00', cheat) + i * 60_000, at('16:01', cheat) + i * 60_000, fun)).flat()];
    const now = at('16:40');
    const mended = notAfter(notes, now);
    expect(total(mended)).toBe(31 * 60);
    expect(new Set(mended.map((n) => n.at)).size).toBe(31);
    expect(mended.every((n) => Date.parse(n.at) < now && playDay(n.at, zone) === D)).toBe(true);
    expect(notAfter(mended, now)).toEqual(mended);
  });
  test('fun and trust from one wrong minute stay together, and real minutes are not covered', () => {
    const wrong = [minute('18:00', 'fun', 'l1', 20), minute('18:00', 'trust', 'l1', 40), minute('16:58', 'fun')];
    expect(notAfter(wrong, at('16:59')).map((m) => [m.as, m.at.slice(11, 16)])).toEqual([['fun', '16:58'], ['fun', '16:57'], ['trust', '16:57']]);
  });
});

describe('corrections', () => {
  const now = { rules: [juniper], orders: [], used: used(60), now: T('17:40') };
  test('given back today if it can be played today', () => expect(whereItLands('give-back', 20, now)).toEqual({ day: D, minutes: 20, letGo: 0 }));
  test('or tomorrow, if fun closes first or has closed', () => {
    expect(whereItLands('give-back', 20, { ...now, now: T('18:50') })?.day).toBe('2026-12-09');
    expect(whereItLands('give-back', 14, { ...now, now: T('19:10') })?.day).toBe('2026-12-09');
    // An hour to go and 50 still in the pot: 20 more would not fit.
    expect(whereItLands('give-back', 20, { ...now, used: used(10), now: T('18:00') })?.day).toBe('2026-12-09');
  });
  test('not where a big overspend would swallow it', () => expect(whereItLands('give-back', 10, { ...now, used: used(80) })?.day).toBe('2026-12-09'));
  test('never on a day with no play', () => {
    const quiet: Rules = { ...juniper, days: { ...juniper.days, school: { ...juniper.days.school, funMinutes: 0 } } };
    expect(whereItLands('give-back', 20, { ...now, rules: [quiet], now: T('19:10') })?.day).toBe('2026-12-12');
    expect(whereItLands('give-back', 20, { ...now, rules: [quiet], used: used(0) })?.day).toBe('2026-12-12');
    // Unless a parent has given some today: then it is a day with play.
    const given = [order('g', { kind: 'give', day: D, minutes: 30 })];
    expect(whereItLands('give-back', 20, { ...now, rules: [quiet], orders: given, used: used(30) })?.day).toBe(D);
  });
  test('split over today and the next day, so that a parent can read both before they press', () => {
    const split = (time: string, usedMinutes = 60, more = {}) => splitLanding(20, { ...now, used: used(usedMinutes), now: T(time), ...more });
    const next = (minutes: number) => ({ day: '2026-12-09', minutes });
    expect(split('17:35')).toEqual({ today: 20, later: null });
    expect(split('18:50')).toEqual({ today: 10, later: next(10) });
    expect(split('19:05')).toEqual({ today: 0, later: next(20) });
    expect(split('18:50', 55)).toEqual({ today: 5, later: next(15) });
    expect(split('17:35', 80)).toEqual({ today: 0, later: next(20) }); // an overspend would swallow it
    const none: Rules = { ...juniper, days: { school: { ...juniper.days.school, funMinutes: 0 }, weekend: { ...juniper.days.weekend, funMinutes: 0 }, holiday: { ...juniper.days.holiday, funMinutes: 0 } } };
    expect(split('17:35', 0, { rules: [none] })).toEqual({ today: 20, later: null }); // no day to put it on
    expect(splitLanding(20, { ...now, rules: [] })).toBeNull();
  });
  const may: Rules = { ...juniper, mayTakeMinutes: true };
  test('taking is off unless the parents chose it', () => expect(whereItLands('take', 9, now)).toBeNull());
  test('taken tomorrow, never today, and at most half in all', () => {
    expect(whereItLands('take', 9, { ...now, rules: [may] })).toEqual({ day: '2026-12-09', minutes: 9, letGo: 0 });
    expect(whereItLands('take', 38, { ...now, rules: [may] })).toEqual({ day: '2026-12-09', minutes: 30, letGo: 8 });
    const before = [order('t', { kind: 'correct', day: '2026-12-09', minutes: -25, correctionId: 'c' })];
    expect(whereItLands('take', 9, { ...now, rules: [may], orders: [...before, ...before] })).toEqual({ day: '2026-12-09', minutes: 5, letGo: 4 });
  });
  test('tomorrow\'s own rules count', () => {
    const next: Rules = { ...may, version: 2, startsOn: '2026-12-09', days: { ...may.days, school: { ...may.days.school, funMinutes: 10 } } };
    expect(whereItLands('take', 9, { ...now, rules: [may, next] })).toEqual({ day: '2026-12-09', minutes: 5, letGo: 4 });
  });
  test('the order a laptop is sent', () => {
    const correction = { id: 'c1', childId: 'child-1', deviceId: 'l1', from: T('16:00'), to: T('16:30'), answerId: 'a', way: 'take' as const, minutes: 9, day: '2026-12-09', by: 'Alex', at: T('18:00') };
    expect(orderFrom(correction)).toEqual({ kind: 'correct', day: '2026-12-09', minutes: -9, correctionId: 'c1' });
    expect(Order.safeParse({ id: 'o', by: 'Alex', at: T('18:00'), what: orderFrom({ ...correction, way: 'give-back' }) }).success).toBe(true);
  });
});

test('an ask waits: only the parent\'s order changes anything', () => {
  const { rowan } = exampleRules;
  const question = { rules: rowan, now: T('17:00'), url: 'https://vikings.example/', orders: [] as Order[], claim: null, used: used(30) };
  expect(decide(question).shut).toBe('ask');
  const yes = order('yes', { kind: 'open-site', site: { domain: 'vikings.example', path: null }, as: 'school', from: T('16:59'), to: T('18:00') });
  expect(decide({ ...question, orders: [yes] })).toMatchObject({ shut: null, uses: 'school', deadline: null });
  expect(decide({ ...question, url: game }).shut).toBe('no-time-left');
  expect(decide({ ...question, url: game, orders: [order('more', { kind: 'give', day: D, minutes: 15 })] })).toMatchObject({ shut: null, funLeft: 900 });
});
