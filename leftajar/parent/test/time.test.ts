import { expect, test } from 'vitest';
import { exampleRules } from '@leftajar/contract/example';
import type { Order, Rules } from '@leftajar/contract';
import { drawRules, drawTime, funWords } from '../src/cards.ts';
import { firstRules } from '../src/saving.ts';
import { endOfDay, funNow, keptAfter, momentOf, type Held } from '../src/fun.ts';
import { minutes, orderWords, trustWords, unlistedWords } from '../src/say.ts';

const zone = 'Europe/London';
const day = '2026-12-22'; // a holiday: 2 h, 08:00 to 20:00
const held = (more: Partial<Held> = {}): Held => ({ day, rules: [exampleRules.juniper], orders: [], used: { day, funSeconds: 0, trustSeconds: 0 }, ...more });
let made = 0;
const order = (what: Order['what'], at = '2026-12-22T16:00:00Z', id = 'order-' + ++made): Order => ({ id, by: 'Alex', at, what });
const now = (h: Held, time: string) => funNow(h, `2026-12-22T${time}:00Z`)!;

test('clock times at home become moments, also on the days the clocks change', () => {
  expect(momentOf('2026-12-22', '19:00', zone)).toBe('2026-12-22T19:00:00.000Z');
  expect(momentOf('2027-06-01', '19:00', zone)).toBe('2027-06-01T18:00:00.000Z');
  expect(momentOf('2027-03-28', '04:00', zone)).toBe('2027-03-28T03:00:00.000Z');
  expect(momentOf('2027-10-31', '04:00', zone)).toBe('2027-10-31T04:00:00.000Z');
  expect(momentOf('2027-10-30', '23:00', zone)).toBe('2027-10-30T22:00:00.000Z');
  expect(endOfDay(day, zone)).toBe('2026-12-23T04:00:00.000Z');
});
test('no rules: null, never a number', () => { expect(funNow(held({ rules: [] }), '2026-12-22T12:00:00Z')).toBeNull(); });
test('rules that start tomorrow time nothing today', () => {
  const later: Rules = { ...exampleRules.juniper, startsOn: '2026-12-23' };
  expect(funNow(held({ rules: [later] }), '2026-12-22T12:00:00Z')).toBeNull();
});
test('each state, on the minute', () => {
  expect(now(held(), '07:59').now).toBe('not-yet');
  expect(now(held(), '08:00').now).toBe('open');
  expect(now(held(), '19:59').now).toBe('open');
  expect(now(held(), '20:00').now).toBe('shut');
  expect(now(held({ used: { day, funSeconds: 7200, trustSeconds: 0 } }), '12:00').now).toBe('used-up');
});
test('homework hours shut fun too, and hours that never open are a slip', () => {
  const hours = (laptopOpens: string | null, laptopCloses: string | null): Partial<Held> => { const r = structuredClone(exampleRules.juniper); r.days.holiday.laptopOpens = laptopOpens; r.nights.other.laptopCloses = laptopCloses; return { rules: [r] }; };
  expect([now(held(hours('09:00', '19:30')), '08:30').now, now(held(hours('09:00', '19:30')), '19:30').now, now(held(hours('09:00', '19:30')), '19:00').fits]).toEqual(['not-yet', 'shut', 1800]);
  expect([now(held(hours('19:30', '09:00')), '08:30').now, now(held(hours('19:30', '09:00')), '19:45').now]).toEqual(['open', 'open']);
});
test('a day with none allowed does not say it was used', () => {
  const r = structuredClone(exampleRules.juniper); r.days.holiday.funMinutes = 0;
  expect(funWords(now(held({ rules: [r] }), '12:00'), zone)).toEqual({ big: 'None', small: 'of fun today', lines: ['No fun time is allowed today'] });
  expect(funWords(now(held({ rules: [r], orders: [order({ kind: 'give', day, minutes: 10 })] }), '12:00'), zone).big).toBe('10 min');
});
test('used minutes of another day do not count', () => {
  expect(now(held({ used: { day: '2026-12-21', funSeconds: 7200, trustSeconds: 0 } }), '12:00').pot.funLeft).toBe(7200);
});
test('what fits is what is left, or the hours of fun still to come today, on both sides of a stop', () => {
  expect(now(held(), '19:30').fits).toBe(1800);
  expect(now(held(), '12:00').fits).toBe(7200);
  expect(now(held({ orders: [order({ kind: 'stop-fun', from: '2026-12-22T12:05:00Z', to: '2026-12-22T13:05:00Z' })] }), '12:00').fits).toBe(7200);
  expect(now(held({ orders: [order({ kind: 'stop-fun', from: '2026-12-22T19:10:00Z', to: '2026-12-22T19:40:00Z' })] }), '19:00').fits).toBe(1800);
  expect(now(held(), '21:00').fits).toBe(0);
});
test('a code goes over a stop pressed before it, and one pressed after it ends it with its unused minutes', () => {
  const code = order({ kind: 'code', from: '2026-12-22T16:05:00Z', to: '2026-12-22T17:05:00Z', gives: [{ day, minutes: 60 }] }, '2026-12-22T16:05:00Z');
  const stop = (pressed: string, from: string) => order({ kind: 'stop-fun', from: `2026-12-22T${from}:00Z`, to: '2026-12-23T04:00:00Z' }, `2026-12-22T${pressed}:00Z`);
  const soon = held({ orders: [stop('16:00', '16:10'), code] });
  expect([now(soon, '16:06'), now(soon, '16:30')].map((f) => [f.now, f.stop?.from, f.stop?.after])).toEqual([['open', '2026-12-22T17:05:00Z', 'code'], ['open', '2026-12-22T17:05:00Z', 'code']]);
  expect(now(soon, '17:05')).toMatchObject({ now: 'stopped' });
  const ended = held({ orders: [code, stop('16:20', '16:25')] });
  expect(now(ended, '16:21')).toMatchObject({ now: 'open', stop: { from: '2026-12-22T16:25:00Z', after: null }, pot: { funLeft: 7200 + 1200 } });
  expect(now(ended, '16:25').now).toBe('stopped');
  expect(keptAfter(held({ orders: [code] }), '2026-12-22T16:20:00Z', '2026-12-22T16:25:00Z')).toBe(7200 + 1200);
  expect(keptAfter(held(), '2026-12-22T16:20:00Z', '2026-12-22T16:25:00Z')).toBe(7200);
});
test('a stop wins over everything, tells who, and ends by itself', () => {
  const stopped = held({ orders: [order({ kind: 'stop-fun', from: '2026-12-22T16:00:00Z', to: '2026-12-22T17:00:00Z' }), order({ kind: 'fun-until', from: '2026-12-22T16:00:00Z', to: '2026-12-22T21:00:00Z' })] });
  expect(funWords(now(stopped, '16:30'), zone)).toMatchObject({ big: 'Stopped', small: 'until 17:00, by Alex' });
  expect(now(stopped, '17:00').now).toBe('open');
});
test('a code read out after a stop opens fun until it ends, and "Stop fun" is there to press. A stop after the code wins', () => {
  const [stopAt, codeAt, codeTo] = ['2026-12-22T16:00:00Z', '2026-12-22T16:30:00Z', '2026-12-22T17:30:00Z'];
  const stop = (from: string) => order({ kind: 'stop-fun', from, to: '2026-12-23T04:00:00Z' }, from, 'stop' + from);
  const code = order({ kind: 'code', from: codeAt, to: codeTo, gives: [{ day, minutes: 60 }] }, codeAt, 'code');
  const buttons = (orders: Order[], clock: string): string => {
    const child = { childId: 'juniper', name: 'Juniper', control: { day, rules: [exampleRules.juniper], orders: orders.map((o) => ({ order: o, laptops: [] })), used: null, laptops: [], takenBack: [] } };
    return drawTime(child as never, `2026-12-22T${clock}:00Z`, zone, undefined).text;
  };
  const before = held({ orders: [stop(stopAt), code] });
  expect(now(before, '16:20')).toMatchObject({ now: 'stopped' });
  expect(now(before, '16:40')).toMatchObject({ now: 'open', stop: { from: codeTo, after: 'code' } });
  expect(funWords(now(before, '16:40'), zone).lines[0]).toBe('Stops at 17:30, by Alex');
  expect(now(before, '17:40')).toMatchObject({ now: 'stopped' });
  expect(buttons([stop(stopAt), code], '16:40')).toContain('data-do="stop"');
  for (const orders of [[code, stop('2026-12-22T16:35:00Z')], [stop(stopAt), code, stop('2026-12-22T16:35:00Z')]]) {
    expect(now(held({ orders }), '16:40')).toMatchObject({ now: 'stopped', stop: { after: null } });
    expect(buttons(orders, '16:40')).toContain('Start fun again');
  }
});
test('fun may go on later: the newest wins, and it never closes earlier than the rules', () => {
  const longer = (to: string, at: string) => order({ kind: 'fun-until', from: '2026-12-22T16:00:00Z', to }, at);
  expect(now(held({ orders: [longer('2026-12-22T22:00:00Z', '2026-12-22T16:00:00Z'), longer('2026-12-22T21:00:00Z', '2026-12-22T16:10:00Z')] }), '20:30').shuts).toBe('2026-12-22T21:00:00Z');
  expect(now(held({ orders: [longer('2026-12-22T18:00:00Z', '2026-12-22T16:00:00Z')] }), '19:00').now).toBe('open');
});
test('one gift sent twice counts once', () => {
  const gift = order({ kind: 'give', day, minutes: 15 }, undefined, 'same');
  expect(now(held({ orders: [gift, gift] }), '12:00').pot.funLeft).toBe(135 * 60);
});
test('nobody is promised a minute that is nearly gone', () => { expect([0, 1, 59, 60, 119, 3600, 5820].map(minutes)).toEqual(['0 min', 'under 1 min', 'under 1 min', '1 min', '1 min', '1 h', '1 h 37 min']); });
test('every order has words, and an unknown one fails loudly', () => {
  const at = '2026-12-22T16:00:00Z';
  expect(orderWords(order({ kind: 'stop-fun', from: at, to: '2026-12-23T04:00:00Z' }), zone, at)).toBe('Fun stopped until the end of today');
  expect(orderWords(order({ kind: 'correct', day, minutes: -5, correctionId: 'c' }), zone, at)).toBe('5 min taken off');
  expect(orderWords(order({ kind: 'correct', day: '2026-12-23', minutes: -5, correctionId: 'c' }), zone, at)).toBe('5 min taken off tomorrow');
  expect(() => orderWords(order({ kind: 'sing' } as never), zone, at)).toThrow();
});
test('limits saved for tomorrow: today\'s are said as today\'s, and only what differs is said again', () => {
  const today = exampleRules.juniper;
  /** Each paragraph, as a parent and a child read them. */
  const said = (more: Partial<Rules>): string[] => [...drawRules({ day, rules: [today, { ...today, version: 2, startsOn: '2026-12-23', ...more }] }).text.matchAll(/<p>(.*?)<\/p>/gs)].map(([, words]) => words!.replaceAll('&quot;', '"'));
  const usual = said({});
  // Of the hours only: "the same" was once said of a day with other free minutes.
  expect(usual.slice(1)).toEqual(['Tomorrow, Wednesday 23 December is a holiday, with the same hours.', trustWords(today), unlistedWords(today)]);
  expect(said({ trustMinutes: 5 })).toEqual([...usual, 'From tomorrow: ' + trustWords({ ...today, trustMinutes: 5 })]);
  expect(said({ unlisted: 'ask' })).toEqual([...usual, 'From tomorrow: ' + unlistedWords({ ...today, unlisted: 'ask' })]);
});

test('sites on no list, in words, for each way the parents can choose', () => {
  const rules = { unlisted: 'either' as const, trustMinutes: 45 };
  expect(unlistedWords({ ...rules, unlistedAfter: 'uses-fun' })).toBe('Sites on no list are free for 45 min a day, all of them together. After that they use fun time, and either of you can give it back.');
  expect(unlistedWords({ ...rules, unlistedAfter: 'uses-fun', trustMinutes: 0 })).toBe('A site on no list uses fun time. Either of you can give it back.');
  expect(unlistedWords({ ...rules, unlistedAfter: 'stays-free' })).toContain('free while fun is open');
  expect(unlistedWords({ ...rules, unlisted: 'ask', unlistedAfter: 'uses-fun' })).toContain('until a grown-up says yes');
});
test('a family starts with 45 free minutes, then fun time', () => {
  expect(firstRules('Europe/London', '2026-12-22')).toMatchObject({ unlisted: 'either', trustMinutes: 45, unlistedAfter: 'uses-fun' });
});
