import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parseHousehold } from '../src/household.ts';
import { household } from './helpers.ts';

const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const found = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map((match) => match[1]!);
const { channels } = JSON.parse(read('release/settings.json')) as { channels: string[] };

test('the example household is one the server takes, once real passphrase hashes are in it', () => {
  const example = JSON.parse(read('server/household.example.json')) as { parents: object[] };
  const { passphraseHash } = household.parents[0]!;
  const filledIn = { ...example, parents: example.parents.map((parent) => ({ ...parent, passphraseHash })) };
  const taken = parseHousehold(filledIn);
  expect(taken).toEqual(filledIn);
  expect(channels).toEqual(expect.arrayContaining(taken.children.map((child) => child.updates)));
});

test('Home Assistant gives each server exactly the settings it reads', () => {
  // As the code writes it: need(env, 'NAME'), readListen(env, 'NAME', ...) and env['NAME'].
  const reads = (main: string): string[] => [...new Set(found(read(`server/src/${main}.ts`) + read('server/src/settings.ts'), /\benv(?:, |\[)'(LEFTAJAR_\w+)'/g))].sort();
  const both = found(read('home-assistant/leftajar/program.py'), /"(LEFTAJAR_\w+)":/g);
  const starts = read('home-assistant/leftajar/__init__.py');
  const given = (name: string): string[] => [...both, ...found(starts.split(`Program(node, "${name}", {`)[1]!.split('}')[0]!, /"(LEFTAJAR_\w+)":/g)].sort();
  expect(given('family')).toEqual(reads('family-main'));
  expect(given('reader')).toEqual(reads('reader-main'));
  // This one refuses the key, the pictures and the household, so none of them may be here either.
  expect(given('updates')).toEqual(reads('updates-main'));
});
