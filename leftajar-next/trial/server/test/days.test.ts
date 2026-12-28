import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { picturePath } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { dayBounds } from '../src/days.ts';
import { all, openDatabase } from '../src/db.ts';
import { day, everything, gap, minute, minuteAt, pictureFiles, setUp, shown, start } from './helpers.ts';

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
  expect(everything(dataDir).includes(old.picture.id)).toBe(true); // The record of who looked keeps the id and nothing else.
  // A late copy is taken without complaint and not kept.
  await child.call('sendMinute', minuteAt(start));
  expect(pictureFiles(dataDir)).toHaveLength(2);
});

test('a restored backup is cleaned before anyone is answered, and strays from a crash go', async () => {
  const first = await setUp();
  await (await first.laptop()).call('sendMinute', minuteAt(start));
  await first.close();
  writeFileSync(join(first.dataDir, 'pictures', 'left-behind.part'), 'x');
  await setUp({ dataDir: first.dataDir, key: first.key, at: start + 8 * day });
  expect(pictureFiles(first.dataDir)).toEqual([]);
});

test('a restart keeps everything, and the wrong key is refused before anything is sealed with it', async () => {
  const first = await setUp();
  const child = await first.laptop();
  await child.call('sendMinute', minuteAt(start));
  await first.close();
  await expect(setUp({ dataDir: first.dataDir })).rejects.toThrow('not the picture key');
  const { as } = await setUp({ dataDir: first.dataDir, key: first.key });
  expect((await as(child.token)('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);});
