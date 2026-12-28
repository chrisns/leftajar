import { weekdays } from '@prototype/contract';
import { h, icon } from './dom.ts';
import { createFake } from './fake.ts';
import { axis, HOUR, lane, legend, rangeOf } from './lane.ts';
import { sayChange, sayDates, sayDays, specials } from './plan.ts';
import { scenes, type SceneName } from './scenes.ts';
import { approveTime, daySheet, hoursSheet, pauseSheet, requestSheet, sayNow, siteSheet, timeSheet } from './sheets.ts';
import { createStore, longDay, type Child, type Request, type SaveOption } from './store.ts';
import { sayClock, sayDate, sayDuration } from './time.ts';

const asked = new URLSearchParams(location.search).get('scene') ?? 'school';
if (!Object.hasOwn(scenes, asked)) throw new Error(`No practice day called "${asked}"`);
const fake = createFake({ scene: asked as SceneName, clock: () => Date.now() });
// The browser checks read the practice server through this. There is no other way to see what was saved.
Object.assign(window, { practice: fake });

const app = document.querySelector<HTMLElement>('#app')!;
const status = document.querySelector<HTMLElement>('#status')!;
let dragging = false;
/** A finger is down. Redrawing now would remove the button under it and lose the tap. */
let pressing = false;
let redrawDue = false;
let timer = 0;
let fast = false;
let placed: string | null = null;
let noticeTimer = 0;
const store = createStore(fake.call, () => Date.now(), render);

function render(): void {
  if (dragging || pressing) { redrawDue = true; return; }
  redrawDue = false;
  if (store.waiting.size > 0 && !fast) schedule();
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset['key'] : undefined;
  const scrolled = document.querySelector('.day-scroll')?.scrollTop ?? 0;
  drawNotice();
  if (store.children.length === 0) {
    app.replaceChildren(h('p', { class: 'empty' }, store.loadProblem ?? 'Loading'));
    return;
  }
  const range = rangeOf(store);
  const first = store.children[0]!.childId;
  const today = store.view === 'today';
  const now = today ? store.minute(first) : null;
  const scroll = h('div', { class: 'day-scroll', tabindex: 0, role: 'region', 'aria-label': today ? 'Timeline of today' : 'Timeline of the day plan' },
    h('div', { class: 'grid', style: `--hour:${HOUR}px` }, axis(range, now), ...store.children.map((c) => lane(store, c.childId, range, {
      openHours: (id) => hoursSheet(store, id, hoursTitle(id)), openDay: (id) => daySheet(store, id), dragging: (on) => { dragging = on; },
    }))));
  const next = h('div', {},
    ...[topLine(first), today ? requests() : weekPicker(first)].filter((n) => n !== null),
    h('main', { class: 'day' }, h('div', { class: 'heads' }, ...store.children.map((c) => (today ? todayHead(c) : weekHead(c)))), scroll, legend(today)),
    h('div', { class: 'foot' }, saveBar()), nav());
  // Most polls change nothing visible. Leaving the page alone keeps scrolling smooth and a screen reader's place.
  if (next.innerHTML === app.innerHTML) return;
  app.replaceChildren(...next.childNodes);
  // Open with now a third of the way down, or play hours in view. After that the parent's own scrolling is kept.
  const place = store.view + JSON.stringify(store.view === 'week' && store.weekPick);
  if (placed === null || placed.slice(0, 4) !== place.slice(0, 4)) scroll.scrollTop = ((now ?? 15 * 60) - range.from) * (HOUR / 60) - (today ? scroll.clientHeight * 0.45 : 0);
  else scroll.scrollTop = scrolled;
  placed = place;
  if (!focused) return;
  const target = app.querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`);
  target?.focus({ preventScroll: true });
  // The save bar shortens the timeline, which can hide the edge that was just moved.
  if (target?.getAttribute('role') !== 'slider' || store.edits.size === 0) return;
  const [edge, view] = [target.getBoundingClientRect(), scroll.getBoundingClientRect()];
  if (edge.bottom > view.bottom) scroll.scrollTop += edge.bottom - view.bottom;
  if (edge.top < view.top) scroll.scrollTop -= view.top - edge.top;
}

function topLine(first: string): HTMLElement {
  const { localDate } = store.today(first);
  const title = store.view === 'today' ? sayDate(localDate, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Usual hours';
  const ids = store.children.map((c) => c.childId);
  const anyRunning = store.children.some((c) => !c.devices.every((d) => d.locked));
  return h('div', { class: 'top-line' }, h('div', {}, h('h1', {}, title), store.view === 'today' ? h('p', {}, whyToday(ids)) : null),
    store.view !== 'today' ? null : anyRunning
      ? h('button', { class: 'soft', key: 'both', on: { click: () => pauseSheet(store, ids) } }, icon('pause'), 'Pause all')
      : h('button', { class: 'soft', key: 'both', on: { click: () => void resume(ids) } }, icon('play'), 'Resume both'));
}

/** Which set of hours today uses, and why. */
function whyToday(ids: string[]): string {
  const reasons = new Set(ids.map((id) => {
    const source = store.sourceOnScreen(id);
    return source.oneDay ? 'Changed for today' : source.calendarLabel ?? `${sayDays(store.policyOf(id), source.name)} hours`;
  }));
  return [...reasons].join(', ');
}

function nav(): HTMLElement {
  const tab = (view: 'today' | 'week', label: string): HTMLElement => h('button', {
    key: 'tab-' + view, 'aria-current': store.view === view ? 'page' : null, on: { click: () => store.show(view) } }, icon(view), label);
  return h('nav', { 'aria-label': 'Main' }, tab('today', 'Today'), tab('week', 'Usual hours'),
    h('button', { key: 'sites', on: { click: () => siteSheet(store) } }, icon('homework'), 'Homework sites'));
}

function requests(): HTMLElement | null {
  if (store.requests.length === 0) return null;
  return h('ul', { class: 'requests', 'aria-label': 'Requests' }, ...store.requests.map(row));
  function row(ask: Request): HTMLElement {
    const { request, childId } = ask;
    const { name } = store.childOf(childId);
    const what = request.kind === 'time' ? `${name} asks for ${sayDuration(request.minutes)}` : `${name} asks for ${new URL(request.url).hostname.replace(/^www\./, '')}`;
    return h('li', {}, h('p', {}, h('b', {}, what), h('span', {}, request.reason ? `"${request.reason}"` : 'No reason given')),
      h('div', {}, h('button', { class: 'quiet', key: 'answer-' + request.id, 'aria-label': `Answer: ${what}`, on: { click: () => requestSheet(store, ask) } }, 'Answer'),
        request.kind === 'time' ? h('button', { class: 'main', key: 'yes-' + request.id, 'aria-label': `Yes, ${what}`, on: { click: (e) => {
          (e.currentTarget as HTMLButtonElement).disabled = true;
          void approveTime(store, ask, request.minutes, null);
        } } }, 'Yes') : null));
  }
}

const resume = (ids: string[]): Promise<boolean> =>
  store.command(ids, [{ type: 'unlock' }], `Resume sent to ${ids.map((id) => store.childOf(id).name).join(' and ')}`);

function todayHead(child: Child): HTMLElement {
  const { childId, name } = child;
  const left = Math.floor(store.leftSeconds(childId) / 60);
  const whole = Math.round(child.leisureAllowanceSeconds / 60);
  const locked = child.devices.length > 0 && child.devices.every((d) => d.locked);
  return h('section', { class: 'head', 'aria-label': name },
    h('button', { class: 'name', key: 'name-' + childId, 'aria-label': `${name}, look back over today`, on: { click: () => daySheet(store, childId) } }, h('h2', {}, name), icon('chevron')),
    h('p', { class: 'left' }, h('b', {}, String(left)), ` min of play left`),
    h('div', { class: 'meter', role: 'img', 'aria-label': `${left} of ${whole} minutes left` }, h('i', { style: `width:${whole ? Math.min(100, (left / whole) * 100) : 0}%` })),
    doing(child, locked),
    h('div', { class: 'trio' },
      h('button', { class: 'soft', key: 'time-' + childId, 'aria-label': `Give ${name} more time`, on: { click: () => timeSheet(store, childId) } }, icon('plus'), 'Time'),
      locked ? h('button', { class: 'soft on', key: 'pause-' + childId, 'aria-label': `Resume ${name}`, on: { click: () => void resume([childId]) } }, icon('play'), 'Resume')
        : h('button', { class: 'soft', key: 'pause-' + childId, 'aria-label': `Pause ${name}`, on: { click: () => pauseSheet(store, [childId]) } }, icon('pause'), 'Pause'),
      h('button', { class: 'soft', key: 'hours-' + childId, 'aria-label': `Edit ${name}'s hours today`, on: { click: () => hoursSheet(store, childId, hoursTitle(childId)) } }, icon('clock'), 'Hours')));
}

function doing(child: Child, locked: boolean): HTMLElement {
  const line = (text: string, kind = '', mark: Parameters<typeof icon>[0] | null = null): HTMLElement => h('p', { class: 'doing ' + kind }, mark && icon(mark), h('span', {}, text));
  if (child.devices.length === 0) return line('No laptop set up', 'bad', 'alert');
  const silent = child.devices.filter(store.isSilent);
  if (silent.length === child.devices.length) {
    const seen = silent.map((d) => d.lastSeenAt).filter((t) => t !== null).sort().at(-1);
    return line(seen ? `Laptop silent since ${sayClock(minuteOf(child, seen))}` : 'Laptop never seen', 'bad', 'alert');
  }
  const want = store.waiting.get(child.childId);
  if (want !== undefined) return line(want ? 'Pausing' : 'Resuming', '', 'clock');
  if (locked) return line('Paused', 'strong', 'pause');
  if (child.devices.some((d) => !store.isSilent(d) && d.policyVersion < child.policyVersion)) return line('Laptop is fetching your change', '', 'clock');
  const page = child.devices.find((d) => !store.isSilent(d) && d.tab)?.tab;
  return page ? line(`Now: ${page.title}`) : line(`On, ${sayNow(store, child.childId)}`);
}
const minuteOf = (child: Child, instant: string): number => {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: store.policyOf(child.childId).timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(instant)).split(':');
  return Number(hour) * 60 + Number(minute);
};

function weekPicker(first: string): HTMLElement {
  const pick = store.weekPick;
  const special = specials(store.policyOf(first), store.today(first).localDate);
  return h('div', { class: 'week-pick' },
    h('div', { class: 'weekdays', role: 'group', 'aria-label': 'Day' }, ...weekdays.map((day) => h('button', {
      key: 'day-' + day, 'aria-label': longDay[day], 'aria-pressed': String(pick.kind === 'weekday' && pick.day === day), on: { click: () => store.pick({ kind: 'weekday', day }) } }, longDay[day].slice(0, 3)))),
    h('div', { class: 'specials', role: 'group', 'aria-label': 'Holidays and special days' }, ...special.map((s) => h('button', {
      key: 'special-' + s.from, 'aria-pressed': String(pick.kind === 'date' && pick.localDate === s.to), on: { click: () => store.pick({ kind: 'date', localDate: s.to }) } },
    h('b', {}, s.label), ` ${sayDates(s)}`))));
}

function hoursTitle(childId: string): string {
  const { name } = store.childOf(childId);
  if (store.view === 'today') return `${name}'s hours today`;
  return `${name}'s hours, ${sayDays(store.policyOf(childId), store.sourceOnScreen(childId).name)}`;
}

function weekHead(child: Child): HTMLElement {
  const { childId, name } = child;
  const plan = store.planOnScreen(childId);
  const step = (by: number): void => store.editPlan(childId, { ...plan, leisureMinutes: Math.min(1440, Math.max(0, plan.leisureMinutes + by)) });
  return h('section', { class: 'head', 'aria-label': name },
    h('div', { class: 'days-line' }, h('div', {}, h('h2', {}, name), h('p', {}, sayDays(store.policyOf(childId), store.sourceOnScreen(childId).name))),
      h('button', { class: 'text', key: 'hours-' + childId, 'aria-label': `Edit ${name}'s hours`, on: { click: () => hoursSheet(store, childId, hoursTitle(childId)) } }, 'Edit times')),
    h('div', { class: 'stepper', role: 'group', 'aria-label': `${name}, minutes of play` },
      h('button', { class: 'round', key: 'less-' + childId, 'aria-label': '5 minutes less', on: { click: () => step(-5) } }, icon('minus')),
      h('p', { 'aria-live': 'polite' }, h('b', {}, String(plan.leisureMinutes)), h('span', {}, 'min of play')),
      h('button', { class: 'round', key: 'more-' + childId, 'aria-label': '5 minutes more', on: { click: () => step(5) } }, icon('plus'))));
}

function saveBar(): HTMLElement | null {
  if (store.edits.size === 0) return null;
  const save = (option: SaveOption, i: number): HTMLElement => h('button', {
    class: i === 0 ? 'main' : 'quiet', key: 'save-' + i, on: { click: (e) => {
      (e.currentTarget as HTMLButtonElement).disabled = true;
      void store.saveEdits(option.scope, option.label);
    } } }, option.label);
  return h('section', { class: 'save', 'aria-label': 'Unsaved change' },
    ...[...store.edits].map(([id, edit]) => h('p', {}, h('b', {}, store.childOf(id).name + ': '), sayChange(edit.source.plan, edit.plan))),
    h('div', {}, h('button', { class: 'text', key: 'undo', on: { click: store.dropEdits } }, 'Undo'), ...store.scopes().map(save)));
}

function drawNotice(): void {
  const notice = store.loadProblem ? { text: store.loadProblem, bad: true } : store.notice;
  if (status.dataset['text'] === (notice?.text ?? '')) return;
  status.dataset['text'] = notice?.text ?? '';
  // A dialog covers the page, so the message goes inside the open one.
  status.replaceChildren(...(notice ? [h('p', { class: notice.bad ? 'bad' : '' }, notice.bad && icon('alert'), notice.text,
    h('button', { class: 'round', 'aria-label': 'Dismiss', on: { click: store.clearNotice } }, icon('close')))] : []));
  if (status.matches(':popover-open')) status.hidePopover();
  if (notice) status.showPopover();
  clearTimeout(noticeTimer);
  if (notice && !notice.bad) noticeTimer = window.setTimeout(store.clearNotice, 6000);
}

for (const type of ['pointerup', 'pointercancel']) {
  // After the click that follows, so its own change is drawn too.
  addEventListener(type, () => setTimeout(() => { pressing = false; if (redrawDue) render(); }), true);
}
addEventListener('click', () => { pressing = false; }, true);
addEventListener('pointerdown', () => { pressing = true; }, true);

/** Every 5 seconds, or faster while a laptop has yet to obey a pause. */
function schedule(): void {
  clearTimeout(timer);
  fast = store.waiting.size > 0;
  timer = window.setTimeout(() => void tick(), fast ? 700 : 5000);
}
async function tick(): Promise<void> {
  if (document.visibilityState === 'visible') await store.load();
  schedule();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void tick(); });
void tick();
