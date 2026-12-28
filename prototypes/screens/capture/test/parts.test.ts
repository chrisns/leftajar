import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { jpegSize } from '../src/bytes.ts';
import { onShow } from '../src/layout.ts';
import { squaresChanged, type Grey } from '../src/likeness.ts';
import { leastUseful, tooOld, type Head } from '../src/shelf.ts';
import { nextAt } from '../src/time.ts';

const head = (id: string, takenMs: number, more: Partial<Head> = {}): Head => ({ id, takenMs, pictures: 1, bytes: 100, nothingNew: false, notBefore: 0, tries: 0, ...more });

describe('what goes first when full', () => {
  const heads = [head('a', 1), head('b', 2, { nothingNew: true }), head('note', 3, { pictures: 0, bytes: 0 }), head('c', 4), head('d', 5, { nothingNew: true }), head('e', 6)];
  const most = (pictures: number, bytes = Infinity) => leastUseful(heads, { pictures, bytes, ageMs: Infinity });
  test('nothing goes while it fits', () => expect(most(5)).toEqual([]));
  test('minutes with nothing new first, oldest first, then the oldest real ones', () => {
    expect(most(4)).toEqual(['b']);
    expect(most(2)).toEqual(['b', 'd', 'a']);
  });
  test('the size limit works the same way, and a minute with no picture is never worth dropping', () => {
    expect(most(99, 250)).toEqual(['b', 'd', 'a']);
    expect(most(0)).not.toContain('note');
  });
  test('the real limits: 3,000 pictures', () => {
    const many = Array.from({ length: 3_002 }, (_, i) => head('m' + i, i));
    expect(leastUseful(many)).toEqual(['m0', 'm1']);
  });
  test('age', () => expect(tooOld([head('old', 0), head('new', 9)], 7 * 86_400_000 + 5)).toEqual(['old']));
});

describe('what counts as a change', () => {
  const plain = (): Grey => ({ width: 128, height: 64, pixels: new Uint8Array(128 * 64).fill(255) });
  const mark = (x: number, y: number, w: number, h: number): Grey => { const g = plain(); for (let j = y; j < y + h; j += 1) g.pixels.fill(0, j * 128 + x, j * 128 + x + w); return g; };
  test('identical', () => expect(squaresChanged(plain(), plain())).toBe(0));
  test('a few stray dots do not count', () => expect(squaresChanged(plain(), mark(40, 10, 4, 5))).toBe(0));
  test('a letter or two does', () => expect(squaresChanged(plain(), mark(40, 10, 7, 4))).toBe(1));
  test('another size is always new', () => expect(squaresChanged(plain(), { ...plain(), width: 64, height: 128 })).toBe(Infinity));
});

test('windows on show, front first', () => {
  const w = (id: number, left: number, width: number, more = {}) => ({ id, left, top: 0, width, height: 700, focused: false, state: 'normal', ...more });
  const screen = [{ left: 0, top: 0, width: 1366, height: 768 }];
  const ids = (windows: ReturnType<typeof w>[], used: number[] = []) => onShow(windows, screen, used).map((x) => x.id);
  expect(ids([w(1, 0, 600), w(2, 600, 600, { focused: true })])).toEqual([2, 1]);
  expect(ids([w(1, 0, 600), w(2, 0, 800)], [2, 1])).toEqual([2]);
  expect(ids([w(1, 0, 600), w(2, 0, 800)], [1, 2])).toEqual([1, 2]);
  expect(ids([w(1, 0, 600, { state: 'minimized' }), w(2, 5000, 600)])).toEqual([]);
});

test('the next time the clock shows a given second', () => {
  const at = (s: number) => nextAt(s * 1000, 30) / 1000;
  expect([at(0), at(29), at(30), at(31), at(59)]).toEqual([30, 30, 90, 90, 90]);
});

test('the size of a real JPEG, and of something that is not one', () => {
  expect(jpegSize(readFileSync(new URL('../../fixtures/pictures/doc-comment.jpg', import.meta.url)))).toEqual({ width: 1366, height: 650 });
  expect(jpegSize(new Uint8Array([1, 2, 3]))).toBeNull();
});
