import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// INSTALL.md is typed into Google's console by hand, so a missing row there is as bad as a missing line of code.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');

test('what Google leaves open to a child outside schools is shut by a setting', () => {
  // Rows of "The settings around it": | setting | choose | `Policy` | `value` | why |
  const rows = [...install.matchAll(/^\|[^|]*\|[^|]*\| `(\w+)` \| `([^`]+)`[^|]*\|[^|]*\|$/gm)];
  expect(Object.fromEntries(rows.map((row) => [row[1], row[2]]))).toMatchObject({
    IncognitoModeAvailability: '1', // there before: shows that the rows are being read
    SafeSitesFilterBehavior: '1', ForceGoogleSafeSearch: 'true', ForceYouTubeRestrict: '2', GenAiDefaultSettings: '2',
  });
});