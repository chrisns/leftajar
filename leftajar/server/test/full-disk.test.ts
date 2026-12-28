import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, onTestFinished, test, vi } from 'vitest';
import { openDatabase } from '../src/db.ts';
import { beat, minute, minuteAt, pictureFiles, setUp, start, temporary } from './helpers.ts';

const plainly = DatabaseSync.prototype.exec;

// The database really is full here: SQLite is told it may not grow.
test('a full database: the first error is the one reported, nothing is half kept, and all goes on as soon as there is room', async () => {
  const databases: DatabaseSync[] = [];
  const exec = vi.spyOn(DatabaseSync.prototype, 'exec').mockImplementation(function (this: DatabaseSync, sql: string) {
    if (sql.includes('journal_mode')) databases.push(this);
    return plainly.call(this, sql);
  });
  onTestFinished(() => { exec.mockRestore(); });
  const { laptop, clock, dataDir, onInternalError } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', minuteAt(start));
  const [database] = databases;
  const mostPages = (pages: number): void => { database!.prepare('PRAGMA max_page_count = ' + pages).get(); };

  mostPages(1); // SQLite takes this as "no bigger than now". There may still be room inside.
  let sent = 1;
  let refused: ReturnType<typeof minuteAt> | null = null;
  while (!refused && sent < 200) {
    const next = minuteAt(start + sent * minute);
    clock.now = start + sent * minute;
    await child.call('sendMinute', next).then(() => { sent += 1; }, (error: unknown) => {
      expect(error).toMatchObject({ code: 'internal' }); // so the laptop keeps it and sends it again
      refused = next;
    });
  }
  expect(refused).not.toBeNull();

  expect(onInternalError.mock.calls).toEqual([[expect.objectContaining({ errcode: 13 })]]); // process.test.ts has what the log makes of it
  onInternalError.mockClear();

  // Still full: the very next request is answered, and no picture is left without its minute.
  const seen = async () => (await child.call('myDay', { localDate: null })).laptops[0]!.minutes.map((m) => m.id);
  await child.call('heartbeat', beat());
  expect(pictureFiles(dataDir)).toHaveLength(sent * 2);

  mostPages(1_000_000);
  expect(await seen()).toHaveLength(sent);
  await child.call('sendMinute', refused!);
  expect((await seen()).at(-1)).toBe(refused!['id']);
  expect(pictureFiles(dataDir)).toHaveLength(sent * 2 + 2);
});

test('a database that cannot be opened is let go of', () => {
  const close = vi.spyOn(DatabaseSync.prototype, 'close');
  const exec = vi.spyOn(DatabaseSync.prototype, 'exec').mockImplementation(() => { throw new Error('database or disk is full'); });
  onTestFinished(() => { close.mockRestore(); exec.mockRestore(); });
  expect(() => openDatabase(join(temporary(), 'full.sqlite'))).toThrow('database or disk is full');
  expect(close).toHaveBeenCalledTimes(1);
});
