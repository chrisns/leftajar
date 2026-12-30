import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Agree } from '../src/changes.ts';
import { createKey, unlockFrom } from '../src/key.ts';
import { fromOnePassword } from '../src/one-password.ts';
import { keptIn } from '../src/passphrase-cache.ts';
import { Records } from '../src/records.ts';
import { release, type Workspace } from '../src/release.ts';
import { beginTests, fingerprint, hasPassed } from '../src/tested.ts';

// A release with nobody at the keyboard. The key, the passphrase and `op` are all made up here. 1Password is never asked.

const passphrase = 'correct horse battery staple';
const reference = 'op://Some vault/Some item/password';
let home: string;
beforeEach(() => { home = mkdtempSync(join(tmpdir(), 'leftajar-unattended-')); });
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); rmSync(home, { recursive: true }); });

/** Stands in for 1Password's program, and notes the words it was called with. */
function pretendOp(answer: string): string {
  const bin = join(home, 'bin');
  mkdirSync(bin, { recursive: true });
  const calls = join(home, 'calls');
  writeFileSync(join(bin, 'op'), `#!/bin/sh\necho "$*" >> '${calls}'\n[ "$1" = --version ] && exit 0\n${answer}\n`);
  chmodSync(join(bin, 'op'), 0o755);
  vi.stubEnv('PATH', bin + delimiter + process.env['PATH']);
  return calls;
}
const key = (): string => { const path = join(home, 'locked.pem'); createKey(path, passphrase); return path; };

describe('the passphrase from 1Password', () => {
  test('opens the key, and only its address is ever in a command', async () => {
    const calls = pretendOp(`printf '%s' '${passphrase}'`);
    const said = [vi.spyOn(console, 'log'), vi.spyOn(console, 'error'), vi.spyOn(process.stdout, 'write'), vi.spyOn(process.stderr, 'write')];
    const unlock = unlockFrom(key(), fromOnePassword(reference), 1);
    expect(readFileSync(calls, 'utf8')).toBe('--version\n'); // not asked until it is time to sign
    expect((await unlock()).type).toBe('private');
    expect(readFileSync(calls, 'utf8')).toBe(`--version\nread --no-newline ${reference}\n`);
    expect(JSON.stringify(said.map((s) => s.mock.calls))).not.toContain(passphrase);
  });
  test('a wrong one is asked for once, and never repeated', async () => {
    const calls = pretendOp("printf 'do-not-repeat-me'");
    await expect(unlockFrom(key(), fromOnePassword(reference), 1)()).rejects.toThrow(/^(?!.*do-not-repeat-me).*does not open/);
    expect(readFileSync(calls, 'utf8').match(/^read/gm)).toHaveLength(1);
  });
  test('a refusal says why, without what was printed', async () => {
    pretendOp("printf 'do-not-repeat-me'; echo 'not signed in' >&2; exit 1");
    await expect(fromOnePassword(reference)('')).rejects.toThrow(/^(?!.*do-not-repeat-me).*not signed in/);
  });
  test('an empty answer is a refusal', async () => {
    pretendOp('true');
    await expect(fromOnePassword(reference)('')).rejects.toThrow('it was empty');
  });
  describe('kept for development', () => {
    const unlock = (path: string, cache: string) => unlockFrom(path, keptIn(cache, fromOnePassword(reference)), 2)();
    const asked = (calls: string): number => (readFileSync(calls, 'utf8').match(/^read/gm) ?? []).length;
    test('1Password is asked once, and only its owner can read the file', async () => {
      const calls = pretendOp(`printf '%s' '${passphrase}'`);
      const [path, cache] = [key(), join(home, 'kept/passphrase')];
      for (let i = 0; i < 3; i += 1) expect((await unlock(path, cache)).type).toBe('private');
      expect(asked(calls)).toBe(1);
      expect([statSync(cache).mode & 0o777, statSync(dirname(cache)).mode & 0o777]).toEqual([0o600, 0o700]);
      chmodSync(cache, 0o644);
      await expect(unlock(path, cache)).rejects.toThrow('only you can read');
    });
    test('an old one is thrown away and asked for again', async () => {
      const calls = pretendOp(`printf '%s' '${passphrase}'`);
      const cache = join(home, 'passphrase');
      writeFileSync(cache, 'the last one', { mode: 0o600 });
      vi.spyOn(console, 'error').mockReturnValue();
      expect((await unlock(key(), cache)).type).toBe('private');
      expect(asked(calls)).toBe(1);
      expect(readFileSync(cache, 'utf8')).toBe(passphrase);
    });
    test('nothing is kept when 1Password refuses', async () => {
      pretendOp('exit 1');
      await expect(unlock(key(), join(home, 'passphrase'))).rejects.toThrow('1Password');
      expect(existsSync(join(home, 'passphrase'))).toBe(false);
    });
  });
  describe('in an Environment', () => {
    const id = 'a1'.repeat(13);
    const holds = (...secrets: object[]): string => pretendOp(`printf '%s' '${JSON.stringify(secrets)}'`);
    const other = { name: 'OTHER', value: 'do-not-repeat-me', concealed: true };
    test('only the one named is taken, and it is not in the command', async () => {
      const calls = holds(other, { name: 'SIGNING', value: passphrase, concealed: true });
      expect((await unlockFrom(key(), fromOnePassword(`op-environment://${id}/SIGNING`), 1)()).type).toBe('private');
      expect(readFileSync(calls, 'utf8')).toBe(`--version\nenvironment secret list ${id} --reveal --format=json\n`);
    });
    test('one that is missing, there twice or unreadable is refused, and no other is named', async () => {
      const ask = () => fromOnePassword(`op-environment://${id}/SIGNING`)('');
      holds(other);
      await expect(ask()).rejects.toThrow(/^(?!.*(do-not-repeat-me|OTHER)).*no one secret called SIGNING/);
      holds({ ...other, name: 'SIGNING' }, { ...other, name: 'SIGNING' });
      await expect(ask()).rejects.toThrow(/^(?!.*do-not-repeat-me).*no one secret/);
      pretendOp("printf 'do-not-repeat-me'");
      await expect(ask()).rejects.toThrow(/^(?!.*do-not-repeat-me).*cannot be read/);
    });
  });
  test('its address is taken from the private settings only', () => {
    const write = (name: string, what: object): void => { writeFileSync(join(home, name), JSON.stringify(what)); };
    const shared = { baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1'], extensionId: 'a'.repeat(32), signingKey: 'x', neverShip: 'y' };
    write('settings.json', shared);
    expect(new Records(home).settings().passphraseFrom).toBeUndefined();
    write('settings.local.json', { passphraseFrom: reference });
    expect(new Records(home).settings()).toMatchObject({ baseAddress: shared.baseAddress, passphraseFrom: reference });
    write('settings.local.json', { passphraseFrom: reference, passphraseCache: '~/somewhere/passphrase' });
    expect(new Records(home).settings()).toMatchObject({ passphraseCache: '~/somewhere/passphrase' });
    for (const wrong of ['passphrase', new URL('../passphrase', import.meta.url).pathname]) {
      write('settings.local.json', { passphraseFrom: reference, passphraseCache: wrong });
      expect(() => new Records(home).settings()).toThrow('outside this project');
    }
    write('settings.local.json', { passphraseFrom: passphrase });
    expect(() => new Records(home).settings()).toThrow('must be like op://');
    write('settings.json', { ...shared, passphraseFrom: reference });
    expect(() => new Records(home).settings()).toThrow('settings.json is public');
  });
  // The copy that proof/scripts/fresh-install.ts makes is not in git.
  test.runIf(spawnSync('git', ['rev-parse', '--git-dir'], { cwd: import.meta.dirname }).status === 0)('git ignores the private settings, the changes and the note of the tests', () => {
    const root = new URL('..', import.meta.url).pathname;
    const { stdout } = spawnSync('git', ['check-ignore', 'settings.local.json', 'changes.diff', 'tested.json'], { cwd: root, encoding: 'utf8' });
    expect(stdout.trim().split('\n')).toEqual(['settings.local.json', 'changes.diff', 'tested.json']);
  });
});

test('a yes is for exactly the files that were read, and the diff holds every changed line', async () => {
  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
  writeFileSync(join(home, 'settings.json'), JSON.stringify({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1'], extensionId: createKey(join(home, 'locked.pem'), passphrase), signingKey: join(home, 'locked.pem'), neverShip: join(home, 'names.txt') }));
  let [at, code] = ['0.1.0', 'one\n'];
  const work: Workspace = {
    version: () => at, setVersion: (version) => { at = version; }, test: () => undefined,
    build: () => new Map([['manifest.json', Buffer.from(JSON.stringify({ manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', version: at, background: { service_worker: 'worker.js' } }))], ['worker.js', Buffer.from(code)]]),
  };
  const unlock = unlockFrom(join(home, 'locked.pem'), async () => passphrase);
  const seen: Parameters<Agree>[1][] = [];
  let diff = '';
  const look = { unlock, agree: async (_what: string, change: Parameters<Agree>[1]) => { seen.push(change); diff = change.diff(); return false; } };
  await release(home, work, { unlock, agree: async () => true }, 'patch');
  code = 'one\nfetch("https://thief.example")\n';
  for (const more of ['', '', '// and more']) { code += more; await expect(release(home, work, look, 'patch')).rejects.toThrow('did not say yes'); }
  expect(seen[0]!.code).toMatch(/^[0-9a-f]{32}$/);
  expect(seen[1]!.code).toBe(seen[0]!.code);
  expect(seen[2]!.code).not.toBe(seen[0]!.code);
  expect(diff).toContain('+fetch("https://thief.example")');
});

describe('code that has passed everything is not tested again', () => {
  let root: string;
  const write = (name: string, what: string): void => { mkdirSync(dirname(join(root, name)), { recursive: true }); writeFileSync(join(root, name), what); };
  const pack = (version: string, more = ''): void => { write('extension/package.json', `{ "name": "x", "version": "${version}"${more} }`); };
  beforeEach(() => {
    root = join(home, 'code');
    write('.gitignore', 'tested.json\nnode_modules\n');
    write('a.ts', 'one');
    write('release/b.ts', 'one');
    pack('0.1.0');
    spawnSync('git', ['init', '-q'], { cwd: root });
  });
  test('for half a day', () => {
    expect(hasPassed(root)).toBe(false);
    beginTests(root)();
    expect(hasPassed(root)).toBe(true);
    expect(hasPassed(root, Date.now() + 13 * 60 * 60_000)).toBe(false);
    expect(hasPassed(root, Date.now() - 60_000)).toBe(false); // noted in the future
  });
  test('a changed, new or lost file, or other packages, and it is', () => {
    const changes = [() => { write('a.ts', 'two'); }, () => { write('c.ts', ''); }, () => { rmSync(join(root, 'c.ts')); }, () => { write('node_modules/.package-lock.json', '{}'); }, () => { pack('0.1.0', ', "type": "module"'); }];
    for (const change of changes) { beginTests(root)(); expect(hasPassed(root)).toBe(true); change(); expect(hasPassed(root)).toBe(false); }
  });
  test('the number of the release may differ, as that is written after the tests', () => {
    beginTests(root)();
    pack('0.1.1');
    expect(hasPassed(root)).toBe(true);
  });
  test('nothing is noted before the end, or if a file changed meanwhile, and a spoilt note is no pass', () => {
    beginTests(root)();
    const passed = beginTests(root);
    expect(hasPassed(root)).toBe(false); // the old note went as the tests began
    write('a.ts', 'three');
    expect(passed).toThrow('changed while the tests ran');
    expect(hasPassed(root)).toBe(false);
    write('release/tested.json', 'spoilt');
    expect(hasPassed(root)).toBe(false);
    expect(() => fingerprint(home)).toThrow('git lists no files');
  });
  test('only a run of everything notes a pass, and everything has the unit tests in it', async () => {
    const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
    expect(read('proof/scripts/all.ts')).toContain('known.every(({ script }) => scripts.includes(script)) ? beginTests(root) : null');
    // Between them the shares of a fresh install run every unit test, and one of them the types and the builds.
    const { known } = await import('../../proof/scripts/known.ts');
    const installs = known.map(({ script }) => script).filter((script) => script.startsWith('proof/scripts/fresh-install.ts'));
    expect(installs).toEqual(['ci', 'install'].flatMap((name) => ['1/3', '2/3', '3/3'].map((share) => `proof/scripts/fresh-install.ts --with ${name} --share ${share}`)));
    expect(read('proof/scripts/fresh-install.ts')).toContain("run('npm', 'test', '--', '--shard=' + share)");
    expect(read('proof/scripts/fresh-install.ts')).toContain("run('npm', 'run', 'check')");
  });
});
