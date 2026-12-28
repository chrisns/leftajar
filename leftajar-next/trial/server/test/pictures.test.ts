import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { limits, picturePath } from '@leftajar/contract';
import { expect, test } from 'vitest';
import wire from '../../contract/test/wire/0.1.0.json' with { type: 'json' };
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

test('the full size the contract allows gets through, and one that is too big is a bad request', async () => {
  const { laptop, post, origin } = await setUp();
  const child = await laptop();
  const big = shown();
  big.picture.full = '/9j/' + 'A'.repeat(limits.picture - 4);
  const rest = Array.from({ length: 3 }, (_, i) => { const w = shown('https://a.example/', 'A', 'x ', i + 2); w.picture.full = big.picture.full; w.picture.small = null; return w; });
  big.picture.small = null;
  const sent = minuteAt(start, [big, ...rest]);
  expect(JSON.stringify(sent).length).toBeGreaterThan(16_000_000);
  await child.call('sendMinute', sent);
  const bearer = { authorization: 'Bearer ' + child.token };
  const tooBig = await post('sendMinute', { padding: 'A'.repeat(limits.bodyBytes) }, bearer);
  expect([tooBig.status, ((await tooBig.json()) as { error: { code: string } }).error.code]).toEqual([400, 'bad-request']);
  // A body that does not say how long it is.
  const chunks = new ReadableStream<Uint8Array>({ start(c) { for (let i = 0; i < 30; i++) c.enqueue(new Uint8Array(10_000)); c.close(); } });
  const unsaid = await fetch(origin + '/api/heartbeat', { method: 'POST', body: chunks, duplex: 'half', headers: { ...bearer, 'content-type': 'application/json' } } as RequestInit);
  expect(unsaid.status).toBe(400);
});

test('a stranger sending a large minute is told so, not cut off', async () => {
  const { post } = await setUp();
  const reply = await post('sendMinute', { padding: 'A'.repeat(8_000_000) }, { authorization: 'Bearer nobody' });
  expect(reply.status).toBe(401);
});

test('the server refuses private pages again, says all is well, and leaves no trace of them', async () => {
  const { laptop, dataDir, clock } = await setUp();
  const child = await laptop();
  const secret = 'https://www.childline.org.uk/get-support';
  await child.call('sendMinute', minuteAt(start, [shown(secret, 'Someone to talk to', 'HELPSITE '), shown('https://a.example/', 'Plain', 'x ', 2)]));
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

test('two laptops may use the same minute id', async () => {
  const { laptop } = await setUp();
  const [one, two] = [await laptop('juniper'), await laptop('juniper')];
  await one.call('sendMinute', { ...minuteAt(start), id: 'same' });
  await two.call('sendMinute', { ...minuteAt(start), id: 'same' });
  expect((await one.call('myDay', { localDate: null })).laptops.map((l) => l.minutes.length)).toEqual([1, 1]);});
