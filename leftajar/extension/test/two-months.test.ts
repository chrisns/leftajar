import { randomBytes } from 'node:crypto';
import { appendFileSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, picturePath, type DayView } from '@leftajar/contract';
import { expect, it, onTestFinished, vi } from 'vitest';
import { signs } from '../src/sign.ts';
import { hashPassphrase, openFamily, type Family } from '../../server/src/index.ts';
import { homework, Laptop } from './laptop.ts';

// The real worker and the real server, sixty days on a made-up clock, and no parent.

/** Waiting for the disk to be sure of each picture is most of the time this takes, and it is not what is tested here. */
vi.mock('node:fs/promises', async (original) => {
  const real = await original<typeof import('node:fs/promises')>();
  return { ...real, open: async (...how: Parameters<typeof real.open>) => Object.assign(await real.open(...how), { sync: async () => undefined }) };
});

/** Minutes of use a day, a picture in each. LEFTAJAR_MINUTES=300 is nearer to a real child, and takes minutes to run. */
const aDay = Number(process.env['LEFTAJAR_MINUTES'] ?? 10);
const allowedMs = 600_000;
const passphrase = 'correct horse battery';
const jpeg = (words: string): string => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(words)]).toString('base64');

async function home() {
  const dataDir = mkdtempSync(join(tmpdir(), 'leftajar-two-months-'));
  const passphraseHash = await hashPassphrase(passphrase);
  const pictureKey = randomBytes(32);
  const l = new Laptop();
  l.time = Date.parse('2026-12-08T08:00:00Z');
  l.chrome.capture = async (tab) => jpeg('picture of ' + tab.url);
  l.shrink = async () => jpeg('small');
  const wrong: unknown[] = [];
  let family: Family | null = null;
  const start = async (): Promise<void> => {
    family = await openFamily({
      dataDir, releaseDir: dataDir, parentDir: null, pictureKey, now: () => l.time, onInternalError: (e) => { wrong.push(e); }, onProblem: () => undefined,
      household: { timeZone: 'Europe/London', keptDays: 7, parents: [{ name: 'Alex', passphraseHash }], children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }] },
    });
  };
  const stop = async (): Promise<void> => { await family?.close(); family = null; };
  onTestFinished(async () => { await stop(); rmSync(dataDir, { recursive: true, force: true }); });
  /** What reached home, by the name of the call, and how long each minute sent takes on the made-up clock. */
  const calls = new Map<string, number>();
  let sendMs = 0;
  let firstPicture = '';
  const fetch = async (request: Request): Promise<Response> => {
    if (!family) throw new TypeError('Failed to fetch');
    const call = new URL(request.url).pathname;
    calls.set(call, (calls.get(call) ?? 0) + 1);
    if (call === '/api/sendMinute') {
      l.time += sendMs;
      firstPicture ||= (await request.clone().json() as { windows: { picture: { id: string } }[] }).windows[0]!.picture.id;
    }
    return family.fetch(request);
  };
  Object.assign(l.server, { fetch });

  async function parent() {
    const origin = 'https://home.example';
    const reply = await fetch(new Request(origin + '/api/signIn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Alex', passphrase }) }));
    expect(reply.status).toBe(200);
    const cookie = reply.headers.get('set-cookie')!.split(';')[0]!;
    const call = createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } });
    return { call, picture: async (id: string) => (await fetch(new Request(origin + picturePath(id, 'full'), { headers: { cookie } }))).status };
  }
  /** Days of use, each ending with the lid shut. The server clears up every hour, as it does for real. */
  async function days(count: number, evening: () => void = () => undefined): Promise<void> {
    for (let day = 0; day < count; day += 1) {
      l.chrome.idle = 'active';
      for (let used = 0; used < aDay; used += 60) { await l.pass(Math.min(60, aDay - used)); await family?.cleanUp(); }
      evening();
      l.chrome.idle = 'locked';
      await l.sleep(24 * 60 - aDay);
      await family?.cleanUp();
    }
  }
  await start();
  const { code } = await (await parent()).call('makePairingCode', { childId: 'juniper' });
  l.boot();
  expect(await l.chrome.join({ code })).toEqual({ ok: true });
  await l.worker.settled();
  await l.pass(0.05);
  l.chrome.open(homework);
  return {
    l, wrong, calls, parent, days, start, stop, first: () => firstPicture, slowly: (ms: number) => { sendMs = ms; },
    files: () => readdirSync(join(dataDir, 'pictures')).length,
    size: () => statSync(join(dataDir, 'leftajar.sqlite')).size,
  };
}
/** Every day a parent can open. */
async function everyDay(call: Awaited<ReturnType<Awaited<ReturnType<typeof home>>['parent']>>['call']): Promise<DayView[]> {
  const { days } = await call('day', { childId: 'juniper', localDate: null });
  const views: DayView[] = [];
  for (const localDate of days) views.push(await call('day', { childId: 'juniper', localDate }));
  return views;
}
const minutesIn = (view: DayView): number => view.laptops.flatMap((x) => x.minutes).length;
/** For the notes. */
const note = (...what: unknown[]): void => { if (process.env['LEFTAJAR_NOTES']) appendFileSync(process.env['LEFTAJAR_NOTES'], what.join(' ') + '\n'); };

it('sixty days with nobody looking: a week is held, the disk is level, and nothing needs doing', async () => {
  const h = await home();
  const evenings: { files: number; size: number }[] = [];
  await h.days(60, () => { evenings.push({ files: h.files(), size: h.size() }); });
  note('sixty days:', JSON.stringify(evenings.filter((_, i) => i % 6 === 5)));
  const week = 7 * aDay;
  expect(h.files()).toBe(2 * week); // full and small
  for (const { files } of evenings.slice(8)) expect(Math.abs(files - 2 * week)).toBeLessThanOrEqual(4);
  expect(Math.max(...evenings.slice(8).map((e) => e.size))).toBeLessThan(1.1 * evenings[8]!.size);

  const { call, picture } = await h.parent();
  const views = await everyDay(call);
  expect(views.map((v) => [v.localDate, minutesIn(v)])).toEqual([['2027-02-06', 0],
    ...['2027-02-05', '2027-02-04', '2027-02-03', '2027-02-02', '2027-02-01', '2027-01-31', '2027-01-30'].map((date) => [date, aDay])]);
  expect(minutesIn(await call('day', { childId: 'juniper', localDate: '2027-01-10' }))).toBe(0);
  expect(await picture(h.first())).toBe(404);
  const kept = views[1]!.laptops[0]!.minutes[0]!.windows[0]!;
  expect(kept.pictured && await picture(kept.picture.id)).toBe(200);
  const { laptops } = (await call('overview', {})).children[0]!;
  expect(laptops).toEqual([expect.objectContaining({ waiting: 0, picturesFailing: false, lastHeardAt: new Date(h.l.time).toISOString() })]);
  expect(h.calls.get('/api/pair')).toBe(1);
  expect(h.l.chrome.title).toBe(signs.on);
  expect([h.l.saved.problems, h.wrong]).toEqual([[], []]);
}, allowedMs);

it('home is off from day 5 to day 60: the last week arrives by itself, and nothing needs joining again', async () => {
  const h = await home();
  await h.days(5);
  await h.stop();
  let most = 0;
  await h.days(55, () => { most = Math.max(most, h.l.shelf.minutes.size); });
  const waiting = h.l.shelf.minutes.size;
  expect(waiting).toBe(7 * aDay);
  expect(most).toBeLessThanOrEqual(7 * aDay + 1);
  expect(h.l.chrome.title).toBe(signs.on);

  await h.start();
  h.slowly(500); // half a second to send each one
  h.l.chrome.idle = 'active';
  let took = 0;
  for (; h.l.shelf.minutes.size > 0 && took < 24 * 60; took += 1) await h.l.pass(1);
  expect(took).toBeLessThanOrEqual(Math.ceil(waiting / 100) + 3); // a hundred in each minute, and the new ones
  // A note of each picture lost in the two months goes too, 500 a minute. Until they have, the last week's nights say "No word".
  const gaps = h.l.shelf.kept.size;
  let settled = took;
  for (; h.l.shelf.kept.size > 0 && settled < 24 * 60; settled += 1) await h.l.pass(1);
  note(`home off: ${waiting} pictures waiting, all sent in ${took} minutes at half a second each. ${gaps} notes of gaps were still to go, and took until minute ${settled}`);

  const views = await everyDay((await h.parent()).call);
  expect(views.map((v) => v.localDate)).toHaveLength(8);
  for (const v of views.slice(1, 7)) {
    expect([v.localDate, minutesIn(v)]).toEqual([v.localDate, aDay]);
    expect(new Set(v.laptops[0]!.gaps.map((g) => g.reason)), v.localDate).toEqual(new Set(['not-in-use', 'no-word'])); // out of touch, a shut lid looks like a changed clock
  }
  // The oldest day goes on ageing while the rest are sent.
  expect(minutesIn(views[7]!)).toBeGreaterThanOrEqual(aDay - settled - 1);
  expect(h.calls.get('/api/pair')).toBe(1);
  expect(h.l.saved.problems.map((p) => p.what)).toEqual(['Some pictures waited too long to be sent, so they were dropped.']);
  expect(h.wrong).toEqual([]);
}, allowedMs);
