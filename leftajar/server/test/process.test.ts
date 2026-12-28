import { execFileSync, spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createClient } from '@leftajar/contract';
import { expect, onTestFinished, test, vi } from 'vitest';
import { openDatabase, transaction } from '../src/db.ts';
import { logError } from '../src/serve.ts';
import { beat, day, household, minute, minuteAt, parentPage, passphrase, pictureFiles, putRelease, setUp, shown, temporary } from './helpers.ts';

const script = (name: string): string => new URL(`../src/${name}.ts`, import.meta.url).pathname;
const { PATH } = process.env;
type Env = Record<string, string>;

/** The real program, with nothing in its environment but what it is given. */
async function run(name: string, env: Env): Promise<{ origin: string; stop: () => Promise<number | null>; said: () => string; signal: (name: NodeJS.Signals) => void }> {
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
  return { origin: 'http://127.0.0.1:' + /127\.0\.0\.1:(\d+)/.exec(output)![1], stop, said: () => output, signal: (name) => { child.kill(name); } };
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
  expect(() => admin(env.LEFTAJAR_DATA_DIR, ['remove-laptop', joined.deviceId])).toThrow();
  expect(admin(env.LEFTAJAR_DATA_DIR, ['record']).split('\n').filter((line) => line.includes('removed-laptop'))).toEqual([expect.stringContaining(`server  admin.mjs  removed-laptop  juniper  ${joined.deviceId}`)]);
  await expect(laptop('heartbeat', beat())).rejects.toEqual(expect.objectContaining({ code: 'unauthorised' }));
  expect(await second.stop()).toBe(0);
});

test('what is kept and locked away outlives the server being killed, and only the command on the server deletes it', async () => {
  const env = familyEnv();
  const now = Date.now();
  const before = await setUp({ dataDir: env.LEFTAJAR_DATA_DIR, key: Buffer.from(env.LEFTAJAR_PICTURE_KEY!, 'base64'), at: now });
  const child = await before.laptop();
  const sent = [minuteAt(now - 30 * minute, [shown('https://docs.example/rivers')]), minuteAt(now - 10 * minute)];
  for (const one of sent) await child.call('sendMinute', one);
  await before.close();
  const idOf = (i: number): string => { const [w] = sent[i]!.windows; return w?.pictured ? w.picture.id : ''; };

  const first = await run('family-main', env);
  const signedIn = await fetch(first.origin + '/api/signIn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Alex', passphrase }) });
  const cookie = signedIn.headers.get('set-cookie')!.split(';')[0]!;
  const parent = (origin: string) => createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } });
  const { keepId } = await parent(first.origin)('keepPicture', { keepId: 'press-1', pictureId: idOf(0), note: 'Kept', reviewOn: null });
  await parent(first.origin)('lockPictures', { pictureIds: [idOf(1)] });
  first.signal('SIGKILL');

  const second = await run('family-main', env);
  expect((await parent(second.origin)('day', { childId: 'juniper', localDate: null })).kept!.map((k) => k.keepId)).toEqual([keepId]);
  const said = ['PC Example', 'CAD 123', '2026-12-08'];
  const line = admin(env.LEFTAJAR_DATA_DIR, ['locked']);
  expect(line).toMatch(/juniper.*1 pictures {2}locked by Alex/);
  expect(line).not.toMatch(/castles/i);
  expect(() => admin(env.LEFTAJAR_DATA_DIR, ['delete-locked', keepId, ...said])).toThrow();
  const lockId = line.split('  ')[0]!;
  expect(() => admin(env.LEFTAJAR_DATA_DIR, ['delete-locked', lockId])).toThrow();
  const locked = (): number => readdirSync(join(env.LEFTAJAR_DATA_DIR, 'locked')).length;
  expect([pictureFiles(env.LEFTAJAR_DATA_DIR).length, locked()]).toEqual([2, 2]);
  admin(env.LEFTAJAR_DATA_DIR, ['delete-locked', lockId, ...said]); // While the server runs.
  expect([pictureFiles(env.LEFTAJAR_DATA_DIR).length, locked()]).toEqual([2, 0]);
  expect(admin(env.LEFTAJAR_DATA_DIR, ['record'])).toContain('told by PC Example, reference CAD 123, on 2026-12-08');
  expect(admin(env.LEFTAJAR_DATA_DIR, ['locked'])).toBe('');
  expect((await parent(second.origin)('overview', {})).lockedAway).toEqual([]);
  expect(await second.stop()).toBe(0);
});

test('the family program deletes old pictures every hour by itself, with nobody asking and no restart', async () => {
  const env = familyEnv();
  const now = Date.now();
  const before = await setUp({ dataDir: env.LEFTAJAR_DATA_DIR, key: Buffer.from(env.LEFTAJAR_PICTURE_KEY!, 'base64'), at: now });
  const child = await before.laptop();
  // Past their days in half an hour, and in an hour and a half.
  for (const left of [30, 90]) await child.call('sendMinute', minuteAt(now - 7 * day + left * minute));
  await before.close();

  const anHourOn = new URL('an-hour-on.ts', import.meta.url).href;
  const { signal, stop, said } = await run('family-main', { ...env, NODE_OPTIONS: '--import=' + anHourOn });
  const files = (): number => pictureFiles(env.LEFTAJAR_DATA_DIR).length;
  expect(files()).toBe(4); // The clean-up at start had nothing to do.
  signal('SIGUSR2');
  await expect.poll(files, { timeout: 4000 }).toBe(2);
  signal('SIGUSR2');
  await expect.poll(files, { timeout: 4000 }).toBe(0);
  expect(await stop()).toBe(0);
  expect(said()).not.toContain('Internal error');
});

test('the update program serves a release and stops cleanly', async () => {
  const releaseDir = temporary();
  putRelease(join(releaseDir, 'trial'), '0.1.0');
  const { origin, stop } = await run('updates-main', { LEFTAJAR_UPDATE_ORIGIN: 'http://localhost:8081', LEFTAJAR_RELEASE_DIR: releaseDir });
  expect(await (await fetch(origin + '/update/trial/update.xml')).text()).toContain("version='0.1.0'");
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

test('the log tells a full, locked or damaged database apart, and never repeats a message', () => {
  const printed = vi.spyOn(console, 'error').mockImplementation(() => {});
  onTestFinished(() => { printed.mockRestore(); });
  const logged = (work: () => unknown): string => {
    printed.mockClear();
    try { work(); } catch (error) { logError(error); }
    const text = printed.mock.calls.map(String).join('\n');
    expect(text).not.toContain('castles');
    return text.split('\n')[0]!;
  };
  const directory = temporary();
  const path = join(directory, 'real.sqlite');
  const db = openDatabase(path);
  onTestFinished(() => { db.close(); });

  db.exec('CREATE TABLE filler (words TEXT) STRICT; PRAGMA max_page_count = 1'); // No room to grow.
  // SQLite undoes the transaction itself when it is full, so our own ROLLBACK then fails too.
  expect(logged(() => transaction(db, () => db.prepare('INSERT INTO filler VALUES (?)').run('castles'.repeat(10_000)))))
    .toBe('Internal error: Error ERR_SQLITE_ERROR 13 database or disk is full');
  expect(transaction(db, () => 'still works')).toBe('still works');

  const other = new DatabaseSync(path, { timeout: 0 });
  onTestFinished(() => { other.close(); });
  expect(logged(() => transaction(db, () => { other.exec('BEGIN IMMEDIATE'); }))).toBe('Internal error: Error ERR_SQLITE_ERROR 5 database is locked');

  writeFileSync(join(directory, 'damaged.sqlite'), 'castles '.repeat(1000));
  expect(logged(() => openDatabase(join(directory, 'damaged.sqlite')))).toBe('Internal error: Error ERR_SQLITE_ERROR 26 file is not a database');

  expect(() => db.exec('SELECT castles')).toThrow('castles'); // SQLite's own message can quote what it was given.
  expect(logged(() => { db.exec('SELECT castles'); })).toBe('Internal error: Error ERR_SQLITE_ERROR 1 SQL logic error');
  expect(logged(() => JSON.parse('castles'))).toBe('Internal error: SyntaxError ');
});
