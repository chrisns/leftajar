import { localNow, type Category, type ChildRequest, type DayView, type Policy } from '@prototype/contract';
import { html, type Html } from './html.ts';
import { pauseWaitsDays } from './actions.ts';
import { childNow, describeGrants, pauseEnd, timeGrants, visits, type ChildNow } from './model.ts';
import { planNameOn, sayDays } from './plan.ts';
import { homeworkWarning, hostOf, readTypedSite, sharedHomework, startsWithPart } from './sites.ts';
import type { State } from './state.ts';
import { clockTime, duration, onToday, sayDay } from './time.ts';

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
        return person ? safeCard(request, person.child, person.policy, state) : html``;
      })}
      ${people.flatMap(({ child, policy }) => child.lost.map((laptop) => lostCard(laptop, child, policy, now)))}
      <div class="pair ${state.outOfTouch ? 'stale' : ''}">
        ${people.map((p) => childCard(p.child, p.policy, now))}
      </div>
      ${spine(people, now, zone)}
      <section class="rules" aria-labelledby="rules">
        <h2 id="rules">The rules</h2>
        <div class="pair">${people.map(({ child, policy }) => hoursLink(child, policy, now))}</div>
        <div class="links shared"><button data-do="open-sites" aria-label="Homework sites">Homework sites <small>${sharedHomework(people.map((p) => p.policy)).length} on the list. They never use free time.</small></button>
          ${state.canSignOut && html`<button data-do="sign-out">Sign out</button>`}</div>
      </section>
    </main>`;
}

/** Questions come from laptops, so one may hold something nobody expected. It must not take the rest of the page with it. */
function safeCard(request: ChildRequest, child: ChildNow, policy: Policy, state: State): Html {
  try { return requestCard(request, child, policy, state); } catch (error) {
    console.error(error);
    return html`
      <section class="request" data-key="${request.id}" aria-label="A question from ${child.name}">
        <p class="ask"><b>${child.name}</b> has asked something this page cannot show.</p>
        <p class="fact">Talk to ${child.name} about it, then clear it here.</p>
        <div class="answers"><button class="quiet" data-do="refuse" data-id="${request.id}" ${off(state.answering === request.id)}>Say no</button></div>
      </section>`;
  }
}
function requestCard(request: ChildRequest, child: ChildNow, policy: Policy, state: State): Html {
  const busy = state.answering === request.id;
  const what = request.kind === 'time' ? `${request.minutes} more minutes` : hostOf(request.url);
  const paused = child.pause !== null && child.pause.doing !== 'unpausing';
  const ends = pauseEnd(child.pause);
  // More time is no use during a pause without an end, so that takes a second question: end the pause too?
  const needsUnpause = request.kind === 'time' && paused && ends === null;
  return html`
    <section class="request" data-key="${request.id}" aria-label="${child.name} is asking for ${what}">
      <p class="ask"><b>${child.name}</b> would like <b>${what}</b> <small>${asked(request.createdAt, state.now, policy.timeZone)}</small></p>
      ${request.reason && html`<p class="reason">${request.reason}</p>`}
      ${request.kind === 'time'
        ? html`<p class="fact">${needsUnpause ? 'The laptop is paused until you unpause it.'
          : html`${paused && `The laptop is paused until ${clockTime(ends!, policy.timeZone)}. `}${describeGrants(child, policy, timeGrants(policy, state.now, child.left - child.over, request.minutes, ends), ends)}`}</p>`
        : html`<p class="fact"><a class="link" href="${request.url}" target="_blank" rel="noopener noreferrer">Look at the page<span class="hidden"> (opens a new tab)</span></a>${closedNow(child).map((line) => ' ' + line).join('')}</p>`}
      <div class="answers ${request.kind}">
        ${request.kind === 'time'
          ? needsUnpause ? html`<button class="main" data-do="open-answer" data-id="${request.id}" data-saying="yes" ${off(busy)}>Give time</button>`
          : html`<button class="main" data-do="quick-time" data-id="${request.id}" ${off(busy)}>Give ${request.minutes} min</button>`
          : takesCare(request.url, policy)
            ? html`<button class="main wide" data-do="open-answer" data-id="${request.id}" data-saying="yes" ${off(busy)}>Allow</button>`
          : html`<button class="main" data-do="quick-site" data-id="${request.id}" data-category="homework" ${off(busy)}>Homework today</button>
                 <button data-do="quick-site" data-id="${request.id}" data-category="leisure" ${off(busy)}>Free time today</button>`}
        ${(request.kind === 'time' ? !needsUnpause : !takesCare(request.url, policy)) && html`<button class="quiet" data-do="open-answer" data-id="${request.id}" data-saying="yes" ${off(busy)}>Choose</button>`}
        <button class="quiet" data-do="open-answer" data-id="${request.id}" data-saying="no" ${off(busy)}>Say no</button>
      </div>
    </section>`;
}
/** What a yes would not open yet, said before the button is pressed. */
const closedNow = (child: ChildNow): string[] => [
  ...(/^Homework (opens|closed)/.test(child.homework) ? [child.homework + '.'] : []),
  ...(!child.hours.open ? [child.hours.opensAt ? 'Free time is closed now.' : 'Free time closed for today.'] : child.left === 0 ? ['No free time left today.'] : []),
];
/** Too much hangs on one tap for a site like YouTube. */
function takesCare(url: string, policy: Policy): boolean {
  const site = readTypedSite(url);
  return !site.ok || homeworkWarning(startsWithPart(policy, site) && site.part ? site.part : site.whole) !== null;
}
function asked(at: string, now: string, zone: string): string {
  const minutes = Math.max(0, Math.floor((Date.parse(now) - Date.parse(at)) / 60_000));
  if (minutes < 60) return minutes < 1 ? 'just now' : minutes + ' min ago';
  const [then, today] = [localNow(at, zone), localNow(now, zone)];
  return then.localDate === today.localDate ? 'at ' + then.time : `${sayDay(then.localDate, today.localDate)} at ${then.time}`;
}

/** Silence for days is the main sign that a laptop is no longer looked after. It is not proof, so it says so. */
function lostCard(laptop: ChildNow['lost'][number], child: ChildNow, policy: Policy, now: string): Html {
  const day = laptop.since && sayDay(localNow(laptop.since, policy.timeZone).localDate, localNow(now, policy.timeZone).localDate);
  return html`<section class="lost" data-key="lost-${child.id}-${laptop.name}">
    <p><b>${laptop.name}</b> ${day ? 'has not been in touch since ' + day : 'was set up but has never been in touch'}.</p>
    <p class="aside">It may just be switched off. If ${child.name} has been using it, look at it together.</p></section>`;
}
export const off = (disabled: boolean): Html | null => (disabled ? html`disabled` : null);

function childCard(child: ChildNow, policy: Policy, now: string): Html {
  const { presence } = child;
  const zone = policy.timeZone;
  const { pause } = child;
  const share = child.allowance ? Math.min(100, Math.round((child.left / child.allowance) * 100)) : 0;
  const pausing = pause !== null && pause.doing !== 'unpausing';
  return html`
    <section class="card is-${presence.kind}" data-key="${child.id}" aria-labelledby="name-${child.id}">
      <h2 id="name-${child.id}">${child.name}</h2>
      <div class="now">${presenceLines(child, zone)}</div>
      <div class="left">
        <p><strong>${duration(child.left)}</strong> <span>free time left of ${duration(child.allowance)}</span></p>
        <div class="meter" aria-hidden="true"><i style="width:${share}%"></i></div>
        <p class="hours">${hoursLine(child, zone)}<br>${child.homework}</p>
      ${pause && pause.doing !== 'paused' ? html`<p class="waiting" role="status">${pause.doing === 'pausing' ? 'Pause' : 'Unpause'} sent. ${presence.kind !== 'silent' ? 'Waiting for the laptop.'
        : `The laptop will do it if it comes back ${pause.until ? 'before ' + clockTime(pause.until, zone) : `in the next ${pauseWaitsDays} days`}.`}</p>`
        : child.behind.length > 0 && html`<p class="waiting">Latest change has not reached the laptop yet.</p>`}
      ${child.waitingFor.map((d) => html`<p class="waiting">${d.name}, last seen ${asked(d.since, now, zone)}, has not had the latest change. It will if it comes back.</p>`)}
      </div>
      <div class="acts">
        <button class="main" data-do="open-time" data-child="${child.id}" aria-label="Give ${child.name} time">Give time</button>
        ${pausing
          ? html`<button data-key="unpause" data-do="unpause" data-child="${child.id}" aria-label="Unpause ${child.name}">Unpause</button>`
          : html`<button data-key="pause" data-do="open-pause" data-child="${child.id}" aria-label="Pause ${child.name}">Pause</button>`}      </div>
    </section>`;
}

/** Changed least often, so furthest down. Still one tap. */
function hoursLink(child: ChildNow, policy: Policy, now: string): Html {
  const plan = planNameOn(policy, localNow(now, policy.timeZone).localDate);
  return html`<div class="links" data-key="rules-${child.id}">
    <h3>${child.name}</h3>
    <button data-do="open-week" data-child="${child.id}" aria-label="${child.name}, hours and time">Hours and time <small>${duration(policy.plans[plan]!.leisureMinutes * 60)} of free time today (${sayDays(policy, plan)})</small></button>
    <button data-do="open-laptop" data-child="${child.id}" aria-label="Add a laptop for ${child.name}">Add a laptop</button>
  </div>`;
}

/** All we know is where they are, not what they are doing. */
const whereWords: Record<Category, string> = {
  homework: 'On a homework site', leisure: 'On a free time site', always: 'On an always allowed site', ask: 'At a stopped page', blocked: 'At a stopped page',
};

/** A long address wraps after a dot, not in the middle of a word. */
const breakable = (host: string): Html => html`${host.split('.').map((part, i) => html`${i > 0 && html`.<wbr>`}${part}`)}`;

function presenceLines(child: ChildNow, zone: string): Html {
  const { presence } = child;
  if (presence.kind === 'on') {
    return html`<p class="state"><i class="dot ${presence.category}"></i>${whereWords[presence.category]}</p>
      <p class="site">${breakable(hostOf(presence.tab.url))}</p><p class="title">${presence.tab.title}</p>`;
  }
  if (presence.kind === 'paused') return html`<p class="state"><i class="dot paused"></i>Paused${child.pause?.until && ' until ' + clockTime(child.pause.until, zone)}</p><p class="title">Only help sites open</p>`;
  if (presence.kind === 'quiet') return html`<p class="state"><i class="dot quiet"></i>Connected</p><p class="title">No site to show</p>`;
  return html`<p class="state"><i class="dot silent"></i>Not connected</p>
    <p class="title">${presence.since ? 'Last seen ' + clockTime(presence.since, zone) : 'Never connected'}. Asleep or off, or no longer supervised.</p>`;
}

function hoursLine(child: ChildNow, zone: string): string {
  if (child.hours.open) return 'Free time until ' + clockTime(child.hours.until, zone).replace('00:00', 'midnight');
  return child.hours.opensAt ? 'Free time opens at ' + clockTime(child.hours.opensAt, zone) : 'Free time closed for today';
}

type Person = { child: ChildNow; policy: Policy; day: DayView };
/** Each day back from now, either side of a shared clock. Same left and right as the cards above. */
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
      <p class="key"><span><i class="dot homework"></i>Homework</span><span><i class="dot leisure"></i>Free time</span><span><i class="dot always"></i>Always allowed</span><span><i class="stop"></i>Stopped</span></p>
      <div class="pair totals-pair">${people.map(({ child, day }) => html`<div data-key="total-${child.id}">
        <div class="heads"><h3>${child.name}</h3><button class="link" data-do="open-day" data-child="${child.id}" aria-label="${child.name}, today so far">Full list</button></div>
        <p>${duration(day.seconds.homework)} homework<br>${duration(day.seconds.leisure)} free time</p></div>`)}</div>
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
