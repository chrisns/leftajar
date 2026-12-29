import { expect, it, onTestFinished } from 'vitest';
import { openHome } from './enforce/home.ts';
import { homework, Laptop } from './laptop.ts';

// What people who tried to break it found. Each failed before it was mended.
const hour = 3_600_000;
/** worker.ts against the real family server. */
async function real() {
  const l = new Laptop();
  const home = await openHome(() => l.time);
  onTestFinished(() => home.close());
  const { code } = await (await home.parent())('makePairingCode', { childId: 'child-1' });
  Object.assign(l.server, { fetch: (r: Request) => home.family.fetch(r) });
  l.chrome.capture = async () => '/9j/AAAA';
  l.chrome.open(homework);
  l.boot();
  expect(await l.chrome.join({ code })).toEqual({ ok: true });
  await l.pass(0.05);
  const alex = await home.parent();
  const day = async () => (await alex('day', { childId: 'child-1', localDate: null })).laptops[0]!;
  return { l, home, day };
}

it('away from home with the clock an hour fast: every picture arrives, at the time it was taken', async () => {
  const { l, day } = await real();
  await l.pass(2);
  l.online = false;
  l.wrongBy = hour;
  await l.pass(20);
  l.online = true;
  await l.pass(3);
  const { minutes } = await day();
  expect(l.shelf.minutes.size).toBe(0);
  expect(minutes.length).toBeGreaterThan(23);
  const times = minutes.map((m) => Date.parse(m.at)).sort((a, b) => a - b);
  expect(times.slice(3).every((t, i, all) => i === 0 || (t - all[i - 1]! > 30_000 && t - all[i - 1]! < 90_000))).toBe(true);
  expect(l.saved.problems).toEqual([]);
});
it('one minute with the clock eight days fast costs none of what is waiting', async () => {
  const { l } = await real();
  l.online = false;
  await l.pass(60);
  const before = l.shelf.minutes.size;
  l.wrongBy = 8 * 24 * hour;
  await l.ring();
  l.wrongBy = 0;
  l.chrome.alarm!.scheduledTime = l.now() + 1000;
  expect(l.shelf.minutes.size).toBe(before + 1);
  l.online = true;
  await l.pass(3);
  expect(l.shelf.minutes.size).toBe(0);
});
it('what is over a week old by the time at home is let go, and leaves a gap', async () => {
  const { l } = await real();
  l.online = false;
  await l.pass(3);
  const before = l.shelf.minutes.size;
  expect(before).toBeGreaterThan(2);
  await l.sleep(8 * 24 * 60);
  expect(l.shelf.minutes.size).toBe(before + 1);
  l.online = true;
  await l.pass(2);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.saved.problems.at(-1)?.what).toContain('over a week');
});
it('the clock put back three hours in steady use, with the worker alive throughout: pictures go on', async () => {
  const { l, day } = await real();
  await l.pass(5);
  const before = (await day()).minutes.length;
  l.wrongBy = -3 * hour;
  l.chrome.alarm!.scheduledTime = Infinity; // on a real Chromebook a new alarm does not fire either
  const { create } = l.chrome.api.alarms;
  l.chrome.api.alarms.create = async (name, info) => { await create(name, info); l.chrome.alarm!.scheduledTime = Infinity; };
  const tab = l.chrome.tabs[0]!;
  for (let i = 0; i < 180; i += 1) { l.time += 20_000; l.chrome.events.onActivated.emit({ tabId: tab.id, windowId: tab.windowId }); await l.worker.settled(); }
  expect((await day()).minutes.length).toBeGreaterThan(before + 50);
});
it('the worker stopped just after a picture was saved: that minute is not also called failed', async () => {
  const { l, day } = await real();
  await l.pass(2);
  const add = l.shelf.addMinute.bind(l.shelf);
  const saved = new Promise<void>((done) => { l.shelf.addMinute = async (...a) => { await add(...a); done(); return new Promise<never>(() => undefined); }; });
  l.time = l.chrome.alarm!.scheduledTime;
  l.chrome.alarm!.scheduledTime += 60_000;
  l.chrome.events.onAlarm.emit({ name: 'minute' });
  await saved;
  l.chrome.killWorker();
  l.shelf.addMinute = add;
  l.boot();
  await l.pass(2.5);
  expect((await day()).gaps.filter((g) => g.reason === 'failed')).toEqual([]);
});
it('the clock put forward three hours: time in use is not called "not in use"; real sleep is, away from home too', async () => {
  const { l, day } = await real();
  await l.pass(5);
  l.wrongBy = 3 * hour;
  await l.pass(15);
  expect((await day()).gaps.filter((g) => g.reason === 'not-in-use')).toEqual([]);
  l.online = false;
  await l.sleep(40);
  await l.pass(3);
  l.online = true;
  await l.pass(2);
  const slept = (await day()).gaps.filter((g) => g.reason === 'not-in-use');
  expect(slept).toHaveLength(1);
  expect((Date.parse(slept[0]!.to) - Date.parse(slept[0]!.from)) / 60_000).toBeCloseTo(40, -1);
});
it('a page with an odd long address does not cost the pictures of the windows beside it', async () => {
  const { l, day } = await real();
  await l.pass(3);
  const before = (await day()).minutes.length;
  const base = 'https://any.example/';
  l.chrome.open(homework, {}, { width: 683 });
  l.chrome.open(base + 'a'.repeat(2000 - base.length - 2) + '/.x', {}, { left: 683, width: 683 });
  await l.pass(10);
  expect((await day()).minutes.length).toBeGreaterThan(before + 8);
});
it('a worker stopped and woken by a click part way through a minute waits for the minute', async () => {
  const { l, day } = await real();
  await l.pass(2);
  for (let i = 0; i < 4; i += 1) {
    l.chrome.killWorker();
    l.time += 49_000;
    l.boot();
    l.chrome.events.onActivated.emit({ tabId: l.chrome.tabs[0]!.id, windowId: l.chrome.tabs[0]!.windowId });
    await l.worker.settled();
    await l.pass(0.2);
  }
  const at = (await day()).minutes.map((m) => Date.parse(m.at) / 1000).sort((a, b) => a - b).slice(2);
  expect(at.slice(1).map((t, i) => Math.round(t - at[i]!))).toEqual(at.slice(1).map(() => 60));
});
