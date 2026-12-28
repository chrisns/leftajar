import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { isNewer, routes, type RouteName } from '../src/index.ts';

/**
 * What each released version of the extension sends, and what it must be able to read. Laptops update late, so a new
 * server meets old ones. Never edit a file here after its release: add one for the new version.
 */
type Wire = { laptopSends: Record<string, unknown>; serverReplies: Record<string, unknown> };
const directory = new URL('wire/', import.meta.url);
const oldestFirst = readdirSync(directory).sort((a, b) => (isNewer(a.replace('.json', ''), b.replace('.json', '')) ? 1 : -1));
const versions = oldestFirst.map((file) => ({ file, wire: JSON.parse(readFileSync(new URL(file, directory), 'utf8')) as Wire }));
const known = (name: string) => routes[name as RouteName];

/** The same thing with a field nobody has thought of yet in every object. */
const fromTheFuture = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(fromTheFuture)
    : value !== null && typeof value === 'object'
      ? { ...Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, fromTheFuture(inner)])), inventedLater: { deep: true } }
      : value;

test('every laptop call has a sample in every version', () => {
  const fromLaptop = Object.entries(routes).filter(([name, r]) => r.caller === 'laptop' || name === 'pair').map(([name]) => name).sort();
  const latest = versions.at(-1)!.wire;
  expect(Object.keys(latest.laptopSends).sort()).toEqual(fromLaptop);
  expect(Object.keys(latest.serverReplies).sort()).toEqual(fromLaptop);
});

test.each(versions)('$file: today\'s server understands it', ({ wire }) => {
  for (const [name, sent] of Object.entries(wire.laptopSends)) expect(known(name).input.parse(sent), name).toMatchObject(sent as object);
});

test.each(versions)('$file: a reply with new fields can still be read, and they are dropped', ({ wire }) => {
  for (const [name, reply] of Object.entries(wire.serverReplies)) expect(known(name).output.parse(fromTheFuture(reply)), name).toEqual(reply);
  for (const [name, sent] of Object.entries(wire.laptopSends)) expect(known(name).input.parse(fromTheFuture(sent)), name).toEqual(known(name).input.parse(sent));
});

test('no laptop call can say whose it is, and no parent call can say who pressed', () => {
  const keys = (name: string): string[] => Object.keys((known(name).input as unknown as { shape?: object }).shape ?? {});
  for (const [name, { caller }] of Object.entries(routes)) {
    expect({ name, bad: keys(name).filter((k) => (caller === 'laptop' ? ['childId', 'deviceId', 'by'] : ['by']).includes(k)) }).toEqual({ name, bad: [] });
  }
});
