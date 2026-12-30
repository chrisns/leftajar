import { chmodSync, mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { picturePath } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { dayBounds } from '../src/days.ts';
import { all, openDatabase } from '../src/db.ts';
import { parseHousehold } from '../src/household.ts';
import { day, everything, gap, household, minute, minuteAt, pictureFiles, setUp, shown, start } from './helpers.ts';

const at = (text: string): number => Date.parse(text);
const plain = (gaps: { from: string; to: string; reason: string }[]) => gaps.map((g) => [g.from.slice(11, 19), g.to.slice(11, 19), g.reason]);

test('a day is 23 or 25 hours when the clocks change', () => {
  const hours = (date: string, zone = 'Europe/London') => { const { from, to } = dayBounds(date, zone); return [new Date(from).toISOString(), (to - from) / 3_600_000]; };
  expect(hours('2026-12-08')).toEqual(['2026-12-08T00:00:00.000Z', 24]);
  expect(hours('2027-03-28')).toEqual(['2027-03-28T00:00:00.000Z', 23]);
  expect(hours('2026-10-25')).toEqual(['2026-10-24T23:00:00.000Z', 25]);
  expect(hours('2026-12-08', 'Pacific/Kiritimati')).toEqual(['2026-12-07T10:00:00.000Z', 24]);
});

test('silence is shown as no word, small wobbles are not, and it fills in when the laptop catches up', async () => {
  const { laptop, clock } = await setUp();
  const child = await laptop();
  const view = async () => (await child.call('myDay', { localDate: null })).laptops[0]!;
  await child.call('sendMinute', minuteAt(start));
  await child.call('sendMinute', minuteAt(start + 65_000));
  await child.call('sendMinute', minuteAt(start + 240_000));
  clock.now = start + 5 * minute;
  expect(plain((await view()).gaps)).toEqual([['17:02:05', '17:04:00', 'no-word']]);
  clock.now = start + 10 * minute;
  expect(plain((await view()).gaps)).toEqual([['17:02:05', '17:04:00', 'no-word'], ['17:05:00', '17:10:00', 'no-word']]);
  await child.call('sendMinute', minuteAt(start + 122_000));
  await child.call('sendMinute', minuteAt(start + 181_000));
  await child.call('sendGaps', { gaps: [gap(start + 5 * minute, start + 10 * minute)] });
  expect(plain((await view()).gaps)).toEqual([['17:05:00', '17:10:00', 'not-in-use']]);
});

test('a gap grows with the same id, never shrinks, and one odd gap costs nothing', async () => {
  const { laptop, clock } = await setUp();
  const child = await laptop();
  clock.now = start + 10 * minute;
  const grow = (to: number) => gap(start, start + to * minute, 'other-app', 'gap-1');
  await child.call('sendGaps', { gaps: [grow(2)] });
  await child.call('sendGaps', { gaps: [gap(start - 40 * day, start - 39 * day), gap(start + day, start + 2 * day), grow(10)] });
  await child.call('sendGaps', { gaps: [grow(3)] });
  const view = await child.call('myDay', { localDate: null });
  expect(plain(view.laptops[0]!.gaps)).toEqual([['17:00:00', '17:10:00', 'other-app']]);
  expect(view.days).toEqual(['2026-12-08']);
});

test('a whole day without a word can be found, back to the day of joining and no further', async () => {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', minuteAt(start));
  clock.now = start + 3 * day;
  await child.call('sendMinute', minuteAt(clock.now));
  const { call } = await parent();
  const { days } = await call('day', { childId: 'juniper', localDate: null });
  expect(days).toEqual(['2026-12-11', '2026-12-10', '2026-12-09', '2026-12-08']);
  expect(plain((await call('day', { childId: 'juniper', localDate: '2026-12-09' })).laptops[0]!.gaps)).toEqual([['00:00:00', '00:00:00', 'no-word']]);
  expect((await call('day', { childId: 'rowan', localDate: null })).days).toEqual([]);
  clock.now = start + 20 * day;
  expect((await call('day', { childId: 'juniper', localDate: null })).days).toHaveLength(8);
  // Handed to somebody else, it has no more days here.
  await laptop('rowan', 'install-9');
  await laptop('juniper', 'install-9');
  await laptop('rowan', 'install-9');
  clock.now += 2 * day;
  expect((await call('day', { childId: 'rowan', localDate: null })).days).toHaveLength(3);
});

test('a gap over midnight is cut to each day, and one ending at midnight does not spoil the next', async () => {
  const { laptop, clock } = await setUp({ at: at('2026-12-07T23:00:00Z') });
  const child = await laptop();
  clock.now = at('2026-12-08T01:00:00Z');
  await child.call('sendGaps', { gaps: [gap(at('2026-12-07T23:00:00Z'), at('2026-12-08T00:30:00Z')), gap(at('2026-12-08T00:30:00Z'), at('2026-12-08T01:00:00Z'), 'other-app')] });
  const on = async (localDate: string) => plain((await child.call('myDay', { localDate })).laptops.flatMap((l) => l.gaps));
  expect(await on('2026-12-07')).toEqual([['23:00:00', '00:00:00', 'not-in-use']]);
  expect(await on('2026-12-08')).toEqual([['00:00:00', '00:30:00', 'not-in-use'], ['00:30:00', '01:00:00', 'other-app']]);
  expect((await child.call('myDay', { localDate: null })).days).toEqual(['2026-12-08', '2026-12-07']);
  for (const empty of ['2026-12-06', '2027-01-01', '0001-01-01', '9999-12-31']) expect(await on(empty), empty).toEqual([]);
});

test('a page left open on the oldest day gets an empty day once it has gone, even when a gap runs past the cut-off', async () => {
  const { laptop, parent, clock } = await setUp({ at: at('2026-12-07T21:00:00Z') });
  const child = await laptop();
  clock.now = at('2026-12-08T09:00:00Z');
  await child.call('sendGaps', { gaps: [gap(at('2026-12-07T22:00:00Z'), at('2026-12-08T09:00:00Z'))] });
  const { call } = await parent();
  clock.now = at('2026-12-15T08:00:00Z'); // Seven days back is 08:00 on the 8th: inside the gap, and after the 7th has ended.
  expect((await call('day', { childId: 'juniper', localDate: '2026-12-07' })).laptops).toEqual([]);
  expect((await child.call('myDay', { localDate: '2026-12-07' })).laptops).toEqual([]);
  const oldest = await call('day', { childId: 'juniper', localDate: '2026-12-08' });
  expect(oldest.days.at(-1)).toBe('2026-12-08');
  expect(plain(oldest.laptops[0]!.gaps)[0]).toEqual(['08:00:00', '09:00:00', 'not-in-use']);
});

test('after seven days it is gone: hidden at once, then off the disk, titles and all', async () => {
  const { laptop, parent, clock, dataDir, family } = await setUp();
  const child = await laptop();
  const old = shown('https://docs.example/castles', 'Castles', 'OLD ');
  await child.call('sendMinute', minuteAt(start, [old]));
  await child.call('sendGaps', { gaps: [gap(start + minute, start + 2 * minute)] });
  clock.now = start + 7 * day - 1;
  const { get, call } = await parent();
  await family.cleanUp();
  expect((await get(picturePath(old.picture.id, 'full'))).status).toBe(200);

  clock.now += 1;
  expect((await get(picturePath(old.picture.id, 'full'))).status).toBe(404); // Before any clean-up.
  expect((await call('day', { childId: 'juniper', localDate: '2026-12-08' })).laptops.flatMap((l) => l.minutes)).toEqual([]);
  await child.call('sendMinute', minuteAt(clock.now));
  clock.now += 2 * minute;
  expect(pictureFiles(dataDir)).toHaveLength(4);
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const [{ sealed }] = all<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM minutes ORDER BY at') as [{ sealed: Uint8Array }];
  const oldBytes = Buffer.from(sealed.slice(-64));
  expect(everything(dataDir).includes(oldBytes)).toBe(true);
  await family.cleanUp();
  expect(pictureFiles(dataDir)).toHaveLength(2);
  expect(everything(dataDir).includes(oldBytes)).toBe(false); // Overwritten in the database and its log, not only unlisted.
  expect(all(db, 'SELECT at FROM minutes')).toHaveLength(1);
  expect(all(db, 'SELECT id FROM gaps')).toHaveLength(0);
  db.close();
  expect(everything(dataDir).includes(old.picture.id)).toBe(false); // Not even in the record of who looked.
  // A late copy is taken without complaint and not kept.
  await child.call('sendMinute', minuteAt(start));
  expect(pictureFiles(dataDir)).toHaveLength(2);
});

test('one picture that will not delete does not stop the rest, and is tried again', async () => {
  const { laptop, clock, dataDir, family } = await setUp();
  const child = await laptop();
  for (const n of [0, 1, 2]) await child.call('sendMinute', minuteAt(start + n * minute));
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const rows = () => all<{ full_file: string; small_file: string }>(db, 'SELECT full_file, small_file FROM pictures ORDER BY rowid');
  const [stuck, ...rest] = rows();
  // A folder where the file was: rm without recursive refuses it. The first row, so that the others come after.
  const path = join(dataDir, 'pictures', stuck!.full_file);
  rmSync(path);
  mkdirSync(path);
  // The end of the last minute's sealed row: gone only if the emptying of the log at the end is still reached.
  const oldBytes = Buffer.from(all<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM minutes ORDER BY at DESC')[0]!.sealed.slice(-64));
  expect(everything(dataDir).includes(oldBytes)).toBe(true);
  clock.now = start + 8 * day;
  await expect(family.cleanUp()).rejects.toThrow();
  const left = pictureFiles(dataDir);
  expect(rest.flatMap((row) => [row.full_file, row.small_file]).filter((name) => left.includes(name))).toEqual([]);
  expect(left).toContain(stuck!.full_file);
  expect(rows().map((row) => row.full_file)).toEqual([stuck!.full_file]);
  expect(all(db, 'SELECT at FROM minutes')).toHaveLength(1);
  expect(everything(dataDir).includes(oldBytes)).toBe(false);
  rmSync(path, { recursive: true });
  await family.cleanUp();
  expect(pictureFiles(dataDir)).toEqual([]);
  expect(rows()).toEqual([]);
  expect(all(db, 'SELECT at FROM minutes')).toEqual([]);
  db.close();
});

test('a file that will not go loses its title and address, never shows again, and does not stop home starting', async () => {
  const first = await setUp();
  const child = await first.laptop();
  const windows = [0, 1, 2].map((n) => shown('https://docs.example/' + n));
  for (const n of [0, 1, 2]) await child.call('sendMinute', minuteAt(start + n * minute, [windows[n]!]));
  const db = openDatabase(join(first.dataDir, 'leftajar.sqlite'));
  const tails = all<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM minutes').map((row) => Buffer.from(row.sealed.slice(-64)));
  const [stuck] = all<{ full_file: string; small_file: string }>(db, 'SELECT full_file, small_file FROM pictures ORDER BY rowid');
  db.close();
  const path = join(first.dataDir, 'pictures', stuck!.full_file);
  rmSync(path);
  mkdirSync(path);
  await first.close();
  expect(tails.filter((bytes) => everything(first.dataDir).includes(bytes))).toHaveLength(3);

  const later = await setUp({ dataDir: first.dataDir, key: first.key, at: start + 8 * day });
  expect(later.problems).toEqual([expect.stringContaining('NOT all deleted')]);
  expect(pictureFiles(first.dataDir)).toEqual([stuck!.full_file]); // Its small copy went.
  expect(tails.filter((bytes) => everything(first.dataDir).includes(bytes))).toEqual([]);
  // Locking reads every minute there is, so what is left must still open.
  const again = later.as(child.token);
  const now = shown();
  await again('sendMinute', minuteAt(later.clock.now, [now]));
  const { call } = await later.parent();
  await expect(call('lockPictures', { pictureIds: [windows[0]!.picture.id] })).rejects.toEqual(expect.objectContaining({ code: 'not-found' }));
  expect((await call('lockPictures', { pictureIds: [now.picture.id] })).pictures).toBe(1);
  await later.close();

  // Not even when the number of days goes up.
  const longer = await setUp({ dataDir: first.dataDir, key: first.key, at: start + 8 * day, household: { ...household, keptDays: 14 } });
  expect((await longer.as(child.token)('myDay', { localDate: '2026-12-08' })).laptops.flatMap((l) => l.minutes)).toEqual([]);
  rmSync(path, { recursive: true });
  await longer.family.cleanUp();
  const after = openDatabase(join(first.dataDir, 'leftajar.sqlite'));
  expect([all(after, 'SELECT id FROM pictures'), all(after, 'SELECT id FROM minutes')]).toEqual([[], []]);
  after.close();
});

test('home does not start if nothing at all can be deleted', async () => {
  const first = await setUp();
  await (await first.laptop()).call('sendMinute', minuteAt(start));
  await first.close();
  const pictures = join(first.dataDir, 'pictures');
  chmodSync(pictures, 0o500);
  try { await expect(setUp({ dataDir: first.dataDir, key: first.key, at: start + 8 * day })).rejects.toThrow('EACCES'); } finally { chmodSync(pictures, 0o700); }
});

test('days raised while home was off do not bring back what had gone', async () => {
  const first = await setUp();
  const child = await first.laptop();
  const [gone, still] = [minuteAt(start), minuteAt(start + 2 * day)];
  await child.call('sendMinute', gone);
  first.clock.now = start + 2 * day;
  await child.call('sendMinute', still);
  await first.close();
  const fourteen = { ...household, keptDays: 14 };
  const second = await setUp({ dataDir: first.dataDir, key: first.key, at: start + 8 * day, household: fourteen });
  expect(pictureFiles(first.dataDir)).toHaveLength(2);
  await second.close();
  // From then on the new number holds, over a restart too.
  await setUp({ dataDir: first.dataDir, key: first.key, at: start + 12 * day, household: fourteen });
  expect(pictureFiles(first.dataDir)).toHaveLength(2);
});

test('a database too busy to wipe deleted words is said in the log, and the next clean-up does it', async () => {
  const { laptop, clock, dataDir, family, problems } = await setUp();
  await (await laptop()).call('sendMinute', minuteAt(start));
  const reader = openDatabase(join(dataDir, 'leftajar.sqlite'));
  reader.exec('BEGIN');
  const [{ sealed }] = all<{ sealed: Uint8Array }>(reader, 'SELECT sealed FROM minutes') as [{ sealed: Uint8Array }];
  clock.now = start + 8 * day;
  await family.cleanUp();
  expect(problems).toEqual([expect.stringContaining('may still be on the disk')]);
  expect(everything(dataDir).includes(Buffer.from(sealed.slice(-64)))).toBe(true);
  reader.exec('COMMIT');
  await family.cleanUp();
  expect(problems).toHaveLength(1);
  expect(everything(dataDir).includes(Buffer.from(sealed.slice(-64)))).toBe(false);
  reader.close();
});

test('the number of days is a plain whole number, or home does not start', () => {
  expect(parseHousehold(household).keptDays).toBe(7);
  for (const keptDays of [true, '7', '0x7', [7], 7.5, 0, 31, null]) expect(() => parseHousehold({ ...household, keptDays }), JSON.stringify(keptDays)).toThrow('keptDays must be');
});

test('the record of who looked outlives the picture, and goes at ninety days', async () => {
  const { laptop, parent, clock, dataDir, family } = await setUp();
  const old = shown();
  await (await laptop()).call('sendMinute', minuteAt(start, [old]));
  expect((await (await parent()).get(picturePath(old.picture.id, 'full'))).status).toBe(200);
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const looked = () => all<{ detail: string }>(db, "SELECT detail FROM record WHERE did = 'opened-day'").map((row) => row.detail);
  clock.now = start + 90 * day - 1;
  await family.cleanUp();
  expect(pictureFiles(dataDir)).toEqual([]);
  expect(looked()).toEqual(['2026-12-08']);
  clock.now += 1;
  await family.cleanUp();
  expect(looked()).toEqual([]);
  db.close();
});

test('a restored backup is cleaned before anyone is answered, and strays from a crash go', async () => {
  const first = await setUp();
  await (await first.laptop()).call('sendMinute', minuteAt(start));
  await first.close();
  // Another server, still finishing, may be about to write the newer one down.
  for (const [name, minutesOld] of [['left-behind', 3], ['a-minute-old', 1]] as const) {
    const path = join(first.dataDir, 'pictures', name);
    writeFileSync(path, 'x');
    const written = new Date(Date.now() - minutesOld * minute); // The real clock: a file's age is the disk's, not the test's.
    utimesSync(path, written, written);
  }
  await setUp({ dataDir: first.dataDir, key: first.key, at: start + 8 * day });
  expect(pictureFiles(first.dataDir)).toEqual(['a-minute-old']);
});

test('the hourly clean-up spares an unknown file for an hour, and a known one whatever its age', async () => {
  const { laptop, dataDir, family } = await setUp();
  await (await laptop()).call('sendMinute', minuteAt(start));
  const known = pictureFiles(dataDir);
  expect(known).toHaveLength(2);
  const put = (name: string, minutesOld: number): void => {
    const path = join(dataDir, 'pictures', name);
    if (!known.includes(name)) writeFileSync(path, 'x');
    const written = new Date(Date.now() - minutesOld * minute); // The real clock: a file's age is the disk's, not the test's.
    utimesSync(path, written, written);
  };
  for (const name of known) put(name, 120);
  put('just-now', 0); // An upload under way: its row is saved last.
  put('nearly-an-hour', 59);
  put('over-an-hour', 61);
  put('two-hours.part', 120);
  await family.cleanUp();
  expect(pictureFiles(dataDir).sort()).toEqual([...known, 'just-now', 'nearly-an-hour'].sort());
});

test('a restart keeps everything, and the wrong key is refused before anything is sealed with it', async () => {
  const first = await setUp();
  const child = await first.laptop();
  await child.call('sendMinute', minuteAt(start));
  await first.close();
  await expect(setUp({ dataDir: first.dataDir })).rejects.toThrow('not the picture key');
  const { as } = await setUp({ dataDir: first.dataDir, key: first.key });
  expect((await as(child.token)('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);});
test('reading words in pictures is a plain true or false, and only with messages', () => {
  const withThis = (more: object) => () => parseHousehold({ ...household, children: household.children.map((c) => ({ ...c, ...more })) });
  expect(withThis({ copyMessages: true, readPictures: true })().children[0]).toMatchObject({ copyMessages: true, readPictures: true });
  expect(withThis({ readPictures: false })().children[0]).toMatchObject({ readPictures: false });
  expect(withThis({ copyMessages: true, readPictures: 'yes' })).toThrow('readPictures must be true or false');
  for (const copyMessages of [undefined, false]) expect(withThis({ readPictures: true, ...(copyMessages === undefined ? {} : { copyMessages }) })).toThrow('readPictures needs copyMessages');
});
