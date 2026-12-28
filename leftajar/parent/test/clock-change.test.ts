import { expect, test } from 'vitest';
import { DayView } from '@leftajar/contract';
import { dateBar, drawDay } from '../src/day.ts';
import { minutes, timeZone } from './household.ts';

// The server's half is in server/test/clock-change.test.ts.
test('the night the clocks go back: one strip on Sunday, 01:59 and then the second 01:00', () => {
  const sunday = '2027-10-31';
  const day = DayView.parse({ childName: 'Juniper', localDate: sunday, today: sunday, days: [sunday], timeZone, keptDays: 7,
    laptops: [{ deviceId: 'one', name: 'One', minutes: minutes('00:58', 4, ['doc'], sunday), gaps: [] }] });
  const { text } = drawDay(day, { owner: 'x', showAll: true });
  expect([...text.matchAll(/<time>([\d:]+)/g)].map((m) => m[1])).toEqual(['01:58', '01:59', '01:00', '01:01']);
  expect(text.match(/class="strip"/g)).toHaveLength(1);
  expect(text).not.toContain('class="break"');
  expect(text).toContain('4 pictures');
  const later = { ...day, today: '2027-11-02' };
  expect(dateBar([later], later).text).toContain('Sunday 31 October');
});
