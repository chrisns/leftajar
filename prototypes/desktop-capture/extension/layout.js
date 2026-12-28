// Where every window sits on the screen, from what Chrome tells an extension. No Chrome calls here, so it can be tested alone.
//
// Chrome gives position and size but NOT stacking order. The order is worked out from which window was used last,
// so a window never used since the browser started is a guess, and is marked as one.

/** The parts of each rectangle left after taking `cover` away. */
function without(rects, cover) {
  return rects.flatMap((r) => {
    const l = Math.max(r.left, cover.left), t = Math.max(r.top, cover.top);
    const right = Math.min(r.left + r.width, cover.left + cover.width), bottom = Math.min(r.top + r.height, cover.top + cover.height);
    if (l >= right || t >= bottom) return [r];
    return [
      { left: r.left, top: r.top, width: r.width, height: t - r.top },
      { left: r.left, top: bottom, width: r.width, height: r.top + r.height - bottom },
      { left: r.left, top: t, width: l - r.left, height: bottom - t },
      { left: right, top: t, width: r.left + r.width - right, height: bottom - t },
    ].filter((p) => p.width > 0 && p.height > 0);
  });
}
const area = (rects) => rects.reduce((sum, r) => sum + r.width * r.height, 0);
export const overlap = (a, b) => area([a]) - area(without([a], b));

/** Front window first. `order` is window ids, last used first. */
export function stack(windows, order) {
  const rank = (w) => { const i = order.indexOf(w.id); return i < 0 ? order.length : i; };
  return windows.map((w) => ({ ...w, orderKnown: order.includes(w.id) }))
    .sort((a, b) => Number(!!b.alwaysOnTop) - Number(!!a.alwaysOnTop) || rank(a) - rank(b));
}

/**
 * Sorts windows into on show, covered and put away.
 * `hidden` holds ids whose page says it is hidden: on another desk, wholly covered, or the screen is off.
 */
export function arrange({ displays, windows, order, hidden = new Set() }) {
  const away = windows.filter((w) => w.state === 'minimized').map((w) => ({ ...w, seen: 'minimised' }));
  const elsewhere = windows.filter((w) => w.state !== 'minimized' && hidden.has(w.id)).map((w) => ({ ...w, seen: 'hidden' }));
  const front = stack(windows.filter((w) => w.state !== 'minimized' && !hidden.has(w.id)), order);
  const placed = front.map((w, i) => {
    let left = displays.flatMap((d) => intersect(w, d.bounds));
    const onScreen = area(left);
    for (const above of front.slice(0, i)) left = without(left, above);
    const showing = onScreen ? area(left) / onScreen : 0;
    return { ...w, showing, seen: onScreen === 0 ? 'off screen' : showing < 0.01 ? 'covered' : 'on show' };
  });
  return [...placed, ...elsewhere, ...away];
}
const intersect = (a, b) => {
  const left = Math.max(a.left, b.left), top = Math.max(a.top, b.top);
  const width = Math.min(a.left + a.width, b.left + b.width) - left, height = Math.min(a.top + a.height, b.top + b.height) - top;
  return width > 0 && height > 0 ? [{ left, top, width, height }] : [];
};

/**
 * Where the page sits inside its window. Chrome gives the page's size but not its position. The bars are at the top, so the
 * page is taken to touch the bottom. In split view the tab order says which half. A page narrower than its window for any
 * other reason (a side panel) is put on the left and marked `rough`.
 */
export function pageArea(win) {
  const tab = win.tabs.find((t) => t.active);
  const width = Math.min(tab?.width || win.width, win.width), height = Math.min(tab?.height || win.height, win.height);
  const partner = splitPartner(win);
  const onRight = partner && partner.index < tab.index;
  return {
    left: onRight ? win.left + win.width - width : win.left, top: win.top + win.height - height, width, height,
    rough: !partner && width < win.width - 20,
  };
}
export function splitPartner(win) {
  const tab = win.tabs.find((t) => t.active);
  if (!tab || !(tab.splitViewId >= 0)) return null;
  return win.tabs.find((t) => t.id !== tab.id && t.splitViewId === tab.splitViewId) ?? null;
}
