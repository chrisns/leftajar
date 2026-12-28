import type { Area } from '@leftajar/contract';

/**
 * Which windows can be seen. Chrome gives position and size but not which is on top, so that is worked out from which was
 * used last. No Chrome calls here.
 */
export type Placed = { id: number; area: Area; focused: boolean; alwaysOnTop: boolean };

/** The parts of each rectangle left after taking `cover` away. */
function without(parts: Area[], cover: Area): Area[] {
  return parts.flatMap((p) => {
    const shared = intersect(p, cover);
    if (!shared) return [p];
    const [right, bottom] = [shared.left + shared.width, shared.top + shared.height];
    return [
      { ...p, height: shared.top - p.top },
      { ...p, top: bottom, height: p.top + p.height - bottom },
      { left: p.left, top: shared.top, width: shared.left - p.left, height: shared.height },
      { left: right, top: shared.top, width: p.left + p.width - right, height: shared.height },
    ].filter((r) => r.width > 0 && r.height > 0);
  });
}
function intersect(a: Area, b: Area): Area | null {
  const [left, top] = [Math.max(a.left, b.left), Math.max(a.top, b.top)];
  const width = Math.min(a.left + a.width, b.left + b.width) - left;
  const height = Math.min(a.top + a.height, b.top + b.height) - top;
  return width > 0 && height > 0 ? { left, top, width, height } : null;
}
const size = (parts: Area[]): number => parts.reduce((sum, r) => sum + r.width * r.height, 0);

/** Front first. A window counts if more than one part in a hundred of it shows. */
export function onShow(windows: readonly Placed[], order: readonly number[], screens: readonly Area[]): Placed[] {
  const rank = (w: Placed): number => { const i = order.indexOf(w.id); return i < 0 ? order.length : i; };
  const front = windows.toSorted((a, b) =>
    Number(b.alwaysOnTop) - Number(a.alwaysOnTop) || Number(b.focused) - Number(a.focused) || rank(a) - rank(b));
  return front.filter((w, i) => {
    const whole = screens.length > 0 ? screens.flatMap((s) => intersect(w.area, s) ?? []) : [w.area];
    const showing = front.slice(0, i).reduce((parts, above) => without(parts, above.area), whole);
    return size(whole) > 0 && size(showing) / size(whole) > 0.01;
  });
}
