import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, test } from 'vitest';
import { developmentSignIn, passkeySignIn, webPushNotifier } from '../src/index.ts';
import { readConfig } from '../src/config.ts';
import { heartbeat, juniper, rowan, setUp, day } from './helpers.ts';

test('a code enrols one laptop, once, for one child', async () => {
  const { as, parentToken, notices } = setUp();
  const { code } = await as(await parentToken())('createEnrolmentCode', { childId: rowan });
  const input = { code, deviceName: 'Kitchen laptop', extensionVersion: '1' };
  const enrolled = await as(null)('enrol', input);
  expect(enrolled.policy.childId).toBe(rowan);
  await expect(as(null)('enrol', input)).rejects.toMatchObject({ code: 'unauthorised' });
  expect(notices).toEqual([{ kind: 'laptop-enrolled', childName: 'Rowan', deviceName: 'Kitchen laptop' }]);
});

test('codes run out, and a new one replaces the old', async () => {
  const { as, parentToken, clock } = setUp();
  const parent = as(await parentToken());
  const enrol = (code: string) => as(null)('enrol', { code, deviceName: 'x', extensionVersion: '1' });
  const first = await parent('createEnrolmentCode', { childId: rowan });
  const second = await parent('createEnrolmentCode', { childId: rowan });
  await expect(enrol(first.code)).rejects.toMatchObject({ code: 'unauthorised' });
  clock.now = Date.parse(second.expiresAt);
  await expect(enrol(second.code)).rejects.toMatchObject({ code: 'unauthorised' });
});

test('guessing codes is stopped, reported once, and allowed again later', async () => {
  const { as, notices, clock } = setUp();
  const guess = () => as(null)('enrol', { code: 'ABCDEFGH', deviceName: 'x', extensionVersion: '1' });
  for (let i = 0; i < 30; i++) await expect(guess()).rejects.toMatchObject({ code: 'unauthorised' });
  await expect(guess()).rejects.toMatchObject({ code: 'too-many' });
  expect(notices).toEqual([{ kind: 'enrolment-guessing' }]);
  clock.now += 11 * 60_000;
  await expect(guess()).rejects.toMatchObject({ code: 'unauthorised' });
});

test('no secret is on the disk in a form anyone could use', async () => {
  const { as, laptop, parentToken, dataDir, close } = setUp();
  const parent = await parentToken();
  const { token } = await laptop(juniper);
  const { code } = await as(parent)('createEnrolmentCode', { childId: juniper });
  const search = (): void => {
    const files = readdirSync(dataDir, { withFileTypes: true }).filter((f) => f.isFile());
    expect(files.length).toBeGreaterThan(0);
    for (const { name } of files) {
      const bytes = readFileSync(join(dataDir, name)).toString('latin1');
      for (const secret of [parent, token, code]) expect(bytes.includes(secret), name).toBe(false);
    }
  };
  search();
  await close();
  search();
});

test('each side is kept to its own calls', async () => {
  const { as, laptop, parentToken } = setUp();
  const { token } = await laptop(juniper);
  await expect(as(token)('overview', {})).rejects.toMatchObject({ code: 'forbidden' });
  await expect(as(await parentToken())('sync', heartbeat())).rejects.toMatchObject({ code: 'forbidden' });
  await expect(as('nonsense')('overview', {})).rejects.toMatchObject({ code: 'unauthorised' });
});

test('sessions end at sign-out and after 30 days, and a wrong secret or name gets none', async () => {
  const { as, post, parentToken, clock, secret } = setUp();
  const token = await parentToken();
  await as(token)('overview', {});
  await post('/auth/sign-out', {}, token);
  await expect(as(token)('overview', {})).rejects.toMatchObject({ code: 'unauthorised' });
  const second = await parentToken('Sam');
  clock.now += 30 * day;
  await expect(as(second)('overview', {})).rejects.toMatchObject({ code: 'unauthorised' });
  for (const answer of [{ parent: 'Alex', secret: 'wrong' }, { parent: 'Mallory', secret }, null, {}]) {
    expect((await post('/auth/finish', answer)).status).toBe(401);
  }
});

test('development mode refuses production, other computers and short secrets', () => {
  const secret = 'x'.repeat(32);
  expect(() => developmentSignIn({ secret, nodeEnv: 'production' })).toThrow(/production/);
  expect(() => developmentSignIn({ secret: 'short', nodeEnv: 'test' })).toThrow(/32/);
  const env = {
    PROTOTYPE_MODE: 'development', PROTOTYPE_ORIGIN: 'http://localhost:8080', PROTOTYPE_DATA_DIR: '/d', PROTOTYPE_HOUSEHOLD: '/h',
  };
  expect(readConfig(env).host).toBe('127.0.0.1');
  for (const change of [
    { NODE_ENV: 'production' }, { PROTOTYPE_HOST: '0.0.0.0' }, { PROTOTYPE_ORIGIN: 'https://home.example' },
    { PROTOTYPE_MODE: undefined }, { PROTOTYPE_MODE: 'prod' }, { PROTOTYPE_PORT: '0' },
  ]) expect(() => readConfig({ ...env, ...change }), JSON.stringify(change)).toThrow();
  expect(() => readConfig({ ...env, PROTOTYPE_MODE: 'production' })).toThrow(/https/);
});

test('things not built say so', () => {
  expect(webPushNotifier).toThrow(/not built/);
});

// The verifier here is a stand-in, so this shows our flow around a passkey and not that a passkey works.
test('passkey flow: a challenge signs in once and the counter is kept', async () => {
  const seen: unknown[] = [];
  const s = setUp({
    signIn: passkeySignIn({
      origin: 'https://home.example',
      verifier: { async verify(input) { seen.push(input); return (input.answer as { good?: boolean }).good ? { newCounter: input.counter + 1 } : null; } },
    }),
  });
  const db = new DatabaseSync(join(s.dataDir, 'prototype.sqlite'));
  db.prepare('INSERT INTO passkeys VALUES (?, ?, ?, ?, ?)').run('key-1', 'Sam', new Uint8Array([1]), 4, 0);
  const begin = async () => (await (await s.post('/auth/begin', {})).json()) as { attempt: string; publicKey: { challenge: string } };
  const finish = (attempt: string, credential: object) => s.post('/auth/finish', { attempt, credential });

  const one = await begin();
  const ok = await finish(one.attempt, { id: 'key-1', good: true });
  const { token, parent } = (await ok.json()) as { token: string; parent: string };
  expect(parent).toBe('Sam');
  await s.as(token)('overview', {});
  expect(seen[0]).toMatchObject({ challenge: one.publicKey.challenge, relyingParty: 'home.example', counter: 4 });
  expect(db.prepare('SELECT counter FROM passkeys').get()).toEqual({ counter: 5 });

  expect((await finish(one.attempt, { id: 'key-1', good: true })).status).toBe(401);
  expect((await finish((await begin()).attempt, { id: 'key-1' })).status).toBe(401);
  expect((await finish((await begin()).attempt, { id: 'stranger', good: true })).status).toBe(401);
  const old = await begin();
  s.clock.now += 5 * 60_000;
  expect((await finish(old.attempt, { id: 'key-1', good: true })).status).toBe(401);
  db.close();
});
