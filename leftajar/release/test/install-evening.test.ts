import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// INSTALL.md is followed by a tired parent. What it says will be on the screen has to be what the code says.
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const install = read('INSTALL.md');
const part = (from: string, to: string): string => install.slice(install.indexOf('\n## ' + from), install.indexOf('\n## ' + to));

test('words the parent is told to expect are words the product says', () => {
  const said: [where: string, words: string, source: string][] = [
    [part('6.', '7.'), 'Set up Leftajar', 'extension/src/setup.ts'],
    [part('8.', '9.'), 'Not in use', 'parent/src/words.ts'],
    [part('8.', '9.'), 'No word', 'parent/src/words.ts'],
    [part('8.', '9.'), 'No pictures yet today', 'parent/src/parent-page.ts'],
  ];
  for (const [where, words, source] of said) {
    expect(where.includes(`"${words}"`), `INSTALL.md says "${words}"`).toBe(true);
    expect(read(source).includes(words), `${source} says "${words}"`).toBe(true);
  }
});

test('one address for everything, and it is the one that releases are made for', () => {
  const { baseAddress } = JSON.parse(read('release/settings.json')) as { baseAddress: string };
  for (const row of ['Trial update address', 'Family address']) expect(install.includes(`| ${row} | \`${baseAddress}`), row).toBe(true);
});

test('nobody is sent to replace the running server, or to leave a laptop open all night', () => {
  expect(part('Before you start', '1.').includes('**do not put them up again, and never make a new picture key**'), 'leaves a running server alone').toBe(true);
  expect(/Follow `deploy\/README|leave it overnight/i.exec(install)).toBeNull();
  expect(part('5.', '6.').includes('**From here on, sign the pretend child out whenever you walk away, and always overnight.**'), 'says when to sign out').toBe(true);
});
