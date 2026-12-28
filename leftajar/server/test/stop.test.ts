import { open, type FileHandle } from 'node:fs/promises';
import { expect, onTestFinished, test, vi } from 'vitest';
import { minute, minuteAt, pictureFiles, setUp, start } from './helpers.ts';

/** Holds the first file on its way to the disk until let go. The rest pass straight through. */
async function holdFirstFile(): Promise<{ held: Promise<void>; letGo: () => void }> {
  const file = await open(import.meta.filename);
  await file.close();
  const files = Object.getPrototypeOf(file) as FileHandle; // What every open file shares.
  const real = files.sync;
  const held = Promise.withResolvers<void>();
  const free = Promise.withResolvers<void>();
  const spy = vi.spyOn(files, 'sync').mockImplementation(async function (this: FileHandle) {
    held.resolve();
    await free.promise;
    return real.call(this);
  });
  onTestFinished(() => { free.resolve(); spy.mockRestore(); });
  return { held: held.promise, letGo: free.resolve };
}

test('a minute half way in when the server is stopped is still saved, and the laptop is told so', async () => {
  const before = await setUp();
  const child = await before.laptop();
  const { held, letGo } = await holdFirstFile();
  const sending = child.call('sendMinute', minuteAt(start));
  await Promise.race([held, sending]);
  expect(pictureFiles(before.dataDir)).toHaveLength(1); // One of the two pictures, and no row yet.
  const closing = before.close();
  letGo();
  expect(await sending).toEqual({});
  await closing;

  const after = await setUp({ dataDir: before.dataDir, key: before.key, at: start + minute });
  expect((await after.as(child.token)('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);
  expect(pictureFiles(before.dataDir)).toHaveLength(2);
});

test('a clean-up under way when the server is stopped is finished first', async () => {
  const { family, close } = await setUp();
  await Promise.all([family.cleanUp(), close()]);
});
