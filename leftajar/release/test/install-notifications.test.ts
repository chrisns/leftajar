import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// INSTALL.md is typed into Google's console by hand, so a missing row there is as bad as a missing line of code.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');

test('no website may pop up over homework', () => {
  const settings = install.split(/^### /m).find((part) => part.startsWith('The settings around it')) ?? '';
  // | setting | choose | `Policy` | `value` | why |
  const values = new Map([...settings.matchAll(/^\|[^|]*\|[^|]*\| `(\w+)` \| `([^`]+)`/gm)].map((row) => [row[1], row[2]]));
  expect(values.get('IncognitoModeAvailability'), 'there before: shows that the rows are being read').toBe('1');
  // 1 lets every site, 2 lets none, 3 asks. Left out, each site asks and the child can say yes.
  expect(values.get('DefaultNotificationsSetting')).toBe('2');
});
