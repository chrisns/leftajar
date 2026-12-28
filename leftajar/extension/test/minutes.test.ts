import { ApiError } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { explain } from '../src/gaps.ts';
import { signs } from '../src/sign.ts';
import { help, homework, Laptop, moment } from './laptop.ts';

const never = (): Promise<never> => new Promise(() => undefined);
async function ready(): Promise<Laptop> {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.server.gaps.clear();
  return l;
}
const seen = (l: Laptop): string => l.server.minutes.flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.page.url + ' ' + atob(w.picture.full)] : [])).join('\n');

// ---------- True reasons ----------

it('tells sleep from failure by the signs of life', () => {
  const m = 60_000;
  expect(explain({ from: 0, to: 0.7 * m }, [])).toEqual([]);
  expect(explain({ from: 0, to: 5 * m }, [])).toEqual([{ from: 0, to: 5 * m, reason: 'failed' }]);
  expect(explain({ from: 0, to: 30 * m }, [{ from: -m, to: 30 * m - 5000 }])).toEqual([{ from: 0, to: 30 * m, reason: 'not-in-use' }]);
  expect(explain({ from: 0, to: 30 * m }, [{ from: 5 * m, to: 25 * m }])).toEqual([
    { from: 0, to: 5 * m, reason: 'failed' }, { from: 5 * m, to: 25 * m, reason: 'not-in-use' }, { from: 25 * m, to: 30 * m, reason: 'failed' }]);
});

it('does not call it sleep when Chrome keeps us waiting, and reports the failure while it lasts', async () => {
  const l = await ready();
  const real = l.chrome.api.windows.getAll;
  l.chrome.api.windows.getAll = never;
  for (let i = 0; i < 15; i += 1) await l.ringOn();
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  expect(l.chrome.title).toBe(signs.bad);
  l.chrome.api.windows.getAll = real;
  const before = l.server.minutes.length;
  for (let i = 0; i < 4; i += 1) await l.ringOn();
  expect(l.server.minutes.length).toBeGreaterThan(before);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(false);
  expect(new Set(l.gaps.map((g) => g.split(' ')[0]))).toEqual(new Set(['failed']));
});

it('files nothing from a minute it gave up on, however late that ends', async () => {
  const l = await ready();
  let finish = (): void => undefined;
  l.shrink = () => new Promise((done) => { finish = () => { done('c21hbGw='); }; });
  await l.ringOn();
  l.shrink = async () => 'c21hbGw=';
  await l.ringOn();
  await l.ringOn();
  const before = l.server.minutes.length;
  finish();
  await moment();
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.server.minutes).toHaveLength(before);
  expect(l.gapTimes.map((g) => g.split(' ')[0])).toEqual(['failed']);
});

it('says a minute was missed, not that nobody was there, when one ran into the next', async () => {
  const l = await ready();
  let finish = (): void => undefined;
  l.shrink = () => new Promise((done) => { finish = () => { done('c21hbGw='); }; });
  await l.ringOn();
  const began = l.time;
  await l.ringOn();
  l.time = began + 75_000;
  l.shrink = async () => 'c21hbGw=';
  finish();
  await moment();
  await l.ringOn();
  await l.ringOn();
  expect(l.gaps).toEqual(['failed 1']);
});

it('says nothing about an alarm that comes a little late while the child is busy', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  for (let i = 0; i < 6; i += 1) { l.time += 10_000; l.chrome.turnTo(tab); await moment(); }
  await l.ringOn(40_000);
  await l.ringOn();
  expect(l.gaps).toEqual([]);
});

it('throws away a picture taken after the lid was opened again', async () => {
  const l = await ready();
  l.server.minutes = [];
  const slept = l.chrome.alarm!.scheduledTime;
  l.chrome.capture = async () => { l.time += 9 * 3_600_000; l.chrome.alarm!.scheduledTime = l.time; return 'QUJD'; };
  l.time = slept;
  await l.ring();
  l.chrome.capture = async () => 'QUJD';
  await l.pass(3);
  for (const m of l.server.minutes) for (const w of m.windows) if (w.pictured) expect(Math.abs(Date.parse(w.picture.takenAt) - Date.parse(m.at))).toBeLessThan(60_000);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(3);
  expect(l.gaps).toEqual(['not-in-use 540']);
});

it('calls it sleep when the lid shut halfway through a minute that never came back', async () => {
  const l = await ready();
  l.chrome.capture = never;
  await l.ringOn();
  l.time += 4 * 3_600_000;
  l.chrome.alarm!.scheduledTime = l.time;
  l.chrome.capture = async () => 'QUJD';
  await l.ringOn();
  await l.ringOn();
  expect(l.gaps).toEqual(['not-in-use 240']);
  expect(l.saved.failedInARow).toBe(0);
});

it('keeps the true reason through twenty minutes of a broken database', async () => {
  const l = await ready();
  const { addMinute, addGap } = l.shelf;
  Object.assign(l.shelf, { addMinute: async () => { throw new Error('Internal error opening backing store'); }, addGap: async () => { throw new Error('Internal error'); } });
  await l.pass(20, { kill: true });
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  expect(l.chrome.title).toBe(signs.bad);
  Object.assign(l.shelf, { addMinute, addGap });
  await l.pass(2, { kill: true });
  expect(l.gaps).toEqual(['failed 20']);
  expect(l.saved.gapsToShelve).toEqual([]);
  expect(l.saved.problems.length).toBeLessThan(5); // one note, not one a minute
});

it('says a full disk is no room, on the sign too', async () => {
  const l = await ready();
  l.shelf.full = true;
  await l.pass(12);
  expect([l.chrome.title, l.server.heartbeats.at(-1)!.picturesFailing]).toEqual([signs.bad, true]);
  expect(l.gaps).toEqual(['no-room 12']);
});

it('tells somebody when the window in use fails, though another works', async () => {
  const l = await new Laptop().joined();
  l.chrome.open('https://side.example/', {}, { left: 683, width: 683 });
  const main = l.chrome.open(homework, {}, { width: 683 });
  l.chrome.capture = async (tab) => { if (tab.id === main.id) throw new Error('image readback failed'); return 'QUJD'; };
  await l.pass(12);
  expect(l.server.minutes.length).toBeGreaterThan(9);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
});

it('goes on after a send that never ends', async () => {
  const l = await ready();
  l.shelf.nextMinute = never;
  l.online = true;
  for (let i = 0; i < 3; i += 1) await l.ringOn();
  expect(l.server.heartbeats.length).toBeGreaterThanOrEqual(4);
  expect(l.shelf.minutes.size).toBe(3);
});

// ---------- What must never be pictured ----------

it('throws a picture away if another tab came and went while it was taken', async () => {
  const l = await ready();
  const doc = l.chrome.tabs[0]!;
  const other = l.chrome.behind(doc, help);
  const usual = l.chrome.capture;
  l.chrome.capture = async () => { l.chrome.turnTo(other); const shot = await usual(other); l.chrome.turnTo(doc); return shot; };
  await l.pass(3);
  expect(seen(l)).not.toContain('childline');
  // Once is a slip, and the second try in the same minute works.
  let flicks = 0;
  l.chrome.capture = async (tab) => { if ((flicks += 1) > 1) return usual(tab); l.chrome.turnTo(other); const shot = await usual(other); l.chrome.turnTo(doc); return shot; };
  const before = l.server.minutes.length;
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(before + 1);
  expect(seen(l)).not.toContain('childline');
});

it('throws a picture away if the same tab went to another page and back while a slow one was taken', async () => {
  const l = await ready();
  const tab = l.chrome.tabs[0]!;
  const go = (url: string): void => { tab.url = url; l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0, url }); };
  const usual = l.chrome.capture;
  let slips = 0;
  l.chrome.capture = async (t) => {
    if ((slips += 1) > 1) return usual(t);
    go(help);
    const shot = await usual(tab);
    go(homework);
    l.time += 1500; // long enough for the page to count as settled again
    return shot;
  };
  const before = l.server.minutes.length;
  await l.pass(1);
  expect(seen(l)).not.toContain('childline');
  expect(l.server.minutes).toHaveLength(before + 1); // the second try in the same minute works
});

it.each([true, false])('never pictures a page of our own server, managed address: %s', async (managed) => {
  const l = new Laptop();
  if (managed) l.chrome.managed.kept = { serverUrl: 'https://home.example' };
  const tab = l.chrome.open('https://home.example/');
  await l.joined();
  await l.pass(2);
  expect(l.server.minutes).toEqual([]);
  l.chrome.events.onUpdated.emit(tab.id, { status: 'complete' });
  await l.worker.settled();
  expect(l.chrome.tabSigns.get(tab.id)).toBe('off');
  tab.url = 'https://home.example.school.uk/';
  await l.pass(1);
  expect(l.server.minutes).toHaveLength(1);
});

// ---------- Keeping promises about what waits ----------

it.each([[1, 3], [7, 8], [30, 8]])('keeps nothing longer than the household does (%s days)', async (keptDays, away) => {
  const l = new Laptop();
  l.server.keptDays = keptDays;
  await l.joined();
  l.chrome.open(homework);
  await l.pass(1);
  l.online = false;
  await l.pass(3);
  l.chrome.idle = 'locked';
  expect(l.shelf.minutes.size).toBe(3);
  await l.sleep(away * 1440);
  expect(l.shelf.minutes.size).toBe(0);
  l.online = true;
  await l.pass(1);
  expect(l.gaps.filter((g) => g === 'no-room 1')).toHaveLength(3);
});

it('sends what was waiting when it joins again as a new laptop for the same child', async () => {
  const l = await ready();
  l.online = false;
  await l.pass(5);
  l.online = true;
  l.server.places = []; // a parent removed the laptop
  await l.pass(1);
  expect(l.chrome.title).toMatch(/^Pictures are on, but home has forgotten this laptop/);
  l.server.places.push({ installId: 'somebody-else', childId: 'rowan', deviceId: 'laptop-9', token: 'x' });
  l.server.codes.set('NEWC2345', 'juniper');
  const before = l.server.minutes.length;
  expect(await l.chrome.join({ code: 'NEWC2345' })).toEqual({ ok: true });
  await l.worker.settled();
  await l.pass(1);
  expect(l.saved.joined!.deviceId).toBe('laptop-2');
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 7);
  expect(l.shelf.minutes.size).toBe(0);
});

// ---------- Clocks ----------

it('has the right time from the first picture, however wrong the clock', async () => {
  for (const hours of [-7, 5, 24 * 400]) {
    const l = new Laptop();
    l.wrongBy = hours * 3_600_000;
    l.chrome.open(homework);
    l.boot();
    await l.chrome.join();
    await l.worker.settled();
    expect(l.server.minutes[0]!.at, String(hours)).toBe(new Date(l.time).toISOString());
  }
});

it('keeps pictures dated a little ahead by a wrong clock until the server will take them', async () => {
  const l = await ready();
  l.server.refuse = (m) => (Date.parse(m.at) > l.time + 600_000 ? new ApiError('conflict', 'Not yet') : null);
  l.online = false;
  l.wrongBy = 20 * 60_000;
  l.chrome.alarm!.scheduledTime += 20 * 60_000;
  await l.pass(5);
  const queued = [...l.shelf.minutes.keys()];
  expect(queued.length).toBeGreaterThanOrEqual(5);
  l.online = true;
  await l.pass(2);
  expect(l.saved.problems.filter((p) => p.what.startsWith('Sending'))).toEqual([]);
  await l.pass(20);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(queued));
  expect(l.shelf.minutes.size).toBe(0);
});

it('loses nothing when the server starts again with a slow clock', async () => {
  const l = await ready();
  let slow = 0;
  const serverTime = (): number => l.time - slow;
  Object.assign(l.server, { now: serverTime });
  l.server.refuse = (m) => (Date.parse(m.at) > serverTime() + 600_000 ? new ApiError('conflict', 'Not yet') : null);
  l.online = false;
  await l.pass(5);
  const queued = [...l.shelf.minutes.keys()];
  expect(queued.length).toBeGreaterThanOrEqual(5);
  await l.shelf.addGap({ id: 'away', from: new Date(l.time - 60_000).toISOString(), to: new Date(l.time).toISOString(), reason: 'not-in-use' }, l.saved.joined!.deviceId);
  slow = 30 * 60_000;
  l.online = true;
  const before = l.server.minutes.length;
  await l.pass(3);
  // Kept, and not in the way of new ones. The real server skips a gap from the future and says all is well, so it must not go yet.
  expect([...l.shelf.minutes.keys()]).toEqual(expect.arrayContaining(queued));
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(before + 2);
  expect(l.server.gaps.has('away')).toBe(false);
  slow = 0;
  await l.pass(3);
  expect(l.server.minutes.map((m) => m.id)).toEqual(expect.arrayContaining(queued));
  expect(l.server.gaps.has('away')).toBe(true);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.saved.problems.filter((p) => /Sending|dropped/.test(p.what))).toEqual([]);
});
