import { expect, it } from 'vitest';
import { homework, Laptop } from './laptop.ts';

/** a laptop out of reach of home, whose clock anybody can set after a restart. */
const hour = 3_600_000;
const week = 7 * 24 * hour;
/** Joined, on a page, and then out of reach. What is waiting afterwards was all taken away from home. */
async function away(): Promise<Laptop> {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.minutes = [];
  l.server.gaps.clear();
  l.online = false;
  return l;
}
/** Chrome counts pictures by a steady clock, so ones from before the restart are long past. */
async function restart(l: Laptop, wrongBy = l.wrongBy): Promise<void> {
  l.wrongBy = wrongBy;
  l.chrome.captures = [];
  l.chrome.restartBrowser();
  l.boot();
  l.chrome.events.onStartup.emit();
  await l.worker.settled();
}
/** In the order they were taken, not sorted: the shelf sorts what it sends, which would hide a wrong time. */
const waiting = (l: Laptop): number[] => [...l.shelf.minutes.values()].map((m) => m.waiting.at);

it('keeps five pictures in true order when the clock is put back 5 hours between them (U10)', async () => {
  const l = await away();
  const began = l.time;
  await l.pass(3);
  await restart(l, -5 * hour);
  await l.pass(2);
  const minutes = waiting(l).map((at) => (at - began) / 60_000);
  expect(minutes).toHaveLength(5);
  minutes.forEach((m, i) => { expect(Math.abs(m - i), 'picture ' + (i + 1) + ', minutes since the first: ' + m).toBeLessThan(1.5); });
  expect(minutes).toEqual(minutes.toSorted((a, b) => a - b));
  const ids = [...l.shelf.minutes.keys()];
  l.online = true;
  await l.pass(1);
  expect(l.server.minutes.slice(0, 5).map((m) => m.id)).toEqual(ids);
});

it('deletes nothing that waits when the clock is put forward 8 days, and sends it when home is back (U11)', async () => {
  const l = await away();
  await l.pass(10);
  const before = [...l.shelf.minutes.keys()];
  expect(before).toHaveLength(10);
  await restart(l, 8 * 24 * hour);
  await l.pass(1);
  expect(l.shelf.minutes.size).toBe(11);
  l.online = true;
  await l.pass(1);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(before));
  expect(l.gaps.filter((g) => g.startsWith('no-room'))).toEqual([]);
});

it.each([['restarted each day', true, 840], ['only shut each day', false, 840]])('sends the last week of a fortnight away, at its true times, when %s (U12)', async (_words, restarts, waits) => {
  const l = await away();
  const taken: number[] = [];
  l.chrome.capture = async () => { taken.push(l.time); return 'QUJD'; };
  for (let day = 0; day < 14; day += 1) {
    await l.pass(120);
    if (restarts) { l.time += 22 * hour; await restart(l); } else await l.sleep(22 * 60);
  }
  expect(Math.abs(taken.length - 1680)).toBeLessThan(20);
  expect(Math.abs(l.shelf.minutes.size - waits), String(l.shelf.minutes.size) + ' waiting').toBeLessThan(20);
  const back = l.time;
  l.online = true;
  await l.pass(2);
  const arrived = l.server.minutes.flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [Date.parse(w.picture.takenAt)] : [])));
  const oldest = back - week;
  expect(Math.min(...l.server.minutes.map((m) => Date.parse(m.at)))).toBeGreaterThanOrEqual(oldest);
  expect(Math.abs(arrived.length - 840), String(arrived.length) + ' arrived').toBeLessThan(20);
  expect(arrived).toEqual(taken.filter((t) => t >= arrived[0]!)); // each at its true time, oldest first, with none missing
  expect(arrived[0]! - oldest).toBeLessThan(3 * 60_000);
  expect(l.shelf.minutes.size).toBe(0);
});

/** How old the oldest picture on the laptop truly is, in days. */
const oldestDays = (l: Laptop): number => Math.max(0, ...waiting(l).map((at) => (l.time - at) / day));
const day = 24 * hour;

it.each([['restarted', true, 1], ['only shut', false, 1], ['restarted after each weekend', true, 2.5]])('never holds a picture past 7 days away from home, when %s', async (_words, restarts, days) => {
  const l = await away();
  for (let turn = 0; turn < 12; turn += 1) {
    await l.pass(5);
    if (restarts) { l.time += days * day; await restart(l); } else await l.sleep(days * 1440);
    await l.pass(1);
    expect(oldestDays(l), 'turn ' + turn).toBeLessThanOrEqual(7.01);
  }
  expect(l.shelf.minutes.size).toBeGreaterThan(0);
});

it.each([['after a restart', true], ['after a night asleep', false]])('holds what waits when the clock is put forward 8 days %s, but only until 7 more days pass', async (_words, restarts) => {
  const l = await away();
  await l.pass(10);
  const before = [...l.shelf.minutes.keys()];
  if (restarts) await restart(l, 8 * day); else { await l.sleep(300); l.wrongBy = 8 * day; await l.ring(); }
  const held = (): number => before.filter((id) => l.shelf.minutes.has(id)).length;
  for (let turn = 0; turn < 6; turn += 1) { await l.pass(2); expect(held(), 'day ' + turn).toBe(10); await l.sleep(1440); }
  await l.sleep(1440);
  await l.pass(15);
  expect(held()).toBe(0);
  expect(l.shelf.minutes.size).toBeGreaterThan(0);
});

it('counts the true days again when a clock put forward is put right while still away', async () => {
  const l = await away();
  await l.pass(10);
  const before = [...l.shelf.minutes.keys()];
  await restart(l, 8 * day);
  await l.pass(2);
  await restart(l, 0);
  await l.pass(1);
  expect([...l.shelf.minutes.keys()]).toEqual(expect.arrayContaining(before));
  for (let turn = 0; turn < 7; turn += 1) await l.sleep(1440);
  await l.pass(15);
  expect(oldestDays(l)).toBeLessThanOrEqual(7.01);
});

it('holds what waits when the clock is put back 5 hours and then forward 8 days, and has the true time again when it is put right', async () => {
  const l = await away();
  await l.pass(10);
  const before = [...l.shelf.minutes.keys()];
  await restart(l, -5 * hour);
  await l.pass(2);
  await restart(l, 8 * day);
  await l.pass(2);
  expect(before.filter((id) => l.shelf.minutes.has(id))).toEqual(before);
  await restart(l, 0);
  await l.pass(2);
  expect(before.filter((id) => l.shelf.minutes.has(id))).toEqual(before);
  expect(Math.abs(waiting(l).at(-1)! - l.time)).toBeLessThan(10 * 60_000);
});

it('keeps no picture past a fortnight on a long trip, however often the laptop is off for days', async () => {
  const l = await away();
  await l.pass(10);
  const before = [...l.shelf.minutes.keys()];
  const start = l.time;
  for (let turn = 0; turn < 3; turn += 1) {
    l.time += 4 * day;
    await restart(l);
    await l.pass(10);
  }
  expect(l.time - start).toBeLessThan(14 * day);
  expect(before.filter((id) => l.shelf.minutes.has(id))).toEqual([]);
});

it('clears what is truly past 7 days at once when home is back, after 8 days shut', async () => {
  const l = await away();
  await l.pass(10);
  l.server.minutes = [];
  const before = [...l.shelf.minutes.keys()];
  l.time += 8 * day;
  l.online = true;
  await restart(l);
  await l.pass(2);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.server.minutes.filter((m) => before.includes(m.id))).toEqual([]);
});

it('keeps what waits when home comes back with its own clock 8 days slow', async () => {
  const l = await away();
  await l.pass(10);
  const before = [...l.shelf.minutes.keys()];
  const home = l.time;
  const slow = 8 * 24 * hour;
  Object.assign(l.server, { now: () => l.time - slow });
  l.online = true;
  await l.pass(3);
  expect([...l.shelf.minutes.keys()]).toEqual(expect.arrayContaining(before));
  expect(l.saved.problems).toEqual([]);
  Object.assign(l.server, { now: () => l.time });
  await l.pass(2);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(before));
  expect(l.time).toBeGreaterThan(home);
});

it.each([['5 hours back', -5], ['30 days back', -720], ['5 hours on', 5]])('goes by the right time again when a clock put %s is put right before home is back', async (_words, hours) => {
  const l = await away();
  await l.pass(2);
  await restart(l, hours * hour);
  await l.pass(2);
  await restart(l, 0);
  const from = l.time;
  const old = new Set(l.shelf.minutes.keys());
  await l.pass(60);
  const since = [...l.shelf.minutes.values()].map((m) => m.waiting).filter((w) => !old.has(w.id));
  expect(since.length).toBeGreaterThanOrEqual(59);
  since.forEach((w, i) => { expect(Math.abs(w.at - from - i * 60_000), 'picture ' + i).toBeLessThan(3 * 60_000); });
  l.online = true;
  await l.pass(2);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(since.map((w) => w.id)));
});

it('does not take a long sleep with the clock put back for the clock put right, while the time says otherwise', async () => {
  const l = await away();
  await l.pass(2);
  await restart(l, -5 * hour);
  await l.pass(2);
  const last = waiting(l).at(-1)!;
  await l.sleep(120);
  await l.pass(2);
  expect(Math.abs(waiting(l).at(-1)! - l.time)).toBeLessThan(5 * 60_000);
  expect(waiting(l).at(-1)!).toBeGreaterThan(last);
});

it('does not set its time by an answer that was read after a sleep', async () => {
  const l = await away();
  l.online = true;
  const { fetch } = l.server;
  let slept = false;
  Object.assign(l.server, { fetch: async (request: Request) => {
    const reply = await fetch(request);
    if (!slept && request.url.endsWith('/heartbeat')) { slept = true; l.time += 8 * hour; l.online = false; }
    return reply;
  } });
  await l.pass(1);
  expect(slept).toBe(true);
  const from = l.time;
  l.chrome.alarm!.scheduledTime = l.now();
  await l.pass(30);
  const after = waiting(l).filter((_at, i, all) => i >= all.length - 25);
  expect(after).toHaveLength(25);
  for (const at of after) expect(at).toBeGreaterThanOrEqual(from - 60_000);
});
