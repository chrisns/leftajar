import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Output } from '@leftajar/contract';
import { expect, it, onTestFinished } from 'vitest';
import { hashPassphrase, openFamily } from '../../server/src/index.ts';
import { homework, Laptop } from './laptop.ts';

// a wrong clock. The pretend Chrome against the real server, so what a parent would see is what is checked.
const minute = 60_000;
const hour = 60 * minute;
const jpeg = '/9j/4AAQ';
const passphrase = randomUUID();
const passphraseHash = await hashPassphrase(passphrase);

/** A laptop not yet joined, its server at home and a parent signed in. slowBy: how far behind the server's clock is. */
async function home() {
  const dataDir = mkdtempSync(join(tmpdir(), 'leftajar-laptop-'));
  const l = new Laptop();
  l.chrome.capture = async () => jpeg;
  l.shrink = async () => jpeg;
  const clock = { slowBy: 0 };
  const errors: unknown[] = [];
  const family = await openFamily({
    dataDir, releaseDir: dataDir, parentDir: null, pictureKey: randomBytes(32), now: () => l.time - clock.slowBy,
    household: { timeZone: 'Europe/London', keptDays: 7, parents: [{ name: 'Alex', passphraseHash }], children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }] },
    onInternalError: (error) => { errors.push(error); }, onProblem: () => undefined,
  });
  onTestFinished(async () => { await l.worker.settled(); await family.close(); rmSync(dataDir, { recursive: true, force: true }); expect(errors).toEqual([]); });
  Object.assign(l.server, { fetch: family.fetch });

  let cookie = '';
  const parent = createClient({ origin: 'https://home.example', token: null, fetch: async (request) => {
    request.headers.set('cookie', cookie);
    const reply = await family.fetch(request);
    cookie ||= reply.headers.get('set-cookie')?.split(';')[0] ?? '';
    return reply;
  } });
  await parent('signIn', { name: 'Alex', passphrase });
  const { code } = await parent('makePairingCode', { childId: 'juniper' });
  const day = async (): Promise<Output<'day'>['laptops'][number]> => (await parent('day', { childId: 'juniper', localDate: null })).laptops[0]!;
  return { l, clock, code, day };
}
/** Joined, two minutes of homework, and then out of touch for one more, so the laptop knows that it is. */
async function away() {
  const { l, clock, code, day } = await home();
  l.boot();
  l.chrome.open(homework);
  expect(await l.chrome.join({ code })).toEqual({ ok: true });
  await l.pass(2.05); // the first alarm comes too soon after joining, and is ignored
  l.online = false;
  await l.pass(1);
  expect([(await day()).minutes.length, l.shelf.minutes.size]).toEqual([3, 1]);
  return { l, clock, day };
}
/** Somebody sets the clock on. Chrome rings a timer that is long past at once, and then starts a fresh minute. */
async function clockForward(l: Laptop, by: number): Promise<void> {
  l.time += minute;
  l.wrongBy = by;
  l.chrome.alarm!.scheduledTime = l.now();
  await l.ring();
}
/** ChromeOS puts the clock right when it is back online. Chrome's timers then stall until it is restarted. */
async function clockRight(l: Laptop): Promise<void> {
  l.online = true;
  l.wrongBy = 0;
  l.chrome.captures = []; // Chrome counts these by a steady clock, so the ones from "later" are long past
  l.chrome.restartBrowser();
  l.boot();
  await l.worker.settled();
}
const when = (times: readonly string[]): number[] => times.map((time) => Date.parse(time));

it('U8: a clock put forward while out of touch reads "no word", never "not in use"', async () => {
  const { l, day } = await away();
  const jumped = l.time;
  await clockForward(l, 2 * hour);
  // Back online with the clock right. Three hours on, the false time has come and gone.
  l.online = true;
  l.wrongBy = 0;
  await l.pass(180);
  const { gaps } = await day();
  expect(gaps.map((g) => g.reason)).toEqual(['no-word']);
  const [from, to] = when([gaps[0]!.from, gaps[0]!.to]);
  expect(Math.abs(from! - jumped)).toBeLessThanOrEqual(minute);
  expect(to! - from!).toBeGreaterThan(1.9 * hour);
  expect([l.shelf.kept.size, l.saved.gapsToShelve]).toEqual([0, []]);
});

it('U9a: a picture that waits while the server is half an hour slow is kept, and arrives later at its true time', async () => {
  const { l, clock, day } = await away();
  const [id, { waiting }] = [...l.shelf.minutes.entries()][0]!;
  clock.slowBy = 30 * minute;
  l.online = true;
  await l.pass(1);
  expect(l.shelf.minutes.has(id)).toBe(true);
  expect((await day()).minutes.map((m) => m.id)).not.toContain(id);
  expect(JSON.stringify(l.saved.problems)).not.toContain('dropped');
  clock.slowBy = 0;
  await l.pass(1);
  expect(l.shelf.minutes.has(id)).toBe(false);
  expect(when((await day()).minutes.filter((m) => m.id === id).map((m) => m.at))).toEqual([waiting.at]);
});

it('U9b: what was made while this laptop was two hours fast is dropped with a note, and never filed', async () => {
  const { l, day } = await away();
  await clockForward(l, 2 * hour);
  l.chrome.idle = 'locked'; // a true reason, at a false time
  await l.pass(5);
  const latest = Math.max(...[...l.shelf.minutes.values()].map((m) => m.waiting.at));
  expect(latest - l.time).toBeGreaterThan(hour);
  expect(l.shelf.kept.size).toBeGreaterThan(0);

  await clockRight(l);
  l.chrome.idle = 'active';
  await l.pass(1);
  expect([l.shelf.minutes.size, l.shelf.kept.size]).toEqual([0, 0]);
  expect(l.saved.problems.map((p) => p.what)).toEqual(['A picture was dropped, because the clock was wrong when it was taken.']);
  const now = await day();
  expect(Math.max(...when([...now.minutes.map((m) => m.at), ...now.gaps.map((g) => g.to)]))).toBeLessThanOrEqual(l.time);
  // The one taken just before the clock was changed was true, and arrives.
  expect(now.minutes).toHaveLength(5);

  // Nor when the false time comes round.
  await l.pass(150);
  const { minutes, gaps } = await day();
  expect(minutes).toHaveLength(155);
  expect(gaps.map((g) => g.reason)).toEqual(['no-word']);
});
