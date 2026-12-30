import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

// With "Uses fun time" chosen, work on a site on no list can use fun time and be shut with it (rules/test/worked.test.ts,
// "the stricter choice"). So a promise made for all homework would be untrue. Comments may say what they like.
const tooMuch = /\bhomework( and help)? (still works?|never uses?|does not use|stays? open)|\bit never uses your fun/i;
const withoutComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/ .*$/gm, '');

test('what we show promises only homework sites', () => {
  const root = join(import.meta.dirname, '../..');
  const found = ['contract', 'extension', 'parent', 'server']
    .flatMap((part) => readdirSync(join(root, part, 'src'), { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).map((f) => join(part, 'src', f)))
    .flatMap((file) => withoutComments(readFileSync(join(root, file), 'utf8')).split('\n').filter((line) => tooMuch.test(line)).map((line) => file + ': ' + line.trim()));
  expect(found).toEqual([]);
});
