import { execFileSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { open as openFile, type FileHandle } from 'node:fs/promises';
import { join } from 'node:path';
import { picturePath, type DayView } from '@leftajar/contract';
import { expect, onTestFinished, test, vi } from 'vitest';
import { all, get, openDatabase, type Db } from '../src/db.ts';
import { allLocks, deleteLocked, lockPictures } from '../src/locks.ts';
import { forget } from '../src/forget.ts';
import { createSeal } from '../src/seal.ts';
import { day, everything, failsAs, gap, household, minute, minuteAt, pictureFiles, pixels, setUp, shown, start, temporary } from './helpers.ts';

const note = 'Unkind words in the castles document. School told.';
const castles = 'https://docs.example/castles';
type Home = Awaited<ReturnType<typeof setUp>>;
const look = (home: Home): Db => { const db = openDatabase(join(home.dataDir, 'leftajar.sqlite')); onTestFinished(() => { db.close(); }); return db; };
const times = (view: DayView): string[] => view.laptops.flatMap((l) => l.minutes).map((m) => m.at.slice(11, 16));
const idsIn = (view: DayView): string[] => view.laptops.flatMap((l) => l.minutes).flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.picture.id] : []));
/** A picture a minute from 16:40 to 17:10, all of one page unless told otherwise. Gives the id of each. */
async function halfAnHour(home: Home, page: (offset: number) => [string, string] = () => [castles, 'Castles']) {
  const child = await home.laptop();
  home.clock.now = start + 10 * minute;
  const ids = new Map<number, string>();
  for (let offset = -20; offset <= 10; offset += 1) {
    const window = shown(...page(offset));
    ids.set(offset, window.picture.id);
    await child.call('sendMinute', minuteAt(start + offset * minute, [window]));
  }
  return { child, id: (offset: number): string => ids.get(offset)! };
}
/** null is the server's own choice, two weeks. */
const keep = (pictureId: string, reviewOn: string | null = null) => ({ keepId: randomUUID(), pictureId, note, reviewOn });
const lockedFiles = (home: Home): string[] => { const folder = join(home.dataDir, 'locked'); return existsSync(folder) ? readdirSync(folder) : []; };
const police = { who: 'PC Example', reference: 'CAD 123', date: '2026-12-08' };
/** What admin.mjs works with. */
const atTheServer = (home: Home) => ({ db: look(home), now: () => home.clock.now, pictureDir: join(home.dataDir, 'pictures') });

test('Keep this holds ten minutes before to five after, past the seven days, and everything else still goes on time', async () => {
  const home = await setUp();
  const { child, id } = await halfAnHour(home);
  const { call, get: open } = await home.parent();
  const kept = await call('keepPicture', keep(id(0)));
  expect(kept).toMatchObject({ by: 'Alex', note, pictures: 16, reviewOn: '2026-12-22', goesOn: '2026-12-29', keptAt: '2026-12-08T17:10:00.000Z', from: '2026-12-08T16:50:00.000Z', to: '2026-12-08T17:05:00.000Z' });

  home.clock.now = start + 7 * day + 10 * minute; // The last ordinary one is exactly seven days old.
  // Hidden before any clean-up, but not the kept ones.
  for (const size of ['full', 'small'] as const) {
    expect(await Promise.all([-20, -11, -10, 0, 5, 6, 10].map(async (offset) => (await open(picturePath(id(offset), size))).status))).toEqual([404, 404, 200, 200, 200, 404, 404]);
  }
  await home.family.cleanUp();
  expect(pictureFiles(home.dataDir)).toHaveLength(32);
  const db = look(home);
  expect(all(db, 'SELECT id FROM minutes')).toHaveLength(16);
  // Found by the parent and the child alike, on its own day.
  const seen = await call('day', { childId: 'juniper', localDate: '2026-12-08' });
  expect(await child.call('myDay', { localDate: '2026-12-08' })).toEqual(seen);
  expect([times(seen)[0], times(seen).at(-1), times(seen).length]).toEqual(['16:50', '17:05', 16]);
  expect(seen.days.at(-1)).toBe('2026-12-08');
  home.clock.now += day;
  const older = await call('day', { childId: 'juniper', localDate: '2026-12-08' });
  expect([times(older).length, older.laptops[0]!.gaps]).toEqual([16, []]); // Nothing is claimed about the time around them.

  home.clock.now = Date.parse('2026-12-22T00:40:00Z'); // The day to look again has come, and home has noticed.
  await home.family.cleanUp();
  home.clock.now = Date.parse('2026-12-28T23:59:59Z');
  await home.family.cleanUp();
  expect(times(await call('day', { childId: 'juniper', localDate: '2026-12-08' }))).toHaveLength(16);
  home.clock.now += 1000; // Nobody looked again.
  expect((await open(picturePath(id(0), 'full'))).status).toBe(404);
  expect((await call('day', { childId: 'juniper', localDate: null })).kept).toEqual([]);
  expect((await call('day', { childId: 'juniper', localDate: null })).days).not.toContain('2026-12-08');
  await home.family.cleanUp();
  expect(pictureFiles(home.dataDir)).toEqual([]);
  expect([all(db, 'SELECT id FROM minutes'), all(db, 'SELECT id FROM keeps')]).toEqual([[], []]);
});

test('who kept it, when and why is there for both parents and that child, not for the other child, and is sealed on the disk', async () => {
  const home = await setUp();
  const { child, id } = await halfAnHour(home);
  const kept = await (await home.parent('Sam')).call('keepPicture', keep(id(0)));
  const alex = await (await home.parent('Alex')).call('day', { childId: 'juniper', localDate: null });
  expect(alex.kept).toEqual([kept]);
  expect(kept.by).toBe('Sam');
  expect((await child.call('myDay', { localDate: null })).kept).toEqual([kept]);
  expect((await (await home.laptop('rowan')).call('myDay', { localDate: null })).kept).toEqual([]);
  expect(everything(home.dataDir).includes('Unkind words')).toBe(false);
  expect(get(look(home), "SELECT who, child_id, detail FROM record WHERE did = 'kept'")).toEqual({ who: 'Sam', child_id: 'juniper', detail: kept.keepId });
});

test('a picture that arrives late into a kept stretch is kept, from either of the laptops of that child and never from the other child', async () => {
  const home = await setUp();
  const [one, two, sibling] = [await home.laptop(), await home.laptop(), await home.laptop('rowan')];
  const first = shown();
  await one.call('sendMinute', minuteAt(start, [first]));
  await two.call('sendMinute', minuteAt(start - 2 * minute));
  await sibling.call('sendMinute', minuteAt(start));
  const { call } = await home.parent();
  expect((await call('keepPicture', keep(first.picture.id))).pictures).toBe(2);
  home.clock.now = start + 6 * day;
  await one.call('sendMinute', minuteAt(start + 3 * minute));
  await two.call('sendMinute', minuteAt(start + 3 * minute));
  home.clock.now = start + 8 * day;
  await home.family.cleanUp();
  const view = await call('day', { childId: 'juniper', localDate: '2026-12-08' });
  expect(new Map(view.laptops.map((l) => [l.deviceId, l.minutes.length]))).toEqual(new Map([[one.deviceId, 2], [two.deviceId, 2]]));
  expect(view.kept![0]!.pictures).toBe(4);
  expect(times(await call('day', { childId: 'rowan', localDate: '2026-12-08' }))).toEqual([]);
});

test('the same press sent twice is one hold, and its date does not move', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  const { call } = await home.parent();
  const press = { ...keep(id(0)), note: null };
  const first = await call('keepPicture', press);
  expect(first.note).toBeNull();
  home.clock.now += day;
  expect(await call('keepPicture', press)).toEqual(first);
  expect((await call('day', { childId: 'juniper', localDate: null })).kept).toHaveLength(1);
  await expect(call('keepPicture', { ...press, pictureId: id(9) })).rejects.toEqual(failsAs('bad-request'));
});

test('home was off for weeks past the day to look again: a parent still gets the whole last week', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  await (await home.parent()).call('keepPicture', keep(id(0)));
  await home.close();
  const later = await setUp({ dataDir: home.dataDir, key: home.key, at: Date.parse('2027-01-10T12:00:00Z') });
  expect(pictureFiles(later.dataDir)).toHaveLength(32);
  expect((await (await later.parent()).call('day', { childId: 'juniper', localDate: null })).kept).toMatchObject([{ goesOn: '2027-01-17', pictures: 16 }]);
  later.clock.now = Date.parse('2027-01-17T00:00:00Z');
  await later.family.cleanUp();
  expect(pictureFiles(later.dataDir)).toEqual([]);
});

test('the forget command is refused while a parent keeps anything from that time', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  await (await home.parent()).call('keepPicture', keep(id(0)));
  const command = { kind: 'server', name: 'admin.mjs' } as const;
  await expect(forget(atTheServer(home), command, 'juniper', start + 5 * minute, start + 6 * minute)).rejects.toThrow('keeps pictures from that time');
  expect(pictureFiles(home.dataDir)).toHaveLength(62);
  expect(await forget(atTheServer(home), command, 'juniper', start + 6 * minute, start + 11 * minute)).toBe(5);
});

test('what is already gone is refused, and keeping its neighbour does not bring it back', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  const { call, get: open } = await home.parent();
  home.clock.now = start + 7 * day; // 17:00 has just gone. 17:01 has a minute left. Nothing has been cleaned up yet.
  await expect(call('keepPicture', keep(id(0)))).rejects.toMatchObject({ code: 'not-found', message: expect.stringContaining('already been deleted') });
  await expect(call('keepPicture', keep('never-was'))).rejects.toEqual(failsAs('not-found'));
  expect((await call('keepPicture', keep(id(1)))).pictures).toBe(6);
  expect((await open(picturePath(id(0), 'full'))).status).toBe(404);
  await home.family.cleanUp();
  expect((await open(picturePath(id(1), 'full'))).status).toBe(200);
  expect(all(look(home), 'SELECT id FROM pictures')).toHaveLength(10); // 17:01 to 17:10
  await expect(call('keepPicture', keep(id(0)))).rejects.toEqual(failsAs('not-found'));
});

test('a picture whose file has been lost from the disk is refused, not promised', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  const { full_file } = get<{ full_file: string }>(look(home), 'SELECT full_file FROM pictures WHERE id = ?', id(0))!;
  rmSync(join(home.dataDir, 'pictures', full_file));
  const { call } = await home.parent();
  await expect(call('keepPicture', keep(id(0)))).rejects.toEqual(failsAs('not-found'));
  expect((await call('day', { childId: 'juniper', localDate: null })).kept).toEqual([]);
});

test('ninety days at most each time, longer but never shorter, and it ends early only when both parents say so', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  let [alex, sam] = [await home.parent('Alex'), await home.parent('Sam')];
  for (const wrong of ['2026-12-08', '2026-12-01', '2027-03-09']) await expect(alex.call('keepPicture', keep(id(0), wrong)), wrong).rejects.toEqual(failsAs('bad-request'));
    const { keepId } = await alex.call('keepPicture', keep(id(0), '2027-03-08'));
  await expect(alex.call('keepLonger', { keepId, reviewOn: '2027-03-07' })).rejects.toEqual(failsAs('bad-request'));
  home.clock.now = Date.parse('2027-03-14T12:00:00Z'); // After the date to look again, in the week that is left.
  [alex, sam] = [await home.parent('Alex'), await home.parent('Sam')];
  await expect(sam.call('keepLonger', { keepId, reviewOn: '2027-06-13' })).rejects.toEqual(failsAs('bad-request'));
  expect(await sam.call('keepLonger', { keepId, reviewOn: '2027-06-12' })).toMatchObject({ by: 'Alex', extendedBy: 'Sam', goesOn: '2027-06-19', pictures: 16 });
  home.clock.now += day;
  expect((await alex.call('keepLonger', { keepId, reviewOn: '2027-06-13' })).extendedBy).toBe('Sam');
  home.clock.now -= day;
  // One parent saying it twice is still one, and wanting it longer takes it back.
  for (let i = 0; i < 2; i += 1) expect(await alex.call('letGo', { keepId })).toEqual({ over: false });
  expect((await sam.call('day', { childId: 'juniper', localDate: null })).kept![0]!.letGoBy).toBe('Alex');
  home.clock.now += 2 * day;
  expect((await sam.call('keepLonger', { keepId, reviewOn: '2027-06-14' })).letGoBy).toBeNull();
  expect(await sam.call('letGo', { keepId })).toEqual({ over: false });
  await home.family.cleanUp();
  expect(pictureFiles(home.dataDir)).toHaveLength(32);
  home.clock.now = Date.parse('2027-06-14T12:00:00Z');
  await home.family.cleanUp();
  home.clock.now = Date.parse('2027-06-20T23:00:00Z'); // Midnight in London, in summer.
  await expect((await home.parent('Sam')).call('keepLonger', { keepId, reviewOn: '2027-07-01' })).rejects.toEqual(failsAs('not-found'));
});

test('let go, an old one goes at once and a new one waits for its seven days', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  const { call, get: open } = await home.parent();
  const sam = await home.parent('Sam');
  const bothLetGo = async (keepId: string): Promise<void> => { await sam.call('letGo', { keepId }); expect(await call('letGo', { keepId })).toEqual({ over: true }); };
  const first = await call('keepPicture', keep(id(0)));
  await bothLetGo(first.keepId);
  await home.family.cleanUp();
  expect((await open(picturePath(id(0), 'full'))).status).toBe(200);
  const second = await call('keepPicture', keep(id(0)));
  home.clock.now = start + 8 * day;
  await bothLetGo(second.keepId);
  expect((await open(picturePath(id(0), 'full'))).status).toBe(404);
  await home.family.cleanUp();
  expect(pictureFiles(home.dataDir)).toEqual([]);
  await expect(call('letGo', { keepId: second.keepId })).rejects.toEqual(failsAs('not-found'));
});

test('one kept already is not kept twice once its days are up', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  const { call } = await home.parent();
  const { keepId } = await call('keepPicture', keep(id(0)));
  home.clock.now = start + 8 * day;
  await expect(call('keepPicture', keep(id(5)))).rejects.toEqual(failsAs('conflict'));
  expect((await call('keepLonger', { keepId, reviewOn: '2026-12-30' })).extendedBy).toBeNull();
});

test('Lock this away takes every copy of that page from that sitting, and nobody can open one, find one or read its name', async () => {
  const home = await setUp();
  // The page from 16:45, left for a moment at 16:50, until 17:02. The same page again at 17:10 would be under ten minutes on, so end it there.
  const { child, id } = await halfAnHour(home, (offset) => (offset >= -15 && offset <= 2 && offset !== -10 ? ['https://pictures.example/secret-name', 'Secret title'] : [castles, 'Castles']));
  const parents = [await home.parent('Alex'), await home.parent('Sam')];
  await parents[1]!.call('keepPicture', keep(id(0))); // Keeping it first changes nothing.
  expect(await parents[0]!.call('lockPictures', { pictureIds: [id(0)] })).toEqual({ pressId: expect.any(String), pictures: 17, others: [] });

  expect([pictureFiles(home.dataDir).length, lockedFiles(home).length]).toEqual([28, 34]); // Every file is still there.
  const locked = [-15, -11, -9, 0, 2];
  for (const who of [...parents, child]) for (const size of ['full', 'small'] as const) for (const offset of locked) {
    expect((await who.get(picturePath(id(offset), size))).status, String(offset)).toBe(404);
  }
  for (const view of [await child.call('myDay', { localDate: null }), await parents[1]!.call('day', { childId: 'juniper', localDate: null })]) {
    expect(JSON.stringify(view)).not.toMatch(/secret/i);
    for (const offset of locked) expect(JSON.stringify(view)).not.toContain(id(offset));
    expect(view.putAway).toBe(true); // Never how many.
    expect(idsIn(view)).toHaveLength(14);
    // The same words as a help site or a new tab.
    expect(view.laptops[0]!.gaps.map((g) => [g.from.slice(11, 16), g.to.slice(11, 16), g.reason])).toEqual([['16:45', '16:50', 'not-pictured'], ['16:51', '17:03', 'not-pictured']]);
  }
  expect((await parents[1]!.call('overview', {})).lockedAway).toEqual([{ childId: 'juniper', at: '2026-12-08T17:10:00.000Z', by: 'Alex', pictures: 17, addresses: ['https://pictures.example/secret-name'] }]);
  expect(JSON.stringify(all(look(home), 'SELECT * FROM record'))).not.toMatch(/secret/i);
  await expect(parents[0]!.call('keepPicture', keep(id(0)))).rejects.toEqual(failsAs('not-found'));
  await expect(parents[0]!.call('lockPictures', { pictureIds: [id(0)] })).rejects.toEqual(failsAs('not-found'));

  // No clean-up takes the locked ones, at any age, by the hour or at a start. All the rest go, titles beside them too.
  home.clock.now = start + 392 * day;
  await home.family.cleanUp();
  home.clock.now = start + 400 * day; // What Sam kept has had its last week too.
  await home.family.cleanUp();
  expect([pictureFiles(home.dataDir).length, lockedFiles(home).length]).toEqual([0, 34]);
  await home.close();
  const later = await setUp({ dataDir: home.dataDir, key: home.key, at: start + 401 * day });
  expect(lockedFiles(later)).toHaveLength(34);
  expect(all(look(later), 'SELECT id FROM minutes')).toEqual([]);
  // The bytes are whole, for the police, and so is what the page was called.
  const row = get<{ full_file: string; was: Uint8Array }>(look(later), 'SELECT full_file, was FROM locked_pictures WHERE id = ?', id(0))!;
  expect(JSON.parse(createSeal(home.key).open(row.was, 'locked:' + id(0)).toString())).toMatchObject({ page: { url: 'https://pictures.example/secret-name', title: 'Secret title' } });
  expect(createSeal(home.key).open(readFileSync(join(later.dataDir, 'locked', row.full_file)), `picture:${id(0)}:full`).equals(pixels('pixel words '))).toBe(true);
});

test('a lock leaves the window beside it, which goes at seven days with its title', async () => {
  const home = await setUp();
  const child = await home.laptop();
  const [bad, plain] = [shown('https://pictures.example/a', 'Bad'), shown(castles, 'Castles', 'x ', 2)];
  await child.call('sendMinute', minuteAt(start, [bad, plain]));
  const { call, get: open } = await home.parent();
  await call('lockPictures', { pictureIds: [bad.picture.id] });
  const [seen] = (await child.call('myDay', { localDate: null })).laptops[0]!.minutes;
  expect(seen!.windows).toEqual([{ pictured: false, source: bad.source }, expect.objectContaining({ pictured: true, source: plain.source })]);
  expect((await open(picturePath(plain.picture.id, 'full'))).status).toBe(200);
  home.clock.now = start + 7 * day;
  await home.family.cleanUp();
  expect([pictureFiles(home.dataDir).length, lockedFiles(home).length]).toEqual([0, 2]);
  expect(all(look(home), 'SELECT id FROM minutes')).toEqual([]);
});

test('the whole screen can be locked without looking at each window', async () => {
  const home = await setUp();
  const windows = [shown('https://a.example/', 'A', 'a '), shown('https://b.example/', 'B', 'b ', 2)];
  await (await home.laptop()).call('sendMinute', minuteAt(start, windows));
  const { call } = await home.parent();
  expect(await call('lockPictures', { pictureIds: windows.map((w) => w.picture.id) })).toMatchObject({ pictures: 2, others: [] });
  // One press, so one line.
  expect((await call('overview', {})).lockedAway).toMatchObject([{ pictures: 2, addresses: ['https://a.example/', 'https://b.example/'] }]);
});

test('a locked page stays refused for that child, on any day and laptop, after the police have had it deleted too, until a parent clears it', async () => {
  const home = await setUp();
  const [child, other, sibling] = [await home.laptop(), await home.laptop(), await home.laptop('rowan')];
  const page = 'https://pictures.example/secret-name';
  const send = async (from: typeof child, at: number, extra: ReturnType<typeof shown>[] = []): Promise<void> => { await from.call('sendMinute', minuteAt(at, [shown(page, 'Bad'), ...extra])); };
  const window = shown(page, 'Bad');
  const first = minuteAt(start, [window]);
  await child.call('sendMinute', first);
  let { call } = await home.parent();
  await call('lockPictures', { pictureIds: [window.picture.id] });
  // Long after the sitting, on the other laptop too. The window beside it is kept.
  home.clock.now = start + 2 * day;
  await child.call('sendMinute', first);
  await send(child, start + day);
  await send(other, start + 2 * day, [shown(castles, 'Castles', 'x ', 2)]);
  await send(sibling, start + 2 * day);
  expect(pictureFiles(home.dataDir)).toHaveLength(4);
  expect((await child.call('myDay', { localDate: '2026-12-09' })).laptops.flatMap((l) => l.gaps)).toContainEqual(expect.objectContaining({ reason: 'not-pictured' }));

  const core = atTheServer(home);
  const [lock] = allLocks(core);
  expect(await deleteLocked(core, lock!.id, police)).toBe(1);
  expect(lockedFiles(home)).toEqual([]);
  await expect(deleteLocked(core, lock!.id, police)).rejects.toThrow('no such lock');
  await send(child, start + 2 * day - minute);
  home.clock.now = start + 40 * day;
  await home.family.cleanUp();
  ({ call } = await home.parent());
  await send(child, home.clock.now);
  expect(pictureFiles(home.dataDir)).toEqual([]);
  expect(await call('overview', {})).toMatchObject({ lockedAway: [], notPictured: [{ childId: 'juniper', address: page }] });
  expect((await child.call('myDay', { localDate: null })).putAway).toBe(false);

  await call('pictureAgain', { childId: 'juniper', address: page });
  await expect(call('pictureAgain', { childId: 'juniper', address: page })).rejects.toEqual(failsAs('not-found'));
  expect((await call('overview', {})).notPictured).toEqual([]);
  home.clock.now += minute;
  await send(child, home.clock.now - 2 * minute); // Taken before it was cleared, by a laptop that was off.
  expect(pictureFiles(home.dataDir)).toEqual([]);
  await send(child, home.clock.now);
  expect(pictureFiles(home.dataDir)).toHaveLength(2);
  expect(JSON.stringify(all(core.db, 'SELECT * FROM record'))).not.toContain('secret-name');
  home.clock.now += 7 * day;
  await home.family.cleanUp();
  expect(all(core.db, 'SELECT id FROM locks')).toEqual([]); // Its address is not held for longer than it is needed.
});

test('nothing is deleted unless it is said who told us, their reference and a real date, and that is written down for a year', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  await (await home.parent()).call('lockPictures', { pictureIds: [id(0)] });
  const core = atTheServer(home);
  const lockId = allLocks(core)[0]!.id;
  for (const wrong of [{ who: '' }, { who: ' ' }, { reference: '' }, { date: '' }, { date: '8 December' }, { date: '2026-02-30' }, { date: '2026-12-09' }]) {
    await expect(deleteLocked(core, lockId, { ...police, ...wrong }), JSON.stringify(wrong)).rejects.toThrow('Nothing was deleted');
  }
  expect(lockedFiles(home)).toHaveLength(62);
  await deleteLocked(core, lockId, police);
  const lines = () => all<{ did: string; detail: string }>(core.db, "SELECT did, detail FROM record WHERE did IN ('locked', 'deleted-locked') ORDER BY seq");
  expect(lines()[1]!.detail).toBe(lockId + ', told by PC Example, reference CAD 123, on 2026-12-08');
  home.clock.now = start + 364 * day;
  await home.family.cleanUp();
  expect(lines().map((l) => l.did)).toEqual(['locked', 'deleted-locked']);
  expect(all(core.db, "SELECT did FROM record WHERE did = 'joined-laptop'")).toEqual([]);
  home.clock.now = start + 366 * day;
  await home.family.cleanUp();
  expect(lines()).toEqual([]);
});

test('the same page at other times is counted, not touched, and locked too only if a parent says so', async () => {
  const home = await setUp();
  const [one, two, sibling] = [await home.laptop(), await home.laptop(), await home.laptop('rowan')];
  const page = 'https://pictures.example/a';
  const pressed = shown(page, 'Bad');
  const theirs = shown(page, 'Bad');
  await one.call('sendMinute', minuteAt(start - day, [shown(page, 'Bad')]));
  await one.call('sendMinute', minuteAt(start, [pressed]));
  await two.call('sendMinute', minuteAt(start));
  await sibling.call('sendMinute', minuteAt(start, [theirs, shown(castles, 'Castles', 'x ', 2)]));
  const { call, get: open } = await home.parent();
  const { pressId, others } = await call('lockPictures', { pictureIds: [pressed.picture.id] });
  expect(others).toEqual([
    { child: 'Juniper', laptop: 'Blue laptop', date: '2026-12-07', pictures: 1 }, { child: 'Rowan', laptop: 'Blue laptop', date: '2026-12-08', pictures: 1 },
  ]);
  expect((await open(picturePath(theirs.picture.id, 'full'))).status).toBe(200);
  expect((await sibling.call('myDay', { localDate: null })).putAway).toBe(false);
  expect(await call('lockOthers', { pressId })).toEqual({ pictures: 2 });
  expect(await call('lockOthers', { pressId })).toEqual({ pictures: 0 });
  expect((await open(picturePath(theirs.picture.id, 'full'))).status).toBe(404);
  expect((await sibling.call('myDay', { localDate: null })).putAway).toBe(true);
  expect(pictureFiles(home.dataDir)).toHaveLength(4); // The two of castles.
  expect((await call('overview', {})).lockedAway!.map((l) => [l.childId, l.pictures])).toEqual([['juniper', 2], ['rowan', 1]]);
});

test('one past its days is locked while its file is still there, with the rest of its sitting', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  home.clock.now = start + 8 * day;
  const { call } = await home.parent();
  expect((await call('lockPictures', { pictureIds: [id(0)] })).pictures).toBe(31);
  await home.family.cleanUp();
  expect(lockedFiles(home)).toHaveLength(62);
});

test('one that clean-up is deleting at this moment is not said to be locked away', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home, (offset) => ['https://pictures.example/' + offset, 'A']);
  const core = { ...atTheServer(home), household, seal: createSeal(home.key), looks: new Map<string, number>(), going: new Set([id(0)]) };
  expect(() => lockPictures(core, { kind: 'parent', name: 'Alex' }, [id(0)])).toThrow('already been deleted');
  expect(lockPictures(core, { kind: 'parent', name: 'Alex' }, [id(1)]).pictures).toBe(1);
});

test('once all that was kept is locked away, its note goes too. While some is still kept, both lines stand', async () => {
  const home = await setUp();
  const { child, id } = await halfAnHour(home, (offset) => (offset <= 0 ? [castles, 'Castles'] : ['https://pictures.example/a', 'Bad']));
  const { call } = await home.parent();
  await call('keepPicture', keep(id(0)));
  await call('lockPictures', { pictureIds: [id(1)] });
  expect(await child.call('myDay', { localDate: null })).toMatchObject({ kept: [{ pictures: 11 }], putAway: true });
  await call('lockPictures', { pictureIds: [id(0)] });
  expect(await child.call('myDay', { localDate: null })).toMatchObject({ kept: [], putAway: true });
});

test('an older copy of the database put back neither deletes nor shows a locked picture', async () => {
  const home = await setUp();
  const window = shown();
  await (await home.laptop()).call('sendMinute', minuteAt(start, [window]));
  const older = join(temporary(), 'older.sqlite');
  look(home).exec(`VACUUM INTO '${older}'`);
  await (await home.parent()).call('lockPictures', { pictureIds: [window.picture.id] });
  await home.close();
  for (const name of readdirSync(home.dataDir)) if (name.includes('sqlite')) rmSync(join(home.dataDir, name));
  copyFileSync(older, join(home.dataDir, 'leftajar.sqlite'));
  const later = await setUp({ dataDir: home.dataDir, key: home.key });
  expect((await (await later.parent()).get(picturePath(window.picture.id, 'full'))).status).toBe(404);
  expect(lockedFiles(later)).toHaveLength(2);
});

test('a wrong picture key is refused even when the check for it has been lost', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home);
  const wrong = async (dataDir: string): Promise<void> => {
    look(home).exec('DELETE FROM key_check');
    await expect(setUp({ dataDir, key: randomBytes(32) })).rejects.toThrow('not the picture key');
  };
  await home.close();
  await wrong(home.dataDir);
  const again = await setUp({ dataDir: home.dataDir, key: home.key, at: start + 10 * minute });
  expect(get(look(home), 'SELECT one FROM key_check')).toEqual({ one: 1 }); // Saved again.
  await (await again.parent()).call('lockPictures', { pictureIds: [id(0)] });
  await again.close();
  await wrong(home.dataDir); // With no minute left, only the lock.
  expect(lockedFiles(home)).toHaveLength(62);
});

test('a picture being opened as it is locked does not get out, nor does one on its way in', async () => {
  const home = await setUp();
  const child = await home.laptop();
  const window = shown();
  await child.call('sendMinute', minuteAt(start, [window]));
  const { call, get: open } = await home.parent();
  // A pipe in place of the file: the server waits in the middle of reading until we write to it.
  const { full_file } = get<{ full_file: string }>(look(home), 'SELECT full_file FROM pictures')!;
  const path = join(home.dataDir, 'pictures', full_file);
  const sealed = readFileSync(path);
  rmSync(path);
  execFileSync('mkfifo', [path]);
  const opening = open(picturePath(window.picture.id, 'full'));
  const pipe = await openFile(path, 'w'); // Opens only once the server is reading.
  await call('lockPictures', { pictureIds: [window.picture.id] });
  await pipe.writeFile(sealed);
  await pipe.close();
  expect((await opening).status).toBe(404);

  const next = minuteAt(start + minute, [shown()]);
  const files = Object.getPrototypeOf(pipe) as FileHandle;
  const other = shown('https://pictures.example/b', 'Bad');
  await child.call('sendMinute', minuteAt(start, [other]));
  next.windows = [shown('https://pictures.example/b', 'Bad')];
  const real = files.sync;
  vi.spyOn(files, 'sync').mockImplementationOnce(async function (this: FileHandle) {
    await call('lockPictures', { pictureIds: [other.picture.id] });
    return real.call(this);
  });
  onTestFinished(() => { vi.restoreAllMocks(); });
  await expect(child.call('sendMinute', next)).rejects.toEqual(failsAs('conflict'));
  await child.call('sendMinute', next);
  home.clock.now += 2 * minute;
  expect(idsIn(await child.call('myDay', { localDate: null }))).toEqual([]);
});

test('stopped half way through a clean-up, it finishes at the next start and touches nothing kept or locked', async () => {
  const home = await setUp();
  const { id } = await halfAnHour(home, (offset) => (offset === 9 ? ['https://pictures.example/a', 'Bad'] : [castles, 'Castles']));
  const { call } = await home.parent();
  await call('keepPicture', keep(id(0)));
  await call('lockPictures', { pictureIds: [id(9)] });
  const db = look(home);
  // Killed after the first file went and before its row did.
  const { full_file } = get<{ full_file: string }>(db, 'SELECT full_file FROM pictures WHERE id = ?', id(-20))!;
  await home.close();
  rmSync(join(home.dataDir, 'pictures', full_file));
  const later = await setUp({ dataDir: home.dataDir, key: home.key, at: start + 7 * day + 10 * minute });
  expect(all(db, 'SELECT id FROM pictures')).toHaveLength(16);
  expect(all(db, 'SELECT id FROM locked_pictures')).toHaveLength(1);
  expect([pictureFiles(later.dataDir).length, lockedFiles(later).length]).toEqual([32, 2]);
  expect((await (await later.parent()).call('day', { childId: 'juniper', localDate: '2026-12-08' })).kept).toHaveLength(1);
});

test('a server older than its database refuses to start, and deletes nothing', async () => {
  const home = await setUp();
  await (await home.laptop()).call('sendMinute', minuteAt(start));
  await home.close();
  const db = look(home);
  const { user_version: step } = get<{ user_version: number }>(db, 'PRAGMA user_version')!;
  db.exec(`PRAGMA user_version = ${step + 1}`); // As a later version leaves it. To that one, this is the old server.
  await expect(setUp({ dataDir: home.dataDir, key: home.key, at: start + 400 * day })).rejects.toThrow('this server only knows');
  expect(pictureFiles(home.dataDir)).toHaveLength(2);
});

test('a laptop cannot keep, let go or lock', async () => {
  const home = await setUp();
  const { child, id } = await halfAnHour(home);
  await expect(child.call('keepPicture', keep(id(0)))).rejects.toEqual(failsAs('forbidden'));
  await expect(child.call('letGo', { keepId: 'x' })).rejects.toEqual(failsAs('forbidden'));
  await expect(child.call('lockPictures', { pictureIds: [id(0)] })).rejects.toEqual(failsAs('forbidden'));
  await expect(child.call('lockOthers', { pressId: 'x' })).rejects.toEqual(failsAs('forbidden'));
  await expect(child.call('pictureAgain', { childId: 'juniper', address: castles })).rejects.toEqual(failsAs('forbidden'));
  await expect(home.as(null)('lockPictures', { pictureIds: [id(0)] })).rejects.toEqual(failsAs('unauthorised'));
  await child.call('sendGaps', { gaps: [gap(start, start + minute)] });
});
