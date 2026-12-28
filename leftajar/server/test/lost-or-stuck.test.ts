import type { Gap } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { beat, gap, minute, minuteAt, setUp, start } from './helpers.ts';

/** A joined laptop on the home network, and the red line a parent would see for it. */
async function watched() {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  return {
    child, clock,
    alarm: async () => (await call('overview', {})).children[0]!.laptops[0]!.picturesFailing,
    lost: (from: number, to: number, reason: Gap['reason']) => child.call('sendGaps', { gaps: [gap(start + from * minute, start + to * minute, reason)] }),
    pictureAt: (at: number) => child.call('sendMinute', minuteAt(start + at * minute)),
    /** One heartbeat, this many milliseconds after the last. */
    calls: async (waiting: number, after = minute) => { clock.now += after; await child.call('heartbeat', beat({ waiting })); },
  };
}

test('ten minutes lost since the last good picture raise the alarm. Pages left out never do', async () => {
  const { clock, alarm, lost, pictureAt } = await watched();
  clock.now = start + 600 * minute;
  await pictureAt(0);
  await lost(1, 400, 'not-pictured');
  await lost(400, 420, 'other-app');
  await lost(420, 440, 'not-in-use');
  expect(await alarm()).toBe(false);
  await lost(440, 449, 'failed');
  expect(await alarm()).toBe(false);
  await lost(449, 450, 'no-room');
  expect(await alarm()).toBe(true);
  await pictureAt(451);
  expect(await alarm()).toBe(false);
});

test('pictures stuck on a laptop we can hear raise the alarm, and it goes when one gets in', async () => {
  const { alarm, pictureAt, calls } = await watched();
  await pictureAt(0);
  await calls(10, 0);
  for (let i = 1; i < 10; i++) await calls(10 + i);
  expect(await alarm()).toBe(false); // nine minutes since one got in
  await calls(20);
  expect(await alarm()).toBe(true);
  // The lid is shut for a day and opened, still stuck. It says so at once and goes on saying so.
  await calls(20, 1440 * minute);
  expect(await alarm()).toBe(true);
  await calls(20);
  expect(await alarm()).toBe(true);
  await pictureAt(11);
  await calls(19);
  expect(await alarm()).toBe(false);
});

test('coming home with many waiting raises nothing, even when the laptop calls twice on waking', async () => {
  const { child, alarm, lost, pictureAt, calls } = await watched();
  await pictureAt(0);
  await child.call('heartbeat', beat({ picturesFailing: true })); // that morning, and mended since
  await calls(400, 600 * minute);
  await lost(1, 100, 'no-room');
  expect(await alarm()).toBe(false);
  await pictureAt(101);
  await calls(300);
  expect(await alarm()).toBe(false);
  // Out again before it had sent them all, and home next day with more. It calls, takes a picture and calls again, before it sends.
  await calls(320, 1440 * minute);
  expect(await alarm()).toBe(false);
  await calls(321, 3000);
  expect(await alarm()).toBe(false);
  await pictureAt(102);
  await calls(250);
  expect(await alarm()).toBe(false);
});

test('minutes the server will not take raise nothing while new ones get in, so a visit to a help page looks like any other', async () => {
  const { alarm, pictureAt, calls } = await watched();
  for (let i = 0; i < 5; i++) { await calls(13); await pictureAt(i); } // twelve refused, and a new one each minute
  // Then a page left out, or nobody there: nothing new to send, and the twelve still wait.
  for (let i = 0; i < 90; i++) await calls(12);
  expect(await alarm()).toBe(false);
});

test('the alarm goes at the next call once none are stuck, even if the lid was shut between', async () => {
  const { clock, alarm, pictureAt, calls } = await watched();
  for (let i = 0; i < 12; i++) await calls(10 + i);
  expect(await alarm()).toBe(true);
  await calls(0); // too old to keep, so the laptop dropped them
  expect(await alarm()).toBe(false);
  await calls(10);
  await calls(11);
  expect(await alarm()).toBe(true);
  clock.now += 1440 * minute;
  await pictureAt(12);
  await calls(20, 3000);
  expect(await alarm()).toBe(false);
});
