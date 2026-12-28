import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, onTestFinished, test } from 'vitest';
import { openDatabase, spareFile } from '../src/db.ts';
import { passkeySignIn } from '../src/index.ts';
import { command, heartbeat, juniper, later, setUp } from './helpers.ts';

// Found by reading the code a second time.

test('strangers starting sign-ins cannot keep the parents out', async () => {
  const s = setUp({ signIn: passkeySignIn({ origin: 'https://home.example', verifier: { verify: async ({ answer, counter }) => ((answer as { good?: boolean }).good ? { newCounter: counter + 1 } : null) } }) });
  const db = new DatabaseSync(join(s.dataDir, 'prototype.sqlite'));
  db.prepare('INSERT INTO passkeys VALUES (?, ?, ?, ?, ?)').run('key-1', 'Sam', new Uint8Array([1]), 4, 0);
  db.close();
  const begin = async () => await (await s.post('/auth/begin', {})).json() as { attempt: string };
  const mine = await begin();
  for (let i = 0; i < 150; i += 1) await begin();
  const late = await begin();
  const finish = async (attempt: string, good = true) => (await s.post('/auth/finish', { attempt, credential: { id: 'key-1', good } })).status;
  expect(await finish(mine.attempt)).toBe(200);
  expect(await finish(late.attempt)).toBe(200);
  expect(await finish(late.attempt)).toBe(401); // once only
  const { attempt } = await begin();
  const other = await begin();
  const [, seal] = attempt.split('.');
  expect(await finish(other.attempt.split('.')[0] + '.' + seal)).toBe(401); // a time or challenge we did not write
  expect(await finish('nonsense')).toBe(401);
});

test('a server stopped cleanly starts again on a full disk, using the room it kept for that', () => {
  const dir = mkdtempSync(join(tmpdir(), 'leftajar-spare-'));
  onTestFinished(() => { rmSync(dir, { recursive: true }); });
  const path = join(dir, 'prototype.sqlite');
  openDatabase(path).close();
  const spare = spareFile(path);
  expect(statSync(spare)).toMatchObject({ size: 1_000_000 });
  // Full: there is only room for the write-ahead log once the spare has gone.
  let tries = 0;
  const connect = (at: string): DatabaseSync => {
    tries += 1;
    if (existsSync(spare)) throw Object.assign(new Error('unable to open database file'), { errcode: 14 });
    return new DatabaseSync(at);
  };
  openDatabase(path, connect).close();
  expect(tries).toBe(2);
  // Any other fault is not hidden, and does not cost the spare.
  openDatabase(path).close();
  expect(() => openDatabase(path, () => { throw Object.assign(new Error('file is not a database'), { errcode: 26 }); })).toThrow('not a database');
  expect(existsSync(spare)).toBe(true);
});
test('the room is set aside again once old pictures have made some', async () => {
  const { dataDir, server } = setUp();
  const spare = spareFile(join(dataDir, 'prototype.sqlite'));
  rmSync(spare);
  await server.purge();
  expect(existsSync(spare)).toBe(true);
});

test('the same press sent twice is one command, even after the laptop has answered, and does not come back over a newer one', async () => {
  const { as, laptop, parentToken, clock } = setUp();
  const [alex, sam] = [as(await parentToken('Alex')), as(await parentToken('Sam'))];
  const { call } = await laptop(juniper);
  const unlock = { ...command({ type: 'unlock' }), onceId: 'press-1' };
  const { commandIds } = await alex('sendCommand', unlock);
  await call('sync', heartbeat({ acks: [{ commandId: commandIds[0]!, at: later, status: 'done', detail: null }] }));
  clock.now += 1000;
  await sam('sendCommand', command({ type: 'lock', until: null, note: null }));
  clock.now += 1000;
  expect(await alex('sendCommand', unlock)).toEqual({ commandIds });
  expect((await call('sync', heartbeat())).commands.map((c) => c.body.type)).toEqual(['lock']);
  expect((await alex('sendCommand', { ...unlock, onceId: 'press-2' })).commandIds).not.toEqual(commandIds);
});
