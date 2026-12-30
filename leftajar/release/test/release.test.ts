import { generateKeyPairSync } from 'node:crypto';
import { Release } from '@leftajar/contract';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { known, notRun, shareOf } from '../../proof/scripts/known.ts';
import { filesOf } from '../../scripts/shares.ts';
import { manifestUpdateUrl, problemsIn } from '../src/check-package.ts';
import { signCrx } from '../src/crx.ts';
import { createKey, extensionIdOf, readKey } from '../src/key.ts';
import { NotStaged } from '../src/records.ts';
import * as tool from '../src/release.ts';
import { promote, restage, type Workspace } from '../src/release.ts';
import { updateUrl } from '../src/update-xml.ts';
import { openCrx } from '../src/verify.ts';
import { mustBeTested, withVersion, workspace } from '../src/workspace.ts';
import { zip } from '../src/zip.ts';

let home: string;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'leftajar-release-'));
  const extensionId = createKey(join(home, 'test.pem'));
  writeFileSync(join(home, 'names.txt'), '# children\nBartholomew\n');
  setSettings({ baseAddress: 'https://jar.home.example', channels: ['trial', 'child-1', 'child-2'], extensionId, signingKey: join(home, 'test.pem'), neverShip: join(home, 'names.txt') });
});
afterEach(() => rmSync(home, { recursive: true }));

/** As the commands do, but with an unlocked key and a person who says yes. guard.test.ts is about the person. */
const unlock = async () => readKey((JSON.parse(text('settings.json')) as { signingKey: string }).signingKey);
const release = (at: string, work: Workspace, wanted: string) => tool.release(at, work, { unlock, agree: async () => true }, wanted);
const undo = (at: string, work: Workspace, to: string, only?: string[]) => tool.undo(at, work, { unlock }, to, only);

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
  test('the first is what the source says, and only trial gets it', async () => {
    const made = await release(home, new Fake(), 'patch');
    expect(made.release.version).toBe('0.1.0');
    expect(readdirSync(join(home, 'staged'))).toEqual(['trial']);
    expect(inChannel('trial')).toEqual(made.release);
    const crx = readFileSync(join(home, 'staged/trial', made.release.file));
    const opened = openCrx(crx);
    expect(opened.sha256).toBe(made.release.sha256);
    expect(JSON.parse(opened.files.get('manifest.json')!.toString())).toMatchObject({ version: '0.1.0', update_url: manifestUpdateUrl });
    expect(made.release).toMatchObject({ extensionId: opened.extensionId, minimumChrome: '140' });
    // The server makes update.xml from release.json. One lying here would never be served, and could say something else.
    expect(readdirSync(join(home, 'staged/trial')).sort()).toEqual(['leftajar-0.1.0.crx', 'release.json']);
    expect(updateUrl('https://jar.home.example', 'trial')).toBe('https://jar.home.example/update/trial/update.xml');
  });

  test('raises the version, and a child gets the very same package later', async () => {
    const work = new Fake();
    await release(home, work, 'patch');
    promote(home, 'child-1');
    expect((await release(home, work, 'minor')).release.version).toBe('0.2.0');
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

  test('the package a child had is still staged after a promote, for a laptop half way through fetching it', async () => {
    const work = new Fake();
    await release(home, work, 'patch');
    promote(home, 'child-1');
    for (let i = 0; i < 2; i += 1) await release(home, work, 'patch');
    promote(home, 'child-1');
    expect(inChannel('child-1').version).toBe('0.1.2');
    // The child never had 0.1.1.
    expect(readdirSync(join(home, 'staged/child-1')).sort()).toEqual(['leftajar-0.1.0.crx', 'leftajar-0.1.2.crx', 'release.json']);
    expect(readdirSync(join(home, 'kept'))).toHaveLength(3);
  });

  test('says so when a laptop on an older Chrome could never get it, for the trial and again for each child', async () => {
    const work = new Fake();
    const trial = [await release(home, work, 'patch'), promote(home, 'child-1')];
    work.extra = { minimum_chrome_version: '162' };
    trial.push(await release(home, work, 'patch'));
    trial.push(await release(home, work, 'patch')); // The trial has crossed over already, and the child has not.
    trial.push(promote(home, 'child-1'));
    expect(trial.map((made) => made.raisedChrome)).toEqual([null, null, { from: '140', to: '162' }, null, { from: '140', to: '162' }]);
    expect((await undo(home, work, '0.1.0')).raisedChrome).toBeNull();
  });

  test('staged/ can be lost and written again', async () => {
    await release(home, new Fake(), 'patch');
    const before = everything();
    rmSync(join(home, 'staged'), { recursive: true });
    restage(home);
    expect(everything()).toBe(before);
  });
});

describe('a refusal changes nothing', () => {
  let work: Fake;
  const refused = async (act: () => Promise<unknown>, why: string | RegExp): Promise<void> => {
    const [files, version] = [everything(), work.at];
    await expect(act()).rejects.toThrow(why);
    expect(everything()).toBe(files);
    expect(work.at).toBe(version);
  };
  beforeEach(async () => { work = new Fake(); await release(home, work, 'patch'); });

  test('the version does not rise', async () => {
    await refused(() => release(home, work, '0.1.0'), 'not newer');
    await refused(() => release(home, work, '0.0.9'), 'not newer');
    await refused(() => release(home, work, '0.01'), 'Use a version');
    await refused(() => release(home, work, 'big'), 'not patch');
  });
  test('the source has a version of the owner\'s own, or an old one, and no number was given', async () => {
    work.at = '0.2.0';
    const { builds } = work;
    for (const part of ['patch', 'minor', 'major']) await refused(() => release(home, work, part), /says 0\.2\.0.*last release was 0\.1\.0.*npm run release -- 0\.2\.0/s);
    expect(work.builds).toBe(builds);
    expect((await release(home, work, '0.2.0')).release.version).toBe('0.2.0');
    work.at = '0.1.0'; // an older copy of the source
    await refused(() => release(home, work, 'patch'), /says 0\.1\.0.*last release was 0\.2\.0(?!.*-- 0\.1\.0)/s);
  });
  test('the build ignored the version', async () => { work.extra = { version: '0.1.0' }; await refused(() => release(home, work, 'patch'), 'made version 0.1.0'); });
  test.each([
    ['a promote made while the tests ran', 'patch', { trial: '0.1.1', 'child-1': '0.1.1' }],
    ['an undo made while it waited for a yes', '0.2.0', { trial: '0.1.2' }],
  ] as const)('%s stands, and the release is refused', async (what, wanted, has) => {
    work.code = 'second';
    await release(home, work, 'patch');
    const { builds } = work;
    let after = '';
    const run = work.test.bind(work);
    if (what.startsWith('a promote')) work.test = () => { run(); promote(home, 'child-1'); after = everything(); };
    const agree = async (): Promise<boolean> => { if (what.startsWith('an undo')) { await undo(home, work, '0.1.0'); after = everything(); } return true; };
    await expect(tool.release(home, work, { unlock, agree }, wanted)).rejects.toThrow('changed while');
    expect(everything()).toBe(after);
    for (const [channel, version] of Object.entries(has)) expect(inChannel(channel).version).toBe(version);
    work.test = run;
    expect((await release(home, work, '0.3.0')).release.version).toBe('0.3.0'); // asked again, it goes
    expect(inChannel('trial').version).toBe('0.3.0');
    expect(work.builds).toBe(builds + 2);
  });
  test('the tests fail', async () => { work.broken = true; await refused(() => release(home, work, 'patch'), 'test failed'); });
  test('the key is another one, or the ID in the settings was changed', async () => {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    writeFileSync(join(home, 'other.pem'), privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
    setSettings({ signingKey: join(home, 'other.pem') });
    await refused(() => release(home, work, 'patch'), 'different extension');
    setSettings({ extensionId: extensionIdOf(privateKey) }); // both changed together
    await refused(() => release(home, work, 'patch'), 'fixed at the first release');
  });
  test('the server address moved', async () => { setSettings({ baseAddress: 'https://elsewhere.example' }); await refused(() => release(home, work, 'patch'), 'fixed at the first release'); });
  test('there is no list of names', async () => { writeFileSync(join(home, 'names.txt'), '# nobody\n'); await refused(() => release(home, work, 'patch'), 'one on each line'); });
  test('the history was lost', async () => { rmSync(join(home, 'history.json')); await refused(() => release(home, work, 'patch'), 'Restore it'); });
  test('something private is inside', async () => { work.code = 'fetch("https://jar.home.example")'; await refused(() => release(home, work, 'patch'), 'our server address'); });
  test('a kept package was swapped', async () => {
    work.code = 'other'; await release(home, work, 'patch');
    writeFileSync(join(home, 'kept/leftajar-0.1.1.crx'), readFileSync(join(home, 'kept/leftajar-0.1.0.crx')));
    await refused(async () => promote(home, 'child-1'), 'not the package that was released');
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
  test.each([
    // our server, code in the package, is it found?
    ['jar.p.home.example', 'other.home.example', true], ['jar.p.home.example', 'other.p.home.example', true], ['jar.p.home.example', 'home.example', true],
    ['jar.p.home.example', 'other.example', false], ['jar.p.home.example', 'myhome.example', false], ['jar.p.home.example', 'home.example.org', false],
    ['jar.p.home.co.uk', 'other.home.co.uk', true], ['jar.p.home.co.uk', 'www.bbc.co.uk', false], ['jar.p.home.com.au', 'www.abc.com.au', false],
    ['home.co.uk', 'www.bbc.co.uk', false], ['home.example', 'other.example', false], ['203.0.113.7', '113.7', false],
  ])('with our server at %s, is %s our domain: %s', (server, code, found) => {
    const files = new Map([['manifest.json', Buffer.from(JSON.stringify({ ...manifest, version: '0.1.0', update_url: manifestUpdateUrl }))], ['background.js', Buffer.from(`"${code}"`)]]);
    expect(problemsIn(files, '0.1.0', { baseAddress: `https://${server}`, names: [] })).toEqual(found ? ['background.js holds our domain'] : []);
  });
  test.each([
    ['a new line', '"Hello\\nBartholomew"', 'name 1 on your list'], ['a tab', '"\\tBartholomew"', 'name 1 on your list'], ['a space as a code', '"\\x20Bartholomew"', 'name 1 on your list'],
    ['letters written as codes', '"\\u0042arth\\x6Flom\\u{65}w"', 'name 1 on your list'],
    ['a new line, our domain', '"\\nhome.example"', 'our domain'], ['a new line, a token', `"\\nghp_${'a'.repeat(36)}"`, 'a token'],
  ])('straight after an escape, or written with one: %s', (_, code, what) => { expect(check(code)).toEqual([`background.js holds ${what}`]); });
  test('a longer word after an escaped backslash passes', () => { expect(check('"nBartholomew"; "a\\\\nBartholomew"; "\\u{FFFFF}"; "\\u{FFFFFF}"')).toEqual([]); });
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
  test('is the older code under a higher number, for each channel that has the bad one', async () => {
    const work = new Fake();
    await release(home, work, 'patch');
    promote(home, 'child-1');
    promote(home, 'child-2');
    work.code = 'console.log("bad")';
    await release(home, work, 'patch');
    promote(home, 'child-1');
    work.broken = true; // an undo must not wait for the tests
    const made = await undo(home, work, '0.1.0');
    expect(made).toMatchObject({ release: { version: '0.1.2' }, channels: ['trial', 'child-1'] });
    expect(inChannel('child-2').version).toBe('0.1.0');
    expect(work.at).toBe('0.1.2');

    const [good, again] = ['0.1.0', '0.1.2'].map((v) => openCrx(readFileSync(join(home, `kept/leftajar-${v}.crx`))).files) as [Map<string, Buffer>, Map<string, Buffer>];
    expect([...again.keys()]).toEqual([...good.keys()]);
    for (const [name, data] of good) if (name !== 'manifest.json') expect(again.get(name)).toEqual(data);
    const { version: _old, ...was } = JSON.parse(good.get('manifest.json')!.toString());
    expect(JSON.parse(again.get('manifest.json')!.toString())).toEqual({ ...was, version: '0.1.2' });

    await expect(undo(home, work, '0.1.0')).rejects.toThrow('No channel');
    work.broken = false;
    expect((await release(home, work, 'patch')).release.version).toBe('0.1.3');
  });
  test('does not lower a version the owner set, so the next release still asks', async () => {
    const work = new Fake();
    await release(home, work, 'patch');
    work.code = 'bad';
    await release(home, work, 'patch');
    work.at = '0.2.0';
    expect((await undo(home, work, '0.1.0')).release.version).toBe('0.1.2');
    expect(work.at).toBe('0.2.0');
    await expect(release(home, work, 'patch')).rejects.toThrow('last release was 0.1.2');
    expect((await release(home, work, '0.2.0')).release.version).toBe('0.2.0');
  });
  test('can be for one channel, and needs a version there has been', async () => {
    const work = new Fake();
    await release(home, work, 'patch');
    promote(home, 'child-1');
    work.code = 'worse';
    await release(home, work, 'patch');
    promote(home, 'child-1');
    await expect(undo(home, work, '0.0.5')).rejects.toThrow('There have been: 0.1.0, 0.1.1');
    await expect(undo(home, work, '0.1.0', ['chld-1'])).rejects.toThrow('not one of');
    expect((await undo(home, work, '0.1.0', ['child-1'])).channels).toEqual(['child-1']);
    expect(inChannel('trial').version).toBe('0.1.1');
  });
});

describe('an undo goes by the code and not the number', () => {
  /** 0.1.0, 0.1.1 and 0.1.2 have code of their own. */
  async function three(): Promise<Fake> {
    const work = new Fake();
    for (const code of ['one', 'two', 'three']) { work.code = code; await release(home, work, 'patch'); promote(home, 'child-1'); if (code !== 'three') promote(home, 'child-2'); }
    return work;
  }
  const codeFor = (channel: string): string => openCrx(readFileSync(join(home, 'staged', channel, inChannel(channel).file))).files.get('background.js')!.toString();

  test('undoing twice never brings a child forward', async () => {
    const work = await three();
    await undo(home, work, '0.1.0');
    const before = everything();
    await expect(undo(home, work, '0.1.1')).rejects.toThrow('No channel');
    expect(everything()).toBe(before);
    expect(['trial', 'child-1', 'child-2'].map(codeFor)).toEqual(['one', 'one', 'one']);
  });
  test('a channel with a lower number and newer code is not left on it', async () => {
    const work = await three();
    await undo(home, work, '0.1.0', ['child-1']); // 0.1.3 is the code of 0.1.0, and the trial still has 0.1.2
    expect((await undo(home, work, '0.1.3')).channels).toEqual(['trial', 'child-2']);
    expect(['trial', 'child-1', 'child-2'].map(codeFor)).toEqual(['one', 'one', 'one']);
  });
  test('an undone trial is not promoted over newer code', async () => {
    const work = await three();
    await undo(home, work, '0.1.0', ['trial']);
    const before = everything();
    expect(() => promote(home, 'child-1')).toThrow('npm run undo -- 0.1.0 child-1');
    expect(everything()).toBe(before);
    work.code = 'mended';
    await release(home, work, 'patch');
    promote(home, 'child-1');
    expect(codeFor('child-1')).toBe('mended');
  });
  test('an old copy of the history stops everything but a release', async () => {
    const work = await three();
    const old = text('history.json');
    await undo(home, work, '0.1.0');
    writeFileSync(join(home, 'history.json'), old);
    const before = everything();
    for (const act of [async () => promote(home, 'child-2'), () => undo(home, work, '0.1.0'), async () => restage(home)]) await expect(act()).rejects.toThrow('old copy');
    expect(everything()).toBe(before);
  });
  test('a name put on the list later is said, and does not stop an undo', async () => {
    const work = await three();
    writeFileSync(join(home, 'names.txt'), 'Bartholomew\none\n');
    const made = await undo(home, work, '0.1.0');
    expect(made.found).toEqual(['background.js holds name 2 on your list']);
    expect(codeFor('child-1')).toBe('one');
    work.code = 'one';
    await expect(release(home, work, 'patch')).rejects.toThrow('must not go out');
  });
  test('a release leaves room above it for an undo', async () => {
    const work = await three();
    const before = everything();
    await expect(release(home, work, '0.1.65001')).rejects.toThrow('no room for an undo');
    expect([everything(), work.at]).toEqual([before, '0.1.2']);
    await release(home, work, '0.1.65000');
    expect((await undo(home, work, '0.1.0')).release.version).toBe('0.1.65001');
  });
});

describe('when a disk or a person gets in the way', () => {
  let work: Fake;
  beforeEach(() => { work = new Fake(); });
  /** Nothing can be written over a directory, as on a full disk. */
  async function blocked<T>(path: string, job: () => Promise<T>): Promise<T> {
    mkdirSync(join(home, path), { recursive: true });
    try { return await job(); } finally { rmSync(join(home, path), { recursive: true }); }
  }
  async function good_then_bad(): Promise<void> {
    await release(home, work, 'patch');
    promote(home, 'child-1');
    work.code = 'bad';
    await release(home, work, 'patch');
    promote(home, 'child-1');
  }

  test('an undo that could not be put out for one channel reaches the other, says so, and is finished by asking again', async () => {
    await good_then_bad();
    await expect(blocked('staged/trial/leftajar-0.1.2.crx.tmp', () => undo(home, work, '0.1.0'))).rejects.toThrow(NotStaged);
    expect([inChannel('trial').version, inChannel('child-1').version]).toEqual(['0.1.1', '0.1.2']);
    expect(work.at).toBe('0.1.2'); // the number is used up
    expect(await undo(home, work, '0.1.0')).toMatchObject({ release: { version: '0.1.2' }, channels: ['trial'] });
    expect(inChannel('trial').version).toBe('0.1.2');
    await expect(undo(home, work, '0.1.0')).rejects.toThrow('No channel');
  });

  test('so are a release and a promotion', async () => {
    await release(home, work, 'patch');
    const act = blocked('staged/trial/leftajar-0.1.1.crx.tmp', () => release(home, work, 'patch'));
    await expect(act).rejects.toThrow(/0\.1\.1 is recorded.*trial.*npm run restage/s);
    expect(work.at).toBe('0.1.1');
    expect(restage(home).failed).toEqual([]);
    expect(inChannel('trial').version).toBe('0.1.1');
    await expect(blocked('staged/child-1/leftajar-0.1.1.crx.tmp', async () => promote(home, 'child-1'))).rejects.toThrow(NotStaged);
    promote(home, 'child-1');
    expect(inChannel('child-1').version).toBe('0.1.1');
    expect(() => promote(home, 'child-1')).toThrow('already has');
  });

  test.each(['release', 'undo'])('after a %s is recorded, no failure is a plain refusal: the last number could not be noted beside the key', async (command) => {
    await good_then_bad();
    const act = () => (command === 'undo' ? undo(home, work, '0.1.0') : release(home, work, 'patch'));
    await expect(blocked('test.last-version.tmp', act)).rejects.toThrow(NotStaged);
    expect(text('history.json')).toContain('leftajar-0.1.2.crx'); // it was recorded
    expect(inChannel('trial').version).toBe('0.1.2'); // so it goes out all the same
    expect(work.at).toBe('0.1.2');
    expect(text('test.last-version')).toBe('0.1.1\n');
    expect(restage(home).failed).toEqual([]);
    expect(text('test.last-version')).toBe('0.1.2\n');
  });

  test('an undo that cannot set the version in the source is refused before anything is recorded', async () => {
    await good_then_bad();
    const before = everything();
    work.setVersion = () => { throw new Error('disk full'); };
    await expect(undo(home, work, '0.1.0')).rejects.toThrow('disk full');
    expect(everything()).toBe(before);
  });

  test('a restage that did only some of it does not say REFUSED', async () => {
    await good_then_bad();
    work.code = 'later';
    await release(home, work, 'patch');
    rmSync(join(home, 'kept/leftajar-0.1.2.crx'));
    rmSync(join(home, 'staged'), { recursive: true });
    cpSync(new URL('../src', import.meta.url), join(home, 'src'), { recursive: true });
    symlinkSync(new URL('../../node_modules', import.meta.url), join(home, 'node_modules'));
    const { status, stderr } = spawnSync(process.execPath, ['src/cli.ts', 'restage'], { cwd: home, encoding: 'utf8' });
    expect(status).toBe(1);
    expect(inChannel('child-1').version).toBe('0.1.1');
    expect(stderr).toMatch(/NOT FINISHED: .*trial: /s);
    expect(stderr).not.toContain('REFUSED');
  });

  test('a lost package for the trial does not hold up an undo for a child', async () => {
    await good_then_bad();
    work.code = 'later';
    await release(home, work, 'patch');
    rmSync(join(home, 'kept/leftajar-0.1.2.crx'));
    rmSync(join(home, 'staged/trial'), { recursive: true });
    const made = await undo(home, work, '0.1.0', ['child-1']);
    expect(inChannel('child-1').version).toBe('0.1.3');
    expect(made.warnings).toEqual([expect.stringContaining('trial')]);
    rmSync(join(home, 'staged'), { recursive: true });
    expect(restage(home).failed).toEqual([expect.stringContaining('trial')]);
    expect(inChannel('child-1').version).toBe('0.1.3');
  });

  test('a damaged package for a child never replaces the good one the server has, and a release to the trial says so', async () => {
    await release(home, work, 'patch');
    promote(home, 'child-1');
    const [kept, staged] = ['kept', 'staged/child-1'].map((folder) => join(home, folder, 'leftajar-0.1.0.crx')) as [string, string];
    const good = readFileSync(staged);
    const bad = Buffer.from(good);
    bad[bad.length >> 1]! ^= 1;
    writeFileSync(kept, bad);
    const made = await release(home, work, 'patch');
    expect(readFileSync(staged).equals(good)).toBe(true);
    expect(inChannel('child-1').version).toBe('0.1.0');
    expect(inChannel('trial').version).toBe('0.1.1');
    expect(made.warnings).toEqual(['child-1: kept/leftajar-0.1.0.crx is not the package that was released']);
    writeFileSync(kept, good); // the staged one is the cure
    expect(restage(home).failed).toEqual([]);
  });

  test('a swapped package is never staged', async () => {
    await good_then_bad();
    writeFileSync(join(home, 'kept/leftajar-0.1.1.crx'), readFileSync(join(home, 'kept/leftajar-0.1.0.crx')));
    rmSync(join(home, 'staged'), { recursive: true });
    expect(restage(home).failed).toHaveLength(2);
    expect(existsSync(join(home, 'staged/trial/release.json'))).toBe(false);
  });

  test('a first release cut off before it was recorded can be made again', async () => {
    await expect(blocked('history.json.tmp', () => release(home, work, 'patch'))).rejects.toThrow();
    expect((await release(home, work, 'patch')).release.version).toBe('0.1.0');
    expect(inChannel('trial').version).toBe('0.1.0');
  });

  test('a number is never given twice, even with the history and every package lost', async () => {
    await good_then_bad();
    rmSync(join(home, 'history.json'));
    for (const lost of ['kept', 'staged']) {
      for (const act of [() => release(home, work, 'patch'), async () => promote(home, 'child-1'), () => undo(home, work, '0.1.0')]) await expect(act()).rejects.toThrow('Restore it');
      await expect(release(home, work, '0.1.1')).rejects.toThrow('not newer than 0.1.1');
      rmSync(join(home, lost), { recursive: true });
    }
    work.at = '0.1.0';
    expect((await release(home, work, '0.2.0')).release.version).toBe('0.2.0');
    // An old copy of the history put back must not lower it either.
    rmSync(join(home, 'history.json'));
    await expect(release(home, work, 'patch')).rejects.toThrow('0.2.0');
  });
  test('nor with an older copy of the history', async () => {
    await release(home, work, 'patch');
    const old = text('history.json');
    await release(home, work, 'patch');
    writeFileSync(join(home, 'history.json'), old);
    expect((await release(home, work, 'patch')).release.version).toBe('0.1.2');
  });
});

test('the real address comes from the file git ignores, and nothing is released with the stand-in', async () => {
  const stands = (JSON.parse(readFileSync(new URL('../settings.json', import.meta.url), 'utf8')) as { baseAddress: string }).baseAddress;
  setSettings({ baseAddress: stands });
  const before = everything();
  await expect(release(home, new Fake(), 'patch')).rejects.toThrow('settings.local.json');
  expect(everything()).toBe(before);
  writeFileSync(join(home, 'settings.local.json'), JSON.stringify({ baseAddress: 'https://real.example' }));
  await release(home, new Fake(), 'patch');
  expect(JSON.parse(text('history.json'))).toMatchObject({ baseAddress: 'https://real.example' });
});
test('the address can be moved, in both files, and the next release has a higher number', async () => {
  const work = new Fake();
  await release(home, work, 'patch');
  promote(home, 'child-1');
  const crx = text('staged/trial/leftajar-0.1.0.crx');
  const baseAddress = 'https://elsewhere.example';
  setSettings({ baseAddress });
  const before = everything();
  expect(() => restage(home)).toThrow('To move it on purpose, change it in history.json as well');
  expect(everything()).toBe(before);

  writeFileSync(join(home, 'history.json'), JSON.stringify({ ...JSON.parse(text('history.json')), baseAddress }));
  expect(restage(home).failed).toEqual([]);
  for (const channel of ['trial', 'child-1']) expect(text(`staged/${channel}/leftajar-0.1.0.crx`)).toBe(crx); // the same package, so no laptop is asked to change
  work.code = 'console.log("after the move")';
  expect((await release(home, work, 'patch')).release.version).toBe('0.1.1');
  expect(JSON.parse(text('history.json'))).toMatchObject({ baseAddress });
  expect(inChannel('child-1').version).toBe('0.1.0');
});

test('INSTALL.md says what to do after a new Chrome, in words the parent page uses', () => {
  const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
  const guide = /\n## After Chrome updates\n(.*?)\n## /s.exec(read('INSTALL.md'))?.[1] ?? '';
  expect(guide).toMatch(/\*\*one\*\* laptop first/);
  expect(guide).toContain('Google document');
  expect(guide).toMatch(/Do not run \`npm run undo\`/);
  expect(guide).toContain('No pictures of this page');
  expect(read('extension/src/sign.ts')).toContain('No pictures of this page');
  expect(guide).toContain('**Chrome**');
  expect(read('parent/src/parent-page.ts')).toContain('<dt>Chrome</dt>');
});

test('the check before a release includes the ones in a real browser', () => {
  for (const place of ['extension/', 'parent/']) expect(known.some(({ script }) => script.startsWith(place))).toBe(true);
  expect(workspace.test.toString()).toMatch(/run\(.whole.\)/);
  expect(mustBeTested).toContain('parent');
});

test('npm run prove leaves out nothing that opens a browser', () => {
  const root = new URL('../../', import.meta.url).pathname;
  const { scripts } = JSON.parse(readFileSync(root + 'package.json', 'utf8')) as { scripts: Record<string, string> };
  expect(scripts['whole']).toBe('node proof/scripts/all.ts --together'); // no names and no kind, so all of them
  expect(scripts['prove']).toContain('npm run whole');
  const names = known.map(({ script }) => script);
  expect(new Set(names).size).toBe(names.length);
  // Any script that opens a browser is there, but for tools a person uses, and one too long to run each time.
  const byHand = ['proof/scripts/evening.ts', 'extension/scripts/measure.ts', 'extension/scripts/sites.ts', 'extension/scripts/rig.ts'];
  const opens = ['proof/scripts', 'extension/scripts', 'parent/test'].flatMap((directory) => readdirSync(join(root, directory)).map((file) => directory + '/' + file))
    .filter((file) => file.endsWith('.ts') && /^import \{[^}]*\b(chromium|openBrowser)\b/m.test(readFileSync(join(root, file), 'utf8')) && !byHand.includes(file));
  expect(opens.length).toBeGreaterThan(8);
  for (const file of opens) {
    const mine = names.filter((name) => name.split(' ')[0] === file).map((name) => name.split(' ').slice(1));
    expect(mine, file).not.toEqual([]);
    const text = readFileSync(join(root, file), 'utf8');
    // One that is in parts names them in a list. A new one must be among the known ones too, and both halves of what is in halves.
    const parts = /const (?:parts|names) = \[(.*?)\]/.exec(text)?.[1]?.match(/[\w-]+/g);
    if (parts) expect(mine.map(([, part]) => part).toSorted(), file).toEqual(parts.toSorted());
    else if (text.includes('--half')) expect(mine.toSorted()).toEqual([['--half', '1'], ['--half', '2']]);
    else expect(mine).toEqual([[]]);
  }
  expect(names.filter((name) => name.startsWith('proof/scripts/fresh-install.ts')).toSorted()).toEqual(['ci', 'install'].flatMap((name) => [1, 2, 3].map((n) => `proof/scripts/fresh-install.ts --with ${name} --share ${n}/3`)));
});

test('whatever the shares, each check is in just one of them, and a share that GitHub would not run is noticed', () => {
  const names = known.map(({ script }) => script).toSorted();
  for (const of of [1, 2, 3, 7]) expect(Array.from({ length: of }, (_, i) => shareOf(known, `${i + 1}/${of}`)).flat().toSorted()).toEqual(names);
  const jobs = ['kind: quick, share: 1/2', 'kind: quick, share: 2/2', 'kind: real, share: 1/1', 'kind: install, share: 1/1'];
  expect(notRun(jobs.join('\n'))).toEqual([]);
  expect(notRun(jobs.slice(1).join('\n'))).toEqual(['quick']);
  expect(notRun(jobs.slice(0, 2).join('\n'))).toEqual(['install', 'real']);
});

test('whatever the shares, each file of unit tests is in just one of them', () => {
  const files = [...Array.from({ length: 40 }, (_, i) => `a/test/${i}.test.ts`), 'rules/test/properties.test.ts', 'server/test/guesses.test.ts'].toSorted();
  for (const of of [1, 2, 3, 7]) expect(Array.from({ length: of }, (_, i) => filesOf(files, i + 1, of)).flat().toSorted()).toEqual(files);
});
