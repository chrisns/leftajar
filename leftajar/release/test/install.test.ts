import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// INSTALL.md is typed into Google's console by hand, so a wrong value there is as bad as a wrong value in the code.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');
/** Each row of a table that names a policy and its value: "| ... | `Policy` | `value` | ...". */
const settings = new Map([...install.matchAll(/^\|(?:.*\|)? `([A-Z]\w+)` \| `([^`]+)`/gm)].map((row) => [row[1]!, row[2]!]));
const list = (policy: string): string[] => JSON.parse(settings.get(policy) ?? '[]') as string[];

test('the ways round Leftajar that need no skill are shut by a setting', () => {
  expect(Object.fromEntries(settings)).toMatchObject({
    IncognitoModeAvailability: '1', TaskManagerEndProcessEnabled: 'false', ExtensionInstallBlocklist: '["*"]',
    DeveloperToolsAvailability: '2', SystemFeaturesDisableList: '["crosh"]', QuickUnlockModeAllowlist: '["PIN"]',
  });
  // Bookmarks that run code, saved games, and the clock page.
  expect(list('URLBlocklist')).toEqual(expect.arrayContaining(['javascript://*', 'file://*', 'data://*', 'chrome://set-time']));
});

test('no page the parent is told to open is blocked, and nothing on the web is', () => {
  const blocked = list('URLBlocklist');
  expect(blocked).not.toHaveLength(0);
  for (const page of ['chrome://policy', 'chrome://extensions', 'chrome://*', '*']) expect(blocked).not.toContain(page);
  for (const entry of blocked) expect(entry).toMatch(/^(javascript:\/\/\*|file:\/\/\*|data:\/\/\*|view-source:\*|chrome:\/\/[a-z-]+)$/);
});