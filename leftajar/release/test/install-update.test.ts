import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// A parent waiting for a mend has to know that a child who is busy can hold it back, and for how long.
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');

test('the guide says how long a busy child can hold an update back, and the code agrees', () => {
  expect(read('extension/src/update.ts')).toContain('const longestWaitMs = 60 * 60_000;');
  for (const part of ['9. Prove it updates', 'Afterwards']) {
    const said = read('INSTALL.md').split(/^## /m).find((text) => text.startsWith(part)) ?? '';
    expect(said, part).toMatch(/A busy child can hold an update back for up to an hour/);
    expect(said, part).not.toContain('It does not wait for a quiet moment');
  }
});
