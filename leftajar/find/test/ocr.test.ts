import { expect, test } from 'vitest';
import { tooBigToRead, wordsFromTsv } from '../src/ocr.ts';

test('scraps go, short real words stay, a lone bar is "I", and a line naming a help service is not kept', () => {
  const row = (block: number, word: number, sure: number, text: string): string => ['5', '1', block, '1', '1', word, 10 * word, 20 * block, 8, 10, sure, text].join('\t');
  const tsv = ['level\tpage', row(1, 1, 90, '|'), row(1, 2, 95, 'thought'), row(2, 1, 20, 'oe'), row(3, 1, 90, '||'), row(4, 1, 92, 'me'), row(5, 1, 95, 'Call'), row(5, 2, 95, 'Childline')].join('\n');
  expect(wordsFromTsv(tsv).lines.map((l) => l.text)).toEqual(['I thought', 'me']);
});

/** The start of a JPEG: a comment, then the size. */
const jpeg = (width: number, height: number): Uint8Array =>
  Uint8Array.from([0xff, 0xd8, 0xff, 0xfe, 0, 4, 1, 2, 0xff, 0xc0, 0, 11, 8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 0x11, 0]);
test('a picture too large to read safely is told from one of the largest screens', () => {
  for (const [width, height] of [[16_000, 16_000], [65_535, 400], [5_001, 4_000]] as const) expect(tooBigToRead(jpeg(width, height))).toBe(true);
  for (const [width, height] of [[5_120, 2_880], [5_000, 4_000], [1366, 768]] as const) expect(tooBigToRead(jpeg(width, height))).toBe(false);
  // Only JPEGs are sent. The program would open a PNG too, whose size this does not look at.
  expect(tooBigToRead(Buffer.from('89504e470d0a1a0a0000000d4948445200003e8000003e80', 'hex'))).toBe(true);
  expect(tooBigToRead(new Uint8Array())).toBe(true);
});
