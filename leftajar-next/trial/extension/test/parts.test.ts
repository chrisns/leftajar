import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { buildExtension } from '../scripts/build.ts';
import { tidyOrigin } from '../src/address.ts';
import { overflow } from '../src/shelf.ts';
import { words } from '../src/small.ts';
import { onShow, type Placed } from '../src/windows.ts';
import { MemoryShelf } from './memory-shelf.ts';
import { checkShelf } from './shelf-spec.ts';

const screen = { left: 0, top: 0, width: 1366, height: 768 };
const win = (id: number, left: number, top: number, width: number, height: number, more: Partial<Placed> = {}): Placed =>
  ({ id, area: { left, top, width, height }, focused: false, alwaysOnTop: false, ...more });
const ids = (...input: Parameters<typeof onShow>): number[] => onShow(...input).map((w) => w.id);

it('works out which windows show', () => {
  const [big, small] = [win(1, 0, 0, 1366, 700), win(2, 100, 100, 300, 300)];
  expect(ids([big, small], [1, 2], [screen])).toEqual([1]);
  expect(ids([big, small], [2, 1], [screen])).toEqual([2, 1]);
  expect(ids([big, { ...small, focused: true }], [1, 2], [screen])).toEqual([2, 1]);
  expect(ids([big, { ...small, alwaysOnTop: true }], [1, 2], [screen])).toEqual([2, 1]);
  const halves = [win(1, 0, 0, 683, 768), win(2, 683, 0, 683, 768), win(3, 200, 100, 900, 500)];
  expect(ids(halves, [1, 2, 3], [screen])).toEqual([1, 2]);
  expect(ids([win(1, 5000, 0, 400, 400)], [1], [screen])).toEqual([]);
  expect(ids([win(1, 1400, 0, 400, 400)], [1], [screen, { ...screen, left: 1366 }])).toEqual([1]);
  expect(ids([win(1, 5000, 0, 400, 400)], [1], [])).toEqual([1]);
});

it('has a stand-in shelf that behaves', async () => { expect(await checkShelf(new MemoryShelf())).toHaveLength(17); });

it('drops by number and by size, oldest first', () => {
  const all = [3, 1, 2].map((n) => ({ id: 'w' + n, deviceId: 'd', at: n, pictures: 2, characters: 100, tries: 0 }));
  const drop = (limits: { pictures: number; characters: number; days: number }): string[] => overflow(all, limits).map((w) => w.id);
  expect(drop({ pictures: 9, characters: 999, days: 7 })).toEqual([]);
  expect(drop({ pictures: 3, characters: 999, days: 7 })).toEqual(['w1', 'w2']);
  expect(drop({ pictures: 9, characters: 250, days: 7 })).toEqual(['w1']);
});

it('reads a typed address and takes addresses out of notes', () => {
  expect(tidyOrigin(' home.example/setup ')).toBe('https://home.example');
  expect(tidyOrigin('http://127.0.0.1:81')).toBe('http://127.0.0.1:81');
  for (const bad of ['http://home.example', 'ftp://home.example', '', 'http://127.0.0.1.home.example']) expect(() => tidyOrigin(bad), bad).toThrow();
  expect(words(new Error('Cannot open "https://a.example/b?c" or chrome-extension://x/y'))).not.toMatch(/a\.example|x\/y/);
});

it('builds a package that says nothing about us', async () => {
  const out = join(mkdtempSync(join(tmpdir(), 'leftajar-build-')), 'built');
  const built = await buildExtension({ out, updateUrl: 'https://updates.invalid/update.xml' });
  const files = readdirSync(out, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(js|html|json|css)$/.test(f));
  const text = files.map((f) => readFileSync(join(out, f), 'utf8')).join('\n');
  const manifest = JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8')) as Record<string, unknown>;
  expect(manifest).toMatchObject({ version: built.version, update_url: 'https://updates.invalid/update.xml', manifest_version: 3 });
  expect(manifest).not.toHaveProperty('key');
  const places = [...text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)].map((m) => m[1]);
  expect(new Set(places)).toEqual(new Set(['json-schema.org', 'unlisted.invalid' /* any page on no list */, 'play.invalid' /* any game */, 'www.childline.org.uk', 'updates.invalid']));
  expect(text).not.toMatch(/chrome\.management|juniper|rowan|\b192\.168|\/Users\//i);
  await expect(buildExtension({ out: tmpdir(), updateUrl: null })).rejects.toThrow('Not touching it');
});
