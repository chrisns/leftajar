import type { Day, StoredEvent } from '#contract';
import { childrenShown, isChild, me, type App } from './app.ts';
import { askHousehold, call, Pictures, waiting } from './api.ts';
import { firstPicture, flagLines, keptLines, sittingCard } from './cards.ts';
import { button, h, icon, oops } from './dom.ts';
import { childFlagWords, cleanTitle, coveredEvents, dayName, frontPage, howWordsWereRead, isFiltering, matching, noFilter, rangeOf, reasons, reasonsFor, sitesIn, timeOf, type Reason } from './model.ts';
import { beforeYouTalk, whatNext } from './parent-actions.ts';
import { flagPlaces, ruler, type Lane } from './ruler.ts';
import { screenOf } from './screen.ts';
import { someoneElse, startTelling } from './telling.ts';
import { openViewer } from './viewer.ts';
import { worthALook } from './worth.ts';

let root: HTMLElement;
let widthChanged: () => void = () => undefined;
const wide = matchMedia('(min-width: 960px)');
let onScroll: () => void = () => undefined;
wide.addEventListener('change', () => widthChanged());
addEventListener('scroll', () => onScroll(), { passive: true });

export async function start(into: HTMLElement, as: 'home' | 'myHome'): Promise<void> {
  root = into;
  const household = await askHousehold(as);
  const began = Date.now();
  let loading = 0;
  const app: App = {
    household, pictures: new Pictures(household.me.role === 'child'), date: household.days.at(-1)!, days: new Map(), notSentYet: [],
    who: 'both', filter: { ...noFilter }, unfold: false, cuts: new Map(), justMarked: new Set(), revealed: new Set(),
    now: () => new Date(Date.parse(household.now) + Date.now() - began).toISOString(),
    render: () => draw(app),
    async reload() {
      const mine = ++loading;
      const { me, children } = household;
      // Only the day asked for. Opening a day is written down for the child, so days are never fetched ahead of time.
      const days: Day[] = me.role === 'child' ? [await call('myDay', { localDate: app.date })]
        : await Promise.all(children.map((c) => call('day', { childId: c.id, localDate: app.date })));
      const unsent = me.role === 'child' ? await waiting() : [];
      if (mine !== loading) return;
      app.pictures.forget();
      app.days = new Map(days.map((d) => [d.childId, d]));
      app.notSentYet = unsent.filter((e) => e.localDate === app.date);
      app.revealed.clear();
      draw(app);
    },
  };
  widthChanged = () => draw(app);
  document.body.classList.toggle('for-child', household.me.role === 'child');
  document.body.classList.toggle('young', household.me.role === 'child' && household.children.find((c) => household.me.role === 'child' && c.id === household.me.childId)?.reader === 'younger');
  await app.reload();
}

function draw(app: App): void {
  const scroll = scrollY;
  const focus = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.keep : undefined;
  const shown = childrenShown(app);
  const filtering = isFiltering(app.filter);
  const lanes: Lane[] = shown.map((c) => {
    const day = app.days.get(c.id)!;
    return { childId: c.id, name: isChild(app) ? '' : c.name, day, match: filtering ? new Set([...matching(day, app.filter), ...day.events.filter((e) => app.justMarked.has(e.id)).map((e) => e.id)]) : null };
  });
  root.replaceChildren(top(app), ...(isChild(app) ? [childTop(app)] : asks(app)), scrubber(app, lanes), finder(app, lanes),
    ...(isChild(app) || filtering ? [] : [worthALook(app)]), feed(app, lanes));
  scrollTo(0, scroll);
  if (focus) document.querySelector<HTMLElement>(`[data-keep="${focus}"]`)?.focus();
  onScroll();
}

function goToDay(app: App, date: string, then: () => void = () => undefined): void {
  app.date = date;
  app.cuts.clear();
  app.justMarked.clear();
  app.filter = { ...noFilter };
  app.reload().then(then).catch(oops);
  scrollTo(0, 0);
}

function top(app: App): HTMLElement {
  const { days, me } = app.household;
  const at = days.indexOf(app.date);
  const move = (by: number): void => { goToDay(app, days[at + by]!); };
  return h('header', { class: 'top' },
    button(icon('left'), () => move(-1), { class: 'round', 'aria-label': 'Day before', disabled: at === 0 }),
    h('h1', {}, isChild(app) && h('small', {}, 'My pictures'), dayName(app.date, me.role === 'child' ? 'long' : 'short')),
    button(icon('right'), () => move(1), { class: 'round', 'aria-label': 'Day after', disabled: at === days.length - 1 }));
}

/** A child asking for a parent comes before everything else. */
function asks(app: App): HTMLElement[] {
  const unopened: HTMLElement[] = [], rest: HTMLElement[] = [];
  // The page opens on today. A call for help from any other day must not wait there unseen.
  for (const { childId, flagId, localDate, minute } of app.household.unopened) {
    if (localDate === app.date) continue;
    const child = app.household.children.find((c) => c.id === childId);
    if (!child) continue;
    unopened.push(h('section', { class: 'ask' }, icon('flag'),
      h('p', {}, h('b', {}, child.name + ' asked you to come'), h('span', {}, dayName(localDate) + ', ' + timeOf(minute) + '. Nobody has opened it.')),
      button('Open', () => { goToDay(app, localDate, () => openAsk(app, childId, flagId)); })));
  }
  if (app.household.notSaving) rest.push(h('p', { class: 'warn' }, 'The home computer could not save new pictures. Its disk may be full. They wait on the laptop for a while, so make room soon.'));
  for (const c of app.household.children) {
    const day = app.days.get(c.id);
    if (!day) continue;
    for (const flag of day.flags) {
      if (flag.raisedBy.who !== 'child') continue;
      (flag.seen ? rest : unopened).push(h('section', { class: 'ask' + (flag.seen ? ' seen' : '') }, icon('flag'),
        h('p', {}, h('b', {}, flag.seen ? c.name + ' told you' : c.name + ' would like you to come'), h('span', {}, childFlagWords[flag.raisedBy.what] + ', ' + timeOf(flag.at) + (flag.seen ? '. ' + (flag.seen.by === me(app) ? 'You' : flag.seen.by) + ' opened it.' : ''))),
        button('Open', () => openAsk(app, c.id, flag.id))));
    }
    if (day.putAway > 0) {
      rest.push(h('section', { class: 'ask seen' }, h('p', {}, h('b', {}, day.putAway + ' of ' + c.name + '’s pictures are locked away'), h('span', {}, 'Nobody can open them here.')),
        button('What to do', () => void call('lockedAway', { childId: c.id }).then((locks) => { const l = locks.at(-1); if (l) whatNext(l.address, l.pictures); }, oops))));
    }
    if (day.picturesBroken) rest.push(h('p', { class: 'warn' }, 'Pictures from ' + c.name + '’s laptop were not working properly that day, so some are missing.'));
  }
  return [...unopened, ...rest];
}

function openAsk(app: App, childId: string, flagId: string): void {
  const day = app.days.get(childId), flag = day?.flags.find((f) => f.id === flagId);
  if (!day || !flag) return;
  const place = flagPlaces(day)[day.flags.indexOf(flag)]!.minute;
  beforeYouTalk(app, childId, day, flag, () => { const e = firstPicture(day, place); if (e) openViewer(app, childId, e.id); });
}

function childTop(app: App): HTMLElement {
  const day = [...app.days.values()][0]!;
  const who = [...new Set(day.looks.filter((l) => l.what === 'looked').map((l) => l.by))];
  return h('section', { class: 'child-top' },
    h('p', {}, app.household.grown + ' can see these too. They are the same ones. We keep them for ' + day.choices.keepDays + ' days.'),
    h('div', { class: 'tell' },
      button([icon('flag'), h('span', {}, h('b', {}, document.body.classList.contains('young') ? 'Someone was mean' : 'Someone was horrible to me'), 'Or something else is wrong')], () => startTelling(app, null)),
      button(icon('heart'), someoneElse, { class: 'heart', 'aria-label': 'Talk to someone else' })),
    who.length > 0 && h('p', { class: 'soft' }, who.join(' and ') + ' looked at this day.'),
    day.looks.some((l) => l.what === 'searched') && h('p', { class: 'soft' }, 'The words on this day were searched by ' + [...new Set(day.looks.filter((l) => l.what === 'searched').map((l) => l.by))].join(' and ') + '.'),
    day.putAway > 0 && h('p', { class: 'warn' }, 'Some pictures are put away. A grown-up will talk to you.'),
    day.picturesBroken && h('p', { class: 'warn' }, 'The pictures were not working properly. It is not your fault.'),
    flagLines(app, day.childId, day), keptLines(app, day),
    app.notSentYet.length > 0 && h('div', { class: 'unsent' }, h('p', {}, h('b', {}, 'Not sent home yet. '), 'These will go when the internet is back.'),
      h('div', { class: 'grid' }, app.notSentYet.map((e) => h('button', { type: 'button', class: 'tile', on: { click: () => openViewer(app, day.childId, e.id) } },
        h('span', { class: 'shots' }, screenOf(app, day.childId, e, { lazy: true })), h('span', { class: 'cap' }, h('b', {}, timeOf(e.minute))))))));
}

function scrubber(app: App, lanes: Lane[]): HTMLElement {
  const range = rangeOf(lanes.map((l) => l.day));
  if (!range) { onScroll = () => undefined; return h('p', { class: 'empty' }, 'No pictures yet.'); }
  const preview = h('div', { class: 'preview', hidden: true });
  const covers = new Map(lanes.map((l) => [l.childId, coveredEvents(l.day)]));
  let showing = '';
  const strip = ruler(lanes, range, {
    while(childId, event, across) {
      preview.hidden = false;
      preview.style.setProperty('--across', String(across));
      if (showing === event.id) return;
      showing = event.id;
      const page = frontPage(event);
      preview.replaceChildren(screenOf(app, childId, event, { covered: covers.get(childId)!.has(event.id) }),
        h('p', {}, h('b', {}, timeOf(event.minute)), !isChild(app) && h('span', {}, lanes.find((l) => l.childId === childId)!.name), h('span', { class: 'page' }, page ? cleanTitle(page) : '')));
    },
    stop() { preview.hidden = true; showing = ''; },
    done(childId, event) { goTo(event); strip.point(childId, event.minute); },
  });
  const el = h('section', { class: 'scrub', 'aria-label': 'The day' }, strip.el, preview);
  // As the page scrolls, the pointer on each strip follows the pictures at the top of the screen.
  let waiting = false;
  onScroll = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      if (!el.isConnected) return;
      const under = el.getBoundingClientRect().bottom;
      for (const lane of lanes) {
        const tile = [...document.querySelectorAll<HTMLElement>(`.sitting[data-child="${lane.childId}"] .tile[data-events]`)].find((t) => t.getBoundingClientRect().bottom > under + 30);
        const event = tile && tile.getBoundingClientRect().top < innerHeight ? lane.day.events.find((e) => e.id === tile.dataset.events!.split(' ')[0]) : undefined;
        strip.point(lane.childId, event?.minute ?? null);
      }
    });
  };
  return el;
}

function goTo(event: StoredEvent): void {
  const tile = document.querySelector<HTMLElement>(`.tile[data-events~="${event.id}"]`);
  if (!tile) return;
  const under = document.querySelector('.scrub')!.getBoundingClientRect().height + 24;
  scrollTo({ top: scrollY + tile.getBoundingClientRect().top - under });
  document.querySelectorAll('.found').forEach((x) => x.classList.remove('found'));
  tile.classList.add('found');
  tile.focus({ preventScroll: true });
}

function finder(app: App, lanes: Lane[]): HTMLElement | string {
  // The younger child gets big pictures and the ruler, not a search box.
  if (document.body.classList.contains('young')) return '';
  const f = app.filter;
  const days = lanes.map((l) => l.day);
  const set = (change: Partial<typeof f>): void => { app.filter = { ...f, ...change }; app.justMarked.clear(); draw(app); };
  const present = new Set(days.flatMap((d) => { const covered = coveredEvents(d); return d.events.filter((e) => e.pictures.length > 0).flatMap((e) => [...reasonsFor(d, e, covered)]); }));
  const childNames: Partial<Record<Reason, string>> = isChild(app) ? { homework: 'For school', personal: 'Just for me', marked: 'Marked word' } : {};
  const input = h('input', { type: 'search', 'data-keep': 'find', placeholder: 'Find a page or site', 'aria-label': 'Find a page or site', autocomplete: 'off', value: f.text });
  input.addEventListener('input', () => { const at = input.selectionStart; set({ text: input.value, found: null }); const next = document.querySelector<HTMLInputElement>('[data-keep="find"]'); if (at !== null) next?.setSelectionRange(at, at); });
  const site = h('select', { 'aria-label': 'Site', class: f.site ? 'on' : '', on: { change: () => set({ site: site.value || null }) } },
    h('option', { value: '' }, 'All sites'), sitesIn(days).map((s) => h('option', { value: s.site, selected: f.site === s.site }, s.site + ' (' + s.pictures + ')')));
  const matches = lanes.reduce((n, l) => n + (l.match?.size ?? 0), 0);
  const maySearch = !isChild(app) && days.every((d) => d.choices.maySearch);
  const searchWords = (): void => void Promise.all(days.map((d) => call('search', { childId: d.childId, words: f.text.trim(), from: app.date, to: app.date })))
    .then((found) => set({ found: new Set(found.flat().map((x) => x.eventId)) }), oops);
  return h('section', { class: 'finder', 'aria-label': 'Find' },
    h('div', { class: 'row' }, input, site),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Why it stands out' }, (Object.keys(reasons) as Reason[]).filter((r) => present.has(r) || f.reason === r).sort((a, b) => Number(b === f.reason) - Number(a === f.reason))
      .map((r) => button([r === 'flag' && icon('flag'), (r === 'homework' || r === 'personal' || r === 'unsaid') && h('i', { class: 'key ' + r }), childNames[r] ?? reasons[r]], () => set({ reason: f.reason === r ? null : r }), { 'aria-pressed': String(f.reason === r) }))),
    isFiltering(f) && h('p', { class: 'result', role: 'status' }, matches === 0 ? 'No picture matches. One picture a minute misses a lot.' : matches + (matches === 1 ? ' picture matches.' : ' pictures match.'),
      button('Show everything', () => set(noFilter), { class: 'link' })),
    f.text.trim().length >= 2 && !isChild(app) && (maySearch
      ? f.found === null && button('Search what people wrote for “' + f.text.trim() + '”. Your child will see that you searched.', searchWords, { class: 'quiet' })
      : h('p', { class: 'soft' }, 'This looks at page names, sites and what your child said it was for. Searching what people wrote is turned off.')));
}

function feed(app: App, lanes: Lane[]): HTMLElement {
  const cards = lanes.map((lane) => ({
    lane, cards: lane.day.sessions.flatMap((s) => { const el = sittingCard(app, lane.childId, lane.day, s, lane.match); return el ? [{ from: s.from, el }] : []; }),
  }));
  const busy = cards.filter((c) => c.cards.length > 0);
  const list = wide.matches && busy.length > 1
    ? h('div', { class: 'cols' }, busy.map((c) => h('div', {}, c.cards.map((x) => x.el))))
    : h('div', { class: 'one-col' }, cards.flatMap((c) => c.cards).sort((a, b) => a.from.localeCompare(b.from)).map((x) => x.el));
  return h('main', {},
    h('div', { class: 'row between' }, h('h2', { class: isChild(app) ? '' : 'hidden' }, isFiltering(app.filter) ? 'Matching pictures' : 'The day in order'),
      !isChild(app) && h('div', { class: 'people', role: 'group', 'aria-label': 'Which child' }, [['both', 'All'] as const, ...app.household.children.map((c) => [c.id, c.name] as const)]
        .map(([id, name]) => button(name, () => { app.who = id; draw(app); }, { 'aria-pressed': String(app.who === id) }))),
      button(app.unfold ? 'Group by page' : 'Every picture', () => { app.unfold = !app.unfold; draw(app); }, { class: 'quiet' })),
    !isChild(app) && lanes.flatMap((l) => flagLines(app, l.childId, l.day)),
    list,
    !isChild(app) && h('div', { class: 'kept' }, lanes.flatMap((l) => keptLines(app, l.day))),
    lanes.flatMap((l) => { const words = howWordsWereRead(l.day); return words && isChild(app) ? [h('p', { class: 'soft' }, words)] : []; }),
    h('p', { class: 'soft foot' }, 'One picture a minute. Quick things, other devices and apps outside Chrome are missed.'));
}
