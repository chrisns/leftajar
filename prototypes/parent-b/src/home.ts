import { type ChildRequest, type DayView, type Policy } from '@prototype/contract';
import { html, type Html } from './html.ts';
import { childNow, visits, type ChildNow } from './model.ts';
import { categoryWord, homeworkRules, hostOf } from './sites.ts';
import type { State } from './state.ts';
import { clockTime, duration, onToday, shortDate } from './time.ts';

export function home(state: State): Html {
  const { overview, now } = state;
  if (!overview) {
    return html`<main class="page"><p class="loading" role="status">${state.outOfTouch ? 'Cannot reach the home server. Trying again.' : 'Looking in on the laptops'}</p></main>`;
  }
  const people = overview.children.map((child) => {
    const policy = state.policies.get(child.childId)!;
    return { child: childNow(child, policy, now), policy, day: state.days.get(child.childId)! };
  });
  const zone = people[0]?.policy.timeZone ?? 'Europe/London';
  return html`
    <header class="top">
      <div>
        <h1 tabindex="-1">${clockTime(now, zone)}</h1>
        <p>${new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: zone }).format(new Date(now))}</p>
      </div>
      <button data-do="open-pause-all">Pause all</button>
    </header>
    <main class="page">
      ${state.outOfTouch && html`<p class="alarm" role="alert">Cannot reach the home server. This is how things were at ${clockTime(state.outOfTouch, zone)}. Laptops keep to their last rules.</p>`}
      ${overview.openRequests.map(({ childId, request }) => {
        const person = people.find((p) => p.child.id === childId);
        return person ? requestCard(request, person.child, person.policy, state) : html``;
      })}
      <div class="pair ${state.outOfTouch ? 'stale' : ''}">
        ${people.map((p) => childCard(p.child, p.policy, state))}
      </div>
      ${spine(people, now, zone)}
      <section class="rules" aria-labelledby="rules">
        <h2 id="rules">The rules</h2>
        <div class="pair">${people.map(({ child, policy }) => ruleLinks(child, policy))}</div>
      </section>
    </main>`;
}

function requestCard(request: ChildRequest, child: ChildNow, policy: Policy, state: State): Html {
  const busy = state.answering === request.id;
  const what = request.kind === 'time' ? `${request.minutes} more minutes` : hostOf(request.url);
  const minutesAgo = Math.max(0, Math.floor((Date.parse(state.now) - Date.parse(request.createdAt)) / 60_000));
  return html`
    <section class="request" data-key="${request.id}" aria-label="${child.name} is asking for ${what}">
      <p class="ask"><b>${child.name}</b> would like <b>${what}</b> <small>${minutesAgo < 1 ? 'just now' : minutesAgo + ' min ago'}</small></p>
      ${request.reason && html`<p class="reason">${request.reason}</p>`}
      <div class="answers ${request.kind}">
        ${request.kind === 'time'
          ? html`<button class="main" data-do="quick-time" data-id="${request.id}" ${off(busy)}>Give ${request.minutes} min</button>`
          : html`<button class="main" data-do="quick-site" data-id="${request.id}" data-category="homework" ${off(busy)}>Homework today</button>
                 <button data-do="quick-site" data-id="${request.id}" data-category="leisure" ${off(busy)}>Leisure today</button>`}
        <button class="quiet" data-do="open-answer" data-id="${request.id}" data-saying="yes" ${off(busy)}>Choose</button>
        <button class="quiet" data-do="open-answer" data-id="${request.id}" data-saying="no" ${off(busy)}>Say no</button>
      </div>
    </section>`;
}
export const off = (disabled: boolean): Html | null => (disabled ? html`disabled` : null);

function childCard(child: ChildNow, policy: Policy, state: State): Html {
  const { presence } = child;
  const zone = policy.timeZone;
  const waiting = state.waiting.get(child.id);
  const share = child.allowance ? Math.min(100, Math.round((child.left / child.allowance) * 100)) : 0;
  const paused = presence.kind === 'paused';
  return html`
    <section class="card is-${presence.kind}" data-key="${child.id}" aria-labelledby="name-${child.id}">
      <h2 id="name-${child.id}">${child.name}</h2>
      <div class="now">${presenceLines(child, zone)}</div>
      <div class="left">
        <p><strong>${duration(child.left)}</strong> <span>leisure left of ${duration(child.allowance)}</span></p>
        <div class="meter" aria-hidden="true"><i style="width:${share}%"></i></div>
        <p class="hours">${hoursLine(child, zone)}<br>${child.homework}</p>
      ${waiting ? html`<p class="waiting" role="status">${waiting === 'pause' ? 'Pause' : 'Unpause'} sent. ${presence.kind === 'silent' ? 'The laptop will do it if it comes back in the next 12 hours.' : 'Waiting for the laptop.'}</p>`
        : child.behind.length > 0 && html`<p class="waiting">Latest change has not reached the laptop yet.</p>`}
      </div>
      <div class="acts">
        <button class="main" data-do="open-time" data-child="${child.id}" aria-label="Give ${child.name} time">Give time</button>
        ${paused || waiting === 'pause'
          ? html`<button data-key="unpause" data-do="unpause" data-child="${child.id}" aria-label="Unpause ${child.name}">Unpause</button>`
          : html`<button data-key="pause" data-do="open-pause" data-child="${child.id}" aria-label="Pause ${child.name}">Pause</button>`}      </div>
    </section>`;
}

/** Changed least often, so furthest down. Still one tap. */
function ruleLinks(child: ChildNow, policy: Policy): Html {
  const school = policy.plans[policy.week.mon]!;
  return html`<div class="links" data-key="rules-${child.id}">
    <h3>${child.name}</h3>
    <button data-do="open-week" data-child="${child.id}" aria-label="${child.name}, school week">School week <small>${duration(school.leisureMinutes * 60)} leisure a day</small></button>
    <button data-do="open-sites" data-child="${child.id}" aria-label="${child.name}, homework sites">Homework sites <small>${homeworkRules(policy).length} on the list</small></button>
  </div>`;
}

/** A long address wraps after a dot, not in the middle of a word. */
const breakable = (host: string): Html => html`${host.split('.').map((part, i) => html`${i > 0 && html`.<wbr>`}${part}`)}`;

function presenceLines(child: ChildNow, zone: string): Html {
  const { presence } = child;
  if (presence.kind === 'on') {
    return html`<p class="state"><i class="dot ${presence.category}"></i>${categoryWord[presence.category]}</p>
      <p class="site">${breakable(hostOf(presence.tab.url))}</p><p class="title">${presence.tab.title}</p>`;
  }
  if (presence.kind === 'paused') return html`<p class="state"><i class="dot paused"></i>Paused</p><p class="title">Only help sites open</p>`;
  if (presence.kind === 'quiet') return html`<p class="state"><i class="dot quiet"></i>Connected</p><p class="title">No site to show</p>`;
  return html`<p class="state"><i class="dot silent"></i>Not connected</p>
    <p class="title">${presence.since ? 'Last seen ' + clockTime(presence.since, zone) : 'Never connected'}. Asleep or off, or no longer supervised.</p>`;
}

function hoursLine(child: ChildNow, zone: string): string {
  if (child.hours.open) return 'Leisure until ' + clockTime(child.hours.until, zone).replace('00:00', 'midnight');
  return child.hours.opensAt ? 'Leisure opens at ' + clockTime(child.hours.opensAt, zone) : 'Leisure closed for today';
}

type Person = { child: ChildNow; policy: Policy; day: DayView };
/** Both days back from now, one either side of a shared clock. Same left and right as the cards above. */
function spine(people: Person[], now: string, zone: string): Html {
  const end = Date.parse(now);
  const first = Math.min(...people.flatMap(({ day }) => day.spans.map((s) => Date.parse(s.startedAt))), end - 3 * 3_600_000);
  const start = Math.max(onToday(now, '00:00', zone), Math.floor(first / 3_600_000) * 3_600_000);
  const place = (ms: number): number => ((end - ms) / (end - start)) * 100;
  const hours: number[] = [];
  for (let t = Math.floor(end / 3_600_000) * 3_600_000; t >= start; t -= 3_600_000) hours.push(t);
  return html`
    <section class="so-far" aria-labelledby="so-far">
      <h2 id="so-far">Today, back from now</h2>
      <p class="key"><span><i class="dot homework"></i>Homework</span><span><i class="dot leisure"></i>Leisure</span><span><i class="dot always"></i>Always allowed</span><span><i class="stop"></i>Stopped</span></p>
      <div class="pair totals-pair">${people.map(({ child, day }) => html`<div data-key="total-${child.id}">
        <div class="heads"><h3>${child.name}</h3><button class="link" data-do="open-day" data-child="${child.id}" aria-label="${child.name}, today so far">Full list</button></div>
        <p>${duration(day.seconds.homework)} homework<br>${duration(day.seconds.leisure)} leisure</p></div>`)}</div>
      <div class="spine" style="height:${Math.round(((end - start) / 3_600_000) * 46)}px">
        ${people.map(({ child, day }) => html`
          <div class="side" data-key="side-${child.id}" data-do="open-day" data-child="${child.id}" aria-hidden="true">
            ${visits(day).map((v) => {
              const size = ((v.to - v.from) / (end - start)) * 100;
              return html`<span class="visit ${v.category}" data-key="${v.key}" title="${v.host}, ${clockTime(v.from, zone)} to ${clockTime(v.to, zone)}" style="top:${place(v.to)}%;height:${size}%"><b>${v.to - v.from > 19 * 60_000 && v.host}</b></span>`;
            })}
            ${stopsTogether(day).map((s) => html`<i class="stop" data-key="${s.key}" title="${s.hosts} stopped" style="top:${place(s.at)}%">${s.count > 1 && s.count}</i>`)}
          </div>`)}
        <ol class="clock" aria-hidden="true">${hours.map((h) => html`<li style="top:${place(h)}%">${clockTime(h, zone).slice(0, 2)}</li>`)}</ol>
      </div>
    </section>`;
}

/** Tries within ten minutes share one marker, or they would sit on top of each other. */
function stopsTogether(day: DayView): { key: string; at: number; count: number; hosts: string }[] {
  const out: { key: string; at: number; count: number; hosts: string }[] = [];
  for (const b of [...day.blocked].sort((x, y) => Date.parse(x.at) - Date.parse(y.at))) {
    const at = Date.parse(b.at);
    const last = out.at(-1);
    const host = hostOf(b.tab.url);
    if (!last || at - last.at > 600_000) out.push({ key: b.id, at, count: 1, hosts: host });
    else { last.count++; if (!last.hosts.includes(host)) last.hosts += ', ' + host; }
  }
  return out;
}

export const planLabel = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1).replaceAll('-', ' ');
export const specialDay = (policy: Policy, localDate: string): { label: string; until: string } | null => {
  const entry = policy.calendar.find((c) => c.from <= localDate && localDate <= c.to);
  return entry ? { label: entry.label, until: shortDate(entry.to) } : null;
};
