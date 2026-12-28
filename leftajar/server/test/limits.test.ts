import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { all, get, openDatabase, run, transaction } from '../src/db.ts';
import { aboutMinute } from '../src/minutes.ts';
import { createSeal } from '../src/seal.ts';
import { day, failsAs, gap, minute, minuteAt, pictureFiles, setUp, shown, start } from './helpers.ts';

// Somebody with one laptop's token can fill the server with false minutes and gaps. Both must pass, with nothing real lost.

test('2,880 false minutes hold up the real ones for a day, and then the real one is taken', async () => {
  const { laptop, clock, dataDir, key } = await setUp();
  const child = await laptop('juniper', 'install-1');
  const sixDaysAgo = start - 6 * day;
  await child.call('sendMinute', minuteAt(sixDaysAgo, [shown('https://a.example/', 'False', 'tiny ')]));
  // The rest straight into the database: two files each, flushed to the disk, would take a minute.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const seal = createSeal(key);
  const first = get<{ id: string; sealed: Uint8Array }>(db, 'SELECT id, sealed FROM minutes')!;
  const plain = JSON.parse(seal.open(first.sealed, aboutMinute(child.deviceId, first.id)).toString()) as object;
  transaction(db, () => {
    for (let i = 1; i < 2879; i++) {
      const at = sixDaysAgo + i * 20_000;
      run(db, 'INSERT INTO minutes (laptop_id, id, child_id, at, received_at, sealed) VALUES (?, ?, ?, ?, ?, ?)', child.deviceId, 'false-' + i, 'juniper', at, start,
        seal.close(Buffer.from(JSON.stringify({ ...plain, at: new Date(at).toISOString() })), aboutMinute(child.deviceId, 'false-' + i)));
    }
  });
  db.close();
  await child.call('sendMinute', minuteAt(sixDaysAgo + day)); // The last one there is room for.
  const files = pictureFiles(dataDir).length;

  const real = minuteAt(start);
  await expect(child.call('sendMinute', real)).rejects.toEqual(failsAs('too-many'));
  expect(pictureFiles(dataDir)).toHaveLength(files);
  // Joining again is no way round it, and another laptop is not held up.
  const again = await laptop('juniper', 'install-1');
  expect(again.deviceId).toBe(child.deviceId);
  await expect(again.call('sendMinute', real)).rejects.toEqual(failsAs('too-many'));
  await (await laptop('juniper', 'install-2')).call('sendMinute', minuteAt(start));

  clock.now += 25 * 60 * minute;
  await again.call('sendMinute', real);
  const minutes = async (localDate: string) => (await again.call('myDay', { localDate })).laptops.find((l) => l.deviceId === child.deviceId)!.minutes;
  expect((await minutes('2026-12-08')).map((m) => m.id)).toEqual([real.id]);
  expect(pictureFiles(dataDir)).toHaveLength(files + 4);
});

test('false gaps without end: 20,000 are held, and neither a real picture nor a gap that is growing is stopped', async () => {
  const { laptop, clock, dataDir } = await setUp();
  const child = await laptop();
  const growing = (to: number) => gap(start - minute, to, 'other-app', 'growing');
  await child.call('sendGaps', { gaps: [growing(start)] });
  const midnight = Date.parse('2026-12-08T00:00:00Z');
  // The worst kind: no two neighbours alike, so none can be joined.
  const each = 600;
  for (let sent = 0; sent < 20_500; sent += 500) {
    await child.call('sendGaps', { gaps: Array.from({ length: 500 }, (_, i) =>
      gap(midnight + (sent + i) * each, midnight + (sent + i + 1) * each, (sent + i) % 2 ? 'other-app' : 'not-in-use', randomUUID())) });
  }
  const real = minuteAt(start);
  await child.call('sendMinute', real);
  clock.now += 5 * minute;
  await child.call('sendGaps', { gaps: [growing(start + 4 * minute)] });

  expect((await child.call('myDay', { localDate: null })).laptops[0]!.minutes.map((m) => m.id)).toEqual([real.id]);
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  expect(all(db, "SELECT to_at FROM gaps WHERE id = 'growing'")).toEqual([{ to_at: start + 4 * minute }]);
  const { n } = get<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM gaps')!;
  db.close();
  expect(n).toBe(20_000);
});
