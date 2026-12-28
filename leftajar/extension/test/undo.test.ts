import { expect, it, onTestFinished, vi } from 'vitest';
import { migrate } from '../src/state.ts';
import { homework, Laptop } from './laptop.ts';

/** What a later version might leave: the same facts, saved in a shape that this one cannot read. */
async function afterUndo(): Promise<{ l: Laptop; left: Record<string, unknown> }> {
  const l = await new Laptop().joined();
  const { token, ...rest } = l.saved.joined!;
  Object.assign(l.chrome.local.kept, { schema: 2, joined: { ...rest, secret: token }, extra: 'new in 2' });
  const left = structuredClone(l.chrome.local.kept);
  l.chrome.restartExtension('0.1.2');
  l.boot();
  await l.worker.settled();
  return { l, left };
}
const toTwo = (raw: Record<string, unknown>): Record<string, unknown> => {
  const { token, ...rest } = raw['joined'] as { token: string };
  return { ...raw, joined: { ...rest, secret: token } };
};

it('leaves what a newer version saved as it was, if it cannot read it', async () => {
  const { l, left } = await afterUndo();
  await l.pass(3);
  expect(l.chrome.local.kept).toMatchObject({ schema: 2, joined: left['joined'], extra: 'new in 2' });
});

it('can be joined again after an undo, and the next version reads that too', async () => {
  const { l } = await afterUndo();
  l.chrome.open(homework);
  l.server.codes.set('NEWC2345', 'juniper');
  expect(await l.chrome.join({ code: 'NEWC2345' })).toEqual({ ok: true });
  await l.pass(1);
  expect(l.server.minutes.length).toBeGreaterThan(0);
  const { joined } = structuredClone(l.saved);
  expect(migrate(structuredClone(l.chrome.local.kept), [toTwo], 2)).toMatchObject({ schema: 2, joined: { secret: joined!.token } });
});

it('keeps parts it does not know inside parts it does', async () => {
  const l = await new Laptop().joined();
  Object.assign(l.chrome.local.kept, { schema: 2, joined: { ...l.saved.joined, colour: 'blue' } });
  l.chrome.restartExtension('0.1.2');
  l.boot();
  await l.worker.settled();
  l.chrome.open(homework);
  await l.pass(2);
  expect(l.server.minutes.length).toBeGreaterThan(0);
  expect(l.saved.joined).toHaveProperty('colour', 'blue');
});

it('joins even if its database will not open, and does not use the code up for nothing', async () => {
  const l = new Laptop();
  l.shelf = new Proxy(l.shelf, { get: () => async () => { throw new Error('The database would not open'); } });
  l.boot();
  expect(await l.chrome.join()).toEqual({ ok: true });
  await l.worker.settled();
  expect(l.saved.joined?.deviceId).toBe('laptop-1');
  expect(l.server.heartbeats.length).toBeGreaterThan(0);
});

it('finds out that a full laptop cannot remember its place before it uses up the code', async () => {
  const l = new Laptop();
  l.boot();
  await l.worker.settled();
  const { set } = l.chrome.local;
  l.chrome.local.set = async () => { throw new Error('IO error: No space left on device'); };
  const reply = await l.chrome.join();
  expect(l.server.pairs).toEqual([]);
  expect(reply).toEqual({ ok: false, message: expect.stringMatching(/has not joined.*Delete something in Files first, then restart/) });
  l.chrome.local.set = set;
  expect(await l.chrome.join()).toEqual({ ok: true });
});

it('saves its place later if that write failed once', async () => {
  const l = new Laptop();
  l.boot();
  await l.worker.settled();
  const { set } = l.chrome.local;
  let failed = false;
  l.chrome.local.set = async (values) => { if (!failed && 'joined' in values) { failed = true; throw new Error('No space left on device'); } return set(values); };
  await l.chrome.join();
  await l.pass(1);
  expect(failed).toBe(true);
  l.chrome.killWorker();
  l.boot();
  await l.worker.settled();
  expect(l.saved.joined?.deviceId).toBe('laptop-1');
});

it('still reports in, shows trouble and takes a mended version when nothing can be saved', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  l.server.heartbeats = [];
  l.server.newestVersion = '0.1.1';
  l.chrome.local.set = async () => { throw new Error('IO error: No space left on device'); };
  l.server.gaps.clear();
  const before = l.server.minutes.length;
  await l.pass(5, { kill: true });
  expect(l.server.heartbeats).toHaveLength(5);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  expect(l.chrome.badge).toBe('!');
  expect(l.chrome.title).toMatch(/^Leftajar has a problem\. Pictures may still be taken\. It is not your fault\./);
  expect(l.chrome.updateChecks).toHaveLength(1);
  // Pictures have their own store, so these still arrive, and no gap is made up beside them.
  expect(l.server.minutes).toHaveLength(before + 5);
  expect(l.gapTimes).toEqual([]);
  l.chrome.idle = 'locked';
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  expect(l.chrome.reloads).toBe(1);
});

/** The update may be what mends the saving, and Chrome puts it in anyway when the worker next stops. So it is tried at once, but only once. */
it.each(['0.1.1', '0.1.0'])('restarts once for a waiting update while nothing can be saved, and not again when it can (then runs %s)', async (runs) => {
  const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  onTestFinished(() => { warned.mockRestore(); });
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(1);
  const { set } = l.chrome.local;
  let restarts = 0;
  l.chrome.api.runtime.reload = () => { restarts += 1; l.chrome.restartExtension(runs); l.boot(); };
  l.server.newestVersion = '0.1.1';
  l.chrome.local.set = async () => { throw new Error('IO error: No space left on device'); };
  await l.pass(2);
  l.chrome.idle = 'idle';
  l.chrome.updateAnswer = 'throttled'; // Chrome has looked, and will not look again for hours
  l.chrome.fetchUpdate('0.1.1');
  await l.worker.settled();
  expect(restarts).toBe(1);
  await l.pass(10);
  expect(l.server.heartbeats.at(-1)).toMatchObject({ version: runs, picturesFailing: true });
  l.chrome.local.set = set;
  l.chrome.idle = 'active';
  const before = l.server.minutes.length;
  await l.pass(3);
  expect(l.server.minutes).toHaveLength(before + 3);
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(false);
  expect(restarts).toBe(1);
});

it('never calls time on a full laptop "not in use", during it or once there is room, and starts again by itself', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  const { set } = l.chrome.local;
  const { addMinute, addGap } = l.shelf;
  const full = async (): Promise<never> => { throw new Error('IO error: No space left on device'); };
  l.server.gaps.clear();
  l.chrome.local.set = full;
  Object.assign(l.shelf, { addMinute: full, addGap: full });
  await l.pass(12, { kill: true });
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(true);
  l.chrome.local.set = set;
  Object.assign(l.shelf, { addMinute, addGap });
  const before = l.server.minutes.length;
  await l.pass(3, { kill: true });
  expect(l.server.minutes).toHaveLength(before + 3);
  expect(l.gapTimes.join()).not.toContain('not-in-use');
  expect(l.server.heartbeats.at(-1)!.picturesFailing).toBe(false);
  expect(l.chrome.badge).toBe('');
});
