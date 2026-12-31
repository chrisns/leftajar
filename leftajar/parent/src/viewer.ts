import { readAddress, type Area, type DayView, type Minute } from '@leftajar/contract';
import { focused, html, show, type Html } from './html.ts';
import { keeping } from './kept.ts';
import { picture, type Pictures } from './pictures.ts';
import { countWindows, seenIn, siteOf, stopsOf, type LaptopDay, type Stop } from './strips.ts';
import { clock, duration, longDate, sayDay } from './times.ts';
import { count, gapWords } from './words.ts';

type Showing = { day: DayView; laptopId: string; stops: Stop[]; at: number; /** null shows the whole screen. */ pictureId: string | null; close: boolean };
const iso = (ms: number): string => new Date(ms).toISOString();
/** The slider, or an arrow key held down, passes hundreds of minutes. Only where it rests this long is anything fetched. */
const restMs = 150;

/** What a parent can do about the minute on show. The child's page has none of it. */
export type Care = Record<'keep' | 'lock', (day: DayView, minute: Minute, /** What is on show: one window, or all of them. */ pictureIds: string[]) => void>;

/** One minute at a time, filling the screen. Steps through the gaps too, so none is passed over in silence. */
export function createViewer(root: HTMLElement, pictures: Pictures, care?: Care, /** A minute was stopped on, not passed over. */ opened?: (pictureIds: string[]) => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Pictures, one at a time');
  root.append(dialog);
  let now: Showing | null = null;
  let opener: HTMLElement | null = null;
  let resting: ReturnType<typeof setTimeout> | undefined;

  const current = (): Stop | null => now?.stops[now.at] ?? null;

  function draw(passing = false): void {
    clearTimeout(resting);
    const stop = current();
    if (!now || !stop) return;
    show(dialog, screen(now, stop, care !== undefined));
    if (passing) resting = setTimeout(fetchHere, restMs); else fetchHere();
  }
  function fetchHere(): void {
    if (!now) return;
    pictures.fillIn(dialog);
    const here = current();
    if (here?.kind === 'minute') opened?.(seenIn(here.minute).map((w) => w.picture.id));
    const near = [now.stops[now.at + 1], now.stops[now.at - 1]];
    pictures.ready(near.flatMap((s) => (s?.kind === 'minute' ? [s.main.picture.id] : [])));
  }
  function go(to: number, passing = false): void {
    if (!now) return;
    now.at = Math.min(now.stops.length - 1, Math.max(0, to));
    now.pictureId = null;
    now.close = false;
    draw(passing);
    dialog.querySelector('.stage')?.scrollTo(0, 0);
    // The picture or button that was pressed may be gone, and with it the arrow keys. The slider is always there.
    const on = focused(dialog);
    if (!on || !dialog.contains(on) || on.matches(':disabled')) dialog.querySelector('input')!.focus();
  }
  function shut(): void {
    if (!dialog.open) return;
    dialog.close();
    now = null;
    show(dialog, html``);
    if (opener?.isConnected) opener.focus();
  }
  /** Swaps between fitting the screen and full size, keeping the place that was tapped. */
  function zoom(event: MouseEvent): void {
    if (!now) return;
    const stage = dialog.querySelector<HTMLElement>('.stage')!;
    const img = stage.querySelector('img')!;
    const before = img.getBoundingClientRect();
    // The image fills the stage, and the picture sits in the middle of it with empty bands on two sides.
    const scale = Math.min(before.width / img.naturalWidth, before.height / img.naturalHeight);
    const along = (tapped: number, middle: number, whole: number): number => 0.5 + (tapped - middle) / (whole * scale);
    const byKey = event.detail === 0;
    const place = byKey ? { x: 0, y: 0 } : { x: along(event.clientX, before.left + before.width / 2, img.naturalWidth), y: along(event.clientY, before.top + before.height / 2, img.naturalHeight) };
    now.close = !now.close;
    draw();
    const after = stage.querySelector('img')!.getBoundingClientRect();
    if (now.close) stage.scrollTo(place.x * after.width - stage.clientWidth / 2, place.y * after.height - stage.clientHeight / 2);
  }

  dialog.addEventListener('click', (event) => {
    const pressed = (event.target as Element).closest<HTMLElement>('[data-step], [data-window], [data-zoom], [data-shut], [data-care]');
    if (!pressed || !now) return;
    const wanted = pressed.dataset.care;
    if (wanted === 'keep' || wanted === 'lock') {
      const stop = current();
      if (stop?.kind !== 'minute') return;
      const alone = seenIn(stop.minute).filter((w) => w.picture.id === now!.pictureId);
      care?.[wanted](now.day, stop.minute, (alone.length > 0 ? alone : seenIn(stop.minute)).map((w) => w.picture.id));
      return;
    }
    if (pressed.dataset.step) go(now.at + Number(pressed.dataset.step));
    else if (pressed.dataset.window !== undefined) { now.pictureId = pressed.dataset.window || null; now.close = false; draw(); }
    else if (pressed.dataset.zoom !== undefined) zoom(event);
    else history.back();
  });
  dialog.addEventListener('input', (event) => { go(Number((event.target as HTMLInputElement).value), true); });
  dialog.addEventListener('keydown', (event) => {
    if ((event.target as Element).matches('input')) return; // the slider moves itself
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step && now && !now.close) { event.preventDefault(); go(now.at + step, event.repeat); }
  });
  let touch: { x: number; y: number } | null = null;
  dialog.addEventListener('touchstart', (event) => {
    const [finger] = event.touches;
    touch = event.touches.length === 1 && finger && (event.target as Element).closest('.stage') && !now?.close ? { x: finger.clientX, y: finger.clientY } : null;
  }, { passive: true });
  dialog.addEventListener('touchend', (event) => {
    const finger = event.changedTouches[0];
    if (!touch || !finger || !now) return;
    const [x, y] = [finger.clientX - touch.x, finger.clientY - touch.y];
    touch = null;
    if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) go(now.at + (x < 0 ? 1 : -1));
  });
  // The phone's own back button shuts the picture, not the page.
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); history.back(); });
  addEventListener('popstate', shut);

  return {
    open(day: DayView, laptopId: string, key: string): void {
      const laptop = day.laptops.find((l) => l.deviceId === laptopId);
      const stops = laptop ? stopsOf(laptop) : [];
      const at = stops.findIndex((s) => s.key === key);
      if (at < 0) return; // it went in a refresh, a moment before the tap
      opener = focused(dialog) as HTMLElement | null;
      now = { day, laptopId, stops, at, pictureId: null, close: false };
      draw();
      dialog.showModal();
      pictures.fillIn(dialog);
      dialog.querySelector<HTMLElement>('[data-shut]')!.focus();
      history.pushState({ viewer: true }, '');
    },
    /** New minutes have arrived. Stays on the same one. */
    refresh(day: DayView): void {
      const stop = current();
      const laptop: LaptopDay | undefined = day.laptops.find((l) => l.deviceId === now?.laptopId);
      if (!now || !stop || day.localDate !== now.day.localDate) return;
      // Nothing of that laptop is left on that day: what was on show has gone, or has been locked away.
      if (!laptop && day.childName === now.day.childName) { history.back(); return; }
      if (!laptop) return;
      const stops = stopsOf(laptop);
      const same = stops.findIndex((s) => s.key === stop.key);
      if (stops.length === 0) { history.back(); return; }
      Object.assign(now, { day, stops, at: same >= 0 ? same : Math.max(0, stops.findLastIndex((s) => s.from <= stop.from)) });
      draw();
    },
    /** At once, without waiting for the browser to go back. */
    hide(): void { if (dialog.open) { shut(); history.back(); } },
    remove(): void { clearTimeout(resting); removeEventListener('popstate', shut); if (dialog.open) dialog.close(); dialog.remove(); },
  };
}
export type Viewer = ReturnType<typeof createViewer>;

function screen(now: Showing, stop: Stop, care: boolean): Html {
  const { day, stops, at } = now;
  const name = day.laptops.length > 1 && day.laptops.find((l) => l.deviceId === now.laptopId)?.name;
  const time = clock(iso(stop.from), day.timeZone);
  return html`<header><p><b>${time}</b> <span>${sayDay(day.localDate, day.today)}${name && ', ' + name}</span></p>
      <button data-shut aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></header>
    ${stop.kind === 'minute' ? minuteView(now, stop.minute, care && careButtons(now, stop.minute)) : gapView(stop, day.timeZone)}
    <footer><input type="range" min="0" max="${stops.length - 1}" value="${at}" aria-label="Time of day" aria-valuetext="${time}" ${stops.length < 2 && 'disabled'}>
      <div><button data-step="-1" ${at === 0 && 'disabled'}>Earlier</button><button data-step="1" ${at === stops.length - 1 && 'disabled'}>Later</button></div></footer>`;
}

function gapView(stop: Extract<Stop, { kind: 'gap' }>, timeZone: string): Html {
  const { short, long } = gapWords(stop.gap.reason);
  return html`<div class="stage" data-key="gap"><div class="hole"><h2>${short}</h2><p>${clock(iso(stop.from), timeZone)} to ${clock(iso(stop.to), timeZone)}, ${duration(stop.to - stop.from)}</p><p>${long}</p></div></div><div class="about" data-key="about"></div>`;
}

/** Side by side, so that neither has to be looked for. */
const careButtons = ({ day }: Showing, minute: Minute): Html => {
  const kept = keeping(day, minute.at);
  return html`${kept && html`<p>${kept.by} has kept this. Look again by ${longDate(kept.reviewOn)}.</p>`}<p class="row" data-key="care">${!kept && html`<button data-care="keep">Keep this</button>`}<button data-care="lock">Lock this away</button></p>`;
};

export function minuteView({ pictureId, close }: Pick<Showing, 'pictureId' | 'close'>, minute: Minute, care: Html | false = false): Html {
  const seen = seenIn(minute);
  const alone = minute.windows.length === 1 ? seen[0] : seen.find((w) => w.picture.id === pictureId);
  const { unseen, half } = countWindows(minute);
  const several = minute.windows.length > 1;
  return html`${alone
    ? html`<div class="stage${close ? ' close' : ''}" data-key="one"><button class="one" data-zoom aria-label="${close ? 'Fit the screen' : 'Make it bigger'}">${picture(alone.picture.id, 'full', alone.page.title)}</button></div>`
    : html`<div class="stage" data-key="screen">${desktop(minute)}</div>`}
    <div class="about" data-key="about">
      ${several && html`<div class="windows" role="group" aria-label="What to show"><button data-window="" aria-pressed="${String(!alone)}">All together</button>${seen.map((w) =>
        html`<button data-window="${w.picture.id}" aria-pressed="${String(w === alone)}">${w.page.title || siteOf(w.page.url)}</button>`)}</div>`}
      ${alone && html`<h2>${alone.page.title || siteOf(alone.page.url)}</h2><p class="address">${address(alone.page.url)}</p>`}      ${unseen > 0 && html`<p>${count(unseen, 'other window')}: ${gapWords('not-pictured').short.toLowerCase()}.</p>`}
      ${care}
      ${half && html`<p>A window was split in two. Only the half last clicked was pictured.</p>`}
      ${minute.otherAppInFront && html`<p>${gapWords('other-app').long}</p>`}
      ${!close && html`<p class="hint">${alone ? 'Tap the picture to make it bigger.' : 'Tap a window to see it alone.'}</p>`}
    </div>`;
}
function address(url: string): string {
  const read = readAddress(url);
  return read.kind === 'web' ? siteOf(url) + (read.path === '/' ? '' : read.path) : '';
}

/** Every window where it sat. Chrome does not say which covers which, only which was in use, so that one goes on top,
 * under any small one that lies wholly inside it: if that were behind, it would not have been listed. */
export function desktop(minute: Minute): Html {
  const areas = minute.screens.length > 0 ? minute.screens : minute.windows.map((w) => w.source.area);
  const edge = around(areas);
  const place = (a: Area): string => [['left', a.left - edge.left, edge.width], ['top', a.top - edge.top, edge.height], ['width', a.width, edge.width], ['height', a.height, edge.height]]
    .map(([side, part, whole]) => `${side}:${(100 * (part as number) / (whole as number)).toFixed(2)}%`).join(';');
  const used = minute.windows.find((w) => w.source.front)?.source.windowId;
  const under = around(minute.windows.filter((w) => w.source.windowId === used).map((w) => w.source.area)); // both halves, if it was split
  const onTop = ({ source: { windowId, area: a } }: Minute['windows'][number]): number => Number(used !== undefined && windowId !== used
    && a.left >= under.left && a.top >= under.top && a.left + a.width <= under.left + under.width && a.top + a.height <= under.top + under.height);
  const order = [...minute.windows].sort((a, b) => onTop(a) - onTop(b) || Number(a.source.front) - Number(b.source.front) || Number(a.pictured) - Number(b.pictured));
  return html`<div class="desktop" style="aspect-ratio:${edge.width}/${edge.height};--shape:${(edge.width / edge.height).toFixed(4)}">
    ${minute.screens.map((s) => html`<i class="display" style="${place(s)}"></i>`)}
    ${order.map((w, i) => (w.pictured
      ? html`<button class="window" data-key="${w.picture.id}" data-window="${w.picture.id}" style="${place(w.source.area)}" aria-label="${w.page.title || siteOf(w.page.url)}">${picture(w.picture.id, 'full')}</button>`
      : html`<span class="window unseen" data-key="unseen-${i}" style="${place(w.source.area)}">${gapWords('not-pictured').short}</span>`))}</div>`;
}
function around(areas: Area[]): Area {
  const left = Math.min(...areas.map((a) => a.left));
  const top = Math.min(...areas.map((a) => a.top));
  // At least one, because a minimum size of nothing cannot be divided by.
  return { left, top, width: Math.max(1, ...areas.map((a) => a.left + a.width - left)), height: Math.max(1, ...areas.map((a) => a.top + a.height - top)) };
}
