import { readdirSync, readFileSync } from 'node:fs';
import { expect, it, onTestFinished, vi } from 'vitest';
import type { Gap, MinuteUpload } from '@leftajar/contract';
import { signs } from '../src/sign.ts';
import { migrate, migrations, schema } from '../src/state.ts';
import { homework, Laptop, moment } from './laptop.ts';

const hour = 60;

it('asks Chrome to look only when the server has something newer, and not every minute', async () => {
  const l = await new Laptop().joined();
  l.server.newestVersion = '0.1.0';
  await l.pass(5);
  l.server.newestVersion = '0.0.9';
  await l.pass(5);
  expect(l.chrome.updateChecks).toEqual([]);
  l.server.newestVersion = '0.1.1';
  l.chrome.updateAnswer = 'no_update';
  await l.pass(10, { kill: true });
  expect(l.chrome.updateChecks).toHaveLength(1);
  expect(l.saved.problems.at(-1)!.what).toContain('0.1.1');
  expect(l.chrome.session.kept['updateAsked']).toMatchObject({ version: '0.1.1', answer: 'no_update' });
  l.chrome.updateAnswer = 'throttled';
  await l.pass(5 * hour);
  expect(l.chrome.updateChecks).toHaveLength(6);
  l.server.newestVersion = '0.1.2';
  await l.pass(2);
  expect(l.chrome.updateChecks).toHaveLength(7);
});

it('leaves one note for each version while Chrome will not look yet', async () => {
  const l = await new Laptop().joined();
  const notes = (version: string) => l.saved.problems.filter((p) => p.what.includes(version)).map((p) => p.what);
  l.server.newestVersion = '0.1.1';
  l.chrome.updateAnswer = 'throttled';
  await l.pass(2 * hour + 5, { kill: true });
  expect(l.chrome.updateChecks).toHaveLength(3);
  expect(notes('0.1.1')).toEqual(['The server has version 0.1.1 but Chrome looked not long ago and will not look again yet. That can take about 5 hours.']);
  l.server.newestVersion = '0.1.2';
  await l.pass(2);
  expect([notes('0.1.1').length, notes('0.1.2').length]).toEqual([1, 1]);
});

it('goes on sending pictures when Chrome never answers about an update', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => { vi.useRealTimers(); });
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.server.newestVersion = '0.1.1';
  l.chrome.updateAnswer = null;
  const minute = l.pass(1);
  await vi.advanceTimersByTimeAsync(11_000);
  await minute;
  expect(l.chrome.updateChecks).toHaveLength(1);
  expect(l.server.minutes).toHaveLength(1);
  expect(l.shelf.minutes.size).toBe(0);
});

it.each([['waits for the child to stop', false], ['would not install', true]])('still asks for a newer version while an older one %s', async (_words, stuck) => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.server.newestVersion = '0.1.1';
  if (stuck) l.chrome.idle = 'locked';
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await l.worker.settled();
  if (stuck) {
    expect(l.chrome.reloads).toBe(1);
    l.chrome.restartExtension(); // and it is still the old one
    l.boot();
    l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
    await l.worker.settled();
  }
  await l.pass(2);
  expect(l.chrome.updateChecks).toEqual([]); // that version is here already
  l.server.newestVersion = '0.1.2';
  await l.pass(2);
  expect(l.chrome.updateChecks).toHaveLength(1);
});

it('restarts when the child stops, not while they work', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  await l.pass(10); // the worker is never stopped here, or Chrome would not wait: see the next test
  expect(l.chrome.reloads).toBe(0);
  l.chrome.idle = 'idle';
  l.chrome.events.onStateChanged.emit('idle');
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
});

it.each(['picture', 'send'])('lets a %s finish before it restarts, though the child has stopped', async (what) => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const before = l.server.minutes.length;
  l.server.gaps.clear();
  let release!: () => void;
  const held = new Promise<void>((done) => { release = done; });
  let holding = 0;
  const { capture } = l.chrome;
  const { fetch } = l.server;
  if (what === 'picture') l.chrome.capture = async (tab) => { holding += 1; await held; return capture(tab); };
  else Object.assign(l.server, { fetch: async (request: Request) => { if (request.url.endsWith('/sendMinute')) { holding += 1; await held; } return fetch(request); } });
  await l.ringOn();
  expect(holding, 'nothing was held, so this proves nothing').toBe(1);
  l.chrome.idle = 'idle';
  l.chrome.fetchUpdate('0.1.1');
  await moment();
  l.chrome.events.onStateChanged.emit('idle');
  await moment();
  expect(l.chrome.session.kept['updateWaiting']).toMatchObject({ version: '0.1.1' });
  expect(l.chrome.reloads).toBe(0);
  release();
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
  expect(l.server.minutes).toHaveLength(before + 1);
  expect([l.shelf.minutes.size, l.gaps]).toEqual([0, []]);
});

it('carries on when Chrome puts the update in as soon as the worker stops, in the middle of use', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  const { joined } = structuredClone(l.saved);
  const before = l.server.minutes.length;
  l.server.gaps.clear();
  l.online = false;
  await l.pass(1);
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  l.chrome.killWorker();
  expect([l.chrome.version, l.chrome.alarm, l.chrome.session.kept]).toEqual(['0.1.1', null, {}]);
  l.boot();
  l.chrome.events.onInstalled.emit({ reason: 'update' });
  await l.worker.settled();
  l.online = true;
  await l.pass(3);
  expect(l.saved.joined).toEqual(joined);
  expect(l.chrome.reloads).toBe(0);
  expect(l.gaps).toEqual([]);
  const times = l.server.minutes.map((m) => Date.parse(m.at));
  expect(times.length).toBeGreaterThanOrEqual(before + 4);
  expect(times.slice(1).every((t, i) => Math.abs(t - times[i]! - 60_000) < 5000)).toBe(true);
  expect(l.server.heartbeats.at(-1)!.version).toBe('0.1.1');
});

it('restarts after an hour of steady use, if the worker never stopped', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  await l.pass(58);
  expect(l.chrome.reloads).toBe(0);
  await l.pass(3);
  expect(l.chrome.reloads).toBe(1);
});

it('does not restart under half-typed work, for a day at most', async () => {
  const l = await new Laptop().joined();
  l.quiet = async () => false;
  l.chrome.idle = 'idle';
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await l.worker.settled();
  await l.pass(23 * hour);
  expect(l.chrome.reloads).toBe(0);
  await l.pass(1.1 * hour);
  expect(l.chrome.reloads).toBe(1);
});

it('waits an hour and no more for limits that cannot say, because the update may mend them', async () => {
  const l = await new Laptop().joined();
  l.quiet = async () => { throw new Error('broken'); };
  l.chrome.idle = 'idle';
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await l.worker.settled();
  await l.pass(55);
  expect(l.chrome.reloads).toBe(0);
  await l.pass(7);
  expect(l.chrome.reloads).toBe(1);
});

it('tells the limits whose laptop this is before it saves so', async () => {
  const l = await new Laptop().joined();
  expect(l.became).toEqual([l.saved.joined!.deviceId]);
});

it('never restarts again and again for a version that will not install', async () => {
  const l = await new Laptop().joined();
  l.chrome.idle = 'locked';
  for (let i = 0; i < 5; i += 1) {
    l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
    await l.worker.settled();
    l.chrome.restartExtension();
    l.boot();
    await l.pass(1);
  }
  expect(l.chrome.reloads).toBe(1);
});

it('updates before it has joined', async () => {
  const l = new Laptop();
  l.boot();
  l.chrome.idle = 'idle';
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
});

it('keeps the queue, the place and the timer through an update', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  l.server.gaps.clear();
  l.online = false;
  await l.pass(5);
  const { installId, joined } = structuredClone(l.saved);
  l.chrome.restartExtension('0.1.1');
  l.boot();
  l.chrome.events.onInstalled.emit({ reason: 'update' });
  await l.worker.settled();
  l.online = true;
  await l.pass(2);
  expect(l.saved).toMatchObject({ installId, joined });
  expect(l.shelf.minutes.size).toBe(0);
  const times = l.server.minutes.map((m) => Date.parse(m.at));
  expect(times.slice(1).every((t, i) => Math.abs(t - times[i]! - 60_000) < 5000)).toBe(true);
  expect(l.gaps).toEqual([]);
  expect(l.server.heartbeats.at(-1)!.version).toBe('0.1.1');
});

const stored = new URL('./stored/', import.meta.url);
type Left = { local: Record<string, unknown>; minutes: MinuteUpload[]; gaps: { id: string; deviceId: string; gap: Gap }[] };
it.each(readdirSync(stored))('starts from what version %s left behind', async (name) => {
  const left = JSON.parse(readFileSync(new URL(name, stored), 'utf8')) as Left;
  const l = new Laptop();
  l.chrome.local.kept = structuredClone(left.local);
  const joined = left.local['joined'] as { deviceId: string; token: string };
  l.server.places.push({ installId: left.local['installId'] as string, childId: 'juniper', ...joined });
  l.time = Math.max(...left.minutes.map((m) => Date.parse(m.at)), ...left.gaps.map((g) => Date.parse(g.gap.to))) + 60_000;
  for (const minute of left.minutes) await l.shelf.addMinute(minute, joined.deviceId);
  for (const { gap, deviceId } of left.gaps) await l.shelf.addGap(gap, deviceId);
  expect([left.minutes.length, left.gaps.length].every((n) => n > 0), 'an empty queue proves nothing').toBe(true);
  l.boot();
  await l.worker.settled();
  l.chrome.open(homework);
  await l.pass(2);
  expect(l.saved).toMatchObject({ schema, installId: left.local['installId'], joined, refused: false });
  expect(l.server.minutes).toEqual(expect.arrayContaining(left.minutes.map((m) => expect.objectContaining({ id: m.id, at: m.at }))));
  expect(l.server.minutes.length).toBeGreaterThan(left.minutes.length);
  for (const { gap } of left.gaps) expect(l.server.gaps.get(gap.id)).toMatchObject(gap);
  expect(l.saved.problems.slice((left.local['problems'] as unknown[]).length)).toEqual([]);
});

it('runs each step once, in order, from any earlier schema', () => {
  const steps = [(d: object) => ({ ...d, a: 1 }), (d: object) => ({ ...d, b: (d as { a: number }).a + 1 })];
  expect(migrate({ schema: 1, joined: 'x' }, steps, 3)).toEqual({ schema: 3, joined: 'x', a: 1, b: 2 });
  expect(migrate({ schema: 2, a: 5 }, steps, 3)).toEqual({ schema: 3, a: 5, b: 6 });
  expect(migrate({ schema: 4, z: 1 }, steps, 3)).toEqual({ schema: 4, z: 1 });
  expect(migrate({}, steps, 3)).toEqual({});
  expect(migrations).toHaveLength(schema - 1);
});

it('can still be mended by an update when it cannot start', async () => {
  const l = new Laptop();
  l.chrome.local.get = async () => { throw new Error('The disk is broken'); };
  l.boot();
  await expect(l.worker.settled()).rejects.toThrow('broken');
  expect(l.chrome.badge).toBe('!');
  // The title Chrome shows until we set one is "Pictures are on", from the manifest.
  expect(l.chrome.title).toBe(signs.bad);
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await new Promise((done) => { setTimeout(done, 10); });
  expect(l.chrome.reloads).toBe(1);
});

it('loses only the part that is damaged', async () => {
  const l = await new Laptop().joined();
  const { joined } = structuredClone(l.saved);
  Object.assign(l.chrome.local.kept, { lastMinute: 'soon', openGap: 7, problems: null, failedInARow: -1 });
  l.chrome.killWorker();
  l.boot();
  l.chrome.open(homework);
  await l.pass(2);
  expect(l.saved.joined).toEqual(joined);
  expect(l.server.minutes.length).toBeGreaterThan(0);
});

const shutPage = 'chrome-extension://fake/not-open.html#https://games.example/';
const openNow = (l: Laptop): string[] => l.chrome.tabs.map((t) => (t.active ? '*' : '') + t.url).toSorted();
async function updated(l: Laptop, how: 'by itself' | 'when idle'): Promise<void> {
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  if (how === 'by itself') l.chrome.killWorker();
  else { l.chrome.idle = 'idle'; l.chrome.events.onStateChanged.emit('idle'); await l.worker.settled(); expect(l.chrome.reloads).toBe(1); l.chrome.restartExtension('0.1.1'); }
}
it.each(['by itself', 'when idle'] as const)('opens our own pages again after an update that Chrome puts in %s, where they were, and once', async (how) => {
  const l = await new Laptop().joined();
  const work = l.chrome.open(homework);
  l.chrome.behind(work, shutPage);
  l.chrome.open(shutPage + 'two'); // alone in its window
  const before = openNow(l);
  await updated(l, how);
  expect(openNow(l)).toEqual(['*' + homework]);
  l.boot();
  await l.worker.settled();
  expect(openNow(l)).toEqual(before);
  expect(JSON.stringify(l.chrome.local.kept)).not.toContain('games.example');
  l.chrome.killWorker();
  l.boot();
  await l.worker.settled();
  expect(openNow(l)).toEqual(before);
});
it('opens none again that the child closed while the update waited, nor after the browser was shut for the night', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.behind(l.chrome.open(homework), shutPage);
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  l.chrome.tabs = l.chrome.tabs.filter((t) => t !== tab);
  await l.pass(2);
  l.chrome.killWorker();
  l.boot();
  await l.worker.settled();
  expect(openNow(l)).toEqual(['*' + homework]);

  const night = await new Laptop().joined();
  night.chrome.behind(night.chrome.open(homework), shutPage);
  night.chrome.fetchUpdate('0.1.1');
  await night.worker.settled();
  night.time += 8 * 60 * 60_000;
  night.chrome.killWorker();
  night.boot();
  await night.worker.settled();
  expect(openNow(night)).toEqual(['*' + homework]);
});
