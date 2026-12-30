import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Release, updatePaths } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { createUpdates } from '../src/index.ts';
import { parseHousehold } from '../src/household.ts';
import { isChannel } from '../src/release.ts';
import { household, putRelease, temporary } from './helpers.ts';

/** deploy/ repeats by hand some things the code decides. Nothing else would notice if one of the two changed. */
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const found = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map((match) => match[1]!);
const { channels } = JSON.parse(read('release/settings.json')) as { channels: string[] };

const tunnel = read('deploy/cloudflared-config.yaml');
/** The path without "?x=..." is all cloudflared looks at, and it may match any part of it, so ^ and $ matter. */
const letsIn = (path: string): boolean => new RegExp(found(tunnel, /^ +- path: (.+)$/gm)[0]!).test(path);

test('the tunnel leads to the update server and nowhere else', () => {
  expect(found(tunnel, /^ +- path: (.+)$/gm)).toHaveLength(1);
  expect(found(tunnel, /^[ -]+service: (.+)$/gm)).toEqual(['http://updates:80', 'http_status:404']);
});

test('the tunnel lets in every address the update server gives out', async () => {
  const releaseDir = temporary();
  const updates = createUpdates({ origin: 'https://updates.example.org', releaseDir, onProblem: (message) => { throw new Error(message); } });
  for (const channel of [...channels, 'a'.repeat(20)]) {
    mkdirSync(join(releaseDir, channel));
    putRelease(join(releaseDir, channel), '65535.10.0.1');
    const manifest = `${updatePaths.packages}${channel}/update.xml`;
    const reply = await updates(new Request('https://updates.example.org' + manifest));
    expect(reply.status, manifest).toBe(200);
    const crx = new URL(found(await reply.text(), /codebase='([^']+)'/g)[0]!).pathname;
    expect([manifest, crx].filter((path) => !letsIn(path))).toEqual([]);
  }
});

test('the tunnel and the server agree on what a folder and a package may be called', () => {
  for (const name of ['child-1', '1', '-', 'a'.repeat(20), 'a'.repeat(21), 'Child-1', 'child_1', 'child.1', '%2e%2e', 'child-1/deeper']) {
    expect(letsIn(`/update/${name}/update.xml`), name).toBe(isChannel(name));
  }
  for (const name of ['leftajar-0.1.0.crx', 'leftajar-65535.65535.65535.65535.crx', 'leftajar-0.1.0-b.crx', 'leftajar-.crx', 'leftajar-0.1.0.crx.bak', 'leftajar-0.1.0xcrx', 'other-0.1.0.crx', 'release.json']) {
    expect(letsIn('/update/child-1/' + name), name).toBe(Release.shape.file.safeParse(name).success);
  }
});

test('the tunnel stops everything else', () => {
  for (const path of ['/', '/health', '/api/signIn', '/update/', '/update/child-1/', '/update/child-1/updateXxml', '/update/update.xml', '/update/leftajar-0.1.0.crx', '/api/update/child-1/update.xml', '/update/child-1/update.xml/more']) {
    expect(letsIn(path), path).toBe(false);
  }
});

test('the example household is one the server takes, once real passphrase hashes are in it', () => {
  const example = JSON.parse(read('deploy/household.example.json')) as { parents: object[] };
  const { passphraseHash } = household.parents[0]!;
  const filledIn = { ...example, parents: example.parents.map((parent) => ({ ...parent, passphraseHash })) };
  const taken = parseHousehold(filledIn);
  expect(taken).toEqual(filledIn);
  expect(channels).toEqual(expect.arrayContaining(taken.children.map((child) => child.updates)));
});

test('each server is given exactly the settings it reads', () => {
  // As the code writes it: need(env, 'NAME'), readListen(env, 'NAME', ...) and env['NAME'].
  const reads = (main: string): string[] => found(read(`server/src/${main}.ts`) + read('server/src/settings.ts'), /\benv(?:, |\[)'(LEFTAJAR_\w+)'/g).sort();
  const given = (file: string): string[] => found(read(file), /^ +- name: (LEFTAJAR_\w+)$/gm);
  const inTheImage = found(read('server/Dockerfile'), /^ENV .*\b(LEFTAJAR_\w+)=/gm);
  // The one setting that is for Home Assistant alone: it opens a way in that must never be opened here.
  const inside = 'LEFTAJAR_INSIDE_TOKEN';
  expect(reads('family-main')).toContain(inside);
  expect([...given('deploy/family.yaml'), ...inTheImage].sort()).toEqual(reads('family-main').filter((name) => name !== inside));
  // This one refuses the key, the pictures and the household, so none of them may be here either.
  expect(given('deploy/updates.yaml').sort()).toEqual(reads('updates-main'));
});
