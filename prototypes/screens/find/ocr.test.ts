import { describe, expect, test } from 'vitest';
import { uploads } from '#fixtures/uploads';
import { linesUnderATime } from './messages.ts';
import { linesFromTsv, openPictureReader, readPictures } from './ocr.ts';
import type { PictureWords } from './text.ts';

const file = (id: string): Buffer => Buffer.from(uploads.flatMap((u) => u.files).find((f) => f.pictureId === id)!.base64, 'base64');

describe('reading pictures with the real program', () => {
  test('the unkind comment is read, and found under its time', async () => {
    const words = await (await openPictureReader()).read(file('p-1604'));
    if (words.state !== 'read') throw new Error('not read');
    expect(words.lines.map((l) => l.text)).toContain('your part is rubbish, go away');
    expect(linesUnderATime(words.lines)).toEqual(['your part is rubbish, go away']);
  });
  test('a broken picture is marked, and the rest are still read', async () => {
    const got = new Map<string, PictureWords>();
    await readPictures(await openPictureReader(), ['bad', 'p-1616'], async (id) => (id === 'bad' ? Buffer.from('not a picture') : file(id)), async (id, words) => { got.set(id, words); });
    expect(got.get('bad')).toEqual({ state: 'could-not-read' });
    expect(got.get('p-1616')!.state).toBe('read');
  });
  test('a missing program stops everything at the start', async () => {
    await expect(openPictureReader({ program: 'no-such-reader' })).rejects.toThrow('not installed');
    await expect(openPictureReader({ program: '/usr/bin/true' })).rejects.toThrow('no English data');
  });
});

test('scraps from drawings go, short real words stay, and a lone bar is "I"', () => {
  const row = (block: number, word: number, sure: number, text: string): string => ['5', '1', block, '1', '1', word, 10 * word, 20 * block, 8, 10, sure, text].join('\t');
  const tsv = ['level\tpage', row(1, 1, 90, '|'), row(1, 2, 95, 'thought'), row(2, 1, 20, 'oe'), row(3, 1, 90, '||'), row(4, 1, 92, 'me')].join('\n');
  expect(linesFromTsv(tsv).map((l) => l.text)).toEqual(['I thought', 'me']);
});
