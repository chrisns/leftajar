import { helpSites } from '@leftajar/contract';
import { createPrivateKey, type KeyObject } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { problemsIn, manifestUpdateUrl } from '../src/check-package.ts';
import { createKey, createLockedKey, readKey, unlockFrom } from '../src/key.ts';
import { promote, release, restage, undo, type Person, type Workspace } from '../src/release.ts';

// A bad package on this computer, or a stolen key. Every key here is made and thrown away.

const passphrase = 'correct horse battery staple';
let home: string;
let work: Fake;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'leftajar-guard-'));
  work = new Fake();
  writeFileSync(join(home, 'names.txt'), 'Bartholomew\n');
  settings({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1'], extensionId: createKey(join(home, 'locked.pem'), passphrase), signingKey: join(home, 'locked.pem'), neverShip: join(home, 'names.txt') });
});
afterEach(() => { rmSync(home, { recursive: true }); vi.restoreAllMocks(); });

const settings = (changes: object): void => {
  const path = join(home, 'settings.json');
  writeFileSync(path, JSON.stringify({ ...(existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}), ...changes }));
};
const everything = (): string => JSON.stringify(readdirSync(home, { recursive: true }).map(String).sort()
  .map((name) => [name, statSync(join(home, name)).isFile() ? readFileSync(join(home, name)).toString('base64') : '']));

const manifest = { manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', background: { service_worker: 'worker.js' } };
class Fake implements Workspace {
  at = '0.1.0';
  code = 'one\ntwo\nthree\n';
  extra: Record<string, unknown> = {};
  more: [string, string][] = [];
  broken = false;
  version(): string { return this.at; }
  setVersion(version: string): void { this.at = version; }
  test(): void { if (this.broken) throw new Error('npm run test failed'); }
  build(): Map<string, Buffer> {
    return new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: this.at, ...this.extra }))], ['worker.js', Buffer.from(this.code)], ...this.more.map(([name, text]): [string, Buffer] => [name, Buffer.from(text)])]);
  }
}
/** Notes each thing the person was asked, in order. */
function parent(answer = true): Person & { asked: string[] } {
  const asked: string[] = [];
  return {
    asked,
    agree: async (what) => { asked.push(what); return answer; },
    unlock: async (): Promise<KeyObject> => { asked.push('passphrase'); return readKey(join(home, 'locked.pem'), passphrase); },
  };
}

describe('the signing key', () => {
  test('a copy of the file is no use without the passphrase', async () => {
    const path = join(home, 'new.pem');
    await createLockedKey(path, async () => passphrase);
    expect(readFileSync(path, 'utf8')).toMatch(/^-----BEGIN ENCRYPTED PRIVATE KEY-----/);
    expect(statSync(path).mode & 0o777).toBe(0o600);
    expect(() => createPrivateKey(readFileSync(path))).toThrow();
    expect(() => readKey(path)).toThrow('locked with a passphrase');
    expect(readKey(path, passphrase).asymmetricKeyType).toBe('rsa');
  });
  test('is not made with a short passphrase, or one typed two ways, or over another key', async () => {
    const path = join(home, 'new.pem');
    await expect(createLockedKey(path, async () => 'nineteen characters')).rejects.toThrow('under 20');
    const typed = [passphrase, passphrase + 'r'];
    await expect(createLockedKey(path, async () => typed.shift()!)).rejects.toThrow('different');
    expect(existsSync(path)).toBe(false);
    await expect(createLockedKey(join(home, 'locked.pem'), async () => passphrase)).rejects.toThrow('never replaced');
  });
  test('an unlocked one is refused before anything is asked', () => {
    createKey(join(home, 'open.pem'));
    const ask = vi.fn();
    expect(() => unlockFrom(join(home, 'open.pem'), ask)).toThrow('not locked');
    expect(() => unlockFrom(join(home, 'typo.pem'), ask)).toThrow('No signing key');
    expect(ask).not.toHaveBeenCalled();
  });
  test('a wrong passphrase gets two more tries, changes nothing and is never repeated', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const typed = ['do-not-repeat-me', passphrase];
    expect((await unlockFrom(join(home, 'locked.pem'), async () => typed.shift()!)()).type).toBe('private');

    const before = everything();
    const ask = vi.fn(async () => 'do-not-repeat-me');
    const failed = release(home, work, { agree: async () => true, unlock: unlockFrom(join(home, 'locked.pem'), ask) }, 'patch');
    await expect(failed).rejects.toThrow(/^(?!.*do-not-repeat-me).*does not open/);
    expect(ask).toHaveBeenCalledTimes(3);
    expect(JSON.stringify(said.mock.calls)).not.toContain('do-not-repeat-me');
    expect(everything()).toBe(before);
  });
  test('is opened last, and only to sign', async () => {
    const person = parent();
    work.broken = true;
    await expect(release(home, work, person, 'patch')).rejects.toThrow('test failed');
    work.broken = false;
    work.code = 'fetch("https://jar.home.example")';
    await expect(release(home, work, person, 'patch')).rejects.toThrow('our server address');
    expect(person.asked).toEqual([]);
    work.code = 'fine';
    await release(home, work, person, 'patch');
    expect(person.asked).toEqual([expect.stringContaining('nothing to compare'), 'passphrase']);
    person.asked.length = 0;
    rmSync(join(home, 'locked.pem')); // promote and restage sign nothing, so they need no key at all
    promote(home, 'child-1');
    restage(home);
    expect(person.asked).toEqual([]);
  });
});

describe('what changed since the last release', () => {
  test('is said, file by file, with both to read, and tidied away', async () => {
    await release(home, work, parent(), 'patch');
    work.code = 'one\ntwo\nfetch("https://thief.example")\nthree\nfour\n';
    work.more = [['new.js', 'x']];
    let folders: string[] = [];
    const seen: string[] = [];
    await release(home, work, { ...parent(), agree: async (what) => {
      seen.push(what);
      folders = /diff -ru (\S+) (\S+)/.exec(what)!.slice(1);
      expect(folders.map((folder) => readFileSync(join(folder, 'worker.js'), 'utf8').includes('thief'))).toEqual([false, true]);
      return true;
    } }, 'patch');
    expect(seen[0]).toContain('worker.js: lines added 2, taken out 0');
    expect(seen[0]).toContain('new.js: NEW');
    expect(seen[0]).toMatch(/manifest\.json: lines added \d+/); // the version
    expect(folders.map((folder) => existsSync(folder))).toEqual([false, false]);
  });
  test('without a yes nothing is signed and nothing has changed', async () => {
    await release(home, work, parent(), 'patch');
    const before = everything();
    const person = parent(false);
    await expect(release(home, work, person, 'patch')).rejects.toThrow('did not say yes');
    expect(person.asked).toHaveLength(1); // not the passphrase
    expect(everything()).toBe(before);
    expect(work.at).toBe('0.1.0');
  });
  test('a lost last package is said, and does not stop a release', async () => {
    await release(home, work, parent(), 'patch');
    rmSync(join(home, 'kept/leftajar-0.1.0.crx'));
    const person = parent();
    await release(home, work, person, 'patch');
    expect(person.asked[0]).toContain('could not be compared');
  });
  test('an undo needs the passphrase and no reading: its code has been out before', async () => {
    await release(home, work, parent(), 'patch');
    work.code = 'bad';
    await release(home, work, parent(), 'patch');
    const person = parent();
    await undo(home, work, person, '0.1.0');
    expect(person.asked).toEqual(['passphrase']);
  });
});

describe('what the manifest asks for', () => {
  const real = JSON.parse(readFileSync(new URL('../../extension/static/manifest.json', import.meta.url), 'utf8')) as Record<string, unknown> & { permissions: string[] };
  const check = (changes: object): string[] => {
    // As the build writes it: kept out of every help site.
    const content_scripts = (real['content_scripts'] as object[]).map((script) => ({ ...script, exclude_matches: helpSites.map((domain) => `*://*.${domain}/*`) }));
    const whole = { ...real, content_scripts, version: '0.1.0', update_url: manifestUpdateUrl, ...changes };
    return problemsIn(new Map([['manifest.json', Buffer.from(JSON.stringify(whole))]]), '0.1.0', { baseAddress: 'https://jar.home.example', names: [] }).filter((problem) => !problem.includes('not in the package'));
  };
  test('the real one passes', () => { expect(check({})).toEqual([]); });
  test('a script of ours that could run in a help site is refused', () => { expect(check({ content_scripts: real['content_scripts'] })).toEqual([expect.stringContaining('content_scripts, which nobody agreed')]); });
  test.each([
    ['cookies', { permissions: [...real.permissions, 'cookies'] }], ['debugger', { permissions: [...real.permissions, 'debugger'] }],
    ['optional_permissions', { optional_permissions: ['history'] }], ['externally_connectable', { externally_connectable: { matches: ['https://thief.example/*'] } }],
    ['content_scripts', { content_scripts: [{ matches: ['<all_urls>'], js: ['x.js'] }] }], ['file:///*', { host_permissions: ['<all_urls>', 'file:///*'] }],
  ])('%s is refused', (what, changes) => { expect(check(changes)).toEqual([expect.stringContaining(`${what}, which nobody agreed`)]); });
  test('a thinner wall round VLC is refused', () => {
    const policy = real['content_security_policy'] as { extension_pages: string; sandbox: string };
    expect(check({ content_security_policy: { ...policy, sandbox: policy.sandbox.replace('connect-src blob:', 'connect-src *') } })).toEqual([expect.stringContaining('content_security_policy, which nobody agreed')]);
    expect(check({ content_security_policy: { ...policy, sandbox: policy.sandbox.replace('sandbox allow-scripts', 'sandbox allow-scripts allow-same-origin') } })).toEqual([expect.stringContaining('content_security_policy, which nobody agreed')]);
    expect(check({ sandbox: { pages: [] } })).toEqual([expect.stringContaining('sandbox, which nobody agreed')]);
  });
  test('VLC\'s engine is refused when a file of it is changed, added or missing', () => {
    const manifest = Buffer.from(JSON.stringify({ ...real, version: '0.1.0', update_url: manifestUpdateUrl }));
    const found = problemsIn(new Map([['manifest.json', manifest], ['vlc.html', Buffer.from('')], ['vlc/engine.js', Buffer.from('changed')], ['vlc/more.js', Buffer.from('')]]), '0.1.0', { baseAddress: 'https://jar.home.example', names: [] });
    expect(found).toEqual(expect.arrayContaining(['vlc/engine.js is not the VLC file that was agreed', 'vlc/more.js is not the VLC file that was agreed', 'vlc/libvlc.wasm is missing']));
  });

  test('INSTALL.md blocks the worst permissions on the laptop, and none that we need', () => {
    const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');
    const blocked = JSON.parse(/^\| `blocked_permissions` \| `(\[.*?\])` \|$/m.exec(install)?.[1] ?? '[]') as string[];
    expect(blocked).toEqual(expect.arrayContaining(['cookies', 'debugger', 'proxy', 'webRequest', 'userScripts', 'nativeMessaging']));
    expect(blocked.filter((name) => real.permissions.includes(name))).toEqual([]);
  });
});

test('a stolen key can be retired as INSTALL.md says: a new history, a new ID, and the old packages kept', async () => {
  await release(home, work, parent(), 'patch');
  await release(home, work, parent(), 'patch');
  promote(home, 'child-1');
  mkdirSync(join(home, 'retired'));
  for (const name of ['history.json', 'kept', 'staged']) renameSync(join(home, name), join(home, 'retired', name));
  const old = (JSON.parse(readFileSync(join(home, 'settings.json'), 'utf8')) as { extensionId: string }).extensionId;
  settings({ signingKey: join(home, 'locked-2.pem'), extensionId: createKey(join(home, 'locked-2.pem'), passphrase) });
  const person = { ...parent(), unlock: unlockFrom(join(home, 'locked-2.pem'), async () => passphrase) };
  const made = await release(home, work, person, 'patch');
  expect(made.release.extensionId).not.toBe(old);
  expect(made.release.version).toBe(work.at);
  expect(promote(home, 'child-1').release).toEqual(made.release);
  expect(readdirSync(join(home, 'retired/kept'))).toHaveLength(2);
});

test('packages do not run code as they install, and are at least a week old', () => {
  const lines = readFileSync(new URL('../../.npmrc', import.meta.url), 'utf8').split('\n');
  expect(lines).toEqual(expect.arrayContaining(['save-exact=true', 'ignore-scripts=true', 'min-release-age=7']));
});

test('the passphrase is never kept or said: not beside the key, in the history or in a package', async () => {
  const said = [vi.spyOn(console, 'log'), vi.spyOn(console, 'error')].map((s) => s.mockImplementation(() => undefined));
  const person = { ...parent(), unlock: unlockFrom(join(home, 'locked.pem'), async () => passphrase) };
  await release(home, work, person, 'patch');
  work.code = 'bad';
  await release(home, work, person, 'patch');
  await undo(home, work, person, '0.1.0');
  for (const name of readdirSync(home, { recursive: true }).map(String)) {
    const path = join(home, name);
    if (statSync(path).isFile()) expect(readFileSync(path).includes(passphrase), name).toBe(false);
  }
  expect(JSON.stringify(said.map((s) => s.mock.calls))).not.toContain(passphrase);
});
