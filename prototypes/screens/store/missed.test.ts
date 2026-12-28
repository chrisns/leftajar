// Faults found by review, each with the test that failed first: locks and old backups, days that dropped off the list, a full disk.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { uploads } from '#fixtures/uploads';
import { restore } from './backup.ts';
import { daysLater, household, TestHome } from './testing.ts';

let full = false;
vi.mock('node:fs/promises', async (real) => {
  const fs = await real<typeof import('node:fs/promises')>();
  return { ...fs, statfs: async (path: string) => (full ? { bavail: 1, bsize: 4096 } : fs.statfs(path)) };
});

const childId = 'nell', deviceId = 'laptop-1', localDate = uploads[0]!.event.localDate;
let t: TestHome;
beforeEach(async () => { full = false; t = await TestHome.make(); });
afterEach(() => t.end());

describe('a lock is never undone by an old backup', () => {
  /** A kept picture, a backup with it in, then the lock. */
  async function lockedAfterBackup(): Promise<{ pictureId: string; folder: string; backup: string }> {
    await t.uploadAll();
    const jo = await t.parent();
    const hold = await t.ok(jo, 'keep', { id: 'h1', childId, deviceId, minute: uploads[3]!.event.minute, note: 'x', reviewOn: '2027-01-05' });
    const pictureId = hold.fingerprints[0]!.pictureId, folder = join(t.folder, 'backups');
    await t.store!.nightlyBackup(folder);
    const backup = join(folder, readdirSync(folder)[0]!);
    await t.ok(jo, 'lockAway', { id: 'k1', childId, pictureId });
    return { pictureId, folder, backup };
  }
  async function putBack(backup: string): Promise<string> {
    await t.stop();
    t.dataDir = join(t.folder, 'fresh');
    await restore(backup, t.dataDir, t.passphrase);
    await t.start();
    return t.parent();
  }

  test('the picture stays shut, the page stays refused, and the lock is still listed', async () => {
    const { pictureId, backup } = await lockedAfterBackup();
    const before = await t.ok(await t.parent(), 'day', { childId, localDate });
    const refused = (await t.ok(t.nell, 'captureRules', {})).refusedPages;
    expect(refused).toHaveLength(1);
    const jo = await putBack(backup);
    expect((await t.call(jo, 'picture', { childId, pictureId })).error).toBe('not-found');
    expect((await t.ok(t.nell, 'captureRules', {})).refusedPages).toEqual(refused);
    expect(await t.ok(jo, 'lockedAway', { childId })).toMatchObject([{ id: 'k1', lockedBy: 'Jo' }]);
    expect((await t.ok(jo, 'status', {})).lockedAway).toEqual([{ childId, lockId: 'k1', mayBeInBackup: true }]);
    const after = await t.ok(jo, 'day', { childId, localDate });
    expect(after.putAway).toBeGreaterThan(0);
    // Nothing that was wiped from the day by the lock is back: every minute that is there says what it said before.
    for (const event of after.events) expect(event).toEqual(before.events.find((e) => e.id === event.id));
  });
  test('a picture deleted on advice does not come back', async () => {
    const { pictureId, backup } = await lockedAfterBackup();
    await t.ok(await t.parent(), 'closeLockAway', { childId, lockId: 'k1', outcome: 'deleted', advisedBy: '101', reference: 'ref 1', advisedOn: '2026-12-15' });
    const files = readdirSync(join(backup, 'pictures')).length;
    const jo = await putBack(backup);
    expect((await t.call(jo, 'picture', { childId, pictureId })).error).toBe('not-found');
    expect(t.pictureFiles().length).toBeLessThan(files);
    expect((await t.ok(jo, 'day', { childId, localDate })).putAway).toBe(0);
  });
  test('the list of locks beside the backups is sealed', async () => {
    const { folder } = await lockedAfterBackup();
    const list = readdirSync(folder).filter((name) => name.startsWith('locks-'));
    expect(list).toHaveLength(1);
    const bytes = readFileSync(join(folder, list[0]!)).toString('latin1');
    expect(bytes.startsWith('age-encryption.org/v1')).toBe(true);
    for (const words of ['nell', 'laptop-1', 'google']) expect(bytes).not.toContain(words);
  });
  test('with no list beside it, putting a backup back says so', async () => {
    mkdirSync(join(t.folder, 'alone'));
    await t.store!.backUp(join(t.folder, 'alone', 'b'));
    await t.stop();
    expect(await restore(join(t.folder, 'alone', 'b'), join(t.folder, 'fresh'), t.passphrase)).toEqual({ locks: null });
  });
});

describe('a day with something to say is always on the list', () => {
  test('a call for help is named, with its day, until somebody opens it', async () => {
    await t.ok(t.nell, 'tellParents', { id: 'help-1', minute: '2026-12-15T17:00:00Z', what: 'someone-was-horrible', pictureId: null });
    t.now += daysLater(1);
    const jo = await t.parent();
    const home = await t.ok(jo, 'home', {});
    expect(home.days).toEqual(['2026-12-15', '2026-12-16']);
    expect(home.unopened).toEqual([{ childId, flagId: 'help-1', localDate: '2026-12-15', minute: '2026-12-15T17:00:00Z' }]);
    expect((await t.ok(t.kit, 'myHome', {})).unopened).toEqual([]);
    await t.ok(jo, 'sawFlag', { childId, flagId: 'help-1' });
    expect((await t.ok(jo, 'home', {})).unopened).toEqual([]);
  });
  test('it is still there after the pictures of that day have gone', async () => {
    await t.ok(t.nell, 'tellParents', { id: 'help-1', minute: '2026-12-15T17:00:00Z', what: 'someone-was-horrible', pictureId: null });
    t.now += daysLater(40);
    expect((await t.ok(await t.parent(), 'home', {})).days).toContain('2026-12-15');
  });
  test('a flag a parent put there is not a call for help, and goes with its day', async () => {
    await t.uploadAll();
    const jo = await t.parent();
    await t.ok(jo, 'flag', { id: 'f1', childId, deviceId, minute: uploads[3]!.event.minute, reason: 'Ask what this is' });
    expect((await t.ok(jo, 'home', {})).unopened).toEqual([]);
    expect((await t.ok(jo, 'status', {})).flagsNobodyOpened).toEqual([]);
    t.now += daysLater(20);
    expect((await t.ok(await t.parent(), 'day', { childId, localDate })).flags).toEqual([]);
  });
  test('a day when every picture failed can still be opened the next day', async () => {
    await t.ok(t.nell, 'picturesBroken', { id: 'broken-1', localDate: '2026-12-15' });
    t.now += daysLater(1);
    expect((await t.ok(await t.parent(), 'home', {})).days).toContain('2026-12-15');
    expect((await t.ok(t.kit, 'myHome', {})).days).toEqual(['2026-12-16']);
  });
});

test('a disk too full to save pictures is said on the day and on the first page, until they arrive', async () => {
  full = true;
  expect((await t.uploadAll()).every((a) => a.result === 'retry')).toBe(true);
  t.now += daysLater(1);
  const jo = await t.parent();
  let home = await t.ok(jo, 'home', {});
  expect(home).toMatchObject({ notSaving: true });
  expect(home.days).toContain(localDate);
  expect((await t.ok(jo, 'status', {})).notSaving).toBe(true);
  expect((await t.ok(jo, 'day', { childId, localDate })).picturesBroken).toBe(true);
  full = false;
  await t.uploadAll();
  home = await t.ok(jo, 'home', {});
  expect(home.notSaving).toBe(false);
  expect((await t.ok(jo, 'day', { childId, localDate })).picturesBroken).toBe(false);
});

describe('backups', () => {
  test('half a backup left by a power cut is removed, and only that', async () => {
    const folder = join(t.folder, 'backups');
    for (const name of ['2026-12-10.part', 'holiday.part']) mkdirSync(join(folder, name, 'pictures'), { recursive: true });
    await t.store!.nightlyBackup(folder);
    expect(readdirSync(folder).sort()).toEqual([new Date(t.now).toISOString().slice(0, 10), 'holiday.part']);
  });
  test('a backup folder that cannot be written does not stop the server', async () => {
    await t.stop();
    writeFileSync(join(t.folder, 'a-file'), '');
    writeFileSync(join(t.folder, 'household.json'), JSON.stringify(household()));
    const server = spawn(process.execPath, [new URL('main.ts', import.meta.url).pathname, 'serve', t.dataDir, join(t.folder, 'household.json'), '--pictures-only'],
      { env: { ...process.env, PORT: '0', BACKUPS: join(t.folder, 'a-file', 'backups') } });
    let said = '';
    for (const stream of [server.stdout, server.stderr]) stream.on('data', (d: Buffer) => { said += d.toString(); });
    const ended = new Promise((done) => { server.on('exit', done); });
    await Promise.race([ended, vi.waitFor(() => { expect(said).toContain('Listening on'); }, { timeout: 15_000, interval: 100 })]);
    server.kill('SIGTERM');
    await ended;
    expect(said).toContain('Listening on');
    expect(said).toContain('BACKUP FAILED');
    expect(existsSync(join(t.folder, 'a-file', 'backups'))).toBe(false);
  }, 30_000);
});
