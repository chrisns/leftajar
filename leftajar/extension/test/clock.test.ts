import { ApiError } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { homework, Laptop } from './laptop.ts';

/** Offline, ChromeOS lets anybody set the clock. A flat battery can do it too. */
const hour = 3_600_000;
const slackMs = 10 * 60_000;
async function away(): Promise<Laptop> {
  const l = await new Laptop().joined();
  // As the real server does it.
  l.server.refuse = (m) => (Date.parse(m.at) > l.time + slackMs ? new ApiError('conflict', 'Not yet') : null);
  l.chrome.open(homework);
  await l.pass(1);
  l.server.gaps.clear();
  l.online = false;
  await l.pass(1);
  return l;
}
/** The alarm is made again when the browser starts. Chrome counts pictures by a steady clock, so the old ones are long past. */
async function setClock(l: Laptop, wrongBy: number): Promise<void> {
  l.wrongBy = wrongBy;
  l.chrome.captures = [];
  l.chrome.restartBrowser();
  l.boot();
  await l.worker.settled();
}
/** ChromeOS puts the clock right when it is back online. */
async function backOnline(l: Laptop): Promise<void> {
  l.online = true;
  await setClock(l, 0);
}
const times = (l: Laptop): number[] => l.server.minutes.map((m) => Date.parse(m.at));
const waitingTimes = (l: Laptop): number[] => [...l.shelf.minutes.values()].map((m) => m.waiting.at);

it('never says "not in use" because the clock was put forward while away', async () => {
  const l = await away();
  l.wrongBy = 2 * hour;
  await l.ring(); // Chrome rings at once: the minute is long past by the new time
  await l.pass(1);
  l.time += 3 * hour; // long enough for the false time to have come
  await backOnline(l);
  await l.pass(2);
  expect(l.gapTimes).toEqual([]);
  expect(l.server.minutes.length).toBeGreaterThan(3);
});

it('still says a shut lid was not in use, if home answered just before', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.gaps.clear();
  l.online = false;
  await l.sleep(45);
  l.online = true;
  await l.pass(1);
  expect(l.gaps).toEqual(['not-in-use 44']);
});

it('says nothing about a shut lid when home had not answered, and still says locked', async () => {
  const l = await away();
  await l.sleep(45);
  l.chrome.idle = 'locked';
  await l.pass(5);
  l.online = true;
  await l.pass(1);
  expect(l.gaps).toEqual(['not-in-use 6']);
});

it('files nothing from a time that has not come, once the clock is right again', async () => {
  const l = await away();
  l.wrongBy = 2 * hour;
  await l.ring();
  await l.pass(3);
  l.chrome.idle = 'locked'; // a true reason, at a false time
  await l.pass(5);
  l.chrome.idle = 'active';
  await backOnline(l);
  await l.pass(2);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.shelf.kept.size).toBe(0);
  l.time += 3 * hour;
  l.chrome.alarm!.scheduledTime = l.now();
  const right = l.server.minutes.length;
  await l.pass(0.1);
  expect(l.server.minutes).toHaveLength(right + 1);
  // The three hours just now were real sleep, with home answering before it.
  expect(l.gaps).toEqual(['not-in-use 180']);
});

it('keeps what is only ahead of home, whose own clock may be slow', async () => {
  const l = await away();
  await l.pass(3);
  const waiting = [...l.shelf.minutes.keys()];
  const handle = l.server.fetch;
  // Home comes back half an hour slow.
  const slow = 30 * 60_000;
  l.server.refuse = (m) => (Date.parse(m.at) > l.time - slow + slackMs ? new ApiError('conflict', 'Not yet') : null);
  Object.assign(l.server, { fetch: async (request: Request) => {
    const reply = await handle(request);
    const text = await reply.text();
    return new Response(text.replace(/("serverTime":")([^"]+)/, (_, key: string, time: string) => key + new Date(Date.parse(time) - slow).toISOString()), reply);
  } });
  l.online = true;
  await l.pass(2);
  expect([...l.shelf.minutes.keys()]).toEqual(expect.arrayContaining(waiting));
});

it.each([['5 hours', 5], ['30 days', 720]])('carries on from the time it had when the clock is put back %s while away', async (_, hours) => {
  const l = await away();
  await l.pass(2);
  const began = l.time;
  await setClock(l, -hours * hour);
  await l.pass(2);
  const waiting = waitingTimes(l);
  expect(waiting.length).toBeGreaterThanOrEqual(5);
  expect(waiting).toEqual(waiting.toSorted((a, b) => a - b));
  for (const at of waiting) expect(Math.abs(at - began)).toBeLessThan(5 * 60_000);
  await backOnline(l);
  await l.pass(2);
  expect(l.shelf.minutes.size).toBe(0);
  expect(times(l)).toEqual(times(l).toSorted((a, b) => a - b));
  expect(Math.abs(times(l).at(-1)! - l.time)).toBeLessThan(65_000);
});

it('allows for the change once, though two alarms come together', async () => {
  const l = await away();
  const began = l.time;
  await setClock(l, -5 * hour);
  for (let i = 0; i < 2; i += 1) l.chrome.events.onAlarm.emit({ name: 'minute' });
  await l.worker.settled();
  expect(Math.abs(waitingTimes(l).at(-1)! - began)).toBeLessThan(5 * 60_000);
});

it('asks home the time, and does not guess, when the clock went back and home answers', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(3);
  l.time += 6 * hour; // shut down for a while
  await setClock(l, -8 * hour);
  const before = l.server.minutes.length;
  await l.pass(2);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 2);
  for (const at of times(l).slice(before)) expect(Math.abs(at - l.time)).toBeLessThan(3 * 60_000);
});
