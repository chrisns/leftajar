import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// If Google shuts an account nothing of ours can help, so these words are all a parent has.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');
/** From a heading to the next one of the same size. */
const section = (heading: string) => install.split(/^## /m).find((part) => part.startsWith(heading)) ?? '';

test('the account is made safe before a real child has one', () => {
  const first = section('Before a real child has an account');
  expect(first).toMatch(/every parent or carer a super administrator/i);
  expect(first).toContain('Additional Google services');
  expect(first).toContain('do not fill it in');
  expect(first).toContain('outside this Google organisation');
  expect(first).toMatch(/new unit first/);
  expect(install.indexOf('## Before a real child has an account'), 'before the steps for a real child').toBeLessThan(install.indexOf('**For a real child**'));
});

test('if Google shuts an account the homework is moved the same day, and nothing makes it worse', () => {
  const rescue = section('If Google shuts an account');
  expect(rescue).toContain('old account');
  expect(rescue).toContain('do not remove the managed person');
  expect(rescue).toContain('30 days');
  expect(rescue).toContain('Do not enter a false birthday');
  expect(rescue).toContain('Transfer ownership');
});
