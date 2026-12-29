import { readFileSync, writeFileSync } from 'node:fs';
import { open, type FileHandle } from 'node:fs/promises';
import { join } from 'node:path';
import { limits, picturePath } from '@leftajar/contract';
import { expect, onTestFinished, test, vi } from 'vitest';
import wire from '../../contract/test/wire/0.1.0.json' with { type: 'json' };
import { all, openDatabase } from '../src/db.ts';
import { aboutMinute } from '../src/minutes.ts';
import { createSeal } from '../src/seal.ts';
import { day, everything, failsAs, gap, minute, minuteAt, pictureFiles, pixels, setUp, shown, start, unseen } from './helpers.ts';

test('a minute goes up, is seen by the parent and the child, and comes back byte for byte', async () => {
  const { laptop, parent, clock } = await setUp();
  const child = await laptop();
  const sent = minuteAt(start, [shown('https://docs.example/castles', 'Castles', 'one '), unseen()]);
  const [first] = sent.windows;
  if (!first?.pictured) throw new Error('unreachable');
  expect(await child.call('sendMinute', sent)).toEqual({});
  clock.now += minute;
  const theirs = await child.call('myDay', { localDate: null });
  const { call, get } = await parent();
  expect(await call('day', { childId: 'juniper', localDate: '2026-12-08' })).toEqual(theirs);
  expect(theirs.days).toEqual(['2026-12-08']);
  expect(theirs.laptops[0]!.gaps).toEqual([]);
  const { mime, full, small, ...reference } = first.picture;
  expect(theirs.laptops[0]!.minutes).toEqual([{ ...sent, at: new Date(start).toISOString(), windows: [{ ...first, picture: { ...reference, hasSmall: true } }, sent.windows[1]] }]);

  for (const reply of [await get(picturePath(reference.id, 'full')), await child.get(picturePath(reference.id, 'full'))]) {
    expect([reply.status, reply.headers.get('content-type'), reply.headers.get('cache-control')]).toEqual([200, 'image/jpeg', 'private, no-store']);
    expect(Buffer.from(await reply.arrayBuffer()).equals(Buffer.from(full, 'base64'))).toBe(true);
  }
  expect(Buffer.from(await (await get(picturePath(reference.id, 'small'))).arrayBuffer()).equals(pixels('small one '))).toBe(true);
});

test('what version 0.1.0 sends is taken as it is', async () => {
  const { laptop } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', wire.laptopSends.sendMinute as never);
  await child.call('sendGaps', wire.laptopSends.sendGaps as never);
  expect((await child.call('heartbeat', wire.laptopSends.heartbeat)).keptDays).toBe(7);
});

test('sending again, even twice at once, keeps one copy', async () => {
  const { laptop, dataDir } = await setUp();
  const child = await laptop();
  const sent = minuteAt(start);
  await Promise.all([child.call('sendMinute', sent), child.call('sendMinute', sent), child.call('sendMinute', sent)]);
  await child.call('sendMinute', sent);
  expect((await child.call('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);
  expect(pictureFiles(dataDir)).toHaveLength(2);
});

/** What every open file shares, so that a test can stand in for the disk. */
async function openFiles(): Promise<FileHandle> {
  const file = await open(import.meta.filename);
  await file.close();
  onTestFinished(() => { vi.restoreAllMocks(); });
  return Object.getPrototypeOf(file) as FileHandle;
}

test('a disk that fills part way through a picture leaves no part of it, and the minute is taken when there is room', async () => {
  const { laptop, dataDir, onInternalError } = await setUp();
  const child = await laptop();
  const sent = minuteAt(start);
  const files = await openFiles();
  const real = files.writeFile;
  let writes = 0;
  // The full picture fits, and half of the small one.
  vi.spyOn(files, 'writeFile').mockImplementation(async function (this: FileHandle, ...[bytes, options]: Parameters<FileHandle['writeFile']>) {
    writes += 1;
    if (writes === 1) return real.call(this, bytes, options);
    await real.call(this, (bytes as Buffer).subarray(0, 40));
    expect((await this.stat()).size).toBe(40);
    throw Object.assign(new Error('no space left on device'), { code: 'ENOSPC' });
  });
  // Not a 'bad-request', which would make the laptop drop the minute.
  await expect(child.call('sendMinute', sent)).rejects.toEqual(failsAs('internal'));
  expect(writes).toBe(2);
  expect(pictureFiles(dataDir)).toEqual([]);
  expect(onInternalError.mock.calls).toEqual([[expect.objectContaining({ code: 'ENOSPC' })]]);
  onInternalError.mockClear(); // Meant to happen.

  vi.restoreAllMocks();
  await child.call('sendMinute', sent);
  expect(pictureFiles(dataDir)).toHaveLength(2);
  expect((await child.call('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);
});

test('the names of the files are safely on the disk before the minute is noted down', async () => {
  const { laptop, dataDir } = await setUp();
  const child = await laptop();
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  onTestFinished(() => { db.close(); });
  const files = await openFiles();
  const real = files.sync;
  const synced: { folder: boolean; files: number; noted: number }[] = [];
  vi.spyOn(files, 'sync').mockImplementation(async function (this: FileHandle) {
    synced.push({ folder: (await this.stat()).isDirectory(), files: pictureFiles(dataDir).length, noted: all(db, 'SELECT id FROM minutes').length });
    return real.call(this);
  });
  await child.call('sendMinute', minuteAt(start));
  expect(synced).toEqual([{ folder: false, files: 1, noted: 0 }, { folder: false, files: 2, noted: 0 }, { folder: true, files: 2, noted: 0 }]);
  const names = all<{ full_file: string; small_file: string }>(db, 'SELECT full_file, small_file FROM pictures').flatMap((row) => [row.full_file, row.small_file]);
  expect(pictureFiles(dataDir).sort()).toEqual(names.sort());
});

test('the full size the contract allows gets through', async () => {
  const { laptop } = await setUp();
  const child = await laptop();
  const big = shown();
  big.picture.full = '/9j/' + 'A'.repeat(limits.picture - 4);
  const rest = Array.from({ length: 3 }, (_, i) => { const w = shown('https://a.example/', 'A', 'x ', i + 2); w.picture.full = big.picture.full; w.picture.small = null; return w; });
  big.picture.small = null;
  const sent = minuteAt(start, [big, ...rest]);
  expect(JSON.stringify(sent).length).toBeGreaterThan(16_000_000);
  await child.call('sendMinute', sent);
});

/** Good JSON, made exactly this long with spaces, so that only its size can be wrong with it. */
const padded = (body: object, bytes: number): Blob => {
  const json = JSON.stringify(body);
  return new Blob([json, ' '.repeat(bytes - Buffer.byteLength(json))]);
};
const mostBytes = [
  { name: 'sendMinute', body: minuteAt(start), most: limits.bodyBytes },
  { name: 'sendGaps', body: { gaps: [gap(start - minute, start)] }, most: 200_000 },
  { name: 'heartbeat', body: wire.laptopSends.heartbeat, most: 20_000 },
];
test.for(mostBytes.flatMap((row) => [{ ...row, size: 'said' }, { ...row, size: 'not said' }]))('$name takes the most bytes allowed and refuses one more, with the size $size', async ({ name, body, most, size }) => {
  const { laptop, origin } = await setUp();
  const headers = { authorization: 'Bearer ' + (await laptop()).token, 'content-type': 'application/json' };
  const send = async (bytes: number) => {
    const whole = padded(body, bytes);
    const reply = await fetch(`${origin}/api/${name}`, { method: 'POST', body: size === 'said' ? whole : whole.stream(), duplex: 'half', headers } as RequestInit);
    return [reply.status, ((await reply.json()) as { error?: unknown }).error];
  };
  expect(await send(most)).toEqual([200, undefined]);
  // Without a size it is cut off part way, so all the server can say is that it is not JSON.
  // Sent last: a refused body can be left unread, and would hold up the next call on its connection.
  expect(await send(most + 1)).toEqual([400, { code: 'bad-request', message: size === 'said' ? 'Too big' : 'Body is not JSON' }]);
});

test('a stranger sending a large minute is told so, not cut off', async () => {
  const { post } = await setUp();
  const reply = await post('sendMinute', { padding: 'A'.repeat(8_000_000) }, { authorization: 'Bearer nobody' });
  expect(reply.status).toBe(401);
});

test('the server refuses private pages again, says all is well, and leaves no trace of them', async () => {
  const { laptop, dataDir, clock, key } = await setUp();
  const child = await laptop();
  const secret = 'https://www.childline.org.uk/get-support';
  const [refused, plain] = [shown(secret, 'Someone to talk to', 'HELPSITE '), shown('https://a.example/', 'Plain', 'x ', 2)];
  const mixed = minuteAt(start, [refused, plain]);
  await child.call('sendMinute', mixed);
  const onlySecret = minuteAt(start + minute, [shown(secret, 'Someone to talk to', 'HELPSITE ')]);
  await child.call('sendMinute', onlySecret);
  await child.call('sendMinute', onlySecret);
  await child.call('sendGaps', { gaps: [gap(start + 2 * minute, start + 3 * minute, 'not-pictured')] });
  clock.now += 3 * minute;
  const [seen] = (await child.call('myDay', { localDate: null })).laptops;
  expect(seen!.minutes.map((m) => m.windows.map((w) => w.pictured))).toEqual([[false, true]]);
  // Joined to the laptop's own gap, so the two cannot be told apart.
  expect(seen!.gaps).toEqual([{ from: new Date(start + minute).toISOString(), to: new Date(start + 3 * minute).toISOString(), reason: 'not-pictured' }]);
  expect(pictureFiles(dataDir)).toHaveLength(2);
  expect(everything(dataDir).includes('childline')).toBe(false);

  // The disk shows only sealed bytes and the reply drops extra fields, so open every kept minute and look inside.
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const rows = all<{ id: string; sealed: Uint8Array }>(db, 'SELECT id, sealed FROM minutes');
  db.close();
  const { mime, full, small, ...reference } = plain.picture;
  expect(rows.map(({ id, sealed }) => JSON.parse(createSeal(key).open(sealed, aboutMinute(child.deviceId, id)).toString()) as unknown)).toEqual([{
    at: mixed.at, screens: mixed.screens, otherAppInFront: false,
    windows: [{ pictured: false, source: refused.source }, { ...plain, picture: { ...reference, hasSmall: true } }],
  }]);
});

test('a copy of a help site, shown by a translator, an archive or a phone cache, is refused by the server too', async () => {
  const { laptop, dataDir, clock } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', minuteAt(start, [
    ...['https://www-childline-org-uk.translate.goog/get-support', 'https://web.archive.org/web/www.childline.org.uk/get-support', 'https://cdn.ampproject.org/c/s/www.childline.org.uk/']
      .map((url, i) => shown(url, 'Someone to talk to', 'HELPSITE ', i + 1)),
    shown('https://en-wikipedia-org.translate.goog/wiki/Castle', 'Castle', 'x ', 4),
  ]));
  clock.now += minute;
  const [seen] = (await child.call('myDay', { localDate: null })).laptops;
  expect(seen!.minutes.map((m) => m.windows.map((w) => w.pictured))).toEqual([[false, false, false, true]]);
  expect(pictureFiles(dataDir)).toHaveLength(2);
});

test('a bank is refused by the server too, and the homework and the video call beside it are kept', async () => {
  const { laptop, dataDir, clock } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', minuteAt(start, [
    shown('https://www.barclays.co.uk/', 'Money with Sam', 'BANKPAGE ', 1), shown('https://castles.example/', 'Castles', 'x ', 2), shown('https://meet.google.com/abc-defg-hij', 'Maths lesson', 'y ', 3),
  ]));
  clock.now += minute;
  const [seen] = (await child.call('myDay', { localDate: null })).laptops;
  expect(seen!.minutes.map((m) => m.windows.map((w) => w.pictured))).toEqual([[false, true, true]]);
  expect(JSON.stringify(seen)).not.toMatch(/barclays|Money with Sam/);
  expect(pictureFiles(dataDir)).toHaveLength(4);
  for (const told of ['barclays', 'Money with Sam']) expect(everything(dataDir).includes(told), told).toBe(false);
});

test('nothing readable is on the disk, and a file moved into another place does not open', async () => {
  const { laptop, dataDir, onInternalError } = await setUp();
  const child = await laptop();
  const [a, b] = [shown('https://docs.example/castles', 'Castles of the north', 'PIXELWORDS '), shown('https://docs.example/moats', 'Moats', 'OTHER ', 2)];
  await child.call('sendMinute', minuteAt(start, [a, b]));
  const disk = everything(dataDir);
  for (const words of ['PIXELWORDS', 'Castles of the north', 'docs.example', child.token]) expect(disk.includes(words), words).toBe(false);
  for (const name of pictureFiles(dataDir)) expect(readFileSync(join(dataDir, 'pictures', name)).subarray(0, 3)).not.toEqual(Buffer.from([0xff, 0xd8, 0xff]));

  const files = pictureFiles(dataDir).map((name) => join(dataDir, 'pictures', name));
  const swapped = files.map((path) => readFileSync(path));
  files.forEach((path, i) => { writeFileSync(path, swapped[(i + 1) % swapped.length]!); });
  expect((await child.get(picturePath(a!.picture.id, 'full'))).status).toBe(500);
  expect(onInternalError).toHaveBeenCalledTimes(1);
  onInternalError.mockClear(); // Meant to happen.
});

test('mistakes that can never succeed are bad requests, and leave nothing behind', async () => {
  const { laptop, dataDir } = await setUp();
  const [mine, theirs] = [await laptop('juniper'), await laptop('rowan')];
  const notJpeg = shown();
  notJpeg.picture.full = Buffer.from('<html>').toString('base64');
  await expect(mine.call('sendMinute', minuteAt(start, [notJpeg]))).rejects.toEqual(failsAs('bad-request'));
  const taken = shown();
  await mine.call('sendMinute', minuteAt(start, [taken]));
  await expect(theirs.call('sendMinute', minuteAt(start, [shown('https://b.example/', 'B', 'y ', 1), { ...taken, source: { ...taken.source, windowId: 2 } }]))).rejects.toEqual(failsAs('bad-request'));
  expect(pictureFiles(dataDir)).toHaveLength(2);
  expect((await theirs.call('myDay', { localDate: null })).laptops[0]!.minutes).toEqual([]);
});

test('a minute from the future is refused for now, and taken when its time comes', async () => {
  const { laptop, clock } = await setUp();
  const child = await laptop();
  const early = minuteAt(start + 30 * minute);
  await expect(child.call('sendMinute', early)).rejects.toEqual(failsAs('conflict'));
  clock.now += 31 * minute;
  await child.call('sendMinute', early);
  expect((await child.call('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(1);
});

test('our own pages and a search for help, known by its title, are left out by the server too', async () => {
  const { laptop, clock } = await setUp();
  const child = await laptop();
  await child.call('sendMinute', minuteAt(start, [shown('http://server.test/', "Rowan's day", 'OTHER CHILD ')]));
  await child.call('sendMinute', minuteAt(start + minute, [shown('https://www.google.com/search', 'childline - Google Search', 'RESULTS ')]));
  clock.now += 2 * minute;
  const [seen] = (await child.call('myDay', { localDate: null })).laptops;
  expect(seen!.minutes).toEqual([]);
  expect(seen!.gaps.map((g) => g.reason)).toEqual(['not-pictured']);
});

test('two laptops may use the same minute id', async () => {
  const { laptop } = await setUp();
  const [one, two] = [await laptop('juniper'), await laptop('juniper')];
  await one.call('sendMinute', { ...minuteAt(start), id: 'same' });
  await two.call('sendMinute', { ...minuteAt(start), id: 'same' });
  expect((await one.call('myDay', { localDate: null })).laptops.map((l) => l.minutes.length)).toEqual([1, 1]);});
