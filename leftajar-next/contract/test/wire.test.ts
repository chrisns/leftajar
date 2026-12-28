import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { isNewer, routes, v01Routes, type RouteName } from './both.ts';

/**
 * 0.1's own test, over its calls and ours together. wire/0.1.0.json is 0.1's file, unedited, and must stay the same.
 * wire/0.2.0.json may change until 0.2.0 is released. After that, never.
 */
type Wire = { laptopSends: Record<string, unknown>; serverReplies: Record<string, unknown> };
const directory = new URL('wire/', import.meta.url);
const read = (path: URL): string => readFileSync(path, 'utf8');
const oldestFirst = readdirSync(directory).sort((a, b) => (isNewer(a.replace('.json', ''), b.replace('.json', '')) ? 1 : -1));
const versions = oldestFirst.map((file) => ({ file, wire: JSON.parse(read(new URL(file, directory))) as Wire }));
const known = (name: string) => routes[name as RouteName];

const fromTheFuture = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(fromTheFuture)
    : value !== null && typeof value === 'object'
      ? { ...Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, fromTheFuture(inner)])), inventedLater: { deep: true } }
      : value;

test('0.1\'s file is a true copy', () => {
  expect(read(new URL('0.1.0.json', directory))).toBe(read(new URL('../../../leftajar/contract/test/wire/0.1.0.json', import.meta.url)));
});
test('every laptop call has a sample in the newest version', () => {
  const fromLaptop = Object.entries(routes).filter(([name, r]) => r.caller === 'laptop' || name === 'pair').map(([name]) => name).sort();
  const latest = versions.at(-1)!.wire;
  expect(Object.keys(latest.laptopSends).sort()).toEqual(fromLaptop);
  expect(Object.keys(latest.serverReplies).sort()).toEqual(fromLaptop);
});
test.each(versions)('$file: the joined server understands it', ({ wire }) => {
  for (const [name, sent] of Object.entries(wire.laptopSends)) expect(known(name).input.parse(sent), name).toMatchObject(sent as object);
});
test.each(versions)('$file: new fields are dropped, both ways, and nothing breaks', ({ wire }) => {
  for (const [name, reply] of Object.entries(wire.serverReplies)) expect(known(name).output.parse(fromTheFuture(reply)), name).toEqual(reply);
  for (const [name, sent] of Object.entries(wire.laptopSends)) expect(known(name).input.parse(fromTheFuture(sent)), name).toEqual(known(name).input.parse(sent));
});
test('none of 0.1\'s calls is replaced', () => {
  for (const [name, route] of Object.entries(v01Routes)) expect(known(name), name).toBe(route);
});
test('no laptop call can say whose it is, and no parent call can say who pressed', () => {
  const keys = (name: string): string[] => Object.keys((known(name).input as unknown as { shape?: object }).shape ?? {});
  for (const [name, { caller }] of Object.entries(routes)) {
    expect({ name, bad: keys(name).filter((k) => (caller === 'laptop' ? ['childId', 'deviceId', 'by'] : ['by']).includes(k)) }).toEqual({ name, bad: [] });
  }
});
