import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { picturePath, routes } from '@leftajar/contract';
import { build } from 'esbuild';
import { expect, onTestFinished, test, vi } from 'vitest';
import { parseHousehold } from '../src/index.ts';
import { beat, household, minuteAt, putRelease, setUp, shown, start } from './helpers.ts';

/** While it is stalled, asking about release.json neither answers nor fails, as on a network disk that has gone quiet. */
const disk = vi.hoisted(() => ({ stalled: null as Promise<void> | null, asked: 0 }));
vi.mock('node:fs/promises', async (original) => {
  const real = await original<typeof import('node:fs/promises')>();
  const stat = async (path: string) => {
    if (disk.stalled && path.endsWith('release.json')) { disk.asked += 1; await disk.stalled; }
    return real.stat(path);
  };
  return { ...real, stat };
});

/** fetch() tidies "..", so ask with the raw path. */
const rawStatus = (origin: string, path: string): Promise<number> => new Promise((resolve, reject) => {
  request(origin, { path }, (reply) => { reply.resume(); resolve(reply.statusCode!); }).on('error', reject).end();
});

test('update.xml names the signed file at the public address, and the file comes back unchanged', async () => {
  const { publicOrigin, trial } = await setUp();
  expect((await fetch(publicOrigin + '/update/trial/update.xml')).status).toBe(404);
  // Not the usual minimum, so a fixed number in the server is caught too.
  const crx = putRelease(trial, '0.1.0', { minimumChrome: '131.0.6778' });
  const reply = await fetch(publicOrigin + '/update/trial/update.xml?x=id%3Dabc%26v%3D0.0.9', { headers: { host: 'evil.example' } });
  expect(reply.headers.get('content-type')).toBe('text/xml; charset=utf-8');
  const xml = await reply.text();
  expect(xml).toContain("codebase='https://updates.example.org/update/trial/leftajar-0.1.0.crx'");
  expect(xml).toContain("version='0.1.0'");
  expect(xml).toContain(" prodversionmin='131.0.6778' ");
  expect(xml).toContain(` hash_sha256='${createHash('sha256').update(crx).digest('hex')}' `);
  expect(xml).toContain(` size='${crx.byteLength}' `);
  expect(xml).toContain("appid='abcdefghijklmnopabcdefghijklmnop'");
  expect(xml).toContain("xmlns='http://www.google.com/update2/response' protocol='2.0'");
  const file = await fetch(publicOrigin + '/update/trial/leftajar-0.1.0.crx');
  expect([file.headers.get('content-type'), file.headers.get('x-content-type-options')]).toEqual(['application/x-chrome-extension', null]);
  expect(Buffer.from(await file.arrayBuffer()).equals(crx)).toBe(true);
  expect((await fetch(publicOrigin + '/update/trial/update.xml', { method: 'HEAD' })).status).toBe(200);
  expect((await fetch(publicOrigin + '/update/trial/update.xml', { method: 'POST' })).status).toBe(405);
});

test('a new version is noticed with no restart, and the heartbeat and update.xml agree', async () => {
  const { publicOrigin, trial, laptop, parent } = await setUp();
  const { call } = await laptop();
  expect((await call('heartbeat', beat())).newestVersion).toBeNull();
  for (const version of ['0.1.0', '0.2.0']) {
    putRelease(trial, version);
    expect((await call('heartbeat', beat())).newestVersion).toBe(version);
    expect(await (await fetch(publicOrigin + '/update/trial/update.xml')).text()).toContain(`version='${version}'`);
  }
  expect((await (await parent()).call('overview', {})).newestVersion).toBe('0.2.0');
  // The one before stays for a laptop that has just been told about it. The one before that does not.
  expect((await fetch(publicOrigin + '/update/trial/leftajar-0.1.0.crx')).status).toBe(200);
  putRelease(trial, '0.3.0');
  await fetch(publicOrigin + '/update/trial/update.xml');
  expect((await fetch(publicOrigin + '/update/trial/leftajar-0.1.0.crx')).status).toBe(404);
});

test('each child follows their own folder of releases', async () => {
  const [juniper, rowan] = household.children;
  const { publicOrigin, releaseDir, laptop, parent, problems } = await setUp({ household: { ...household, children: [{ ...juniper!, updates: 'child-1' }, { ...rowan!, updates: 'child-2' }] } });
  for (const channel of ['trial', 'child-1', 'child-2']) mkdirSync(join(releaseDir, channel));
  putRelease(join(releaseDir, 'trial'), '0.3.0');
  const crx = putRelease(join(releaseDir, 'child-1'), '0.2.0');
  const newest = async (child: string) => (await (await laptop(child)).call('heartbeat', beat())).newestVersion;
  expect([await newest('juniper'), await newest('rowan')]).toEqual(['0.2.0', null]);
  expect(problems).toEqual(['Releases for child-2: there is no release.json, so laptops are offered no version']);
  const overview = async () => (await parent()).call('overview', {});
  expect((await overview()).children.map((c) => c.newestVersion)).toEqual(['0.2.0', null]);
  expect(await (await fetch(publicOrigin + '/update/child-1/update.xml')).text()).toContain("codebase='https://updates.example.org/update/child-1/leftajar-0.2.0.crx'");
  expect(Buffer.from(await (await fetch(publicOrigin + '/update/child-1/leftajar-0.2.0.crx')).arrayBuffer()).equals(crx)).toBe(true);
  for (const path of ['child-2/update.xml', 'child-1/leftajar-0.3.0.crx', 'child-9/update.xml', 'child-1/deeper/update.xml', 'update.xml']) {
    expect((await fetch(publicOrigin + '/update/' + path)).status, path).toBe(404);
  }
  putRelease(join(releaseDir, 'child-2'), '0.1.0');
  const { newestVersion, children } = await overview();
  expect(children.map((c) => c.newestVersion)).toEqual(['0.2.0', '0.1.0']);
  expect(newestVersion).toBe('0.2.0'); // Still sent, for a parent page from before each child had their own.
});

test('a release belongs to a folder: with none named there is nothing to fetch, nothing in the log and no such child', async () => {
  const { publicOrigin, releaseDir, problems } = await setUp();
  const asked = async (file: string) => (await fetch(publicOrigin + '/update/' + file)).status;
  expect([await asked('update.xml'), problems]).toEqual([404, []]);
  putRelease(releaseDir, '0.1.0');
  expect([await asked('update.xml'), await asked('leftajar-0.1.0.crx'), await asked('/update.xml'), problems]).toEqual([404, 404, 404, []]);
  const following = (updates: unknown) => () => parseHousehold({ ...household, children: [{ childId: 'juniper', name: 'Juniper', updates }] });
  expect(following('child-1')().children[0]!.updates).toBe('child-1');
  for (const none of [null, '', '../child-1']) expect(following(none), String(none)).toThrow('updates must be a folder');
});

test('two requests at once for a folder not asked for before make one line in the log', async () => {
  const { publicOrigin, trial, problems } = await setUp();
  mkdirSync(trial);
  await Promise.all(['update.xml', 'leftajar-0.1.0.crx'].map((file) => fetch(publicOrigin + '/update/trial/' + file)));
  expect(problems).toEqual(['Releases for trial: there is no release.json, so laptops are offered no version']);
});

test('when the releases stop answering, everyone is still answered, with the last good version', async () => {
  const [juniper, rowan] = household.children;
  const { publicOrigin, releaseDir, laptop, parent, problems } = await setUp({ household: { ...household, children: [{ ...juniper!, updates: 'child-1' }, { ...rowan!, updates: 'child-2' }] } });
  for (const channel of ['child-1', 'child-2']) { mkdirSync(join(releaseDir, channel)); putRelease(join(releaseDir, channel), '0.1.0'); }
  const [mine, theirs, { call }] = [await laptop('juniper'), await laptop('rowan'), await parent()];
  const update = async () => /version='([\d.]+)' prodversionmin/.exec(await (await fetch(publicOrigin + '/update/child-1/update.xml')).text())?.[1];
  expect([(await mine.call('heartbeat', beat())).newestVersion, await update()]).toEqual(['0.1.0', '0.1.0']); // Nobody has looked at child-2 yet.

  let wake = (): void => {};
  disk.stalled = new Promise((resolve) => { wake = () => { disk.stalled = null; resolve(); }; });
  onTestFinished(() => { wake(); });
  const everyone = (ms: number) => Promise.all([
    mine.call('heartbeat', beat()).then((r) => r.newestVersion), theirs.call('heartbeat', beat()).then((r) => r.newestVersion),
    call('overview', {}).then((r) => r.newestVersion), update(),
  ].map((work) => Promise.race([work, new Promise((resolve) => { setTimeout(() => { resolve('no answer'); }, ms); })])));
  expect(await everyone(3000)).toEqual(['0.1.0', null, '0.1.0', '0.1.0']);
  // Nobody waits again for a look already known to be stuck, and none is started beside it: each holds a thread.
  expect(await everyone(1000)).toEqual(['0.1.0', null, '0.1.0', '0.1.0']);
  expect(disk.asked).toBe(3); // Two folders for the family server, one for the public one.
  expect(problems.filter((p) => p.includes('not answering')).sort()).toEqual(['child-1', 'child-1', 'child-2'].map((c) => `Releases for ${c}: the disk is not answering, so the last good version stands`));

  putRelease(join(releaseDir, 'child-1'), '0.2.0');
  wake();
  await vi.waitFor(async () => { expect([(await mine.call('heartbeat', beat())).newestVersion, await update()]).toEqual(['0.2.0', '0.2.0']); });
  expect((await theirs.call('heartbeat', beat())).newestVersion).toBe('0.1.0');
});

test('a damaged, missing or half-copied release is refused by both, loudly, and the last good one stays', async () => {
  const { publicOrigin, trial, laptop, problems } = await setUp();
  const { call } = await laptop();
  putRelease(trial, '0.1.0');
  await call('heartbeat', beat());
  await fetch(publicOrigin + '/update/trial/update.xml');
  problems.length = 0;
  const bad: [() => void, RegExp][] = [
    [() => putRelease(trial, '0.2.0', { sha256: '0'.repeat(64) }), /does not match its sha256/],
    [() => { putRelease(trial, '0.2.0'); rmSync(join(trial, 'leftajar-0.2.0.crx')); }, /cannot be read/],
    [() => putRelease(trial, '0.2.0', { file: '../secret.crx' }), /agreed form/],
    [() => putRelease(trial, '0.2.0', {}, Buffer.from('not a package')), /not a CRX3/],
    [() => writeFileSync(join(trial, 'release.json'), '{"exten'), /not JSON/],
  ];
  for (const [spoil, why] of bad) {
    spoil();
    for (let i = 0; i < 2; i++) {
      expect((await call('heartbeat', beat())).newestVersion).toBe('0.1.0');
      expect(await (await fetch(publicOrigin + '/update/trial/update.xml')).text()).toContain("version='0.1.0'");
    }
    expect(problems, String(why)).toHaveLength(2); // Once from each server.
    for (const problem of problems) expect(problem).toMatch(why);
    problems.length = 0;
  }
});

test('after a restart a damaged release leaves none to offer, though an older package is still there, until a good copy lands', async () => {
  const first = await setUp();
  const { token } = await first.laptop();
  const offered = async ({ as, publicOrigin }: typeof first) => [
    (await as(token)('heartbeat', beat())).newestVersion,
    ...await Promise.all(['update.xml', 'leftajar-0.1.0.crx'].map(async (path) => (await fetch(publicOrigin + '/update/trial/' + path)).status)),
  ];
  putRelease(first.trial, '0.1.0');
  expect(await offered(first)).toEqual(['0.1.0', 200, 200]);
  putRelease(first.trial, '0.1.1', { sha256: '0'.repeat(64) });
  expect(await offered(first)).toEqual(['0.1.0', 200, 200]);
  await first.close();

  const second = await setUp({ dataDir: first.dataDir, key: first.key, releaseDir: first.releaseDir });
  expect(await offered(second)).toEqual([null, 404, 404]); // deploy/README.md says so.
  expect(second.problems).toHaveLength(2); // Once from each server.
  for (const problem of second.problems) expect(problem).toMatch(/leftajar-0\.1\.1\.crx does not match its sha256/);
  putRelease(first.trial, '0.1.1');
  expect(await offered(second)).toEqual(['0.1.1', 200, 404]);
});

test('a release refused half way through its copy is offered once the package lands, with release.json not touched again', async () => {
  const { publicOrigin, trial, laptop, problems } = await setUp();
  const { call } = await laptop();
  const newest = async () => (await call('heartbeat', beat())).newestVersion;
  const xml = async () => (await fetch(publicOrigin + '/update/trial/update.xml')).text();
  putRelease(trial, '0.1.0');
  expect([await newest(), await xml()]).toEqual(['0.1.0', expect.stringContaining("version='0.1.0'")]);
  const crx = putRelease(trial, '0.2.0');
  const file = join(trial, 'leftajar-0.2.0.crx');
  rmSync(file);
  expect([await newest(), await xml()]).toEqual(['0.1.0', expect.stringContaining("version='0.1.0'")]);
  expect(problems.splice(0)).toEqual(Array(2).fill(expect.stringContaining('cannot be read'))); // Both have looked and refused.
  writeFileSync(file, crx);
  expect(await newest()).toBe('0.2.0');
  expect(await xml()).toContain("version='0.2.0'");
  expect(Buffer.from(await (await fetch(publicOrigin + '/update/trial/leftajar-0.2.0.crx')).arrayBuffer()).equals(crx)).toBe(true);
  expect(problems).toEqual([]);
});

test('taking release.json away withdraws the release from both, and it can be put back', async () => {
  const { publicOrigin, trial, laptop, parent, problems } = await setUp();
  const { call } = await laptop();
  const { call: ask } = await parent();
  const said = async () => [(await call('heartbeat', beat())).newestVersion, (await ask('overview', {})).newestVersion];
  const answers = () => Promise.all(['update.xml', 'leftajar-0.2.0.crx', 'leftajar-0.1.0.crx'].map(async (file) => (await fetch(publicOrigin + '/update/trial/' + file)).status));
  for (const version of ['0.1.0', '0.2.0']) {
    putRelease(trial, version);
    expect(await said()).toEqual([version, version]);
    expect((await fetch(publicOrigin + '/update/trial/update.xml')).status).toBe(200);
  }
  expect(await answers()).toEqual([200, 200, 200]);
  problems.length = 0;
  // Only release.json goes. The packages are still in the folder, and still must not be handed out.
  const path = join(trial, 'release.json');
  renameSync(path, path + '.away');
  for (let i = 0; i < 2; i++) {
    expect(await said()).toEqual([null, null]);
    expect(await answers()).toEqual([404, 404, 404]);
  }
  const why = 'Releases for trial: there is no release.json, so laptops are offered no version';
  expect(problems).toEqual([why, why]); // Once from each server.
  // A damaged release afterwards does not bring the withdrawn one back.
  writeFileSync(path, '{"exten');
  expect(await said()).toEqual([null, null]);
  expect(await answers()).toEqual([404, 404, 404]);
  // The very same file, moved back, is offered again.
  renameSync(path + '.away', path);
  expect(await said()).toEqual(['0.2.0', '0.2.0']);
  expect(await answers()).toEqual([200, 200, 404]);
});

test('the public server answers nothing else', async () => {
  const { publicOrigin, trial, laptop, parent } = await setUp();
  putRelease(trial, '0.1.0');
  writeFileSync(join(trial, 'signing.pem'), 'made up');
  mkdirSync(join(trial, 'deeper'));
  const child = await laptop();
  const seen = shown();
  await child.call('sendMinute', minuteAt(start, [seen]));
  const { cookie } = await parent();
  const headers = { cookie, authorization: 'Bearer ' + child.token, 'content-type': 'application/json' };
  for (const name of Object.keys(routes)) {
    expect((await fetch(`${publicOrigin}/api/${name}`, { method: 'POST', body: '{}', headers })).status, name).toBe(404);
  }
  expect((await fetch(publicOrigin + picturePath(seen.picture.id, 'full'), { headers })).status).toBe(404);
  for (const path of [
    '/', '/index.html', '/update', '/update/', '/update/trial', '/update/trial/', '/update/trial/release.json', '/update/trial/signing.pem', '/update/trial/deeper', '/update/trial/../trial/release.json',
    '/update/%2e%2e/trial/release.json', '/update/trial%2frelease.json', '/update/trial/..%2ftrial%2frelease.json', '//update/trial/update.xml', '/update/trial/leftajar-0.2.0.crx', '/update/trial/deeper/update.xml', '/update/%2e%2e/update.xml', '/update/child%201/update.xml',
  ]) expect(await rawStatus(publicOrigin, path), path).toBe(404);
});

test('the public server is built without the database, the pictures or the key', async () => {
  const built = await build({ entryPoints: [new URL('../src/updates-main.ts', import.meta.url).pathname], bundle: true, platform: 'node', format: 'esm', write: false, metafile: true });
  const ours = Object.keys(built.metafile.inputs).filter((path) => path.includes('server/src/')).map((path) => path.split('/').at(-1)).sort();
  expect(ours).toEqual(['http.ts', 'release.ts', 'serve.ts', 'settings.ts', 'updates-main.ts', 'updates.ts']);
  expect(built.outputFiles[0]!.text).not.toContain('node:sqlite');
  expect(readFileSync(new URL('../src/family.ts', import.meta.url), 'utf8')).not.toContain('updates.ts');
});
