import { expect, test } from 'vitest';
import { addDays } from '@leftajar/contract';
import { daysOffFrom } from '../src/holidays.ts';

const on = (name: string, from: string, to = from) => ({ name, from, to });

test('a holiday listed day by day is one stretch, over the weekend too', () => {
  // Thursday, Friday, then Monday.
  expect(daysOffFrom([on('Easter', '2027-04-05'), on('Easter', '2027-04-01'), on('Easter', '2027-04-02')], '2027-01-01')).toEqual([{ name: 'Easter', dates: { from: '2027-04-01', to: '2027-04-05' } }]);
  // A school day between them.
  expect(daysOffFrom([on('Training', '2027-04-06'), on('Training', '2027-04-08')], '2027-01-01')).toHaveLength(2);
});

test('one that has begun is still there, one that is over is not, and one inside another adds nothing', () => {
  expect(daysOffFrom([on('Christmas', '2026-12-21', '2027-01-01'), on('Christmas', '2026-12-25'), on('Autumn', '2026-10-26', '2026-10-30')], '2026-12-31'))
    .toEqual([{ name: 'Christmas', dates: { from: '2026-12-21', to: '2027-01-01' } }]);
});

test('no more than the rules have room for, the soonest first', () => {
  const found = Array.from({ length: 90 }, (_, i) => on('Day ' + i, addDays('2027-01-01', i))).reverse();
  const daysOff = daysOffFrom(found, '2027-01-03');
  expect([daysOff.length, daysOff[0]!.name]).toEqual([60, 'Day 2']);
});
