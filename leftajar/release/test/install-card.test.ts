import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// A parent follows the card with a child beside them. What it promises has to be what the code says and needs.
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const install = read('INSTALL.md');
const part = (from: string, to: string): string => {
  const start = install.indexOf('\n' + from);
  const end = install.indexOf('\n' + to, start + 1);
  return start < 0 || end < 0 ? '' : install.slice(start, end);
};
const card = part("## A child's laptop", '## Backing out');

test('the guide asks for the ChromeOS version that the package needs, before anybody signs in', () => {
  const { minimum_chrome_version: needs } = JSON.parse(read('extension/static/manifest.json')) as { minimum_chrome_version: string };
  expect(part('## 5.', '## 6.'), 'step 5').toContain(`version ${needs} or newer`);
  expect(part('## 6.', '## 7.'), 'step 6').toContain(`older than version ${needs}`);
});

test('the settings around the extension are set once, above every child', () => {
  expect(part('### The settings around it', '## 5.')).toContain('choose `Leftajar` on the left, not `Trial`');
  // A setting that is shared but put on `Trial` would never reach a child.
  expect(install, 'shared settings go on `Leftajar`').not.toMatch(/Everything below is set on `Trial` only|with `Trial` (still )?chosen/);
});

test('words the card says will be on a screen are words the product says', () => {
  const said: [words: string, source: string][] = [
    ['Set up Leftajar', 'extension/src/setup.ts'],
    ['Server address', 'extension/src/setup.ts'],
    ['This laptop has joined. It belongs to', 'extension/src/setup.ts'],
    ['Join a laptop', 'parent/src/parent-page.ts'],
    ['Join another laptop', 'parent/src/parent-page.ts'],
  ];
  for (const [words, source] of said) {
    expect(card.includes(words), `the card says "${words}"`).toBe(true);
    expect(read(source).includes(words), `${source} says "${words}"`).toBe(true);
  }
});

test('the day before runs in the order that works, and never makes a new picture key', () => {
  const jobs = ['npm run promote -- child-1', 'copy what is inside `staged` to Home Assistant', "first child's address", 'choose **Reconfigure**', 'restarts the server by itself', 'On `Child 1`, add the extension', 'Make the account in `Child 1`'];
  const places = jobs.map((job) => card.indexOf(job));
  expect(places.every((at) => at >= 0), String(places)).toBe(true);
  expect(places).toEqual(places.toSorted((a, b) => a - b));
  expect(card).not.toMatch(/new-key|picture key/);
});
