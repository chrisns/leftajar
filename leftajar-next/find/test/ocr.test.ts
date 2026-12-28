import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { PictureWords } from '@leftajar-next/contract';
import { linesUnderATime } from '../src/messages.ts';
import { linesFromTsv, openPictureReader, readPictures } from '../src/ocr.ts';
import { fixture } from './made-up.ts';

const file = (name: string): Buffer => readFileSync(fixture('pictures/' + name + '.jpg'));

test('an unkind comment is read with the real program, and found under its time', async () => {
  const words = await (await openPictureReader()).read(file('we-voted-30s'));
  if (words.state !== 'read') throw new Error('not read');
  expect(linesUnderATime(words.lines)).toContain('its better when you are not here');
});
test('a broken picture is marked, and the rest are still read', async () => {
  const got = new Map<string, PictureWords>();
  await readPictures(await openPictureReader(), ['bad', 'weather-30s'], async (id) => (id === 'bad' ? Buffer.from('not a picture') : file(id)), async (id, words) => { got.set(id, words); });
  expect(got.get('bad')).toEqual({ state: 'could-not-read' });
  expect(got.get('weather-30s')!.state).toBe('read');
});
test('a missing program stops everything at the start', async () => {
  await expect(openPictureReader({ program: 'no-such-reader' })).rejects.toThrow('not installed');
  await expect(openPictureReader({ program: '/usr/bin/true' })).rejects.toThrow('no English data');
});
test('scraps go, short real words stay, a lone bar is "I", and a line naming a help service is not kept', () => {
  const row = (block: number, word: number, sure: number, text: string): string => ['5', '1', block, '1', '1', word, 10 * word, 20 * block, 8, 10, sure, text].join('\t');
  const tsv = ['level\tpage', row(1, 1, 90, '|'), row(1, 2, 95, 'thought'), row(2, 1, 20, 'oe'), row(3, 1, 90, '||'), row(4, 1, 92, 'me'), row(5, 1, 95, 'Call'), row(5, 2, 95, 'Childline')].join('\n');
  expect(linesFromTsv(tsv).map((l) => l.text)).toEqual(['I thought', 'me']);
});
