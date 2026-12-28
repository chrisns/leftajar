import { expect, it } from 'vitest';
// @ts-expect-error plain JavaScript, loaded by Chrome as it is
import { arrange, pageArea } from '../extension/layout.js';

const screen = (left = 0) => ({ bounds: { left, top: 0, width: 1366, height: 768 } });
const win = (id: number, left: number, top: number, width: number, height: number, more = {}) =>
  ({ id, left, top, width, height, state: 'normal', alwaysOnTop: false, tabs: [{ id: id * 10, index: 0, active: true, width, height: height - 80, splitViewId: -1 }], ...more });
const seen = (input: object) => Object.fromEntries(arrange(input).map((w: { id: number; seen: string }) => [w.id, w.seen]));

it('hides a window wholly behind another, and one behind two together', () => {
  const windows = [win(1, 0, 0, 1366, 700), win(2, 100, 100, 300, 300)];
  expect(seen({ displays: [screen()], windows, order: [1, 2] })).toEqual({ 1: 'on show', 2: 'covered' });
  expect(seen({ displays: [screen()], windows, order: [2, 1] })).toEqual({ 1: 'on show', 2: 'on show' });
  const halves = [win(1, 0, 0, 683, 768), win(2, 683, 0, 683, 768), win(3, 200, 100, 900, 500)];
  expect(seen({ displays: [screen()], windows: halves, order: [1, 2, 3] })[3]).toBe('covered');
});
it('measures how much shows', () => {
  const placed = arrange({ displays: [screen()], windows: [win(1, 0, 0, 200, 100), win(2, 0, 0, 200, 200)], order: [1, 2] });
  expect(placed[1].showing).toBeCloseTo(0.5);
});
it('keeps always-on-top in front and marks a guessed order', () => {
  const placed = arrange({ displays: [screen()], windows: [win(1, 0, 0, 500, 500), win(2, 0, 0, 100, 100, { alwaysOnTop: true })], order: [1] });
  expect(placed.map((w: { id: number; orderKnown: boolean }) => [w.id, w.orderKnown])).toEqual([[2, false], [1, true]]);
});
it('sets aside minimised windows and those on another desk, so they cover nothing', () => {
  const windows = [win(1, 0, 0, 1366, 768, { state: 'minimized' }), win(2, 0, 0, 1366, 768), win(3, 0, 0, 600, 600)];
  expect(seen({ displays: [screen()], windows, order: [1, 2, 3], hidden: new Set([2]) })).toEqual({ 1: 'minimised', 2: 'hidden', 3: 'on show' });
});
it('handles a window across two displays, and one off both', () => {
  const windows = [win(1, 1300, 0, 400, 400), win(2, 5000, 0, 400, 400)];
  expect(seen({ displays: [screen(), screen(1366)], windows, order: [1, 2] })).toEqual({ 1: 'on show', 2: 'off screen' });
});
it('puts the page under the bars, in the right half of a split, and on the left beside a panel', () => {
  expect(pageArea(win(1, 10, 20, 800, 600))).toMatchObject({ left: 10, top: 100, width: 800, height: 520, rough: false });
  const half = { active: true, width: 398, height: 520, splitViewId: 7 };
  const other = { ...half, active: false };
  expect(pageArea(win(1, 0, 0, 800, 600, { tabs: [{ ...other, id: 1, index: 0 }, { ...half, id: 2, index: 1 }] }))).toMatchObject({ left: 402, rough: false });
  expect(pageArea(win(1, 0, 0, 800, 600, { tabs: [{ ...half, id: 1, index: 0 }, { ...other, id: 2, index: 1 }] }))).toMatchObject({ left: 0, rough: false });
  expect(pageArea(win(1, 0, 0, 800, 600, { tabs: [{ ...half, id: 1, index: 0, splitViewId: -1, width: 440 }] }))).toMatchObject({ left: 0, rough: true });
});
