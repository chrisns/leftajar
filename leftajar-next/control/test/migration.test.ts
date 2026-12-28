import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { picturePath, type Input } from '@leftajar-next/contract';
import { expect, test } from 'vitest';
import { openDatabase, secondStep } from '../src/index.ts';
import { all, get, openOldDatabase, transaction } from '../src/v01.ts';
import { beat, checking, day, drafts, failsAs, give, minute, pictured, pixels, setUp, start, temporary } from './helpers.ts';

const tables = ['key_check', 'laptops', 'codes', 'minutes', 'pictures', 'gaps', 'sessions', 'record'];
const dump = (dataDir: string): Record<string, unknown[]> => {
  const db = new DatabaseSync(join(dataDir, 'leftajar.sqlite'), { readOnly: true });
  try { return Object.fromEntries(tables.map((t) => [t, all(db, `SELECT * FROM ${t} ORDER BY 1, 2`)])); } finally { db.close(); }
};

/** Everything 0.1 can hold, put there by 0.1's own server over a socket: 300 minutes, two children, a laptop handed on, a sign-in, a code. */
async function filled() {
  const old = await setUp({ old: true });
  const [alex, blue, red, handed] = [await old.parent(), await old.laptop('juniper', '0.1.0'), await old.laptop('rowan', '0.1.0'), await old.laptop('juniper', '0.1.0')];
  old.clock.now = start + 5 * 60 * minute;
  for (let i = 0; i < 300; i++) {
    await (i % 3 === 0 ? red : blue).call('sendMinute', pictured(start + i * minute, 'https://docs.example/castles', 'Castles', 'held-' + i));
  }
  await blue.call('sendMinute', pictured(start - 2 * day, 'https://atlas.example/', 'Atlas', 'two-days-ago'));
  await handed.call('sendMinute', pictured(start, 'https://a.example/', 'Before', 'before-handing-on'));
  await old.laptop('rowan', '0.1.0', handed.installId);
  await blue.call('sendGaps', { gaps: (['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room'] as const).map((reason, i) =>
    ({ id: 'gap-' + i, from: new Date(start - (i + 2) * 10 * minute).toISOString(), to: new Date(start - (i + 1) * 10 * minute).toISOString(), reason })) });
  await blue.call('heartbeat', { ...beat('0.1.0'), waiting: 4, picturesFailing: true });
  const { code } = await alex.call('makePairingCode', { childId: 'juniper' });
  const seen = async (from: typeof old | Awaited<ReturnType<typeof setUp>>) => ({
    overview: await from.withCookie(alex.cookie).call('overview', {}),
    days: await Promise.all(['juniper', 'rowan'].flatMap((childId) => ['2026-12-08', '2026-12-06'].map((localDate) => from.withCookie(alex.cookie).call('day', { childId, localDate })))),
    mine: await from.as(blue.token)('myDay', { localDate: null }),
  });
  const before = await seen(old);
  const at = old.clock.now;
  await old.close();
  return { ...old, at, alex, blue, red, handed, code, seen, before };
}

test('a full 0.1 database opens as 0.2 with every row as it was, and everybody carries on', async () => {
  const old = await filled();
  const rows = dump(old.dataDir);
  expect(tables.map((t) => rows[t]!.length > 0)).toEqual(tables.map(() => true));
  expect([rows['minutes']!.length, rows['pictures']!.length, rows['laptops']!.length]).toEqual([302, 302, 4]);
  openDatabase(join(old.dataDir, 'leftajar.sqlite')).close();
  expect(dump(old.dataDir)).toEqual(rows);

  const now = await setUp({ dataDir: old.dataDir, key: old.key, at: old.at });
  const db = openDatabase(join(old.dataDir, 'leftajar.sqlite'));
  expect(get(db, 'PRAGMA user_version')).toEqual({ user_version: 2 });
  expect([get(db, 'PRAGMA integrity_check'), all(db, 'PRAGMA foreign_key_check')]).toEqual([{ integrity_check: 'ok' }, []]);
  // Both ways of opening it must promise the same.
  expect([get(db, 'PRAGMA secure_delete'), get(db, 'PRAGMA foreign_keys'), get(db, 'PRAGMA synchronous')]).toEqual([{ secure_delete: 1 }, { foreign_keys: 1 }, { synchronous: 2 }]);
  db.close();
  expect(await old.seen(now)).toEqual(old.before); // The same cookie and token, and the same laptops, days, pictures and gaps.
  for (const id of ['held-1', 'held-299', 'two-days-ago', 'before-handing-on']) {
    const reply = await now.withCookie(old.alex.cookie).get(picturePath(id, 'full'));
    expect(Buffer.from(await reply.arrayBuffer()).equals(pixels('PIXELWORDS ')), id).toBe(true);
  }
  await expect(now.as(old.handed.token)('heartbeat', beat('0.1.0'))).rejects.toEqual(failsAs('unauthorised'));
  expect((await now.as(null)('pair', { code: old.code, installId: 'new', laptopName: 'Green laptop', version: '0.1.0' })).childName).toBe('Juniper');

  // Nothing is timed until a parent saves rules. Then the same laptop, updated, obeys.
  const alex = now.withCookie(old.alex.cookie);
  expect((await alex.call('control', {})).children[0]).toMatchObject({ rules: [], orders: [], asks: [], unseenFlags: [], used: { funSeconds: 0, trustSeconds: 0 } });
  const blue = now.as(old.blue.token);
  await blue('heartbeat', beat());
  expect(await blue('checkIn', checking({ rulesVersion: 0 }))).toMatchObject({ rulesVersion: 0, orders: [] });
  await alex.call('saveRules', { childId: 'juniper', basedOn: 0, from: 'today', draft: drafts.juniper });
  await alex.call('press', { childId: 'juniper', id: 'order-1', press: give(15) });
  expect((await blue('checkIn', checking({ rulesVersion: 0 }))).orders).toHaveLength(1);
});

test('0.1\'s own messages, unedited, are taken by a migrated server', async () => {
  const old = await filled();
  const now = await setUp({ dataDir: old.dataDir, key: old.key, at: old.at });
  const { laptopSends } = JSON.parse(readFileSync(new URL('../../../leftajar/contract/test/wire/0.1.0.json', import.meta.url), 'utf8')) as { laptopSends: Record<string, unknown> };
  for (const name of ['heartbeat', 'sendGaps', 'myDay', 'sendMinute'] as const) {
    const reply = await now.post(name, laptopSends[name], { authorization: 'Bearer ' + old.blue.token });
    // The sample's own ids are new here, so all of them succeed.
    expect([name, reply.status]).toEqual([name, 200]);
  }
});

test('old pictures still go on their day after the change, and take their words with them', async () => {
  const old = await filled();
  const now = await setUp({ dataDir: old.dataDir, key: old.key, at: old.at });
  const words: Input<'sendPageWords'> = { pages: [{ pictureId: 'held-1', comments: { state: 'shut' }, chat: { state: 'shut' } }] };
  await now.as(old.blue.token)('sendPageWords', words);
  now.clock.now = start + 8 * day;
  await now.family.cleanUp();
  const db = openDatabase(join(old.dataDir, 'leftajar.sqlite'));
  for (const table of ['pictures', 'minutes', 'gaps', 'page_words']) expect(all(db, `SELECT * FROM ${table}`), table).toEqual([]);
  db.close();
});

test('if the change fails half way nothing has changed, and 0.1 can still open it', async () => {
  const path = join(temporary(), 'leftajar.sqlite');
  openOldDatabase(path).close();
  const spoilt = new DatabaseSync(path);
  spoilt.exec('CREATE TABLE family_words (x INTEGER)'); // The last table our step makes.
  spoilt.close();
  expect(() => openDatabase(path)).toThrow('family_words');
  const db = openOldDatabase(path);
  expect(all<{ name: string }>(db, "SELECT name FROM sqlite_master WHERE type = 'table'").map((t) => t.name)).not.toContain('rules');
  expect(get(db, 'PRAGMA user_version')).toEqual({ user_version: 1 });
  db.close();
});

test('there is no way back: 0.1 refuses a changed database, and so do we one from the future', () => {
  const directory = temporary();
  const path = join(directory, 'leftajar.sqlite');
  openDatabase(path).close(); // A new one, from nothing.
  expect(() => openOldDatabase(path)).toThrow('version 2');
  const admin = new URL('../../../leftajar/server/src/admin.ts', import.meta.url).pathname;
  expect(spawnSync(process.execPath, [admin, 'laptops'], { env: { PATH: process.env['PATH'], LEFTAJAR_DATA_DIR: directory }, encoding: 'utf8' }).stderr).toContain('version 2');
  const db = new DatabaseSync(path);
  db.exec('PRAGMA user_version = 3');
  db.close();
  expect(() => openDatabase(path)).toThrow('version 3');
});

test('as the second step in 0.1\'s list it makes the same database', () => {
  const ways = [(path: string) => openDatabase(path), (path: string) => { const db = openOldDatabase(path); transaction(db, () => { db.exec(secondStep); }); return db; }];
  const [one, two] = ways.map((way) => { const db = way(join(temporary(), 'leftajar.sqlite')); const made = all(db, 'SELECT type, name, sql FROM sqlite_master ORDER BY name'); db.close(); return made; });
  expect(one).toEqual(two);
});
