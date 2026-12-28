import { localNow, planFor, type DayView, type DeviceView, type Overview, type Policy } from '@prototype/contract';
import type { App } from './app.ts';
import { explain, h } from './dom.ts';
import { feedOf, newestFirst, type FeedItem, type PageUse } from './feed.ts';
import { describePlan } from './plan.ts';
import { allowSiteSheet, declineSheet, giveTimeSheet, pauseSheet, sendTime, unpause } from './sheets.ts';
import { hostName, pageName } from './site.ts';
import { categoryOf, hoursOf, timeGrants } from './state.ts';
import { addDays, clockTime, dayName, duration, iso, minute } from './time.ts';

export type ChildView = Overview['children'][number];
type Asked = Overview['openRequests'][number];
export const categoryWords = { homework: 'Homework', always: 'Always allowed', leisure: 'Play', ask: 'Ask first', blocked: 'Blocked' } as const;
const reasonWords = {
  blocked: 'blocked', ask: 'not on the list yet', 'outside-hours': 'outside hours', 'no-time-left': 'play time used up', locked: 'laptop paused',
} as const;

const useWords = { homework: 'of homework', leisure: 'of play', always: 'on always-allowed sites' } as const;

export const isOn = (device: DeviceView, now: number): boolean => device.lastSeenAt !== null && now - Date.parse(device.lastSeenAt) < 2 * minute;
export const leftOf = (child: ChildView): number => Math.max(0, child.leisureAllowanceSeconds - child.leisureToday.seconds);
export const policyOf = (app: App, childId: string): Policy => {
  const policy = app.state.policies.get(childId);
  if (!policy) throw new Error('No rules loaded for this child');
  return policy;
};
export const childOf = (app: App, childId: string): ChildView => {
  const child = app.state.overview.children.find((c) => c.childId === childId);
  if (!child) throw new Error('No such child');
  return child;
};
const nameOf = (app: App, childId: string): string => policyOf(app, childId).childName;

export function homePage(app: App): HTMLElement[] {
  const { overview, unreachableSince } = app.state;
  const zone = [...app.state.policies.values()][0]?.timeZone ?? 'UTC';
  const silent = overview.children.flatMap((child) => child.devices
    .filter((d) => d.lastSeenAt === null || app.now() - Date.parse(d.lastSeenAt) > 3 * 1440 * minute).map((device) => ({ child, device })));
  const waiting = overview.openRequests.length + silent.length;
  return [
    h('header', { class: 'top' }, h('h1', { tabindex: -1 }, dayName(app.today())), unreachableSince
      ? h('p', { class: 'stale', role: 'alert' }, 'Cannot reach home. This is how things were at ' + clockTime(unreachableSince, zone) + '.')
      : h('p', {}, 'Up to date at ' + clockTime(app.now(), zone))),
    h('section', { class: waiting ? 'needs' : 'needs none', 'aria-labelledby': 'needs' },
      h('h2', { id: 'needs', tabindex: -1 }, waiting ? 'Needs you' : 'Nothing needs you'),
      overview.openRequests.map((asked) => requestCard(app, asked)),
      silent.map(({ child, device }) => h('article', {}, h('p', { class: 'ask' }, device.name + ' has not been in touch'),
        h('p', {}, device.lastSeenAt
          ? `Last heard from on ${dayName(device.lastSeenAt.slice(0, 10))}. It may just be switched off. If ${child.name} has been using it, look at it together.`
          : 'It has been set up but has never checked in.')))),
    h('section', { class: 'now', 'aria-labelledby': 'now' }, h('h2', { id: 'now' }, 'Now'),
      h('div', { class: 'pair' }, overview.children.map((child) => childCard(app, child)))),
    lookBack(app),
    h('section', { class: 'arrange', 'aria-labelledby': 'arrange' }, h('h2', { id: 'arrange' }, 'Arrangements'), h('ul', {},
      overview.children.map((child) => h('li', {}, h('a', { id: 'week-' + child.childId, href: '#week/' + child.childId }, child.name + '’s week', h('small', {}, `Today: ${describePlan(planFor(policyOf(app, child.childId), localNow(iso(app.now()), zone)))}`)))),
      h('li', {}, h('a', { id: 'sites', href: '#homework' }, 'Homework sites', h('small', {}, 'Open without using play time'))))),
  ];
}

function requestCard(app: App, { childId, request }: Asked): HTMLElement {
  const name = nameOf(app, childId);
  const id = 'ask-' + request.id;
  const asked = localNow(request.createdAt, policyOf(app, childId).timeZone);
  const when = h('small', {}, asked.time + (asked.localDate === app.today() ? '' : ' on ' + dayName(asked.localDate)));
  const said = h('p', { class: 'said' }, request.reason ? h('q', {}, request.reason) : null, ' ', when);
  const refuse = h('button', { id: id + '-no', onclick: () => declineSheet(app, childId, request) }, 'Not now');
  if (request.kind === 'time') {
    const { extendsTo } = timeGrants(policyOf(app, childId), app.now(), request.minutes, () => 'preview');
    const later = extendsTo === null ? '' : ` Saying yes opens play until ${clockTime(extendsTo, policyOf(app, childId).timeZone)}.`;
    return h('article', { 'aria-labelledby': id }, h('p', { class: 'ask', id }, `${name} would like ${request.minutes} more minutes`), said,
      h('p', { class: 'fact' }, playLine(app, childOf(app, childId)) + '.' + later),
      h('div', { class: 'actions' },
        h('button', { class: 'primary', id: id + '-yes', onclick: (e) => void direct(app, e, () => sendTime(app, childId, request.minutes, request.id)) }, `Give ${request.minutes} min`),
        h('button', { id: id + '-other', 'aria-label': `Give ${name} another amount`, onclick: () => giveTimeSheet(app, childId, request) }, 'Other'), refuse));
  }
  return h('article', { 'aria-labelledby': id }, h('p', { class: 'ask', id }, `${name} would like to open ${hostName(request.url)}`), said,
    h('p', { class: 'fact' }, h('a', { href: request.url, target: '_blank', rel: 'noopener noreferrer' }, 'Look at the page', h('span', { class: 'hidden' }, ' (opens a new tab)'))),
    h('div', { class: 'actions' },
      h('button', { class: 'primary', id: id + '-yes', onclick: () => allowSiteSheet(app, childId, request.url, request.id) }, 'Allow…'), refuse));
}

/** For buttons that act at once: no double taps, and failure is said out loud. */
async function direct(app: App, event: Event, run: () => Promise<void>): Promise<void> {
  const button = event.currentTarget as HTMLButtonElement;
  button.disabled = true;
  try { await run(); } catch (error) { button.disabled = false; app.say(explain(error)); }
}

export function playLine(app: App, child: ChildView): string {
  const policy = policyOf(app, child.childId);
  const { closes, opens } = hoursOf(policy, app.now(), 'leisureWindows');
  const left = leftOf(child);
  const clock = (ms: number): string => clockTime(ms, policy.timeZone).replace('00:00', 'midnight');
  if (child.leisureAllowanceSeconds === 0) return 'No play time today';
  if (left === 0) return 'Play time is used up for today';
  if (closes !== null) return `${duration(left)} of play left, until ${clock(closes)}`;
  if (opens !== null) return `${duration(left)} of play, from ${clock(opens)}`;
  return `Play hours are over, with ${duration(left)} not used`;
}

/** One sentence, and what is under it. Says "on a homework site", not "doing homework": that is all we know. */
function whatNow(policy: Policy, child: ChildView, now: number, locked: boolean, until: number | null): { doing: string; where: (Node | string)[] } {
  const on = child.devices.filter((d) => isOn(d, now));
  const { tab } = on.find((d) => d.tab) ?? { tab: null };
  if (on.length > 0) {
    const words = { homework: ' is on a homework site', leisure: ' is on a play site', always: ' is on an always-allowed site', ask: ' is at a stopped page', blocked: ' is at a stopped page' };
    return {
      doing: child.name + (locked ? ' is paused' + (until ? ' until ' + clockTime(until, policy.timeZone) : '') : tab ? words[categoryOf(policy, tab.url, now)] : '’s laptop is on'),
      where: tab ? [h('span', {}, tab.title || pageName(tab.url)), h('span', { class: 'host' }, hostName(tab.url))] : ['No web page to show'],
    };
  }
  const seen = Math.max(0, ...child.devices.map((d) => (d.lastSeenAt ? Date.parse(d.lastSeenAt) : 0)));
  if (child.devices.length === 0) return { doing: child.name + ' has no laptop set up yet', where: [] };
  const day = iso(seen).slice(0, 10);
  return {
    doing: child.name + (locked ? '’s laptop is off, and paused' : '’s laptop is off'),
    where: seen === 0 ? ['It has never checked in'] : [`Last seen ${day === iso(now).slice(0, 10) ? '' : 'on ' + dayName(day) + ' '}at ${clockTime(seen, policy.timeZone)}`],
  };
}

function pauseNote(app: App, policy: Policy, locked: boolean, on: boolean): string | null {
  const asked = app.state.pauses.get(policy.childId);
  if (asked?.asked === 'unpause') return on ? 'Ending the pause' : 'Pause will end when the laptop is next on';
  if (asked?.asked === 'pause' && !locked) return on ? 'Pausing now' : 'Will pause when the laptop is next on';
  if (locked) return 'Homework is stopped too';
  return null;
}

function childCard(app: App, child: ChildView): HTMLElement {
  const now = app.now();
  const key = child.childId;
  const policy = policyOf(app, key);
  const on = child.devices.some((d) => isOn(d, now));
  const locked = child.devices.length > 0 && child.devices.every((d) => d.locked);
  const pause = app.state.pauses.get(key);
  const { doing, where } = whatNow(policy, child, now, locked, pause?.until ?? null);
  const note = pauseNote(app, policy, locked, on);
  const pausing = locked || pause?.asked === 'pause';
  const { closes, opens } = hoursOf(policy, now, 'leisureWindows');
  const bar = h('span', {});
  bar.style.width = child.leisureAllowanceSeconds ? Math.round((leftOf(child) / child.leisureAllowanceSeconds) * 100) + '%' : '0';
  return h('article', { class: on ? 'child' : 'child off', 'aria-labelledby': 'name-' + key },
    h('h3', { id: 'name-' + key }, doing), note ? h('p', { class: 'note' }, note) : null,
    h('p', { class: 'where' }, where),
    child.devices.length > 1 ? h('ul', { class: 'devices' }, child.devices.map((d) => h('li', {}, `${d.name}: ${d.locked ? 'paused' : isOn(d, now) ? 'on' : 'off'}`))) : null,
    h('div', { class: 'play' }, h('p', {}, playLine(app, child)), closes ?? opens ? h('div', { class: 'meter', 'aria-hidden': 'true' }, bar) : null),
    h('div', { class: 'actions' },
      h('button', { id: 'give-' + key, 'aria-label': `Give time to ${child.name}`, onclick: () => giveTimeSheet(app, key) }, 'Give time'),
      child.devices.length === 0 ? null : pausing
        ? h('button', { id: 'pause-' + key, 'aria-label': `End pause for ${child.name}`, onclick: (e) => void direct(app, e, () => unpause(app, key)) }, 'End pause')
        : h('button', { id: 'pause-' + key, 'aria-label': `Pause ${child.name}’s laptop`, onclick: () => pauseSheet(app, key) }, 'Pause')));
}

function lookBack(app: App): HTMLElement {
  const { state } = app;
  const today = app.today();
  const date = state.pickedDate ?? today;
  const keep = Math.min(...[...state.policies.values()].map((p) => p.retentionDays));
  const move = (days: number) => (event: Event): void => void direct(app, event, async () => {
    const before = state.pickedDate;
    const next = addDays(date, days);
    Object.assign(app.state, { pickedDate: next >= today ? null : next, showAll: false });
    try { await app.refresh(); } catch (error) { app.state.pickedDate = before; throw error; }
  });
  const pick = (only: string | null) => (): void => { Object.assign(app.state, { only, showAll: false }); app.redraw(); };
  const days = state.days.filter((d) => state.only === null || d.childId === state.only);
  const items = newestFirst(days.flatMap(feedOf));
  const shown = state.showAll ? items : items.slice(0, 7);
  const label = date === today ? 'Today so far' : date === addDays(today, -1) ? 'Yesterday' : dayName(date);
  return h('section', { class: 'back', 'aria-labelledby': 'back' },
    h('div', { class: 'days' }, h('h2', { id: 'back', tabindex: -1 }, label),
      h('button', { id: 'day-before', 'aria-label': 'Day before', disabled: date <= addDays(today, 1 - keep), onclick: move(-1) }, '←'),
      h('button', { id: 'day-after', 'aria-label': 'Day after', disabled: date >= today, onclick: move(1) }, '→')),
    h('div', { class: 'who', role: 'group', 'aria-label': 'Whose day' },
      h('button', { id: 'only-all', 'aria-pressed': String(state.only === null), onclick: pick(null) }, 'All'),
      state.overview.children.map((c) => h('button', { id: 'only-' + c.childId, 'aria-pressed': String(state.only === c.childId), onclick: pick(c.childId) }, c.name))),
    h('dl', { class: 'totals' }, days.map((d) => h('div', {}, h('dt', {}, nameOf(app, d.childId)), h('dd', {},
      totalsOf(d))))),
    h('ol', { class: 'feed' }, shown.map((item) => feedRow(app, item))),
    items.length > shown.length ? h('button', { id: 'show-all', class: 'more', onclick: () => { app.state.showAll = true; app.redraw(); } }, `Show ${items.length - shown.length} more`) : null,
    h('p', { class: 'quiet' }, `The children can see this too. It is deleted after ${keep} days. Help sites such as Childline never appear here.`));
}

function totalsOf({ seconds }: DayView): (Node | string)[] {
  const parts = ([[seconds.homework, 'homework'], [seconds.leisure, 'play'], [seconds.always, 'other']] as const).filter(([s]) => s > 0);
  return parts.length ? parts.map(([s, word]) => h('span', {}, `${duration(s)} ${word}`)) : ['Nothing recorded'];
}

function feedRow(app: App, item: FeedItem): HTMLElement {
  const name = h('strong', {}, nameOf(app, item.childId));
  const time = h('time', {}, clockTime(item.from, policyOf(app, item.childId).timeZone));
  if (item.kind === 'stopped') {
    return h('li', { class: 'stopped' }, time, h('div', {}, h('p', {}, name, ' was stopped at ' + hostName(item.url)),
      h('p', { class: 'detail' }, [item.title, reasonWords[item.reason], item.times > 1 ? item.times + ' times' : ''].filter(Boolean).join(', ')),
      item.reason === 'ask' ? h('button', {
        class: 'link', id: 'add-' + item.id, 'aria-label': `Allow ${hostName(item.url)} for ${nameOf(app, item.childId)}`,
        onclick: () => allowSiteSheet(app, item.childId, item.url, null),
      }, 'Allow it…') : null));
  }
  const [first, ...rest] = item.pages;
  const line = (page: PageUse): HTMLElement => h('span', {}, page.title || page.name, h('small', {}, hostName(page.url)));
  return h('li', { class: item.category }, time, h('div', {},
    h('p', {}, name, ` ${duration(item.seconds)} ${useWords[item.category]}`),
    first ? h('p', { class: 'detail' }, line(first)) : null,
    rest.length ? h('details', { id: 'more-' + item.id }, h('summary', {}, `${rest.length} more ${rest.length === 1 ? 'page' : 'pages'}`),
      h('ul', {}, rest.map((page) => h('li', {}, line(page), h('small', {}, duration(page.seconds)))))) : null));
}
