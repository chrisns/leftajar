import { minuteOf, minutesBetween, addMinutes, type Day, type StoredEvent } from '#contract';
import { h, icon } from './dom.ts';
import { barsOf, frontPage, nearestPicture, cleanTitle, timeOf } from './model.ts';

export type Lane = { childId: string; name: string; day: Day; match: ReadonlySet<string> | null };
export type Ruler = { el: HTMLElement; point(childId: string, minute: string | null): void };

/** Where a flag belongs on the ruler: at the picture the child picked, or else when it was raised. */
export function flagPlaces(day: Day): { minute: string; byChild: boolean }[] {
  return day.flags.map((f) => {
    const picked = f.raisedBy.who === 'child' && f.raisedBy.pictureId;
    const event = picked ? day.events.find((e) => e.pictures.some((p) => p.id === picked)) : undefined;
    return { minute: event?.minute ?? f.minute, byChild: f.raisedBy.who === 'child' };
  });
}

/**
 * The day as a strip for each child, on one clock. Drag along a strip to scrub: while() runs for every picture passed and
 * done() when the finger lifts. A flag pulls the finger to it. Arrow keys go picture by picture.
 */
export function ruler(lanes: readonly Lane[], range: { from: string; to: string }, moves: {
  while(childId: string, event: StoredEvent, across: number): void; done(childId: string, event: StoredEvent): void; stop(): void;
}): Ruler {
  const total = minutesBetween(range.from, range.to);
  const place = (minute: string): number => (100 * minutesBetween(range.from, minute)) / total;
  const pointers = new Map<string, HTMLElement>();
  const current = new Map<string, StoredEvent>();

  const step = [5, 10, 15, 30, 60, 120].find((m) => total / m <= 6) ?? 240;
  const first = Math.ceil(Date.parse(range.from) / (step * 60_000)) * step * 60_000;
  const ticks: string[] = [];
  for (let t = first; t <= Date.parse(range.to); t += step * 60_000) ticks.push(minuteOf(new Date(t).toISOString()));

  const laneEl = ({ childId, name, day, match }: Lane): HTMLElement => {
    const pointer = h('i', { class: 'pointer', hidden: true });
    pointers.set(childId, pointer);
    const flags = flagPlaces(day);
    const pictured = day.events.filter((e) => e.pictures.length > 0 && (!match || match.has(e.id)));
    const track = h('div', { class: 'track' },
      ticks.map((t) => h('i', { class: 'tick', style: { left: place(t) + '%' } })),
      barsOf(day, match).map((b) => h('i', { class: 'bar ' + b.paint + (b.dim ? ' dim' : ''), style: { left: place(b.from) + '%', width: place(b.to) - place(b.from) + '%' } })),
      day.highlights.map((x) => {
        const at = day.events.find((e) => e.id === x.eventId);
        return at && !flags.some((f) => f.minute === at.minute) && h('i', { class: 'mark', style: { left: place(at.minute) + '%' } });
      }),
      flags.map((f) => h('i', { class: 'flag' + (f.byChild ? '' : ' by-parent'), style: { left: place(f.minute) + '%' } }, icon('flag'))),
      pointer);
    const lane = h('div', { class: 'lane', tabindex: '0', role: 'slider', 'aria-label': (name || 'This sitting') + ', pictures through the day', 'aria-valuemin': '0', 'aria-valuemax': String(Math.max(0, pictured.length - 1)), 'aria-valuenow': '0', 'data-child': childId },
      name && h('span', { class: 'name' }, name), track);

    const tell = (event: StoredEvent): void => {
      const page = frontPage(event);
      lane.setAttribute('aria-valuenow', String(Math.max(0, pictured.indexOf(event))));
      lane.setAttribute('aria-valuetext', timeOf(event.minute) + (page ? ', ' + cleanTitle(page) : ''));
    };
    const at = (x: number): { event: StoredEvent | null; across: number } => {
      const box = track.getBoundingClientRect();
      const across = Math.min(1, Math.max(0, (x - box.left) / box.width));
      const pull = flags.find((f) => Math.abs((place(f.minute) / 100) * box.width - across * box.width) < 9);
      const minute = pull?.minute ?? addMinutes(range.from, Math.min(total - 1, Math.floor(across * total)));
      return { event: nearestPicture(day.events, minute, match), across };
    };
    let holding = false;
    const move = (x: number): void => {
      const { event, across } = at(x);
      if (!event) return;
      if (current.get(childId) !== event || holding) moves.while(childId, event, across);
      current.set(childId, event);
      tell(event);
      point(childId, event.minute);
    };
    lane.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      holding = true;
      try { lane.setPointerCapture(e.pointerId); } catch { /* a made-up pointer in a test cannot be captured */ }
      move(e.clientX);
    });
    lane.addEventListener('pointermove', (e) => { if (holding || e.pointerType === 'mouse') move(e.clientX); });
    lane.addEventListener('pointerup', () => {
      if (!holding) return;
      holding = false;
      const event = current.get(childId);
      moves.stop();
      if (event) moves.done(childId, event);
    });
    // The page took the finger to scroll. Nothing was chosen.
    lane.addEventListener('pointercancel', () => { holding = false; moves.stop(); });
    lane.addEventListener('pointerleave', () => { if (!holding) moves.stop(); });
    lane.addEventListener('keydown', (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageUp: 10, PageDown: -10, Home: -Infinity, End: Infinity }[e.key];
      const now = current.get(childId);
      if (e.key === 'Enter' && now) { moves.stop(); moves.done(childId, now); return; }
      if (by === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      const from = now ? pictured.indexOf(now) : by > 0 ? -1 : pictured.length;
      const event = pictured[Math.min(pictured.length - 1, Math.max(0, from + by))];
      if (!event) return;
      current.set(childId, event);
      tell(event);
      point(childId, event.minute);
      moves.while(childId, event, place(event.minute) / 100);
    });
    lane.addEventListener('blur', () => moves.stop());
    return lane;
  };
  function point(childId: string, minute: string | null): void {
    const el = pointers.get(childId);
    if (!el) return;
    el.hidden = minute === null || minute < range.from || minute >= range.to;
    if (minute !== null) {
      el.style.left = place(minute) + 50 / total + '%';
      const event = lanes.find((l) => l.childId === childId)?.day.events.find((e) => e.minute === minute);
      if (event) current.set(childId, event);
    }
  }
  const el = h('div', { class: 'ruler' + (lanes.some((l) => l.name) ? ' named' : '') }, lanes.map(laneEl),
    h('div', { class: 'times', 'aria-hidden': 'true' }, h('div', { class: 'track' }, ticks.map((t) => h('span', { class: place(t) < 3 ? 'first' : place(t) > 95 ? 'last' : '', style: { left: place(t) + '%' } }, timeOf(t))))));
  return { el, point };
}
