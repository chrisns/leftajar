import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { picturePath } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { hourMinuteBounds } from '../src/days.ts';
import { all, openDatabase } from '../src/db.ts';
import { beat, day, gap, household, minute, minuteAt, pictureFiles, setUp, shown, start, temporary } from './helpers.ts';

/**
 * Not a fault, but why the child is told first and the file is changed a week later: a picture they were promised would
 * go stays when the number goes up.
 */
test('changing 7 days to 14 keeps pictures that were about to go, so the child must be told before the number goes up', async () => {
  const first = await setUp();
  const child = await first.laptop();
  const promised = shown();
  await child.call('sendMinute', minuteAt(start, [promised]));
  await first.close();

  const longer = await setUp({ dataDir: first.dataDir, key: first.key, at: start + 6 * day, household: { ...household, keptDays: 14 } });
  const call = longer.as(child.token);
  expect((await call('heartbeat', beat())).keptDays).toBe(14); // The child's page shows this number.
  longer.clock.now += 3 * day;
  await longer.family.cleanUp();
  const view = await call('myDay', { localDate: '2026-12-08' });
  expect([view.keptDays, view.laptops[0]!.minutes.length]).toEqual([14, 1]);
  expect((await (await longer.parent()).get(picturePath(promised.picture.id, 'full'))).status).toBe(200);
  await longer.close();

  // Put back to 7, it goes at the start.
  await setUp({ dataDir: first.dataDir, key: first.key, at: start + 9 * day });
  expect(pictureFiles(first.dataDir)).toEqual([]);
});

function forget(dataDir: string, ...args: string[]): { status: number | null; said: string } {
  const home = join(temporary(), 'household.json');
  writeFileSync(home, JSON.stringify(household));
  const { status, stdout, stderr } = spawnSync(process.execPath, [new URL('../src/admin.ts', import.meta.url).pathname, 'forget', ...args],
    { env: { PATH: process.env['PATH'], LEFTAJAR_DATA_DIR: dataDir, LEFTAJAR_HOUSEHOLD: home }, encoding: 'utf8', timeout: 20_000 });
  return { status, said: stdout + stderr };
}

/** Read by another program. If this one opened and closed the files, SQLite would lose its locks on them, and tidy up when it should not. */
const database = (dataDir: string): Buffer => execFileSync('/bin/sh', ['-c', 'cat "$0"/leftajar.sqlite*', dataDir], { maxBuffer: 100_000_000 });

test('a parent forgets ten minutes: pictures, titles and addresses go for good, and only a plain gap and one line are left', async () => {
  const { laptop, parent, clock, dataDir } = await setUp();
  const [child, other] = [await laptop('juniper'), await laptop('rowan')];
  const { call, get } = await parent();
  const bad = Array.from({ length: 10 }, (_, i) => minuteAt(start + i * minute, [shown('https://bank.example/account', 'Our money', 'SECRET ')]));
  const [before, after] = [minuteAt(start - minute), minuteAt(start + 10 * minute)];
  clock.now = start + 11 * minute;
  for (const sent of [before, ...bad, after]) await child.call('sendMinute', sent);
  await other.call('sendMinute', minuteAt(start));
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const sealed = all<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM minutes WHERE child_id = ? AND at >= ? AND at < ?', 'juniper', start, start + 10 * minute).map((row) => Buffer.from(row.sealed.slice(-64)));
  const onDisk = (): number => { const disk = database(dataDir); return sealed.filter((bytes) => disk.includes(bytes)).length; };
  expect(onDisk()).toBe(10);
  expect(pictureFiles(dataDir)).toHaveLength(26);

  const { status, said } = forget(dataDir, 'juniper', '2026-12-08T17:00', '2026-12-08T17:10'); // While the server runs.
  expect([status, said]).toEqual([0, expect.stringContaining('10 minutes')]);

  // Off the disk, not only unlisted.
  expect(pictureFiles(dataDir)).toHaveLength(6);
  expect(onDisk()).toBe(0);
  const view = await call('day', { childId: 'juniper', localDate: null });
  expect(view.laptops[0]!.minutes.map((m) => m.id)).toEqual([before.id, after.id]);
  expect(view.laptops[0]!.gaps).toEqual([{ from: new Date(start).toISOString(), to: new Date(start + 10 * minute).toISOString(), reason: 'not-pictured' }]);
  expect(await child.call('myDay', { localDate: null })).toEqual(view);
  for (const sent of bad) for (const w of sent.windows) if (w.pictured) expect((await get(picturePath(w.picture.id, 'full'))).status).toBe(404);
  expect((await call('day', { childId: 'rowan', localDate: null })).laptops[0]!.minutes).toHaveLength(1);

  // A laptop that never heard our answer sends it again. It must not come back.
  await child.call('sendMinute', bad[0]!);
  expect(pictureFiles(dataDir)).toHaveLength(6);
  expect((await child.call('myDay', { localDate: null })).laptops[0]!.gaps).toEqual(view.laptops[0]!.gaps);

  // A second try finds nothing, says so, and writes nothing down.
  expect(forget(dataDir, 'juniper', '2026-12-08T17:00', '2026-12-08T17:10')).toEqual({ status: 1, said: expect.stringContaining('No pictures') as string });
  const lines = all<{ who_kind: string; who: string; child_id: string; detail: null }>(db, "SELECT who_kind, who, child_id, detail FROM record WHERE did = 'forgot-pictures'");
  db.close();
  expect(lines.map((l) => Object.values(l))).toEqual([['server', 'admin.mjs', 'juniper', null]]); // Never which minutes.
});

test('forgetting that cannot be written down first touches no file', async () => {
  const { laptop, clock, family, dataDir } = await setUp();
  await (await laptop()).call('sendMinute', minuteAt(start));
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  db.exec("CREATE TRIGGER full BEFORE INSERT ON record BEGIN SELECT RAISE(ABORT, 'full'); END");
  const args = ['juniper', '2026-12-08T17:00', '2026-12-08T17:10'];
  expect(forget(dataDir, ...args).status).toBe(1);
  expect(pictureFiles(dataDir)).toHaveLength(2);
  db.exec('DROP TRIGGER full');
  expect(forget(dataDir, ...args).status).toBe(0);
  // Asked about long after, so it stays a year.
  const lines = () => all(db, "SELECT seq FROM record WHERE did = 'forgot-pictures'").length;
  clock.now = start + 200 * day;
  await family.cleanUp();
  expect(lines()).toBe(1);
  clock.now = Date.now() + 366 * day; // The command goes by the real clock.
  await family.cleanUp();
  expect(lines()).toBe(0);
  db.close();
});

test('forgetting is refused, and touches nothing, when the child or the times are wrong', async () => {
  const { laptop, dataDir } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', minuteAt(start));
  await child.call('sendGaps', { gaps: [gap(start + minute, start + 2 * minute)] });
  const wrong: [string[], string][] = [
    [[], 'No such child'],
    [['june', '2026-12-08T17:00', '2026-12-08T17:10'], 'No such child'],
    [['juniper', '2026-12-08T17:00'], 'such as 2026-12-08T17:05'],
    [['juniper', '2026-12-08T17:00Z', '2026-12-08T17:10Z'], 'such as 2026-12-08T17:05'],
    [['juniper', '2026-12-08', '2026-12-09'], 'such as 2026-12-08T17:05'],
    [['juniper', '2026-12-08T17:10', '2026-12-08T17:00'], 'The end must come after the start'],
    [['juniper', '2026-12-01T17:00', '2026-12-08T17:10'], 'one day at most'],
  ];
  for (const [args, why] of wrong) expect(forget(dataDir, ...args), args.join(' ')).toEqual({ status: 1, said: expect.stringContaining(why) as string });
  expect(pictureFiles(dataDir)).toHaveLength(2);
});

test('a time typed as the page shows it is the household\'s own, summer and winter', () => {
  const bounds = (text: string) => { const found = hourMinuteBounds(text, 'Europe/London'); return found && [found.first, found.last].map((at) => new Date(at).toISOString().slice(0, 16)); };
  expect(bounds('2026-12-08T17:00')).toEqual(['2026-12-08T17:00', '2026-12-08T17:00']);
  expect(bounds('2026-07-08T17:00')).toEqual(['2026-07-08T16:00', '2026-07-08T16:00']);
  expect(bounds('2026-10-25T01:30')).toEqual(['2026-10-25T00:30', '2026-10-25T01:30']); // It happens twice.
  expect(bounds('2027-03-28T01:30')).toBeNull(); // It never happens.
  expect(bounds('2026-02-31T10:00')).toBeNull();
  expect(bounds('17:00')).toBeNull();
});
