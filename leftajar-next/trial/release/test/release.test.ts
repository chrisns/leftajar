import { generateKeyPairSync } from 'node:crypto';
import { Release } from '@leftajar/contract';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { manifestUpdateUrl, problemsIn } from '../src/check-package.ts';
import { signCrx } from '../src/crx.ts';
import { createKey, extensionIdOf, readKey } from '../src/key.ts';
import { promote, release, restage, undo, type Workspace } from '../src/release.ts';
import { openCrx } from '../src/verify.ts';
import { withVersion } from '../src/workspace.ts';
import { zip } from '../src/zip.ts';

let home: string;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'leftajar-release-'));
  const extensionId = createKey(join(home, 'test.pem'));
  writeFileSync(join(home, 'names.txt'), '# children\nBartholomew\n');
  setSettings({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') });
});
afterEach(() => rmSync(home, { recursive: true }));

const setSettings = (changes: object): void => {
  const path = join(home, 'settings.json');
  writeFileSync(path, JSON.stringify({ ...(existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}), ...changes }));
};
const text = (path: string): string => readFileSync(join(home, path), 'utf8');
const inChannel = (channel: string) => Release.parse(JSON.parse(text(`staged/${channel}/release.json`)));
/** Every file and its bytes, to show that a refusal changed nothing. */
const everything = (): string => JSON.stringify(readdirSync(home, { recursive: true }).map(String).sort()
  .map((name) => [name, statSync(join(home, name)).isFile() ? readFileSync(join(home, name)).toString('base64') : '']));

const manifest = { manifest_version: 3, name: 'Leftajar', minimum_chrome_version: '140', background: { service_worker: 'background.js' } };
class Fake implements Workspace {
  at = '0.1.0';
  code = 'console.log("first")';
  extra: Record<string, unknown> = {};
  broken = false;
  builds = 0;
  version(): string { return this.at; }
  setVersion(version: string): void { this.at = version; }
  test(): void { if (this.broken) throw new Error('npm run test failed'); }
  build(): Map<string, Buffer> {
    this.builds += 1;
    return new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: this.at, ...this.extra }))], ['background.js', Buffer.from(this.code)]]);
  }
}

describe('the package', () => {
  const files = new Map([['b/two.js', Buffer.from('two'.repeat(500))], ['a.js', Buffer.from('')], ['manifest.json', Buffer.from('{}')]]);

  test('opens one made by the older tool, which ChromeOS installed in the VM', () => {
    const opened = openCrx(Buffer.from(readFileSync(new URL('made-by-crx3py.b64', import.meta.url), 'utf8'), 'base64'));
    expect(opened.extensionId).toBe('mpoehhfancjhjkkjfkafcobopbjnffbm');
    expect(opened.files.has('manifest.json')).toBe(true);
  });

  test('reads back what was signed, the same bytes every time', () => {
    const key = readKey(join(home, 'test.pem'));
    const crx = signCrx(zip(files), key);
    expect(openCrx(crx).files).toEqual(new Map([...files].sort()));
    expect(openCrx(crx).extensionId).toBe(extensionIdOf(key));
    expect(signCrx(zip(new Map([...files].reverse())), key).equals(crx)).toBe(true);
  });

  test('an ordinary unzip agrees with the zip', () => {
    writeFileSync(join(home, 'p.zip'), zip(files));
    expect(spawnSync('unzip', ['-tq', join(home, 'p.zip')]).status).toBe(0);
    expect(spawnSync('unzip', ['-p', join(home, 'p.zip'), 'b/two.js'], { encoding: 'utf8' }).stdout).toBe('two'.repeat(500));
  });

  test('one changed byte anywhere is noticed', () => {
    const crx = signCrx(zip(files), readKey(join(home, 'test.pem')));
    for (let at = 0; at < crx.length; at += 7) {
      const bad = Buffer.from(crx);
      bad[at]! ^= 1;
      expect(() => openCrx(bad), `byte ${at}`).toThrow();
    }
  });
});

describe('the key', () => {
  test('is private, is never replaced and is never made by accident', () => {
    const path = join(home, 'test.pem');
    expect(statSync(path).mode & 0o777).toBe(0o600);
    expect(() => createKey(path)).toThrow('never replaced');
    expect(() => readKey(join(home, 'typo.pem'))).toThrow('No signing key');
    expect(existsSync(join(home, 'typo.pem'))).toBe(false);
    chmodSync(path, 0o644);
    expect(() => readKey(path)).toThrow('chmod 600');
  });
  test('a file that is not a key is not quoted in the error', () => {
    writeFileSync(join(home, 'bad.pem'), 'do-not-repeat-me', { mode: 0o600 });
    expect(() => readKey(join(home, 'bad.pem'))).toThrow(/^(?!.*do-not-repeat-me).*not a private key/);
  });
});

describe('a release', () => {
  test('the first is what the source says, and only trial gets it', () => {
    const made = release(home, new Fake(), 'patch');
    expect(made.release.version).toBe('0.1.0');
    expect(readdirSync(join(home, 'staged'))).toEqual(['trial']);
    expect(inChannel('trial')).toEqual(made.release);
    const crx = readFileSync(join(home, 'staged/trial', made.release.file));
    const opened = openCrx(crx);
    expect(opened.sha256).toBe(made.release.sha256);
    expect(JSON.parse(opened.files.get('manifest.json')!.toString())).toMatchObject({ version: '0.1.0', update_url: manifestUpdateUrl });
    expect(text('staged/trial/update.xml')).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<gupdate xmlns="http://www.google.com/update2/response" protocol="2.0">
  <app appid="${opened.extensionId}">
    <updatecheck codebase="https://jar.home.example/update/trial/leftajar-0.1.0.crx" version="0.1.0" prodversionmin="140" hash_sha256="${opened.sha256}"/>
  </app>
</gupdate>
`);
  });

  test('raises the version, and a child gets the very same package later', () => {
    const work = new Fake();
    release(home, work, 'patch');
    promote(home, 'child-1');
    expect(release(home, work, 'minor').release.version).toBe('0.2.0');
    expect(work.at).toBe('0.2.0');
    expect(inChannel('child-1').version).toBe('0.1.0');
    const builds = work.builds;
    promote(home, 'child-1');
    expect(inChannel('child-1')).toEqual(inChannel('trial'));
    expect(work.builds).toBe(builds);
    expect(readFileSync(join(home, 'staged/child-1/leftajar-0.2.0.crx')).equals(readFileSync(join(home, 'staged/trial/leftajar-0.2.0.crx')))).toBe(true);
    expect(existsSync(join(home, 'staged/child-2'))).toBe(false);
    expect(() => promote(home, 'child-1')).toThrow('already has 0.2.0');
    expect(() => promote(home, 'trial')).toThrow('not one of');
  });

  test('keeps the package before, for a laptop half way through fetching it, and no older', () => {
    const work = new Fake();
    for (let i = 0; i < 3; i += 1) release(home, work, 'patch');
    expect(readdirSync(join(home, 'staged/trial')).sort()).toEqual(['leftajar-0.1.1.crx', 'leftajar-0.1.2.crx', 'release.json', 'update.xml']);
    expect(readdirSync(join(home, 'kept'))).toHaveLength(3);
  });

  test('staged/ can be lost and written again', () => {
    release(home, new Fake(), 'patch');
    const before = everything();
    rmSync(join(home, 'staged'), { recursive: true });
    restage(home);
    expect(everything()).toBe(before);
  });
});

describe('a refusal changes nothing', () => {
  let work: Fake;
  const refused = (act: () => unknown, why: string | RegExp): void => {
    const [files, version] = [everything(), work.at];
    expect(act).toThrow(why);
    expect(everything()).toBe(files);
    expect(work.at).toBe(version);
  };
  beforeEach(() => { work = new Fake(); release(home, work, 'patch'); });

  test('the version does not rise', () => {
    refused(() => release(home, work, '0.1.0'), 'not newer');
    refused(() => release(home, work, '0.0.9'), 'not newer');
    refused(() => release(home, work, '0.01'), 'Use a version');
    refused(() => release(home, work, 'big'), 'not patch');
  });
  test('the build ignored the version', () => { work.extra = { version: '0.1.0' }; refused(() => release(home, work, 'patch'), 'made version 0.1.0'); });
  test('the tests fail', () => { work.broken = true; refused(() => release(home, work, 'patch'), 'test failed'); });
  test('the key is another one, or the ID in the settings was changed', () => {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    writeFileSync(join(home, 'other.pem'), privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
    setSettings({ signingKey: join(home, 'other.pem') });
    refused(() => release(home, work, 'patch'), 'different extension');
    setSettings({ extensionId: extensionIdOf(privateKey) }); // both changed together
    refused(() => release(home, work, 'patch'), 'fixed at the first release');
  });
  test('the server address moved', () => { setSettings({ baseAddress: 'https://elsewhere.example' }); refused(() => release(home, work, 'patch'), 'fixed at the first release'); });
  test('there is no list of names', () => { writeFileSync(join(home, 'names.txt'), '# nobody\n'); refused(() => release(home, work, 'patch'), 'one on each line'); });
  test('the history was lost', () => { rmSync(join(home, 'history.json')); refused(() => release(home, work, 'patch'), 'Restore it'); });
  test('something private is inside', () => { work.code = 'fetch("https://jar.home.example")'; refused(() => release(home, work, 'patch'), 'our server address'); });
  test('a kept package was swapped', () => {
    work.code = 'other'; release(home, work, 'patch');
    writeFileSync(join(home, 'kept/leftajar-0.1.1.crx'), readFileSync(join(home, 'kept/leftajar-0.1.0.crx')));
    refused(() => promote(home, 'child-1'), 'not the package that was released');
  });
});

describe('what may not be inside', () => {
  const check = (code: string, extra: object = {}, more: [string, string][] = []): string[] => problemsIn(
    new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: '0.1.0', update_url: manifestUpdateUrl, ...extra }))], ['background.js', Buffer.from(code)], ...more.map(([n, t]): [string, Buffer] => [n, Buffer.from(t)])]),
    '0.1.0', { baseAddress: 'https://jar.home.example', names: ['Bartholomew'] });

  test('an ordinary package passes', () => {
    expect(check('const v = "Use a version such as 0.1.0"; fetch("https://childline.org.uk"); chrome.runtime.getManifest().version; "127.0.0.1"; "myhome.example.org"')).toEqual([]);
  });
  test.each([
    ['our server address', '"https://JAR.home.example/api"'], ['our domain', '"other.home.example"'], ['a home network address', '"http://192.168.1.4:80"'],
    ['a private key', '-----BEGIN RSA PRIVATE KEY-----'], ['a token', `"ghp_${'a'.repeat(36)}"`], ['a path on this computer', '// /Users/someone/project/'],
    ['turn the extension off', 'chrome.management.uninstallSelf()'], ['its own version', 'const VERSION="0.1.0"'], ['name 1 on your list', 'hello("bartholomew")'],
  ])('%s', (what, code) => { expect(check(code)).toContainEqual(expect.stringContaining(what)); });
  test('another server of ours, once it is on the list', () => {
    const files = new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: '0.1.0', update_url: manifestUpdateUrl }))], ['background.js', Buffer.from('fetch("https://family.elsewhere.example/api")')]]);
    const look = (names: string[]) => problemsIn(files, '0.1.0', { baseAddress: 'https://jar.home.example', names });
    expect(look(['family.elsewhere.example'])).toEqual(['background.js holds name 1 on your list']);
    expect(look(['Bartholomew'])).toEqual([]); // only the list can know it
  });
  test('and never says the name', () => { expect(check('Bartholomew').join()).not.toMatch(/bartholomew/i); });
  test('the name in a file name or the manifest', () => {
    expect(check('', { name: "Bartholomew's jar" })).toHaveLength(1);
    expect(check('', {}, [['bartholomew.png', '']])).toHaveLength(1);
  });
  test('stray files, missing files and a wrong manifest', () => {
    expect(check('', {}, [['background.js.map', '{}'], ['.env', '']])).toHaveLength(2);
    expect(check('', { icons: { 128: 'icon.png' }, storage: { managed_schema: 'schema.json' } })).toHaveLength(2);
    expect(check('', { update_url: 'https://clients2.google.com/service/update2/crx', key: 'abc', manifest_version: 2 })).toHaveLength(3);
  });
});

test('the version is changed in the real extension/package.json and nothing else is', () => {
  const real = readFileSync(new URL('../../extension/package.json', import.meta.url), 'utf8');
  const { version } = JSON.parse(real) as { version: string };
  const raised = withVersion(real, '9.8.7');
  expect(JSON.parse(raised)).toEqual({ ...JSON.parse(real), version: '9.8.7' });
  expect(withVersion(raised, version)).toBe(real);
  expect(() => withVersion('{"name":"x"}', '1.0.0')).toThrow('no version');
});

describe('an undo', () => {
  test('is the older code under a higher number, for each channel that has the bad one', () => {
    const work = new Fake();
    release(home, work, 'patch');
    promote(home, 'child-1');
    promote(home, 'child-2');
    work.code = 'console.log("bad")';
    release(home, work, 'patch');
    promote(home, 'child-1');
    work.broken = true; // an undo must not wait for the tests
    const made = undo(home, work, '0.1.0');
    expect(made).toMatchObject({ release: { version: '0.1.2' }, channels: ['trial', 'child-1'] });
    expect(inChannel('child-2').version).toBe('0.1.0');
    expect(work.at).toBe('0.1.2');

    const [good, again] = ['0.1.0', '0.1.2'].map((v) => openCrx(readFileSync(join(home, `kept/leftajar-${v}.crx`))).files) as [Map<string, Buffer>, Map<string, Buffer>];
    expect([...again.keys()]).toEqual([...good.keys()]);
    for (const [name, data] of good) if (name !== 'manifest.json') expect(again.get(name)).toEqual(data);
    const { version: _old, ...was } = JSON.parse(good.get('manifest.json')!.toString());
    expect(JSON.parse(again.get('manifest.json')!.toString())).toEqual({ ...was, version: '0.1.2' });

    expect(() => undo(home, work, '0.1.0')).toThrow('No channel');
    work.broken = false;
    expect(release(home, work, 'patch').release.version).toBe('0.1.3');
  });
  test('can be for one channel, and needs a version there has been', () => {
    const work = new Fake();
    release(home, work, 'patch');
    promote(home, 'child-1');
    work.code = 'worse';
    release(home, work, 'patch');
    promote(home, 'child-1');
    expect(() => undo(home, work, '0.0.5')).toThrow('There have been: 0.1.0, 0.1.1');
    expect(() => undo(home, work, '0.1.0', ['chld-1'])).toThrow('not one of');
    expect(undo(home, work, '0.1.0', ['child-1']).channels).toEqual(['child-1']);
    expect(inChannel('trial').version).toBe('0.1.1');
  });
});
