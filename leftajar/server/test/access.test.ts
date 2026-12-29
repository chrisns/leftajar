import { join } from 'node:path';
import { picturePath } from '@leftajar/contract';
import { expect, onTestFinished, test } from 'vitest';
import { all, openDatabase } from '../src/db.ts';
import { hashPassphrase } from '../src/index.ts';
import { beat, day, failsAs, gap, household, minute, minuteAt, parentPage, passphrase, setUp, shown, start, temporary } from './helpers.ts';

const cookieOf = (reply: Response): string => reply.headers.getSetCookie()[0] ?? '';

test('a parent signs in and out, and the cookie is locked down', async () => {
  const { post, origin } = await setUp();
  const reply = await post('signIn', { name: 'alex', passphrase });
  expect(await reply.json()).toEqual({ name: 'Alex' });
  expect(cookieOf(reply)).toMatch(/^__Host-leftajar=[\w-]{43}; Path=\/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict$/);
  const cookie = cookieOf(reply).split(';')[0]!;
  expect((await post('overview', {}, { cookie })).status).toBe(200);
  expect(cookieOf(await post('signOut', {}, { cookie }))).toContain('Max-Age=0');
  expect((await post('overview', {}, { cookie })).status).toBe(401);
  expect((await fetch(origin + '/api/overview', { method: 'POST', body: '{}', headers: { cookie } })).status).toBe(400);
});

test('a sign-in ends thirty days after it began, whatever the browser still sends', async () => {
  const { parent, post, clock } = await setUp();
  const { cookie } = await parent();
  clock.now = start + 30 * day - 1;
  expect((await post('overview', {}, { cookie })).status).toBe(200);
  clock.now += 1; // and being used a moment ago has not made it last longer
  expect((await post('overview', {}, { cookie })).status).toBe(401);
});

test('the overview says which parent is signed in', async () => {
  const { parent } = await setUp();
  const [alex, sam] = [await parent('Alex'), await parent('Sam')];
  expect([(await alex.call('overview', {})).you, (await sam.call('overview', {})).you]).toEqual(['Alex', 'Sam']);
});

test('ten wrong passphrases, even at once, then a wait; the other parent is not locked out', async () => {
  const { post, clock } = await setUp();
  const wrong = await Promise.all(Array.from({ length: 14 }, () => post('signIn', { name: 'Alex', passphrase: 'wrong' }).then((r) => r.status)));
  expect(wrong.sort()).toEqual([...Array(10).fill(401), ...Array(4).fill(429)]);
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(429);
  expect((await post('signIn', { name: 'Nobody', passphrase })).status).toBe(401);
  expect((await post('signIn', { name: 'Sam', passphrase })).status).toBe(200);
  clock.now += 11 * minute;
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(200);
});

test('a stranger cannot tell which names are parents', { timeout: 60_000 }, async () => {
  const { post } = await setUp();
  const tries = async (name: string): Promise<number[]> => {
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) statuses.push((await post('signIn', { name, passphrase: 'wrong wrong wrong' })).status);
    return statuses;
  };
  // Made-up names must not share a limit: once ten were used up, the next would answer differently from a parent's.
  for (let i = 0; i < 10; i++) await post('signIn', { name: 'nobody' + i, passphrase: 'wrong wrong wrong' });
  const [real, madeUp] = [await tries('Alex'), await tries('Zed')];
  expect(madeUp).toEqual(real);
  expect((await post('signIn', { name: 'aLEX', passphrase: 'wrong wrong wrong' })).status).toBe(429);
});

test('a stranger cannot lock out a parent on a browser they have used before', { timeout: 60_000 }, async () => {
  const { post } = await setUp();
  const first = await post('signIn', { name: 'Alex', passphrase });
  const known = first.headers.getSetCookie()[1]!;
  expect(known).toMatch(/^__Host-leftajar-known=[\w-]+; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Strict$/);
  const cookie = known.split(';')[0]!;
  for (let i = 0; i < 11; i++) await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' });
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(429); // a browser nobody has seen
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie })).status).toBe(200);
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: cookie.slice(0, -3) + 'AAA' })).status).toBe(429);
  // It lets nobody in by itself, helps with no other name, and has a limit too.
  expect((await post('overview', {}, { cookie })).status).toBe(401);
  for (let i = 0; i < 11; i++) await post('signIn', { name: 'Sam', passphrase: 'wrong wrong wrong' });
  expect((await post('signIn', { name: 'Sam', passphrase }, { cookie })).status).toBe(429);
  const wrong: number[] = [];
  for (let i = 0; i < 11; i++) wrong.push((await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' }, { cookie })).status);
  expect(wrong).toEqual([...Array(10).fill(401), 429]);
});

test('a new passphrase signs that parent out everywhere, and only that parent', async () => {
  const first = await setUp();
  const [alex, sam] = [await first.parent('Alex'), await first.parent('Sam')];
  await first.close();
  const changed = { ...household, parents: [{ name: 'Alex', passphraseHash: await hashPassphrase('another long phrase') }, household.parents[1]!] };
  const { post } = await setUp({ dataDir: first.dataDir, key: first.key, household: changed });
  expect((await post('overview', {}, { cookie: alex.cookie })).status).toBe(401);
  expect((await post('overview', {}, { cookie: sam.cookie })).status).toBe(200);
});

test('a pairing code works once, for ten minutes, and wrong ones from a stranger do not get in its way', async () => {
  const { parent, as, clock } = await setUp();
  const { call } = await parent();
  const join = (code: string) => as(null)('pair', { code, installId: 'install-1', laptopName: 'Blue laptop', version: '0.1.0' });
  await expect(call('makePairingCode', { childId: 'nobody' })).rejects.toEqual(failsAs('not-found'));
  const { code, expiresAt } = await call('makePairingCode', { childId: 'juniper' });
  expect(Date.parse(expiresAt) - clock.now).toBe(10 * minute);
  expect(await join(code)).toMatchObject({ childName: 'Juniper', keptDays: 7 });
  await expect(join(code)).rejects.toEqual(failsAs('not-found'));
  const late = await call('makePairingCode', { childId: 'juniper' });
  clock.now += 10 * minute;
  await expect(join(late.code)).rejects.toEqual(failsAs('not-found'));
  clock.now += 11 * minute;
  for (let i = 0; i < 40; i++) await expect(join('ZZZZ9999')).rejects.toEqual(failsAs('not-found'));
  const good = await call('makePairingCode', { childId: 'juniper' });
  expect(await join(good.code)).toMatchObject({ childId: 'juniper', serverTime: new Date(clock.now).toISOString(), timeZone: 'Europe/London' });
});

test('two parents making codes at once: the newer one for a child works, the older does not, and the other child is not touched', async () => {
  const { parent, as } = await setUp();
  const [alex, sam] = [await parent('Alex'), await parent('Sam')];
  const older = await alex.call('makePairingCode', { childId: 'juniper' });
  const rowans = await alex.call('makePairingCode', { childId: 'rowan' });
  const newer = await sam.call('makePairingCode', { childId: 'juniper' });
  const join = (code: string) => as(null)('pair', { code, installId: 'install-' + code, laptopName: 'Blue laptop', version: '0.1.0' });
  await expect(join(older.code)).rejects.toEqual(failsAs('not-found'));
  expect(await join(newer.code)).toMatchObject({ childId: 'juniper' }); // trying the older one did not use it up
  expect(await join(rowans.code)).toMatchObject({ childId: 'rowan' });
});

test('pairing again keeps one laptop and stops the old token; handing it to another child keeps the days apart', async () => {
  const { laptop, parent } = await setUp();
  const first = await laptop('juniper', 'install-1');
  await first.call('sendMinute', minuteAt(start));
  const again = await laptop('juniper', 'install-1');
  expect(again.deviceId).toBe(first.deviceId);
  await expect(first.call('heartbeat', beat())).rejects.toEqual(failsAs('unauthorised'));
  const handed = await laptop('rowan', 'install-1');
  await expect(again.call('heartbeat', beat())).rejects.toEqual(failsAs('unauthorised'));
  expect((await handed.call('myDay', { localDate: null })).laptops[0]!.minutes).toEqual([]);
  const { call } = await parent();
  expect((await call('overview', {})).children.map((c) => c.laptops.length)).toEqual([0, 1]);
  expect((await call('day', { childId: 'juniper', localDate: null })).laptops[0]!.minutes).toHaveLength(1);
});

test('a parent cuts off a lost or stolen laptop: it can send and see nothing, and nothing else changes', async () => {
  const { laptop, parent, clock, dataDir } = await setUp();
  const lost = await laptop('juniper', 'install-lost');
  const kept = await laptop('juniper', 'install-kept');
  const window = shown();
  await lost.call('sendMinute', minuteAt(start, [window]));
  const { call, get } = await parent('Sam');
  await expect(kept.call('removeLaptop', { deviceId: lost.deviceId })).rejects.toEqual(failsAs('forbidden'));
  clock.now += minute;
  await call('removeLaptop', { deviceId: lost.deviceId });

  for (const refused of [
    lost.call('heartbeat', beat()), lost.call('sendMinute', minuteAt(start + minute)), lost.call('sendGaps', { gaps: [gap(start - minute, start)] }), lost.call('myDay', { localDate: null }),
  ]) await expect(refused).rejects.toEqual(failsAs('unauthorised'));
  expect((await lost.get(picturePath(window.picture.id, 'full'))).status).toBe(401);
  await kept.call('heartbeat', beat());
  expect((await call('overview', {})).children[0]!.laptops.map((l) => l.deviceId)).toEqual([kept.deviceId]);

  // Its pictures stay, and its silence from then on is not "no word".
  clock.now += 60 * minute;
  const day = (await call('day', { childId: 'juniper', localDate: null })).laptops.find((l) => l.deviceId === lost.deviceId)!;
  expect(day.minutes).toHaveLength(1);
  expect(day.gaps.filter((g) => Date.parse(g.to) > start + minute)).toEqual([]);
  expect((await get(picturePath(window.picture.id, 'full'))).status).toBe(200);

  // Twice is refused and written down once.
  await expect(call('removeLaptop', { deviceId: lost.deviceId })).rejects.toEqual(failsAs('not-found'));
  await expect(call('removeLaptop', { deviceId: 'never-was' })).rejects.toEqual(failsAs('not-found'));
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const rows = all<{ who_kind: string; who: string; child_id: string; detail: string }>(db, "SELECT who_kind, who, child_id, detail FROM record WHERE did = 'removed-laptop'");
  db.close();
  expect(rows.map((r) => [r.who_kind, r.who, r.child_id, r.detail])).toEqual([['parent', 'Sam', 'juniper', lost.deviceId]]);

  const back = await laptop('juniper', 'install-lost'); // Found again: only a new code brings it back.
  expect(back.deviceId).toBe(lost.deviceId);
  await back.call('heartbeat', beat());
  await expect(lost.call('heartbeat', beat())).rejects.toEqual(failsAs('unauthorised'));
});

test('a child cannot reach a brother or sister, and cannot tell that a picture exists', async () => {
  const { laptop, origin } = await setUp();
  const [mine, theirs] = [await laptop('juniper'), await laptop('rowan')];
  const secret = shown();
  await theirs.call('sendMinute', minuteAt(start, [secret]));
  const refused = await mine.get(picturePath(secret.picture.id, 'full'));
  const missing = await mine.get(picturePath('never-was', 'full'));
  expect([refused.status, await refused.text()]).toEqual([missing.status, await missing.text()]);
  expect(refused.status).toBe(404);
  expect((await mine.call('myDay', { localDate: null })).childName).toBe('Juniper');
  await expect(mine.call('day', { childId: 'rowan', localDate: null })).rejects.toEqual(failsAs('forbidden'));
  await expect(mine.call('makePairingCode', { childId: 'rowan' })).rejects.toEqual(failsAs('forbidden'));
  expect((await fetch(origin + picturePath(secret.picture.id, 'full'))).status).toBe(401);
});

test("a parent's look is one line for the day, never which picture. A child's own looks are never written down", async () => {
  const { laptop, parent, dataDir } = await setUp();
  const child = await laptop();
  const window = shown();
  window.picture.small = null;
  await child.call('sendMinute', minuteAt(start, [window]));
  const { call, get } = await parent('Sam');
  await call('day', { childId: 'juniper', localDate: null });
  const id = window.picture.id;
  await get(picturePath(id, 'full'));
  await get(picturePath(id, 'full'));
  expect((await get(picturePath(id, 'small'))).status).toBe(404);
  await child.call('myDay', { localDate: null });
  await child.get(picturePath(id, 'full'));
  expect((await (await parent('Alex')).get(picturePath(id, 'full'))).status).toBe(200); // By its link alone.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const rows = all<{ who: string; did: string; child_id: string; detail: string }>(db, "SELECT who, did, child_id, detail FROM record WHERE did LIKE 'opened-%' ORDER BY seq");
  db.close();
  expect(rows.map((r) => [r.who, r.did, r.child_id, r.detail])).toEqual([
    ['Sam', 'opened-day', 'juniper', '2026-12-08'], ['Alex', 'opened-day', 'juniper', '2026-12-08'],
  ]);
});

test('a page left open writes one line an hour, for each parent and each day', async () => {
  const { laptop, parent, dataDir, clock } = await setUp();
  const child = await laptop();
  const [sam, alex] = [await parent('Sam'), await parent('Alex')];
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  const lines = () => all<{ who: string; child_id: string; detail: string }>(db, "SELECT who, child_id, detail FROM record WHERE did = 'opened-day' ORDER BY seq").map((r) => [r.who, r.child_id, r.detail]);
  const look = (childId = 'juniper', localDate: string | null = null) => sam.call('day', { childId, localDate });

  const samToday = ['Sam', 'juniper', '2026-12-08'];
  for (let i = 0; i < 60; i++) { await look(); clock.now += minute; }
  expect(lines()).toEqual([samToday]);
  await look(); // An hour after the line, not after the last look.
  expect(lines()).toEqual([samToday, samToday]);

  await alex.call('day', { childId: 'juniper', localDate: null });
  await child.call('myDay', { localDate: null });
  await child.call('myDay', { localDate: null });
  await look('rowan');
  await look('juniper', '2026-12-07');
  await look('juniper', '2026-12-08'); // Today by its date is the same look.
  expect(lines().slice(2)).toEqual([
    ['Alex', 'juniper', '2026-12-08'], ['Sam', 'rowan', '2026-12-08'], ['Sam', 'juniper', '2026-12-07'],
  ]);

  clock.now -= 30 * minute; // A clock put back must not hide a look.
  await look();
  expect(lines().slice(5)).toEqual([samToday]);
});

test('a day that cannot be written down is not shown, and the next try is still written', async () => {
  const { parent, dataDir, onInternalError } = await setUp();
  const { call } = await parent('Sam');
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  db.exec("CREATE TRIGGER full BEFORE INSERT ON record BEGIN SELECT RAISE(ABORT, 'full'); END");
  await expect(call('day', { childId: 'juniper', localDate: null })).rejects.toThrow();
  expect(onInternalError).toHaveBeenCalledTimes(1);
  onInternalError.mockClear();
  db.exec('DROP TRIGGER full');
  await call('day', { childId: 'juniper', localDate: null });
  expect(all(db, "SELECT seq FROM record WHERE did = 'opened-day'")).toHaveLength(1);
});

test('if a look cannot be written down a parent gets no picture, and the child still gets their own', async () => {
  const { laptop, parent, clock, origin, dataDir, onInternalError } = await setUp();
  const child = await laptop();
  const { cookie: other } = await parent('Alex');
  const window = shown();
  const { id, small } = window.picture;
  await child.call('sendMinute', minuteAt(start, [window]));
  const sam = await parent('Sam');
  for (const who of [sam, child]) expect(Buffer.from(await (await who.get(picturePath(id, 'small'))).arrayBuffer()).toString('base64')).toBe(small);
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  try {
    expect(all(db, "SELECT who, detail FROM record WHERE did LIKE 'opened-%'")).toEqual([{ who: 'Sam', detail: '2026-12-08' }]);
    db.exec("CREATE TRIGGER cannot_write BEFORE INSERT ON record BEGIN SELECT RAISE(ABORT, 'cannot write it down'); END");
  } finally { db.close(); }
  expect((await child.call('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);
  const alex = await fetch(origin + picturePath(id, 'small'), { headers: { cookie: other } });
  expect(alex.status).toBe(500);
  for (const size of ['small', 'full'] as const) {
    expect((await child.get(picturePath(id, size))).status, size).toBe(200);
    expect((await sam.get(picturePath(id, size))).status, size).toBe(200); // The line for this hour is there.
    clock.now += 61 * minute;
    const refused = await sam.get(picturePath(id, size));
    expect(refused.status, size).toBe(500);
    expect(await refused.json(), size).toEqual({ error: { code: 'internal', message: 'Something went wrong' } });
    clock.now -= 61 * minute;
  }
  expect(onInternalError.mock.calls.map(([error]) => (error as Error).message)).toEqual(Array(3).fill('cannot write it down'));
  onInternalError.mockClear(); // Meant to happen.
});

test('the overview says when each laptop was last heard from', async () => {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  const look = async () => (await call('overview', {})).children[0]!.laptops[0];
  expect(await look()).toEqual({ deviceId: child.deviceId, name: 'Blue laptop', joinedAt: new Date(start).toISOString(), version: '0.1.0', lastHeardAt: null, lastPictureAt: null, waiting: 0, picturesFailing: false });
  await child.call('sendMinute', minuteAt(start - minute));
  await child.call('sendMinute', minuteAt(start - 5 * minute));
  clock.now += minute;
  await child.call('heartbeat', beat({ version: '0.1.1', waiting: 3, picturesFailing: true }));
  expect(await look()).toMatchObject({ version: '0.1.1', waiting: 3, picturesFailing: true, lastHeardAt: new Date(start + minute).toISOString(), lastPictureAt: new Date(start - minute).toISOString() });});

test('the overview says when each laptop first joined, so one that nobody remembers stands out', async () => {
  const { laptop, parent, clock } = await setUp();
  const first = await laptop('juniper', 'install-1');
  clock.now += 3 * minute;
  const later = await laptop('juniper', 'install-2');
  clock.now += minute;
  await laptop('juniper', 'install-1'); // Joined again: still the time it first did.
  const { call } = await parent();
  const joined = (await call('overview', {})).children[0]!.laptops.map((l) => [l.deviceId, l.joinedAt]);
  expect(joined).toEqual([[first.deviceId, new Date(start).toISOString()], [later.deviceId, new Date(start + 3 * minute).toISOString()]]);
});

test('the pages are served with the headers they were built with, and nothing beside them', async () => {
  const { origin } = await setUp({ parentDir: parentPage() });
  const page = await fetch(origin + '/');
  expect(await page.text()).toContain('Leftajar');
  expect(page.headers.get('content-security-policy')).toBe("default-src 'none'");
  for (const path of ['/parent.html', '/pages.json', '/nothing', '/update/update.xml', '/leftajar.sqlite']) expect((await fetch(origin + path)).status, path).toBe(404);
  await expect(setUp({ parentDir: temporary() })).rejects.toThrow('pages are not built');
});

test('the overview says which Chrome each laptop runs, and when that one was first seen', async () => {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  const chrome = async () => (await call('overview', {})).children[0]!.laptops[0]!.chrome;
  const at = (minutes: number): string => new Date(start + minutes * minute).toISOString();
  const hear = async (minutes: number, more: object) => { clock.now = start + minutes * minute; await child.call('heartbeat', beat(more)); return chrome(); };
  expect(await hear(1, {})).toBeUndefined();
  expect(await hear(2, { chrome: '158' })).toEqual({ version: '158', firstSeen: at(2) });
  expect(await hear(3, { chrome: '158' })).toEqual({ version: '158', firstSeen: at(2) });
  expect(await hear(4, {})).toEqual({ version: '158', firstSeen: at(2) }); // An older Leftajar after an undo does not say.
  expect(await hear(5, { chrome: '160' })).toEqual({ version: '160', firstSeen: at(5) });
});

test('a database from before that is brought up to date, with everything in it', async () => {
  const { laptop, close, dataDir } = await setUp();
  const child = await laptop();
  await close();
  const path = join(dataDir, 'leftajar.sqlite');
  const old = openDatabase(path);
  const first = ['key_check', 'laptops', 'codes', 'minutes', 'pictures', 'gaps', 'sessions', 'record'];
  old.exec('PRAGMA foreign_keys = OFF');
  for (const { name } of all<{ name: string }>(old, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'")) if (!first.includes(name)) old.exec('DROP TABLE ' + name);
  old.exec('ALTER TABLE laptops DROP COLUMN chrome; ALTER TABLE laptops DROP COLUMN chrome_since; ALTER TABLE laptops DROP COLUMN watches_calls; PRAGMA user_version = 1');
  old.close();
  const db = openDatabase(path);
  expect(all(db, 'SELECT id, name, chrome, chrome_since FROM laptops')).toEqual([{ id: child.deviceId, name: 'Blue laptop', chrome: null, chrome_since: null }]);
  db.close();
});

test("a page on another address cannot use a parent's sign-in, nor put a look in the record", async () => {
  const { laptop, parent, family, dataDir } = await setUp();
  const window = shown();
  await (await laptop()).call('sendMinute', minuteAt(start, [window]));
  const { cookie } = await parent('Alex');
  const from = async (site: string | null) => (await family.fetch(new Request('http://server.test' + picturePath(window.picture.id, 'full'), { headers: { cookie, ...(site && { 'sec-fetch-site': site }) } }))).status;
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  const looks = () => all(db, "SELECT seq FROM record WHERE did LIKE 'opened-%'").length;
  for (const site of ['same-site', 'cross-site']) expect(await from(site), site).toBe(401);
  expect(looks()).toBe(0);
  for (const site of ['same-origin', 'none', null]) expect(await from(site), String(site)).toBe(200);
  expect(looks()).toBe(1);
});

test("a picture of a child taken out of the household file does not open by its link, until they are put back", async () => {
  const first = await setUp();
  const window = shown();
  await (await first.laptop('rowan')).call('sendMinute', minuteAt(start, [window]));
  const path = picturePath(window.picture.id, 'full');
  await first.close();
  const without = await setUp({ dataDir: first.dataDir, key: first.key, household: { ...household, children: household.children.slice(0, 1) } });
  const sam = await without.parent('Sam');
  expect((await sam.get(path)).status).toBe(404);
  await without.close();
  const again = await setUp({ dataDir: first.dataDir, key: first.key });
  expect((await (await again.parent('Sam')).get(path)).status).toBe(200);
});

test('a sign-in that has ended stays ended when the old passphrase, or the parent, is put back', async () => {
  for (const parents of [[{ name: 'Alex', passphraseHash: await hashPassphrase('another long phrase') }, household.parents[1]!], [household.parents[1]!]]) {
    const first = await setUp();
    const [alex, sam] = [await first.parent('Alex'), await first.parent('Sam')];
    await first.close();
    await (await setUp({ dataDir: first.dataDir, key: first.key, household: { ...household, parents } })).close();
    const { post } = await setUp({ dataDir: first.dataDir, key: first.key });
    expect((await post('overview', {}, { cookie: alex.cookie })).status).toBe(401);
    expect((await post('overview', {}, { cookie: sam.cookie })).status).toBe(200);
  }
});

test('signing in ends whoever was signed in on that browser, and a wrong try ends nothing', async () => {
  const { parent, post } = await setUp();
  const { cookie } = await parent('Alex');
  const elsewhere = await parent('Alex');
  expect((await post('signIn', { name: 'Sam', passphrase: 'wrong wrong wrong' }, { cookie })).status).toBe(401);
  expect((await post('overview', {}, { cookie })).status).toBe(200);
  expect((await post('signIn', { name: 'Sam', passphrase }, { cookie })).status).toBe(200);
  expect((await post('overview', {}, { cookie })).status).toBe(401);
  expect((await post('overview', {}, { cookie: elsewhere.cookie })).status).toBe(200);
});

test('a try refused because home is busy is not counted', async () => {
  const { post } = await setUp();
  const crowd = Array.from({ length: 50 }, (_, i) => post('signIn', { name: 'nobody' + i, passphrase: 'wrong wrong wrong' }).then((r) => r.status));
  await new Promise((resolve) => setTimeout(resolve, 100)); // Not one more than fifty can wait, and each takes a tenth of a second.
  const busy = await Promise.all(Array.from({ length: 70 }, () => post('signIn', { name: 'Sam', passphrase }).then(async (r) => [r.status, ((await r.json()) as { error?: { message: string } }).error?.message])));
  expect(busy.filter(([, said]) => String(said).startsWith('Too many people')).length).toBeGreaterThan(20);
  expect((await Promise.all(crowd)).every((status) => status === 401)).toBe(true);
  expect((await post('signIn', { name: 'Sam', passphrase })).status).toBe(200);
}, 60_000);

test("a wait is no longer than ten minutes when home's clock is put right", async () => {
  const { post, clock } = await setUp();
  for (let i = 0; i < 10; i++) await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' });
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(429);
  clock.now -= 60 * minute;
  expect((await post('signIn', { name: 'Alex', passphrase })).status).toBe(200);
});

test('a used browser has one count however its memory is spelt, and another used browser has its own', async () => {
  const { post } = await setUp();
  const used = async () => (await post('signIn', { name: 'Alex', passphrase })).headers.getSetCookie()[1]!.split(';')[0]!;
  const [phone, tablet] = [await used(), await used()];
  // One letter too many is not a whole byte, so it is dropped: another spelling of the very same bytes.
  const respelt = phone + 'A';
  const bytes = (text: string) => Buffer.from(text.split('=')[1]!, 'base64url').toString('hex');
  expect(bytes(respelt)).toBe(bytes(phone));
  for (let i = 0; i < 10; i++) await post('signIn', { name: 'Alex', passphrase: 'wrong wrong wrong' }, { cookie: phone });
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: phone })).status).toBe(429);
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: respelt })).status).toBe(429);
  expect((await post('signIn', { name: 'Alex', passphrase }, { cookie: tablet })).status).toBe(200);
});
