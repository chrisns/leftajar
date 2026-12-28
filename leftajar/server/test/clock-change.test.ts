import { expect, test } from 'vitest';
import { minuteAt, setUp } from './helpers.ts';

const at = (text: string): number => Date.parse(text);

test('the night the clocks go back: 01:59 and the second 01:00 are both on Sunday, in order, with no gap', async () => {
  const { laptop, parent, clock } = await setUp({ at: at('2027-10-31T00:59:00Z') });
  const child = await laptop();
  // The later one arrives first, as it may after a time offline.
  clock.now = at('2027-10-31T01:01:00Z');
  await child.call('sendMinute', minuteAt(at('2027-10-31T01:00:00Z')));
  await child.call('sendMinute', minuteAt(at('2027-10-31T00:59:00Z')));
  const { call } = await parent();
  const day = await call('day', { childId: 'juniper', localDate: null });
  expect([day.localDate, day.today, day.days]).toEqual(['2027-10-31', '2027-10-31', ['2027-10-31']]);
  expect(day.laptops.map((l) => [l.minutes.map((m) => m.at), l.gaps])).toEqual([[['2027-10-31T00:59:00.000Z', '2027-10-31T01:00:00.000Z'], []]]);
  expect(await child.call('myDay', { localDate: '2027-10-31' })).toEqual(day);
});

test('midnight: the evening moves to yesterday whole, and today starts empty', async () => {
  const { laptop, parent, clock } = await setUp({ at: at('2026-12-08T23:55:00Z') });
  const child = await laptop();
  const evening = ['23:55', '23:56', '23:57', '23:58', '23:59'].map((time) => new Date(at(`2026-12-08T${time}:00Z`)).toISOString());
  const { call } = await parent();
  const seen = async (localDate: string | null) => {
    const day = await call('day', { childId: 'juniper', localDate });
    return [day.localDate, day.today, day.laptops.flatMap((l) => l.minutes.map((m) => m.at))];
  };
  for (const time of evening) await child.call('sendMinute', minuteAt(clock.now = at(time)));
  clock.now = at('2026-12-08T23:59:59.999Z');
  expect(await seen(null)).toEqual(['2026-12-08', '2026-12-08', evening]);
  clock.now += 1;
  expect(await seen(null)).toEqual(['2026-12-09', '2026-12-09', []]);
  clock.now = at('2026-12-09T00:03:00Z');
  expect(await seen(null)).toEqual(['2026-12-09', '2026-12-09', []]);
  expect(await seen('2026-12-08')).toEqual(['2026-12-08', '2026-12-09', evening]);
});
