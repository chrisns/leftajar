import { localNow, type DayPlan, type Policy, type SiteMatch } from '@prototype/contract';
import { off } from './home.ts';
import { html, type Html } from './html.ts';
import { childNow, describeGrants, pauseEnd, timeGrants, visits, type ChildNow } from './model.ts';
import { isOneDay, namedPlans, planInScope, planNameOn, planTitle, specialDay } from './plan.ts';
import { categoryOf, categoryWord, homeworkWarning, hostOf, inWords, isHelpSite, readTypedSite, ruleFor, sharedHomework, siteName, siteNotes, withoutHomework } from './sites.ts';
import type { AnswerSheet, DaySheet, LaptopSheet, PauseSheet, Sheet, SitesSheet, State, TimeSheet, WeekSheet } from './state.ts';
import { addDays, clockTime, dayName, duration, sayDay } from './time.ts';

type Family = { child: ChildNow; policy: Policy }[];

export function sheetView(state: State): Html {
  const { sheet, overview } = state;
  if (!sheet || !overview) return html``;
  const family = overview.children.map((c) => ({ policy: state.policies.get(c.childId)!, child: childNow(c, state.policies.get(c.childId)!, state.now) }));
  const { heading, body, action } = content(sheet, state, family);
  return html`
    <form class="sheet" method="dialog" data-key="${sheet.kind + ('childId' in sheet ? sheet.childId : '')}" novalidate>
      <header><h2 id="sheet-title" tabindex="-1" autofocus>${heading}</h2><button type="button" class="close" data-do="close" aria-label="Close">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
      <div class="body">${body}</div>
      ${(action || sheet.error) && html`<footer>${sheet.error && html`<p class="alarm" role="alert">${sheet.error}</p>`}
        ${action && html`<button class="main big" type="submit" ${off(sheet.busy)}>${sheet.busy ? 'Sending' : action}</button>`}</footer>`}
    </form>`;
}

type Content = { heading: string; body: Html; action: string | null };
function content(sheet: Sheet, state: State, family: Family): Content {
  if (sheet.kind === 'pause') return pause(sheet, family);
  if (sheet.kind === 'sites') return sites(sheet, family, state.now);
  const me = family.find((f) => f.child.id === sheet.childId)!;
  switch (sheet.kind) {
    case 'time': return time(sheet, state, me);
    case 'answer': return answer(sheet, state, me);
    case 'laptop': return laptop(sheet, me);
    case 'day': return day(sheet, state, me);
    case 'week': return week(sheet, state, me);
  }
}

/** Real radio buttons, so arrow keys and screen readers work without help. */
function choices(name: string, legend: string, picked: string, options: [value: string, label: string][]): Html {
  return html`<fieldset class="choices"><legend>${legend}</legend><div>${options.map(([value, label]) => html`
    <label><input type="radio" name="${name}" value="${value}" ${value === picked && html`checked`}><span>${label}</span></label>`)}</div></fieldset>`;
}
const tick = (name: string, on: boolean, label: string): Html =>
  html`<label class="tick"><input type="checkbox" name="${name}" ${on && html`checked`}><span>${label}</span></label>`;
function laptop({ code }: LaptopSheet, { child, policy }: Family[number]): Content {
  return {
    heading: `Add a laptop for ${child.name}`,
    body: code
      ? html`<p>On the laptop, press the Leftajar button in Chrome and type this code.</p><p class="code">${code.code}</p>
          <p class="aside">It works once, for ${child.name} only, until ${clockTime(code.expiresAt, policy.timeZone)}.</p>`
      : html`<p>You get a code to type on the laptop. Do it together: ${child.name} should know what is watched and why.</p>`,
    action: code ? null : 'Get a code',
  };
}
const whoTicks = (legend: string, picked: string[], family: Family): Html => html`
  <fieldset class="who"><legend>${legend}</legend>${family.map(({ child }) => html`
    <label class="tick"><input type="checkbox" name="who" value="${child.id}" ${picked.includes(child.id) && html`checked`}><span>${child.name}</span></label>`)}</fieldset>`;
const noteField = (label: string, value: string): Html => html`<label class="field"><span>${label} (optional)</span>
  <input name="note" maxlength="300" autocomplete="off" value="${value}"></label>`;
const minuteChoices = (extra: number[] = []): [string, string][] =>
  [...new Set([5, 10, 15, 30, 45, 60, ...extra])].sort((a, b) => a - b).map((n) => [String(n), n === 60 ? '1 hour' : n + ' min']);

/** What so many minutes would do, and the question about a pause that would swallow them. */
function moreTime(sheet: TimeSheet | AnswerSheet, state: State, { child, policy }: Family[number]): Html {
  const paused = child.pause !== null && child.pause.doing !== 'unpausing';
  const from = paused && sheet.unpause ? null : pauseEnd(child.pause);
  return html`<p class="result" role="status">${describeGrants(child, policy, timeGrants(policy, state.now, child.left - child.over, sheet.minutes, from), from)}${
    paused && !sheet.unpause && (from === null ? ' The clock runs during the pause, so some of this may be lost.' : ` It starts when the pause ends, at ${clockTime(from, policy.timeZone)}.`)}</p>
    ${paused && tick('unpause', sheet.unpause, `${child.name} is paused. End the pause as well.`)}`;
}
function time(sheet: TimeSheet, state: State, me: Family[number]): Content {
  const { child } = me;
  return {
    heading: `Give ${child.name} time`,
    body: html`
      ${choices('minutes', 'How much more free time today?', String(sheet.minutes), minuteChoices())}
      ${moreTime(sheet, state, me)}
      <p class="aside">Homework never uses this time.</p>`,
    action: `Give ${sheet.minutes === 60 ? '1 hour' : sheet.minutes + ' min'}`,
  };
}

function pause(sheet: PauseSheet, family: Family): Content {
  const chosen = family.filter((f) => sheet.childIds.includes(f.child.id)).map((f) => f.child.name);
  return {
    heading: 'Pause laptops',
    body: html`
      ${whoTicks('Who?', sheet.childIds, family)}
      ${choices('until', 'For how long?', String(sheet.minutes ?? 'open'), [['15', '15 min'], ['30', '30 min'], ['60', '1 hour'], ['open', 'Until I unpause']])}
      ${noteField('Tell them why', sheet.note)}
      <p class="result">Everything stops, homework too. Help sites such as Childline stay open. The laptop tells the child it was paused, with your note.</p>`,
    action: chosen.length === 0 ? 'Choose who to pause' : 'Pause ' + chosen.join(' and '),
  };
}

const readyMade = ['Dinner is nearly ready', 'Homework first, then ask again', 'Let’s talk about it'];
function answer(sheet: AnswerSheet, state: State, { child, policy }: Family[number]): Content {
  const { request } = sheet;
  const no = sheet.saying === 'no';
  const what = request?.kind === 'time' ? `${request.minutes} more minutes` : hostOf(sheet.url!);
  return {
    heading: request ? `${child.name}: ${what}` : `Allow ${what} for ${child.name}`,
    body: html`
      ${request?.reason && html`<p class="reason">${request.reason}</p>`}
      ${request && choices('saying', 'Your answer', sheet.saying, [['yes', 'Yes'], ['no', 'Not this time']])}
      ${!no && (request?.kind === 'time'
        ? html`${choices('minutes', 'How long?', String(sheet.minutes), minuteChoices([request.minutes]))}
            ${moreTime(sheet, state, { child, policy })}`
        : siteAnswer(sheet, sheet.url!, child, policy, state.now))}
      ${request && html`<div>${noteField(no ? 'Tell them why' : 'Add a note', sheet.note)}
        ${no && html`<div class="ready">${readyMade.map((text) => html`<button type="button" class="quiet" data-do="say" data-text="${text}">${text}</button>`)}</div>`}</div>`}`,
    action: no ? 'Say not this time' : request?.kind === 'time' ? `Give ${sheet.minutes} min` : 'Allow it',
  };
}
function siteAnswer(sheet: AnswerSheet, url: string, child: ChildNow, policy: Policy, now: string): Html {
  const typed = readTypedSite(url);
  if (!typed.ok) return html`<p class="alarm">${typed.problem}</p>`;
  const { category, lasting } = sheet;
  const match = sheet.part && typed.part ? typed.part : typed.whole;
  return html`
    ${choices('category', 'It counts as', category, [['homework', 'Homework'], ['leisure', 'Free time'], ['always', 'Always allowed']])}
    ${choices('lasting', 'For how long?', lasting, [['hour', '1 hour'], ['today', 'Today'], ['always', 'From now on']])}
    ${typed.part && scope(sheet.part, typed.whole, typed.part)}
    <p class="result">${category === 'leisure'
      ? child.hours.open && child.left > 0 ? `Uses free time. ${child.name} has ${duration(child.left)} left.` : `Uses free time, and ${child.name} cannot use any right now. Give time as well.`
      : category === 'homework' ? `Never uses free time. ${child.homework}.` : 'Opens at any hour. Never uses free time.'}</p>
    ${notes(siteNotes(policy, match, category, lasting === 'always', now))}`;
}
const notes = (lines: string[]): Html | null => (lines.length === 0 ? null : html`<div class="note">${lines.map((line) => html`<p>${line}</p>`)}</div>`);
const scope = (part: boolean, whole: SiteMatch, piece: SiteMatch): Html =>
  choices('part', 'How much of the site?', part ? 'part' : 'whole', [['whole', 'All of ' + siteName(whole)], ['part', 'Only ' + siteName(piece)]]);

function day(sheet: DaySheet, state: State, { child, policy }: Family[number]): Content {
  const zone = policy.timeZone;
  const today = localNow(state.now, zone).localDate;
  const view = sheet.localDate === today ? state.days.get(sheet.childId)! : sheet.view;
  // The oldest day is only partly there: what arrived first has gone already.
  const oldest = addDays(today, 1 - policy.retentionDays);
  const heading = `${child.name}, ${sheet.localDate === today ? 'today so far' : sayDay(sheet.localDate, today).replace('Yesterday', 'yesterday')}`;
  const turn = html`<div class="turn">
    <button type="button" class="quiet" data-do="move-day" data-days="-1" ${off(sheet.localDate <= oldest)}>Day before</button>
    <button type="button" class="quiet" data-do="move-day" data-days="1" ${off(sheet.localDate >= today)}>Day after</button></div>`;
  if (!view) return { heading, body: html`${turn}${!sheet.error && html`<p role="status">Fetching that day</p>`}`, action: null };
  type Row = { at: number; key: string; line: Html };
  /** One button for each site, on its latest visit. */
  const firstOf = new Map(visits(view).reverse().map((v) => [v.host, v.key]));
  const seen: Row[] = visits(view).map((v) => ({ at: v.to, key: v.key, line: html`
    <time>${clockTime(v.from, zone)}</time><div><p><i class="dot ${v.category}"></i><b>${v.host}</b></p><p class="title">${duration(v.seconds)}, ${v.title}</p></div>
    ${v.category === 'leisure' && firstOf.get(v.host) === v.key && (homeworkWarning({ domain: v.host, path: null })
      ? html`<button type="button" class="quiet" data-do="open-allow" data-child="${child.id}" data-url="https://${v.host}/" aria-label="Count ${v.host} as homework for a while">Count as homework…</button>`
      : html`<button type="button" class="quiet" data-do="make-homework" data-site="${v.host}" aria-label="Make ${v.host} homework">Make homework</button>`)}` }));
  const stops: Row[] = [];
  /** One "Allow it" for each page, beside its latest stop. */
  const latest = new Map([...view.blocked].sort((x, y) => Date.parse(x.at) - Date.parse(y.at)).map((b) => [b.tab.url, b.id]));
  for (const b of [...view.blocked].sort((x, y) => Date.parse(x.at) - Date.parse(y.at))) {
    const last = stops.at(-1);
    const same = last?.key.startsWith(b.tab.url + b.reason);
    const times = same ? Number(last!.key.split('#')[1]) + 1 : 1;
    if (same) stops.pop();
    const refused = b.reason === 'ask' || b.reason === 'blocked';
    const allowedNow = refused && !['ask', 'blocked'].includes(categoryOf(policy, b.tab.url, state.now));
    const canAllow = refused && !allowedNow && latest.get(b.tab.url) === b.id;
    stops.push({ at: Date.parse(b.at), key: `${b.tab.url + b.reason}#${times}`, line: html`
      <time>${clockTime(b.at, zone)}</time><div><p><i class="stop"></i><b>${hostOf(b.tab.url)}</b> stopped${times > 1 && `, ${times} tries`}</p>
      <p class="title">${why[b.reason]}${allowedNow && ' You have allowed it since.'}</p></div>
      ${canAllow && html`<button type="button" class="quiet" data-do="open-allow" data-child="${child.id}" data-url="${b.tab.url}" aria-label="Allow ${hostOf(b.tab.url)}">Allow it…</button>`}` });
  }
  const rows = [...seen, ...stops].sort((a, b) => b.at - a.at);
  return {
    heading,
    body: html`
      ${turn}
      <dl class="totals">
        <div><dt><i class="dot homework"></i>Homework</dt><dd>${duration(view.seconds.homework)}</dd></div>
        <div><dt><i class="dot leisure"></i>Free time</dt><dd>${duration(view.seconds.leisure)}</dd></div>
        <div><dt><i class="dot always"></i>Always allowed</dt><dd>${duration(view.seconds.always)}</dd></div>
      </dl>
      ${rows.length ? html`<ol class="log">${rows.map((r) => html`<li data-key="${r.key}">${r.line}</li>`)}</ol>` : html`<p>Nothing recorded.</p>`}
      <p class="aside">${child.name} can see this list too. Visits to help sites are never recorded, so they cannot appear here. Kept for ${policy.retentionDays} days.</p>`,
    action: null,
  };
}
const why = {
  blocked: 'It is on the blocked list.', ask: 'It needs a yes from a parent.', 'outside-hours': 'Outside its hours.',
  'no-time-left': 'Free time had run out.', locked: 'The laptop was paused.',
};

const weekdayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
function week(sheet: WeekSheet, state: State, { child }: Family[number]): Content {
  const { base, plan, scope, movedDays } = sheet;
  const today = localNow(state.now, base.timeZone);
  const inForce = planNameOn(base, today.localDate);
  const old = planInScope(base, scope)!;
  // A day changed by itself may sit inside a holiday, which then goes on.
  const ownToday = isOneDay(inForce);
  const from = ownToday ? addDays(today.localDate, 1) : today.localDate;
  const special = specialDay(base, from);
  const later = special && !(scope.kind === 'plan' && scope.name === planNameOn(base, from));
  const anyTime = plan.homeworkWindows.length === 1 && plan.homeworkWindows[0]!.from === '00:00' && plan.homeworkWindows[0]!.to === '24:00';
  const label = (name: string): string => planTitle(base, name);
  return {
    heading: `${child.name}'s hours and time`,
    body: html`
      ${choices('scope', 'Which days?', scope.kind === 'plan' ? 'plan:' + scope.name : scope.kind, [
        ['date', 'Just today'], ...namedPlans(base).map((name): [string, string] => ['plan:' + name, label(name)]), ['weekday', 'One day of the week']])}
      ${scope.kind === 'weekday' && html`<fieldset class="days"><legend>Which one?</legend><div>${weekdayKeys.map((d) => html`
        <label><input type="radio" name="only-day" value="${d}" ${scope.day === d && html`checked`} aria-label="Only ${dayName(d)}s"><span>${dayName(d).slice(0, 2)}</span></label>`)}</div>
        <p class="aside">Every ${dayName(scope.day)} gets its own hours. The other days stay as they are.</p></fieldset>`}
      ${scope.kind !== 'date' && (ownToday || later) && html`<p class="note">${ownToday && 'Today has its own hours. '}${later && `${ownToday ? 'Then it' : 'Today'} follows "${special.label}", until ${special.until}. `}What you change here applies after that.</p>`}
      ${scope.kind === 'plan' && Object.values(base.week).includes(scope.name) && html`<fieldset class="days"><legend>Used on</legend><div>${weekdayKeys.map((d) => {
        const mine = base.week[d] === scope.name || movedDays.includes(d);
        return html`<label><input type="checkbox" name="day" value="${d}" ${mine && html`checked`} ${off(base.week[d] === scope.name)} aria-label="${dayName(d)}"><span>${dayName(d).slice(0, 2)}</span></label>`;
      })}</div><p class="aside">Tap a day to move it to this plan.</p></fieldset>`}
      <fieldset class="stepper"><legend>${scope.kind === 'date' ? 'Free time today' : 'Free time each day'}</legend><div>
        <button type="button" data-do="less" aria-label="15 minutes less" ${off(plan.leisureMinutes === 0)}>&minus;</button>
        <output aria-live="polite">${duration(plan.leisureMinutes * 60)}</output>
        <button type="button" data-do="more" aria-label="15 minutes more" ${off(plan.leisureMinutes >= 720)}>+</button>
        ${plan.leisureMinutes !== old.leisureMinutes && html`<span class="aside">was ${duration(old.leisureMinutes * 60)}</span>`}</div></fieldset>
      ${windows('leisure', 'Free time hours', plan.leisureWindows)}
      ${choices('homework-any', 'Homework hours', anyTime ? 'any' : 'set', [['any', 'Any time'], ['set', 'Set hours']])}
      ${!anyTime && windows('homework', '', plan.homeworkWindows)}`,
    action: scope.kind === 'date' ? 'Save for today' : `Save for ${scope.kind === 'weekday' ? dayName(scope.day) + 's' : label(scope.name)}`,
  };
}
function windows(kind: 'leisure' | 'homework', legend: string, list: DayPlan['leisureWindows']): Html {
  const word = kind === 'leisure' ? 'free time' : 'homework';
  return html`<fieldset class="windows"><legend class="${legend ? '' : 'hidden'}">${legend || 'Homework times'}</legend>
    ${list.map((w, i) => html`<div data-key="${kind}${i}of${list.length}">
      <input type="time" name="${kind}-from-${i}" value="${w.from}" aria-label="${word} hours ${i + 1}, from"><span>to</span>
      <input type="time" name="${kind}-to-${i}" value="${w.to === '24:00' ? '00:00' : w.to}" aria-label="${word} hours ${i + 1}, to">
      <button type="button" class="quiet" data-do="drop-window" data-kind="${kind}" data-index="${i}" aria-label="Remove these ${word} hours">Remove</button></div>`)}
    ${list.length === 0 && html`<p class="aside">None, so ${word} stays closed on these days.</p>`}
    <button type="button" class="quiet" data-do="add-window" data-kind="${kind}">Add hours</button></fieldset>`;
}

function sites(sheet: SitesSheet, family: Family, now: string): Content {
  const typed = readTypedSite(sheet.typed);
  const match = typed.ok ? (sheet.part && typed.part ? typed.part : typed.whole) : null;
  const picked = family.filter((f) => sheet.childIds.includes(f.child.id));
  const effect = match && (family.some((f) => isHelpSite(f.policy, match))
    ? ['This is a help site. It is always open and never recorded, so it needs no rule.']
    : picked.map(({ child, policy }) => {
      // A one-off yes to free time beats the rule until it ends, so what it counts as now matters as well.
      const live = categoryOf(policy, 'https://' + siteName(match), now);
      const was = live === 'homework' ? ruleFor(policy, match) : live;
      return was === 'homework' ? `${child.name}: already homework.` : `${child.name}: changes from "${categoryWord[was].toLowerCase()}" to homework, which never uses free time.`;
    }));
  const extra = match ? [...new Set(picked.flatMap((f) => siteNotes(f.policy, match, 'homework', true, now)))] : [];
  return {
    heading: 'Homework sites',
    body: html`
      ${sheet.done && html`<p class="done" role="status">${sheet.done}</p>`}
      <label class="field"><span>Add a site</span>
        <input name="site" type="text" inputmode="url" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="bbc.co.uk/bitesize" value="${sheet.typed}"></label>
      ${typed.ok && typed.part && scope(sheet.part, typed.whole, typed.part)}
      ${whoTicks('Who for?', sheet.childIds, family)}
      ${effect && effect.length > 0 && html`<div class="result" role="status">${effect.map((line) => html`<p>${line}</p>`)}</div>`}
      ${notes(extra)}
      <div><h3>On the list</h3>
      <ul class="sites">${sharedHomework(family.map((f) => f.policy)).map((row) => siteRow(row, sheet, family.length, now))}</ul></div>`,
    action: 'Add site',
  };
}
function siteRow({ match, who }: ReturnType<typeof sharedHomework>[number], sheet: SitesSheet, children: number, now: string): Html {
  const name = siteName(match);
  const removing = sheet.removing !== null && siteName(sheet.removing) === name;
  const after = [...new Set(who.map((p) => inWords(withoutHomework(p, match), match, now)))].join(' or ');
  const button = (policies: Policy[], label: string): Html => html`<button type="button" class="quiet" data-do="really-remove"
    data-who="${policies.map((p) => p.childId).join(' ')}" aria-label="Remove ${name} for ${policies.map((p) => p.childName).join(' and ')}">${label}</button>`;
  return html`<li data-key="${name}"><div><span>${name}</span><small>${who.length === children ? 'Everyone' : 'Only ' + who.map((p) => p.childName).join(' and ')}</small></div>
    ${removing
      ? html`<div class="ready"><p class="aside">Afterwards it will be: ${after}.</p>${who.length > 1 && button(who, 'Remove for everyone')}${who.map((p) => button([p], 'Only for ' + p.childName))}</div>`
      : html`<button type="button" class="quiet" data-do="remove-site" data-site="${name}" aria-label="Remove ${name}">Remove…</button>`}</li>`;
}
