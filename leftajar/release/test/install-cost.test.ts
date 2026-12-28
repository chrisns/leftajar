import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// A free account may have no room for documents, and a paid licence would be the biggest bill.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');
/** From a heading to the next one of the same size. */
const section = (heading: string): string => install.split(/^## /m).find((part) => part.startsWith(heading)) ?? '';

test('a parent reads what costs money before they start', () => {
  const cost = section('What it costs');
  for (const trap of ['paid Google licence', 'Enrolling', 'tunnel', 'server kept on']) expect(cost, trap).toContain(trap);
  expect(install.indexOf('## What it costs')).toBeLessThan(install.indexOf('## Before you start'));
});

test('Google Docs is tried on the pretend child, and no real documents move until it works', () => {
  const pretend = section('3. Make the pretend child');
  expect(pretend).toContain('drive.google.com');
  expect(pretend).toContain('move no real child\'s documents');
  // Two waits: storage that is only borrowed may go later.
  for (const wait of ['a week later', 'after 15 days']) expect(pretend, wait).toContain(wait);
  const real = install.slice(install.indexOf('**Do not move a real child\'s documents'));
  expect(real.indexOf('**For a real child**'), 'said again where a real child starts').toBeGreaterThan(0);
});
