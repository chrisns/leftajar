import { type BlockedVisit, type DayPlan, type OpenCategory } from '@prototype/contract';
import { h, icon } from './dom.ts';
import { edgeLimits, extraHours, nextOpening, sayWindows, sortWindows, type WindowKind } from './plan.ts';
import type { Store } from './store.ts';
import { DAY, minutesInto, sayClock, STEP, toClock, toMinutes } from './time.ts';

export const HOUR = 72;
const px = (minutes: number): number => (minutes * HOUR) / 60;
const names: Record<WindowKind, string> = { leisureWindows: 'play', homeworkWindows: 'homework' };

export type Range = { from: number; to: number };
/** Waking hours, stretched when a window or some activity falls outside them. */
export function rangeOf(store: Store): Range {
  let from = 7 * 60;
  let to = 22 * 60;
  for (const { childId } of store.children) {
    const plan = store.planOnScreen(childId);
    for (const w of [...plan.leisureWindows, ...plan.homeworkWindows]) {
      if (w.from !== '00:00') from = Math.min(from, toMinutes(w.from));
      if (w.to !== '24:00') to = Math.max(to, toMinutes(w.to));
    }
    if (store.view === 'today') {
      const { timeZone } = store.policyOf(childId);
      from = Math.min(from, store.minute(childId));
      to = Math.max(to, store.minute(childId) + 30, ...extraHours(store.policyOf(childId), store.today(childId).localDate).map((r) => r.to));
      for (const s of store.dayOf(childId)?.spans ?? []) from = Math.min(from, minutesInto(s.startedAt, timeZone));
    }
  }
  return { from: Math.floor(from / 60) * 60, to: Math.min(DAY, Math.ceil(to / 60) * 60) };
}

export function axis(range: Range, now: number | null): HTMLElement {
  const hours: HTMLElement[] = [];
  for (let m = range.from; m <= range.to; m += 60) {
    const hidden = now !== null && Math.abs(now - m) < 14;
    hours.push(h('span', { class: 'hour', style: `top:${px(m - range.from)}px` }, hidden ? '' : toClock(m).replace('24:00', '00:00')));
  }
  if (now !== null) hours.push(h('span', { class: 'now-time', style: `top:${px(now - range.from)}px` }, toClock(now)));
  return h('div', { class: 'axis', 'aria-hidden': 'true' }, ...hours);
}

type LaneHooks = { openHours: (childId: string) => void; openDay: (childId: string) => void; dragging: (on: boolean) => void };

export function lane(store: Store, childId: string, range: Range, hooks: LaneHooks): HTMLElement {
  const today = store.view === 'today';
  const plan = store.planOnScreen(childId);
  const name = store.childOf(childId).name;
  const edit = store.edits.get(childId);
  const now = today ? store.minute(childId) : null;
  const top = (m: number): number => px(Math.max(m, range.from) - range.from);
  const box = (from: number, to: number): string => `top:${top(from)}px;height:${Math.max(2, top(Math.min(to, range.to)) - top(from))}px`;
  const el = h('div', { class: `lane ${today ? 'is-today' : 'is-week'}`, role: 'group', 'aria-label': `${name}'s hours`, style: `height:${px(range.to - range.from)}px` });

  for (const kind of ['homeworkWindows', 'leisureWindows'] as const) {
    const windows = sortWindows(plan[kind]);
    const edited = edit && sayWindows(edit.source.plan[kind]) !== sayWindows(plan[kind]);
    windows.forEach((w, index) => {
      const [from, to] = [toMinutes(w.from), toMinutes(w.to)];
      const block = h('button', {
        class: `window ${names[kind]}${edited ? ' edited' : ''}`, style: box(from, to), key: `${childId}-${kind}-${index}`,
        'aria-label': `${name}, ${names[kind]} hours ${sayClock(from)} to ${sayClock(to)}. Edit times`, on: { click: () => hooks.openHours(childId) },
      }, today ? null : h('span', { class: 'window-name' }, h('b', {}, kind === 'leisureWindows' ? 'Play' : 'Homework'),
        from === 0 && to === DAY ? 'All day' : null));
      el.append(block);
      if (today && kind === 'homeworkWindows') return;
      for (const edge of ['from', 'to'] as const) {
        const value = edge === 'from' ? from : to;
        if (value < range.from || value > range.to) continue;
        // What has already happened today cannot be moved.
        if (now !== null && edge === 'from' && value <= now) continue;
        el.append(handle(windows, kind, index, edge, block));
      }
    });
  }
  if (plan.leisureWindows.length === 0) {
    el.append(h('button', { class: 'no-play', style: `top:${top(Math.max(16 * 60, (now ?? 0) + 40))}px`, on: { click: () => hooks.openHours(childId) } }, icon('plus'), 'Add play hours'));
  }
  if (today) el.append(...activity());
  return el;

  function handle(windows: DayPlan[WindowKind], kind: WindowKind, index: number, edge: 'from' | 'to', block: HTMLElement): HTMLElement {
    const limits = edgeLimits(windows, index, edge);
    const min = Math.max(limits.min, range.from, now === null ? 0 : Math.ceil(now / STEP) * STEP);
    const max = Math.min(limits.max, range.to);
    const start = toMinutes(windows[index]![edge]);
    let value = start;
    const label = h('span', {}, sayClock(start));
    const grip = h('div', {
      class: `handle ${names[kind]} ${edge}`, style: `top:${top(start)}px`, key: `${childId}-${kind}-${index}-${edge}`,
      role: 'slider', tabindex: 0, 'aria-orientation': 'vertical', 'aria-label': `${name}, ${names[kind]} ${edge === 'from' ? 'starts' : 'ends'}`,
      'aria-valuemin': Math.min(min, start), 'aria-valuemax': Math.max(max, start), 'aria-valuenow': start, 'aria-valuetext': sayClock(start),
    }, h('span', { class: 'pill' }, icon('drag'), label));
    const commit = (): void => {
      if (value === start) return;
      const changed = windows.map((w, i) => (i === index ? { ...w, [edge]: toClock(value) } : w));
      store.editPlan(childId, { ...store.planOnScreen(childId), [kind]: changed });
    };
    const show = (next: number): void => {
      value = Math.min(max, Math.max(min, next));
      grip.style.top = top(value) + 'px';
      label.textContent = sayClock(value);
      const other = toMinutes(windows[index]![edge === 'from' ? 'to' : 'from']);
      block.setAttribute('style', edge === 'from' ? box(value, other) : box(other, value));
    };
    grip.addEventListener('pointerdown', (down) => {
      if (down.button !== 0 || min > max) return;
      down.preventDefault();
      grip.focus({ preventScroll: true });
      grip.setPointerCapture(down.pointerId);
      grip.classList.add('held');
      hooks.dragging(true);
      const scroller = grip.closest<HTMLElement>('.day-scroll');
      const from = down.clientY + (scroller?.scrollTop ?? 0);
      const move = (e: PointerEvent): void => {
        if (scroller) {
          const view = scroller.getBoundingClientRect();
          if (e.clientY > view.bottom - 36) scroller.scrollTop += 10;
          if (e.clientY < view.top + 36) scroller.scrollTop -= 10;
        }
        const moved = ((e.clientY + (scroller?.scrollTop ?? 0) - from) * 60) / HOUR;
        show(Math.abs(moved) < 5 ? start : Math.round((start + moved) / STEP) * STEP);
      };
      const end = (e: PointerEvent): void => {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', end);
        grip.removeEventListener('pointercancel', end);
        grip.classList.remove('held');
        if (e.type === 'pointercancel') value = start;
        hooks.dragging(false);
        commit();
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', end);
      grip.addEventListener('pointercancel', end);
    });
    grip.addEventListener('keydown', (e) => {
      const by: Record<string, number> = { ArrowDown: STEP, ArrowRight: STEP, ArrowUp: -STEP, ArrowLeft: -STEP, PageDown: 60, PageUp: -60 };
      const next = e.key === 'Home' ? min : e.key === 'End' ? max : by[e.key] === undefined ? null : start + by[e.key]!;
      if (next === null || min > max) return;
      e.preventDefault();
      show(next);
      commit();
    });
    return grip;
  }

  function activity(): HTMLElement[] {
    const { timeZone } = store.policyOf(childId);
    const day = store.dayOf(childId);
    const out: HTMLElement[] = [];
    for (const extra of extraHours(store.policyOf(childId), store.today(childId).localDate)) {
      out.push(h('div', { class: 'extra', style: box(extra.from, extra.to) }, h('span', {}, `Extra to ${sayClock(extra.to)}`)));
    }
    for (const span of day?.spans ?? []) {
      const from = minutesInto(span.startedAt, timeZone);
      const to = from + Math.max(3, (Date.parse(span.endedAt) - Date.parse(span.startedAt)) / 60_000);
      const tall = px(to - from) >= 14;
      out.push(h('button', {
        class: `span ${span.category}`, style: box(from, to), key: span.id, tabindex: -1, 'aria-hidden': 'true', on: { click: () => hooks.openDay(childId) },
      }, tall ? span.tab.title : null));
    }
    for (const group of clusters(day?.blocked ?? [], timeZone)) {
      out.push(h('button', {
        class: 'stopped', style: `top:${top(group.at)}px`, key: 'stopped-' + group.visits[0]!.id, tabindex: -1, 'aria-hidden': 'true', on: { click: () => hooks.openDay(childId) },
      }, icon('stop'), group.visits.length > 1 ? String(group.visits.length) : null));
    }
    out.push(h('div', { class: 'now-line', style: `top:${top(now!)}px` }));
    const opens = nextOpening(plan, now!);
    if (opens !== null && !day?.spans.length) out.push(h('p', { class: 'lane-note', style: `top:${top(now!) + 8}px` }, 'Nothing yet today'));
    return out;
  }
}

/** Stopped pages close together share one mark, so none hides another. */
function clusters(blocked: readonly BlockedVisit[], timeZone: string): { at: number; visits: BlockedVisit[] }[] {
  const groups: { at: number; visits: BlockedVisit[] }[] = [];
  for (const visit of [...blocked].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))) {
    const at = minutesInto(visit.at, timeZone);
    const last = groups.at(-1);
    if (last && at - last.at < 26) last.visits.push(visit); else groups.push({ at, visits: [visit] });
  }
  return groups;
}

const legendText: Record<OpenCategory, string> = { homework: 'Homework', leisure: 'Play', always: 'Always open' };
export const legend = (today: boolean): HTMLElement => h('ul', { class: 'legend', 'aria-label': 'Key' },
  ...(today ? ['homework', 'leisure', 'always'] as const : ['homework', 'leisure'] as const).map((c) => h('li', {}, h('i', { class: 'swatch ' + c }), legendText[c])),
  today && h('li', {}, icon('stop'), 'Stopped'));
