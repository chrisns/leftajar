import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { join } from 'node:path';
import { picturePath, routes } from '@leftajar/contract';
import { build } from 'esbuild';
import { expect, test } from 'vitest';
import { beat, household, minuteAt, putRelease, setUp, shown, start } from './helpers.ts';

/** fetch() tidies "..", so ask with the raw path. */
const rawStatus = (origin: string, path: string): Promise<number> => new Promise((resolve, reject) => {
  request(origin, { path }, (reply) => { reply.resume(); resolve(reply.statusCode!); }).on('error', reject).end();
});

test('update.xml names the signed file at the public address, and the file comes back unchanged', async () => {
  const { publicOrigin, releaseDir } = await setUp();
  expect((await fetch(publicOrigin + '/update/update.xml')).status).toBe(404);
  const crx = putRelease(releaseDir, '0.1.0');
  const reply = await fetch(publicOrigin + '/update/update.xml?x=id%3Dabc%26v%3D0.0.9', { headers: { host: 'evil.example' } });
  expect(reply.headers.get('content-type')).toBe('text/xml; charset=utf-8');
  const xml = await reply.text();
  expect(xml).toContain("codebase='https://updates.example.org/update/leftajar-0.1.0.crx'");
  expect(xml).toContain("version='0.1.0'");
  expect(xml).toContain("appid='abcdefghijklmnopabcdefghijklmnop'");
  expect(xml).toContain("xmlns='http://www.google.com/update2/response' protocol='2.0'");
  const file = await fetch(publicOrigin + '/update/leftajar-0.1.0.crx');
  expect([file.headers.get('content-type'), file.headers.get('x-content-type-options')]).toEqual(['application/x-chrome-extension', null]);
  expect(Buffer.from(await file.arrayBuffer()).equals(crx)).toBe(true);
  expect((await fetch(publicOrigin + '/update/update.xml', { method: 'HEAD' })).status).toBe(200);
  expect((await fetch(publicOrigin + '/update/update.xml', { method: 'POST' })).status).toBe(405);
});

test('a new version is noticed with no restart, and the heartbeat and update.xml agree', async () => {
  const { publicOrigin, releaseDir, laptop, parent } = await setUp();
  const { call } = await laptop();
  expect((await call('heartbeat', beat())).newestVersion).toBeNull();
  for (const version of ['0.1.0', '0.2.0']) {
    putRelease(releaseDir, version);
    expect((await call('heartbeat', beat())).newestVersion).toBe(version);
    expect(await (await fetch(publicOrigin + '/update/update.xml')).text()).toContain(`version='${version}'`);
  }
  expect((await (await parent()).call('overview', {})).newestVersion).toBe('0.2.0');
  // The one before stays for a laptop that has just been told about it. The one before that does not.
  expect((await fetch(publicOrigin + '/update/leftajar-0.1.0.crx')).status).toBe(200);
  putRelease(releaseDir, '0.3.0');
  await fetch(publicOrigin + '/update/update.xml');
  expect((await fetch(publicOrigin + '/update/leftajar-0.1.0.crx')).status).toBe(404);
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
  expect((await (await parent()).call('overview', {})).newestVersion).toBe('0.2.0');
  expect(await (await fetch(publicOrigin + '/update/child-1/update.xml')).text()).toContain("codebase='https://updates.example.org/update/child-1/leftajar-0.2.0.crx'");
  expect(Buffer.from(await (await fetch(publicOrigin + '/update/child-1/leftajar-0.2.0.crx')).arrayBuffer()).equals(crx)).toBe(true);
  for (const path of ['child-2/update.xml', 'child-1/leftajar-0.3.0.crx', 'child-9/update.xml', 'child-1/deeper/update.xml', 'update.xml']) {
    expect((await fetch(publicOrigin + '/update/' + path)).status, path).toBe(404);
  }
});

test('a damaged, missing or half-copied release is refused by both, loudly, and the last good one stays', async () => {
  const { publicOrigin, releaseDir, laptop, problems } = await setUp();
  const { call } = await laptop();
  putRelease(releaseDir, '0.1.0');
  await call('heartbeat', beat());
  await fetch(publicOrigin + '/update/update.xml');
  problems.length = 0;
  const bad: [() => void, RegExp][] = [
    [() => putRelease(releaseDir, '0.2.0', { sha256: '0'.repeat(64) }), /does not match its sha256/],
    [() => { putRelease(releaseDir, '0.2.0'); rmSync(join(releaseDir, 'leftajar-0.2.0.crx')); }, /cannot be read/],
    [() => putRelease(releaseDir, '0.2.0', { file: '../secret.crx' }), /agreed form/],
    [() => putRelease(releaseDir, '0.2.0', {}, Buffer.from('not a package')), /not a CRX3/],
    [() => writeFileSync(join(releaseDir, 'release.json'), '{"exten'), /not JSON/],
  ];
  for (const [spoil, why] of bad) {
    spoil();
    for (let i = 0; i < 2; i++) {
      expect((await call('heartbeat', beat())).newestVersion).toBe('0.1.0');
      expect(await (await fetch(publicOrigin + '/update/update.xml')).text()).toContain("version='0.1.0'");
    }
    expect(problems, String(why)).toHaveLength(2); // Once from each server.
    for (const problem of problems) expect(problem).toMatch(why);
    problems.length = 0;
  }
});

test('the public server answers nothing else', async () => {
  const { publicOrigin, releaseDir, laptop, parent } = await setUp();
  putRelease(releaseDir, '0.1.0');
  writeFileSync(join(releaseDir, 'signing.pem'), 'made up');
  mkdirSync(join(releaseDir, 'deeper'));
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
    '/', '/index.html', '/update', '/update/', '/update/release.json', '/update/signing.pem', '/update/deeper', '/update/../release.json',
    '/update/%2e%2e/release.json', '/update/..%2frelease.json', '//update/update.xml', '/update/leftajar-0.2.0.crx', '/update/deeper/update.xml', '/update/%2e%2e/update.xml', '/update/child%201/update.xml',
  ]) expect(await rawStatus(publicOrigin, path), path).toBe(404);
});

test('the public server is built without the database, the pictures or the key', async () => {
  const built = await build({ entryPoints: [new URL('../src/updates-main.ts', import.meta.url).pathname], bundle: true, platform: 'node', format: 'esm', write: false, metafile: true });
  const ours = Object.keys(built.metafile.inputs).filter((path) => path.includes('server/src/')).map((path) => path.split('/').at(-1)).sort();
  expect(ours).toEqual(['http.ts', 'release.ts', 'serve.ts', 'settings.ts', 'updates-main.ts', 'updates.ts']);
  expect(built.outputFiles[0]!.text).not.toContain('node:sqlite');
  expect(readFileSync(new URL('../src/family.ts', import.meta.url), 'utf8')).not.toContain('updates.ts');
});
