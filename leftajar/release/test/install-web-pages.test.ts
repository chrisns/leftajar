import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// These are typed into Google's console by hand, and only one value of each is right.
const install = readFileSync(new URL('../../INSTALL.md', import.meta.url), 'utf8');

test("Chrome's own guard against bad pages is on, and a child cannot turn it off or click past it", () => {
  for (const [policy, value] of [['SafeBrowsingProtectionLevel', '1'], ['DisableSafeBrowsingProceedAnyway', 'true'], ['DownloadRestrictions', '4']])
    expect(install.split('\n').filter((line) => line.startsWith('|') && line.includes(`| \`${policy}\` | \`${value}\` |`)), policy).toHaveLength(1);
});