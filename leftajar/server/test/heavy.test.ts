import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createClient, limits, type MinuteUpload } from '@leftajar/contract';
import { expect, onTestFinished, test } from 'vitest';
import { databaseFile, openDatabase, run, transaction } from '../src/db.ts';
import { day, household, minute, minuteAt, parentPage, pictureFiles, setUp, shown, temporary } from './helpers.ts';

// the real program, with as much as it may ever be given.

/** Its data, with one laptop joined. */
async function joined(): Promise<{ dataDir: string; key: Buffer; token: string; deviceId: string }> {
  const dataDir = temporary();
  const key = randomBytes(32);
  const before = await setUp({ dataDir, key, at: Date.now() });
  const { token, deviceId } = await before.laptop();
  await before.close();
  return { dataDir, key, token, deviceId };
}

/** The program in a process of its own, once it listens. "stop" gives everything it said. */
async function start(dataDir: string, key: Buffer, withinMs: number, flags: string[] = []): Promise<{ origin: string; stop: () => Promise<string> }> {
  const home = join(temporary(), 'household.json');
  writeFileSync(home, JSON.stringify(household));
  const child = spawn(process.execPath, [...flags, new URL('../src/family-main.ts', import.meta.url).pathname], { env: {
    PATH: process.env.PATH, LEFTAJAR_PORT: '0', LEFTAJAR_ORIGIN: 'http://localhost:8080', LEFTAJAR_DATA_DIR: dataDir,
    LEFTAJAR_RELEASE_DIR: temporary(), LEFTAJAR_PARENT_DIR: parentPage(), LEFTAJAR_HOUSEHOLD: home, LEFTAJAR_PICTURE_KEY: key.toString('base64'),
  } });
  onTestFinished(() => { child.kill('SIGKILL'); });
  const ended = once(child, 'close'); // Not 'exit', which can come before its last words.
  let output = '';
  child.stdout.on('data', (chunk: Buffer) => { output += chunk.toString(); });
  child.stderr.on('data', (chunk: Buffer) => { output += chunk.toString(); });
  await expect.poll(() => output, { timeout: withinMs, interval: 50 }).toMatch(/ on 127\.0\.0\.1:\d+ /);
  return {
    origin: 'http://127.0.0.1:' + /127\.0\.0\.1:(\d+)/.exec(output)![1],
    stop: async () => { child.kill('SIGTERM'); await ended; return output; },
  };
}

/** As big as the contract lets a laptop make one: four windows, sixteen million characters. */
function fullSize(at: number): MinuteUpload {
  const jpeg = (characters: number): string => '/9j/' + 'A'.repeat(characters - 4);
  const full = jpeg(limits.minute / 4 - limits.small);
  const small = jpeg(limits.small);
  return minuteAt(at, [1, 2, 3, 4].map((windowId) => {
    const window = shown(undefined, undefined, undefined, windowId);
    return { ...window, picture: { ...window.picture, id: randomUUID(), full, small } };
  }));
}

test('US4: nine full-size sends at once stay inside the container limit of 1 GiB', { timeout: 120_000 }, async () => {
  const { dataDir, key, token } = await joined();
  const report = join(temporary(), 'peak.mjs');
  writeFileSync(report, "process.on('exit', () => { console.log('peak-kib ' + process.resourceUsage().maxRSS); });");
  // In a small container Node also gives itself a small heap, and stops when that is full. This Mac would hide that.
  const { origin, stop } = await start(dataDir, key, 30_000, ['--import=' + report, '--max-old-space-size=512']);

  const minutes = Array.from({ length: 9 }, (_, n) => fullSize(Date.now() - (n + 1) * minute));
  const laptop = createClient({ origin, token, fetch });
  await Promise.all(minutes.map((m) => laptop('sendMinute', m)));
  expect((await fetch(origin + '/health')).status).toBe(200);
  expect(pictureFiles(dataDir)).toHaveLength(9 * 4 * 2);

  const peak = Number(/peak-kib (\d+)/.exec(await stop())![1]) * 1024;
  console.log(`US4: the server held at most ${Math.round(peak / 1024 ** 2)} MiB`);
  expect(peak).toBeLessThan(1024 ** 3); // The limit in deploy/family.yaml.
});

test('US6: after a long time off, 3,000 pictures past their days are gone and /health answers within three minutes', { timeout: 240_000 }, async () => {
  // The startup probe in deploy/family.yaml gives five minutes. Three leaves room for a slower disk, not for much slower code.
  const mostMs = 180_000;
  const { dataDir, key, deviceId } = await joined();
  // Straight into the database and the folder: the server would not take pictures this old. Deleting never opens them.
  const db = openDatabase(join(dataDir, databaseFile));
  transaction(db, () => {
    for (let n = 0; n < 3000; n += 1) {
      const id = 'old-' + n;
      const at = Date.now() - 8 * day;
      for (const size of ['full', 'small']) writeFileSync(join(dataDir, 'pictures', `${id}-${size}`), 'made up');
      run(db, 'INSERT INTO minutes (laptop_id, id, child_id, at, received_at, sealed) VALUES (?, ?, ?, ?, ?, ?)', deviceId, id, 'juniper', at, at, Buffer.from('made up'));
      run(db, 'INSERT INTO pictures (id, laptop_id, minute_id, child_id, at, full_file, small_file) VALUES (?, ?, ?, ?, ?, ?, ?)', id, deviceId, id, 'juniper', at, id + '-full', id + '-small');
    }
  });
  db.close();
  expect(pictureFiles(dataDir)).toHaveLength(6000);

  const began = Date.now();
  const { origin } = await start(dataDir, key, mostMs);
  expect((await fetch(origin + '/health')).status).toBe(200);
  const took = Date.now() - began;
  // It answered only after deleting.
  expect(pictureFiles(dataDir).length).toBe(0);
  console.log(`US6: /health answered after ${(took / 1000).toFixed(1)} s`);
  expect(took).toBeLessThan(mostMs);
});
