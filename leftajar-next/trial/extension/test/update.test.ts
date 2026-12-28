import { readdirSync, readFileSync } from 'node:fs';
import { expect, it, onTestFinished, vi } from 'vitest';
import { migrate, migrations, schema } from '../src/state.ts';
import { State as Limits } from '../src/enforce/state.ts';
import { homework, Laptop } from './laptop.ts';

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
  l.chrome.updateAnswer = 'throttled';
  await l.pass(5 * hour);
  expect(l.chrome.updateChecks).toHaveLength(6);
  l.server.newestVersion = '0.1.2';
  await l.pass(2);
  expect(l.chrome.updateChecks).toHaveLength(7);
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

it('restarts when the child stops, not while they work', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await l.worker.settled();
  await l.pass(10);
  expect(l.chrome.reloads).toBe(0);
  l.chrome.idle = 'idle';
  l.chrome.events.onStateChanged.emit('idle');
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
});

it('restarts after an hour of steady use, even if the worker died meanwhile', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  l.chrome.events.onUpdateAvailable.emit({ version: '0.1.1' });
  await l.worker.settled();
  await l.pass(58, { kill: true });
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
type Left = { local: Record<string, unknown>; minutes: never[]; gaps: never[] };
it.each(readdirSync(stored))('starts from what version %s left behind', async (name) => {
  const left = JSON.parse(readFileSync(new URL(name, stored), 'utf8')) as Left;
  const l = new Laptop();
  l.chrome.local.kept = structuredClone(left.local);
  const joined = left.local['joined'] as { deviceId: string; token: string };
  l.server.places.push({ installId: left.local['installId'] as string, childId: 'juniper', ...joined });
  l.boot();
  await l.worker.settled();
  l.chrome.open(homework);
  await l.pass(2);
  expect(l.saved).toMatchObject({ schema, installId: left.local['installId'], joined, refused: false });
  expect(l.server.minutes.length).toBeGreaterThan(0);
  expect(l.saved.problems.slice((left.local['problems'] as unknown[]).length)).toEqual([]);
});

it('reads all that version 0.2 left of the limits after an evening away from home, and loses none of it', async () => {
  const { local } = JSON.parse(readFileSync(new URL('0.2.0-in-use.json', stored), 'utf8')) as Left;
  const l = new Laptop();
  l.chrome.local.kept = structuredClone(local);
  const { data, broken } = await Limits.load();
  const kept = Object.fromEntries(Object.entries(local).filter(([key]) => key.startsWith('enforce.')).map(([key, value]) => [key.slice(8), value]));
  // Or the sample would prove nothing: an empty list is easily read.
  for (const key of ['rules', 'orders', 'answered', 'used', 'notes', 'unsent', 'claims', 'asks', 'news']) expect(kept[key], key).not.toEqual([]);
  expect(data).toMatchObject(kept);
  expect(broken).toBe(false);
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
