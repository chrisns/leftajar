import { execFileSync, spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@leftajar/contract';
import { expect, onTestFinished, test } from 'vitest';
import { beat, household, minuteAt, parentPage, passphrase, putRelease, temporary } from './helpers.ts';

const script = (name: string): string => new URL(`../src/${name}.ts`, import.meta.url).pathname;
const { PATH } = process.env;
type Env = Record<string, string>;

/** The real program, with nothing in its environment but what it is given. */
async function run(name: string, env: Env): Promise<{ origin: string; stop: () => Promise<number | null>; said: () => string }> {
  const child: ChildProcess = spawn(process.execPath, [script(name)], { env: { PATH, LEFTAJAR_PORT: '0', ...env } });
  onTestFinished(() => { child.kill('SIGKILL'); });
  let output = '';
  child.stdout!.on('data', (chunk: Buffer) => { output += chunk.toString(); });
  child.stderr!.on('data', (chunk: Buffer) => { output += chunk.toString(); });
  const deadline = Date.now() + 10_000;
  while (!/ on 127\.0\.0\.1:\d+ /.test(output)) {
    if (child.exitCode !== null || Date.now() > deadline) throw new Error('Did not start: ' + output);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  const stop = async (): Promise<number | null> => { const ended = once(child, 'exit'); child.kill('SIGTERM'); await ended; return child.exitCode; };
  return { origin: 'http://127.0.0.1:' + /127\.0\.0\.1:(\d+)/.exec(output)![1], stop, said: () => output };
}
const refusal = (name: string, env: Env): string => {
  const { status, stderr } = spawnSync(process.execPath, [script(name)], { env: { PATH, ...env }, encoding: 'utf8', timeout: 10_000 });
  expect(status).toBe(1);
  return stderr;
};
const admin = (dataDir: string, args: string[], input = ''): string =>
  execFileSync(process.execPath, [script('admin'), ...args], { env: { PATH, LEFTAJAR_DATA_DIR: dataDir }, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });

function familyEnv(): Env & { LEFTAJAR_DATA_DIR: string; LEFTAJAR_RELEASE_DIR: string } {
  const home = join(temporary(), 'household.json');
  writeFileSync(home, JSON.stringify(household));
  return {
    LEFTAJAR_ORIGIN: 'http://localhost:8080', LEFTAJAR_DATA_DIR: temporary(), LEFTAJAR_RELEASE_DIR: temporary(), LEFTAJAR_PARENT_DIR: parentPage(),
    LEFTAJAR_HOUSEHOLD: home, LEFTAJAR_PICTURE_KEY: randomBytes(32).toString('base64'),
  };
}

test('the family program: pair, send, stop, start again, and remove a lost laptop', async () => {
  const env = familyEnv();
  const first = await run('family-main', env);
  const signedIn = await fetch(first.origin + '/api/signIn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Alex', passphrase }) });
  const cookie = signedIn.headers.get('set-cookie')!.split(';')[0]!;
  const parent = createClient({ origin: first.origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } });
  const { code } = await parent('makePairingCode', { childId: 'juniper' });
  const joined = await createClient({ origin: first.origin, token: null, fetch })('pair', { code, installId: 'i', laptopName: 'Blue laptop', version: '0.1.0' });
  await createClient({ origin: first.origin, token: joined.token, fetch })('sendMinute', minuteAt(Date.now() - 60_000));
  expect(await first.stop()).toBe(0);
  expect(first.said()).not.toMatch(/castles|Juniper|Internal error/i);

  const second = await run('family-main', env);
  const laptop = createClient({ origin: second.origin, token: joined.token, fetch });
  expect((await laptop('myDay', { localDate: null })).childName).toBe('Juniper');
  expect(admin(env.LEFTAJAR_DATA_DIR, ['laptops'])).toContain(joined.deviceId);
  expect(admin(env.LEFTAJAR_DATA_DIR, ['record'])).toMatch(/parent {2}Alex {2}signed-in/);
  admin(env.LEFTAJAR_DATA_DIR, ['remove-laptop', joined.deviceId]); // While the server runs.
  await expect(laptop('heartbeat', beat())).rejects.toEqual(expect.objectContaining({ code: 'unauthorised' }));
  expect(await second.stop()).toBe(0);
});

test('the update program serves a release and stops cleanly', async () => {
  const releaseDir = temporary();
  putRelease(releaseDir, '0.1.0');
  const { origin, stop } = await run('updates-main', { LEFTAJAR_UPDATE_ORIGIN: 'http://localhost:8081', LEFTAJAR_RELEASE_DIR: releaseDir });
  expect(await (await fetch(origin + '/update/update.xml')).text()).toContain("version='0.1.0'");
  expect(await stop()).toBe(0);
});

test('unsafe or missing settings stop it at the door, without repeating them', () => {
  const env = familyEnv();
  const without = (name: string): Env => Object.fromEntries(Object.entries(env).filter(([key]) => key !== name));
  for (const name of Object.keys(env)) expect(refusal('family-main', without(name)), name).toContain('Set ' + name);
  expect(refusal('family-main', { ...env, NODE_ENV: 'production' })).toContain('must be https');
  expect(refusal('family-main', { ...env, LEFTAJAR_ORIGIN: 'http://192.168.0.9' })).toContain('must be https');
  expect(refusal('family-main', { ...env, LEFTAJAR_ORIGIN: 'https://family.invalid' })).toContain('example address');
  const shortKey = randomBytes(16).toString('base64');
  const said = refusal('family-main', { ...env, LEFTAJAR_PICTURE_KEY: shortKey });
  expect(said).toContain('must be 32 bytes');
  expect(said).not.toContain(shortKey);
  const updates = { LEFTAJAR_UPDATE_ORIGIN: 'https://updates.example.org', LEFTAJAR_RELEASE_DIR: '/nowhere' };
  for (const name of ['LEFTAJAR_PICTURE_KEY', 'LEFTAJAR_DATA_DIR', 'LEFTAJAR_HOUSEHOLD']) {
    expect(refusal('updates-main', { ...updates, [name]: 'x' })).toContain('must not be given to the public');
  }
});

test('the admin command makes a key and a passphrase hash', () => {
  expect(Buffer.from(admin('', ['new-key']), 'base64')).toHaveLength(32);
  expect(admin('', ['passphrase'], passphrase + '\n')).toMatch(/^scrypt-1:/);
  expect(() => admin('', ['passphrase'], 'short\n')).toThrow();
});
