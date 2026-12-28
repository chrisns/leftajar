import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// A new signing key means a new extension ID. A row in Google's console with the old one installs nothing, and says nothing.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');

test('whoever makes a new key is told to put its ID in the console too, and to take the old row away', () => {
  const start = install.split(/^## /m).find((part) => part.startsWith('Before you start')) ?? '';
  const key = start.slice(start.indexOf('2. **Make the signing key'), start.indexOf('3. **List the names'));
  for (const words of ["Google's console", 'old ID', '"The extension"', 'every unit', 'remove the old row']) expect(key, words).toContain(words);
});

test('a missing extension leads to comparing the two IDs', () => {
  const row = install.split('\n').find((line) => line.startsWith('| The policy, but no extension |')) ?? '';
  expect(row).toContain('the same ID');
  expect(row).toContain('"Before you start", 2');
});
