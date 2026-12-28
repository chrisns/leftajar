import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// Nothing tells a parent that Leftajar has died: a dead laptop looks like a shut lid. Only the look on the laptop does.
const read = (path: string): string => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const install = read('INSTALL.md');
/** From a small heading to the next heading of any size. */
const part = (heading: string): string => install.split(/^#{2,3} /m).find((text) => text.startsWith(heading + '\n')) ?? '';

test('the parents are told how often to look, and to look on the laptop as well as the phone', () => {
  const look = part('How often to look');
  for (const words of ['never rings your phone', 'at least twice a week', 'with a name on each', 'Once a week', 'child\'s laptop, with them', 'ordinary page', 'on your phone']) expect(look, words).toContain(words);
});

test('a laptop that has gone quiet: the card names what is really on the screens, and warns before anything that loses pictures', () => {
  const card = part('A laptop has gone quiet');
  const said: [words: string, source: string][] = [
    ['Pictures are on', 'extension/src/sign.ts'], ['Notes for a grown-up', 'extension/src/setup.ts'], ['No word', 'parent/src/words.ts'],
    ['Cannot reach home', 'parent/src/parent-page.ts'], ['Still to arrive', 'parent/src/parent-page.ts'],
  ];
  for (const [words, source] of said) { expect(card, words).toContain(words); expect(read(source), source).toContain(words); }
  expect(card).toContain('Do **not** remove the extension or the child');
  // A full Chromebook can delete the account of somebody who is signed out, so room comes before signing out.
  expect(card.indexOf('Storage management')).toBeGreaterThan(0);
  expect(card.indexOf('Storage management')).toBeLessThan(card.indexOf('sign out and in'));
  // The headings it sends a parent back to must still be there.
  for (const heading of ['Check the policies arrived', 'Join the laptop']) { expect(card).toContain(`"${heading}"`); expect(install).toMatch(new RegExp(`^## \\d+\\. ${heading}$`, 'm')); }
  expect(card).toContain('Start there, with them.');
});
