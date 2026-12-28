import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// Release does not run proof/scripts/prove.ts, so a guide that leaves out the proof sends a child code nobody has seen work together.
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const commands = (path: string) => (JSON.parse(read(path)) as { scripts: Record<string, string> }).scripts;

test('INSTALL.md never says to release without proving first', () => {
  const said = read('INSTALL.md').split('\n').filter((line) => line.includes('npm run release') && !line.includes('`npm run release` refuses it'));
  expect(said.length).toBeGreaterThanOrEqual(3); // the first one, the practice update and every one afterwards
  for (const line of said) expect(line.replaceAll('npm run prove && npm run release', '')).not.toContain('npm run release');
});

test('both halves can be typed in release/, where INSTALL.md says to be, and prove is the whole of it', () => {
  expect(commands('release/package.json')).toMatchObject({ prove: 'cd .. && npm run prove', release: 'node src/cli.ts release' });
  expect(commands('package.json')['prove']).toContain('proof/scripts/all.ts');
});
