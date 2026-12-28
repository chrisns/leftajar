import { join } from 'node:path';
import { picturePath } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { all, openDatabase } from '../src/db.ts';
import { hashPassphrase } from '../src/index.ts';
import { beat, failsAs, household, minute, minuteAt, parentPage, passphrase, setUp, shown, start, temporary } from './helpers.ts';

const cookieOf = (reply: Response): string => reply.headers.get('set-cookie') ?? '';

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

test('a new passphrase signs that parent out everywhere, and only that parent', async () => {
  const first = await setUp();
  const [alex, sam] = [await first.parent('Alex'), await first.parent('Sam')];
  await first.close();
  const changed = { ...household, parents: [{ name: 'Alex', passphraseHash: await hashPassphrase('another long phrase') }, household.parents[1]!] };
  const { post } = await setUp({ dataDir: first.dataDir, key: first.key, household: changed });
  expect((await post('overview', {}, { cookie: alex.cookie })).status).toBe(401);
  expect((await post('overview', {}, { cookie: sam.cookie })).status).toBe(200);
});

test('a pairing code works once, for ten minutes, and guessing is slowed down', async () => {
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
  for (let i = 0; i < 30; i++) await expect(join('ZZZZ9999')).rejects.toEqual(failsAs('not-found'));
  const good = await call('makePairingCode', { childId: 'juniper' });
  await expect(join(good.code)).rejects.toEqual(failsAs('too-many'));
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

test('a child cannot reach another child, and cannot tell that a picture exists', async () => {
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

test('every look is written down before it is shown, with no site or title', async () => {
  const { laptop, parent, dataDir } = await setUp();
  const child = await laptop();
  const window = shown();
  window.picture.small = null;
  await child.call('sendMinute', minuteAt(start, [window]));
  const { call, get } = await parent('Sam');
  await call('day', { childId: 'juniper', localDate: null });
  const id = window.picture.id;
  await get(picturePath(id, 'full'));
  expect((await get(picturePath(id, 'small'))).status).toBe(404);
  await child.call('myDay', { localDate: null });
  await child.get(picturePath(id, 'full'));
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const rows = all<{ who: string; did: string; child_id: string; detail: string }>(db, "SELECT who, did, child_id, detail FROM record WHERE did LIKE 'opened-%' ORDER BY seq");
  db.close();
  expect(rows.map((r) => [r.who, r.did, r.child_id, r.detail])).toEqual([
    ['Sam', 'opened-day', 'juniper', '2026-12-08'], ['Sam', 'opened-full', 'juniper', id],
    [child.deviceId, 'opened-day', 'juniper', '2026-12-08'], [child.deviceId, 'opened-full', 'juniper', id],
  ]);
});

test('the overview says when each laptop was last heard from', async () => {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  const { call } = await parent();
  const look = async () => (await call('overview', {})).children[0]!.laptops[0];
  expect(await look()).toEqual({ deviceId: child.deviceId, name: 'Blue laptop', version: '0.1.0', lastHeardAt: null, lastPictureAt: null, waiting: 0, picturesFailing: false });
  await child.call('sendMinute', minuteAt(start - minute));
  await child.call('sendMinute', minuteAt(start - 5 * minute));
  clock.now += minute;
  await child.call('heartbeat', beat({ version: '0.1.1', waiting: 3, picturesFailing: true }));
  expect(await look()).toMatchObject({ version: '0.1.1', waiting: 3, picturesFailing: true, lastHeardAt: new Date(start + minute).toISOString(), lastPictureAt: new Date(start - minute).toISOString() });});

test('the pages are served with the headers they were built with, and nothing beside them', async () => {
  const { origin } = await setUp({ parentDir: parentPage() });
  const page = await fetch(origin + '/');
  expect(await page.text()).toContain('Leftajar');
  expect(page.headers.get('content-security-policy')).toBe("default-src 'none'");
  for (const path of ['/parent.html', '/pages.json', '/nothing', '/update/update.xml', '/leftajar.sqlite']) expect((await fetch(origin + path)).status, path).toBe(404);
  await expect(setUp({ parentDir: temporary() })).rejects.toThrow('pages are not built');
});
