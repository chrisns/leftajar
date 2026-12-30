import { expect, test } from 'vitest';
import { exampleRules } from '@leftajar/contract/example';
import type { Order } from '@leftajar/contract';
import { funWords } from '../src/cards.ts';
import { endOfDay, funNow } from '../src/fun.ts';
import { orderWords } from '../src/say.ts';
import { claimLine } from '../src/told.ts';

const zone = 'Europe/London';
let made = 0;
const order = (what: Order['what'], at: string): Order => ({ id: 'order-' + ++made, by: 'Alex', at, what });

// London is UTC in December, so the cases above cannot see an hour's error. Thursday 1 July 2027 is a school day in summer
// time: 60 min of fun from 15:30 to 19:00 on the clock at home, which is an hour ahead of every instant written here.
const summer = '2027-07-01';
const july = (time: string) => `${summer}T${time}:00Z`;
const inSummer = (time: string, orders: Order[] = []) => funNow({ day: summer, rules: [exampleRules.juniper], orders, used: { day: summer, funSeconds: 0, trustSeconds: 0 } }, july(time))!;
const stop = (from: string, to: string) => order({ kind: 'stop-fun', from, to }, from);

test('in summer the big number is told with the clock at home', () => {
  expect(funWords(inSummer('14:00'), zone).lines).toEqual(['Fun opens at 15:30']);
  expect(funWords(inSummer('16:00'), zone).lines).toEqual(['Fun shuts at 19:00']);
  expect(funWords(inSummer('18:30'), zone).lines).toEqual(['It shut at 19:00']);
  expect(funWords(inSummer('15:30', [stop(july('15:00'), july('16:00'))]), zone).small).toBe('until 17:00, by Alex');
  expect(funWords(inSummer('15:00', [stop(july('16:30'), july('17:00'))]), zone).lines[0]).toBe('Stops at 17:30, by Alex');
  expect(funWords(inSummer('15:30', [stop(july('15:00'), endOfDay(summer, zone))]), zone).small).toBe('until the end of today, by Alex');
});
test('in summer an order is told with the clock at home', () => {
  const at = july('15:00');
  const words = (what: Order['what'], when = at) => orderWords(order(what, when), zone, when);
  expect(words({ kind: 'stop-fun', from: at, to: july('16:00') })).toBe('Fun stopped until 17:00');
  expect(words({ kind: 'stop-fun', from: july('16:30'), to: july('17:00') })).toBe('Fun stops at 17:30 until 18:00');
  expect(words({ kind: 'stop-fun', from: at, to: endOfDay(summer, zone) })).toBe('Fun stopped until the end of today');
  expect(words({ kind: 'fun-until', from: at, to: july('19:00') })).toBe('Fun may go on until 20:00');
  expect(words({ kind: 'open-site', site: { domain: 'museum.example', path: null }, as: 'school', from: at, to: july('16:00') })).toBe('museum.example open as homework until 17:00');
  // 04:30 at home: the day of play has turned, though by UTC it has not.
  expect(words({ kind: 'give', day: summer, minutes: 10 }, july('03:30'))).toBe('10 min more fun');
});
test('in summer what a child said is told with the clock at home', () => {
  const claim = { id: 'c', deviceId: 'juniper-laptop', button: 'for-school' as const, from: july('15:08'), to: july('15:16'), pressedAt: july('15:09'), finishedAt: july('15:16'), words: 'volcano poster', page: null };
  expect(claimLine(claim, 'Juniper', zone)).toBe('Juniper said: for school, “volcano poster”. 16:08 to 16:16.');
});
test('where a clock is chosen, a press says only that it was pressed', () => {
  const claim = { id: 'c', deviceId: 'juniper-laptop', button: 'for-school' as const, from: july('15:08'), to: july('15:16'), pressedAt: july('15:08'), finishedAt: july('15:16'), words: 'volcano poster', page: null };
  expect(claimLine(claim, 'Juniper', zone, true)).toBe('Juniper pressed “I still need this page”, and wrote “volcano poster”. 16:08 to 16:16.');
  // Said afterwards, it is still the child's own word.
  expect(claimLine({ ...claim, pressedAt: july('18:00') }, 'Juniper', zone, true)).toContain('Juniper said: for school');
});
