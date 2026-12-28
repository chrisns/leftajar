import { helpSites, isHelpSite } from '@leftajar/contract';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// Google's console and two parents are not code, so INSTALL.md is all that holds them to what the children are promised.
const read = (path: string) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const install = read('INSTALL.md');
/** From a heading to the next one of the same size. */
const section = (heading: string) => install.split(/^## /m).find((part) => part.startsWith(heading)) ?? '';

test("a help site stays open whatever Google's own blocking says, and somebody looks", () => {
  const policies = section('4. Set the policies');
  expect(policies).toMatch(/help site[^\n]*`URLAllowlist`/);
  const [, list] = /`helpSites` in `([^`]+)`/.exec(policies) ?? [];
  expect(list && read(list)).toContain('export const helpSites');
  // The site we send them to look at must be one that the sign keeps quiet about.
  const [, look] = /After \*\*every\*\* change to these policies[^\n]* open ([a-z.]+)/.exec(policies) ?? [];
  expect(look && isHelpSite('https://' + look), `open one of ${helpSites.join(', ')}`).toBe(true);
});

test('either parent can stop the pictures alone', () => {
  const first = install.split('**For a real child**')[1] ?? ''; // the list of what must come first, then the card
  expect(first.indexOf('super administrator'), 'before anything is given to a child').toBeGreaterThan(-1);
  expect(first.indexOf('super administrator')).toBeLessThan(first.indexOf('npm run promote'));
  expect(section('Backing out')).toContain('Turning the server off does not stop them');
});

test('a child is told before a version that watches more', () => {
  const afterwards = section('Afterwards');
  const told = afterwards.indexOf('before you update the server');
  expect(told).toBeGreaterThan(-1);
  expect(told, 'before the commands that send it').toBeLessThan(afterwards.indexOf('npm run release'));
  const [, words] = /`notice` in `([^`]+)`/.exec(afterwards) ?? [];
  expect(words && read(words)).toContain('export const notice');
});