// Which windows are on show, from what Chrome tells an extension. No Chrome calls, so it can be tested alone.
// The method was tried in ../../desktop-capture. Chrome gives position and size but not which window is on top, so that is
// worked out from which was used last. After a restart it is partly a guess.

export type Rect = { left: number; top: number; width: number; height: number };
export type Placed = Rect & { id: number; focused: boolean; state: string };

/** The parts of each rectangle left after taking `cover` away. */
function without(rects: Rect[], cover: Rect): Rect[] {
  return rects.flatMap((r) => {
    const left = Math.max(r.left, cover.left), top = Math.max(r.top, cover.top);
    const right = Math.min(r.left + r.width, cover.left + cover.width), bottom = Math.min(r.top + r.height, cover.top + cover.height);
    if (left >= right || top >= bottom) return [r];
    return [
      { left: r.left, top: r.top, width: r.width, height: top - r.top },
      { left: r.left, top: bottom, width: r.width, height: r.top + r.height - bottom },
      { left: r.left, top, width: left - r.left, height: bottom - top },
      { left: right, top, width: r.left + r.width - right, height: bottom - top },
    ].filter((p) => p.width > 0 && p.height > 0);
  });
}
const area = (rects: Rect[]): number => rects.reduce((sum, r) => sum + r.width * r.height, 0);
const shared = (a: Rect, b: Rect): number => area([a]) - area(without([a], b));

/** Windows with at least a hundredth of themselves showing, front one first. `lastUsed` is window ids, latest first. */
export function onShow<W extends Placed>(windows: readonly W[], displays: readonly Rect[], lastUsed: readonly number[]): W[] {
  const rank = (w: W): number => { const at = lastUsed.indexOf(w.id); return at < 0 ? lastUsed.length : at; };
  const stack = windows.filter((w) => w.state !== 'minimized').sort((a, b) => Number(b.focused) - Number(a.focused) || rank(a) - rank(b));
  return stack.filter((w, i) => {
    const whole = displays.reduce((sum, d) => sum + shared(w, d), 0);
    let left = displays.flatMap((d) => clip(w, d));
    for (const above of stack.slice(0, i)) left = without(left, above);
    return whole > 0 && area(left) / whole >= 0.01;
  });
}
function clip(a: Rect, b: Rect): Rect[] {
  const left = Math.max(a.left, b.left), top = Math.max(a.top, b.top);
  const width = Math.min(a.left + a.width, b.left + b.width) - left, height = Math.min(a.top + a.height, b.top + b.height) - top;
  return width > 0 && height > 0 ? [{ left, top, width, height }] : [];
}

/** The display that holds most of the window. */
export const displayOf = <D extends { bounds: Rect }>(window: Rect, displays: readonly D[]): D | undefined =>
  displays.toSorted((a, b) => shared(window, b.bounds) - shared(window, a.bounds))[0];
