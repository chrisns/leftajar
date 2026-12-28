import type { CaptureEvent } from '#contract';
import { isChild, type App } from './app.ts';
import { button, h } from './dom.ts';
import { cleanTitle } from './model.ts';

const whenSeen = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    whenSeen.unobserve(target);
    loaders.get(target)?.();
  }
}, { rootMargin: '300px' });
const loaders = new WeakMap<Element, () => void>();

/** A picture, or a plain plate until it has arrived. Never an older picture under a newer time. */
function img(app: App, childId: string, pictureId: string, alt: string, lazy: boolean): HTMLImageElement {
  const el = h('img', { alt, class: 'arriving', draggable: 'false' });
  const show = (url: string): void => { el.src = url; el.classList.remove('arriving'); };
  const have = app.pictures.now(childId, pictureId);
  if (have) { show(have); return el; }
  const load = (): void => { app.pictures.get(childId, pictureId).then(show, () => { el.classList.add('failed'); el.alt = 'This picture did not load'; }); };
  if (lazy) { loaders.set(el, load); whenSeen.observe(el); } else load();
  return el;
}

/** The screen as it was that minute: one window, or several where they sat, with grey boxes for any not pictured. */
export function screenOf(app: App, childId: string, event: CaptureEvent, options: { covered?: boolean; lazy?: boolean; onUncover?: () => void } = {}): HTMLElement {
  if (options.covered && !app.revealed.has(event.id)) {
    return h('div', { class: 'cover' }, h('span', {}, isChild(app) ? 'This one may upset you' : options.onUncover ? 'Covered, because it may be upsetting' : 'Covered'),
      options.onUncover && button('Look', () => { app.revealed.add(event.id); options.onUncover!(); }));
  }
  const lazy = options.lazy ?? false;
  const whole = event.pictures.find((p) => p.source.kind === 'whole-screen');
  if (whole) return h('div', { class: 'screen one' }, img(app, childId, whole.id, 'The whole screen', lazy));
  const only = event.windows.length === 1 ? event.windows[0]!.shown : null;
  if (only) return h('div', { class: 'screen one' }, img(app, childId, only.pictureId, cleanTitle(only.page), lazy));

  const boxes = event.windows.map((w) => w.box);
  const left = Math.min(...boxes.map((b) => b.x)), top = Math.min(...boxes.map((b) => b.y));
  const width = Math.max(...boxes.map((b) => b.x + b.width)) - left, height = Math.max(...boxes.map((b) => b.y + b.height)) - top;
  const percent = (n: number, of: number): string => (100 * n) / of + '%';
  return h('div', { class: 'screen many', style: { 'aspect-ratio': width + ' / ' + height } }, event.windows.map((w, i) => h('div', {
    class: w.shown ? 'window' : 'window grey',
    style: { left: percent(w.box.x - left, width), top: percent(w.box.y - top, height), width: percent(w.box.width, width), height: percent(w.box.height, height), 'z-index': String(event.windows.length - i) },
  }, w.shown ? img(app, childId, w.shown.pictureId, cleanTitle(w.shown.page), lazy) : h('span', {}, 'Not pictured'))));
}
