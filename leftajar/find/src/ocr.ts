// What the reading of pictures needs, whichever program does it. What is found is everything on the screen: seal it, and delete
// it with its picture.
import type { PictureWords } from '@leftajar/contract';
import { underATime } from './messages.ts';
import { namesHelp } from './text.ts';

type Line = Extract<PictureWords, { state: 'read' }>['lines'][number];

/** Reading takes memory by the pixel, and a screen of 5K is under 15 million. */
const mostPixels = 20_000_000;

/** Could reading it use up the server's memory? It would be picked again after each restart. Also anything that is not a JPEG. */
export function tooBigToRead(picture: Uint8Array): boolean {
  const pixels = pixelsOf(picture);
  return pixels === null || pixels > mostPixels;
}
/** From a JPEG's header. null for anything else, or a header that does not run cleanly up to its size. */
function pixelsOf(jpeg: Uint8Array): number | null {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) return null;
  let at = 2;
  while (jpeg[at] === 0xff) {
    const marker = jpeg[at + 1]!;
    if (marker === 0xff) { at += 1; continue; } // padding
    // Every "start of frame" marker carries the size. C4, C8 and CC are not one.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return at + 8 < jpeg.length ? ((jpeg[at + 5]! << 8) | jpeg[at + 6]!) * ((jpeg[at + 7]! << 8) | jpeg[at + 8]!) : null;
    }
    // These have no length, or mean the picture began or ended with no size given.
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xda)) return null;
    at += 2 + ((jpeg[at + 2]! << 8) | jpeg[at + 3]!);
  }
  return null;
}

/** A line naming a help service is left out. Only that one was under a time, where a message would be, is remembered. */
export function wordsFromTsv(tsv: string): Extract<PictureWords, { state: 'read' }> {
  const groups = new Map<string, { text: string; sure: number; x: number; y: number; right: number; bottom: number }[]>();
  for (const row of tsv.split('\n').slice(1)) {
    const cells = row.split('\t');
    if (cells[0] !== '5' || cells.length < 12) continue;
    // A lone upright bar is nearly always the word "I".
    const text = cells.slice(11).join(' ').trim().replace(/^\|$/, 'I');
    if (text === '') continue;
    const [x, y, width, height] = cells.slice(6, 10).map(Number) as [number, number, number, number];
    const key = cells.slice(1, 5).join('.');
    groups.set(key, [...(groups.get(key) ?? []), { text, sure: Number(cells[10]), x, y, right: x + width, bottom: y + height }]);
  }
  const lines: Line[] = [];
  const help = new Set<Line>();
  for (const words of groups.values()) {
    // Drawings come out as short scraps the program is unsure of. A line goes only if it has no real word in it.
    if (!words.some((w) => w.sure >= 50 && /[\p{L}\p{N}]{2}|^[IiUu]$/u.test(w.text))) continue;
    const text = words.map((w) => w.text).join(' ');
    const x = Math.min(...words.map((w) => w.x)); const y = Math.min(...words.map((w) => w.y));
    const line = {
      text, x, y,
      width: Math.max(...words.map((w) => w.right)) - x, height: Math.max(...words.map((w) => w.bottom)) - y,
    };
    lines.push(line);
    if (namesHelp(text)) help.add(line);
  }
  lines.sort((a, b) => a.y - b.y || a.x - b.x);
  const leftOut = underATime(lines).some((block) => block.some((line) => help.has(line)));
  // Never kept, so it cannot be found later.
  return { state: 'read', lines: lines.filter((line) => !help.has(line)), ...(leftOut && { leftOut }) };
}
