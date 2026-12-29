import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { workspace } from '../src/workspace.ts';

// Once, a release did not run proof/scripts/prove.ts, and a guide that forgot it would have sent a child code nobody had seen work together.
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const commands = (path: string) => (JSON.parse(read(path)) as { scripts: Record<string, string> }).scripts;

test('a release runs all that npm run prove does, so INSTALL.md need not say to prove first', () => {
  const { prove, check, whole } = commands('package.json');
  expect([prove, check]).toEqual(['npm run check && npm run whole', 'npm run typecheck && npm test']);
  expect(whole).toBe('node proof/scripts/all.ts --together');
  for (const part of ['typecheck', 'test', 'whole']) expect(workspace.test.toString()).toMatch(new RegExp(`run\\(.${part}.\\)`));
});

test('both can be typed in release/, where INSTALL.md says to be', () => {
  expect(commands('release/package.json')).toMatchObject({ prove: 'cd .. && npm run prove', release: 'node src/cli.ts release' });
});
