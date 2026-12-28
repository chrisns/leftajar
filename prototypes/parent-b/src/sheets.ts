import { localNow, siteMatches, type DayPlan, type Policy, type SiteMatch } from '@prototype/contract';
import { off, planLabel, specialDay } from './home.ts';
import { html, type Html } from './html.ts';
import { childNow, describeGrants, timeGrants, visits, type ChildNow } from './model.ts';
import { categoryWord, homeworkRules, hostOf, isHelpSite, readTypedSite, ruleFor, siteName } from './sites.ts';
import type { AnswerSheet, DaySheet, PauseSheet, Sheet, SitesSheet, State, TimeSheet, WeekSheet } from './state.ts';
import { clockTime, dayName, duration } from './time.ts';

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
  const me = family.find((f) => f.child.id === sheet.childId)!;
  switch (sheet.kind) {
    case 'time': return time(sheet, state, me);
    case 'answer': return answer(sheet, state, me);
    case 'day': return day(sheet, state, me);
    case 'week': return week(sheet, state, me);
    case 'sites': return sites(sheet, me, family);
  }
}

/** Real radio buttons, so arrow keys and screen readers work without help. */
function choices(name: string, legend: string, picked: string, options: [value: string, label: string][]): Html {
  return html`<fieldset class="choices"><legend>${legend}</legend><div>${options.map(([value, label]) => html`
    <label><input type="radio" name="${name}" value="${value}" ${value === picked && html`checked`}><span>${label}</span></label>`)}</div></fieldset>`;
}
const tick = (name: string, on: boolean, label: string): Html =>
  html`<label class="tick"><input type="checkbox" name="${name}" ${on && html`checked`}><span>${label}</span></label>`;
const minuteChoices = (extra: number[] = []): [string, string][] =>
  [...new Set([5, 10, 15, 30, 45, 60, ...extra])].sort((a, b) => a - b).map((n) => [String(n), n === 60 ? '1 hour' : n + ' min']);

function time(sheet: TimeSheet, state: State, { child, policy }: Family[number]): Content {
  const paused = child.presence.kind === 'paused' || state.waiting.get(child.id) === 'pause';
  return {
    heading: `Give ${child.name} time`,
    body: html`
      ${choices('minutes', 'How much more leisure today?', String(sheet.minutes), minuteChoices())}
      <p class="result" role="status">${describeGrants(child, policy, timeGrants(policy, state.now, sheet.minutes))}</p>
      ${paused && tick('unpause', sheet.unpause, `${child.name} is paused. End the pause as well.`)}
      <p class="aside">Homework never uses this time.</p>`,
    action: `Give ${sheet.minutes === 60 ? '1 hour' : sheet.minutes + ' min'}`,
  };
}

function pause(sheet: PauseSheet, family: Family): Content {
  const chosen = family.filter((f) => sheet.childIds.includes(f.child.id)).map((f) => f.child.name);
  return {
    heading: 'Pause laptops',
    body: html`
      <fieldset class="who"><legend>Who?</legend>${family.map(({ child }) => html`
        <label class="tick"><input type="checkbox" name="who" value="${child.id}" ${sheet.childIds.includes(child.id) && html`checked`}><span>${child.name}</span></label>`)}</fieldset>
      ${choices('until', 'For how long?', String(sheet.minutes ?? 'open'), [['open', 'Until I unpause'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hour']])}
      <p class="result">Everything stops, homework too. Help sites such as Childline stay open. The laptop tells the child it was paused.</p>`,
    action: chosen.length === 0 ? 'Choose who to pause' : 'Pause ' + chosen.join(' and '),
  };
}

function answer(sheet: AnswerSheet, state: State, { child, policy }: Family[number]): Content {
  const { request } = sheet;
  const no = sheet.saying === 'no';
  const what = request.kind === 'time' ? `${request.minutes} more minutes` : hostOf(request.url);
  const note = html`<label class="field"><span>${no ? 'Tell them why' : 'Add a note'} (optional)</span>
    <input name="note" maxlength="300" autocomplete="off" value="${sheet.note}"></label>`;
  return {
    heading: `${child.name}: ${what}`,
    body: html`
      ${request.reason && html`<p class="reason">${request.reason}</p>`}
      ${choices('saying', 'Your answer', sheet.saying, [['yes', 'Yes'], ['no', 'Not this time']])}
      ${!no && (request.kind === 'time'
        ? html`${choices('minutes', 'How long?', String(sheet.minutes), minuteChoices([request.minutes]))}
            <p class="result" role="status">${describeGrants(child, policy, timeGrants(policy, state.now, sheet.minutes))}</p>`
        : siteAnswer(sheet, request.url, child))}
      ${note}`,
    action: no ? 'Say not this time' : request.kind === 'time' ? `Give ${sheet.minutes} min` : 'Allow it',
  };
}
function siteAnswer(sheet: AnswerSheet, url: string, child: ChildNow): Html {
  const typed = readTypedSite(url);
  if (!typed.ok) return html`<p class="alarm">${typed.problem}</p>`;
  return html`
    ${choices('category', 'It counts as', sheet.category, [['homework', 'Homework'], ['leisure', 'Leisure'], ['always', 'Always allowed']])}
    ${choices('lasting', 'For how long?', sheet.lasting, [['hour', '1 hour'], ['today', 'Today'], ['always', 'From now on']])}
    ${typed.part && scope(sheet.part, typed.whole, typed.part)}
    <p class="result">${sheet.category === 'leisure'
      ? child.hours.open && child.left > 0 ? `Uses leisure time. ${child.name} has ${duration(child.left)} left.` : `Uses leisure time, and ${child.name} cannot use any right now. Give time as well.`
      : sheet.category === 'homework' ? 'Opens in homework hours. Never uses leisure time.' : 'Opens at any hour. Never uses leisure time.'}</p>`;
}
const scope = (part: boolean, whole: SiteMatch, piece: SiteMatch): Html =>
  choices('part', 'How much of the site?', part ? 'part' : 'whole', [['whole', 'All of ' + siteName(whole)], ['part', 'Only ' + siteName(piece)]]);

function day(sheet: DaySheet, state: State, { child, policy }: Family[number]): Content {
  const view = state.days.get(sheet.childId)!;
  const zone = policy.timeZone;
  type Row = { at: number; key: string; line: Html };
  /** One button for each site, on its latest visit. */
  const firstOf = new Map(visits(view).reverse().map((v) => [v.host, v.key]));
  const seen: Row[] = visits(view).map((v) => ({ at: v.to, key: v.key, line: html`
    <time>${clockTime(v.from, zone)}</time><div><p><i class="dot ${v.category}"></i><b>${v.host}</b></p><p class="title">${duration(v.seconds)}, ${v.title}</p></div>
    ${v.category === 'leisure' && firstOf.get(v.host) === v.key && html`<button type="button" class="quiet" data-do="make-homework" data-site="${v.host}" aria-label="Make ${v.host} homework">Make homework</button>`}` }));
  const stops: Row[] = [];
  for (const b of [...view.blocked].sort((x, y) => Date.parse(x.at) - Date.parse(y.at))) {
    const last = stops.at(-1);
    const same = last?.key.startsWith(b.tab.url + b.reason);
    const times = same ? Number(last!.key.split('#')[1]) + 1 : 1;
    if (same) stops.pop();
    const allowedNow = policy.grants.some((g) => g.kind === 'site' && siteMatches(g.match, b.tab.url)) || policy.rules.some((r) => r.category === 'homework' && siteMatches(r.match, b.tab.url));
    stops.push({ at: Date.parse(b.at), key: `${b.tab.url + b.reason}#${times}`, line: html`
      <time>${clockTime(b.at, zone)}</time><div><p><i class="stop"></i><b>${hostOf(b.tab.url)}</b> stopped${times > 1 && `, ${times} tries`}</p>
      <p class="title">${why[b.reason]}${allowedNow && ' You have allowed it since.'}</p></div>` });
  }
  const rows = [...seen, ...stops].sort((a, b) => b.at - a.at);
  return {
    heading: `${child.name}, today so far`,
    body: html`
      <dl class="totals">
        <div><dt><i class="dot homework"></i>Homework</dt><dd>${duration(view.seconds.homework)}</dd></div>
        <div><dt><i class="dot leisure"></i>Leisure</dt><dd>${duration(view.seconds.leisure)}</dd></div>
        <div><dt><i class="dot always"></i>Always allowed</dt><dd>${duration(view.seconds.always)}</dd></div>
      </dl>
      ${rows.length ? html`<ol class="log">${rows.map((r) => html`<li data-key="${r.key}">${r.line}</li>`)}</ol>` : html`<p>Nothing recorded yet today.</p>`}
      <p class="aside">${child.name} can see this list too. Visits to help sites are never recorded, so they cannot appear here. Kept for ${policy.retentionDays} days.</p>`,
    action: null,
  };
}
const why = {
  blocked: 'It is on the blocked list.', ask: 'It needs a yes from a parent.', 'outside-hours': 'Outside its hours.',
  'no-time-left': 'Leisure time had run out.', locked: 'The laptop was paused.',
};

const weekdayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
function week(sheet: WeekSheet, state: State, { child }: Family[number]): Content {
  const { base, plan, planName, movedDays } = sheet;
  const old = base.plans[planName]!;
  const special = specialDay(base, localNow(state.now, base.timeZone).localDate);
  const anyTime = plan.homeworkWindows.length === 1 && plan.homeworkWindows[0]!.from === '00:00' && plan.homeworkWindows[0]!.to === '24:00';
  return {
    heading: `${child.name}'s week`,
    body: html`
      ${choices('plan', 'Which plan?', planName, Object.keys(base.plans).map((name) => [name, planLabel(name)]))}
      ${special && html`<p class="note">Today follows "${special.label}", until ${special.until}. After that the week below applies.</p>`}
      <fieldset class="days"><legend>Used on</legend><div>${weekdayKeys.map((d) => {
        const mine = base.week[d] === planName || movedDays.includes(d);
        return html`<label><input type="checkbox" name="day" value="${d}" ${mine && html`checked`} ${off(base.week[d] === planName)} aria-label="${dayName(d)}"><span>${dayName(d).slice(0, 2)}</span></label>`;
      })}</div><p class="aside">Tap a day to move it to this plan.</p></fieldset>
      <fieldset class="stepper"><legend>Leisure each day</legend><div>
        <button type="button" data-do="less" aria-label="15 minutes less" ${off(plan.leisureMinutes === 0)}>&minus;</button>
        <output aria-live="polite">${duration(plan.leisureMinutes * 60)}</output>
        <button type="button" data-do="more" aria-label="15 minutes more" ${off(plan.leisureMinutes >= 720)}>+</button>
        ${plan.leisureMinutes !== old.leisureMinutes && html`<span class="aside">was ${duration(old.leisureMinutes * 60)}</span>`}</div></fieldset>
      ${windows('leisure', 'Leisure hours', plan.leisureWindows)}
      ${choices('homework-any', 'Homework hours', anyTime ? 'any' : 'set', [['any', 'Any time'], ['set', 'Set hours']])}
      ${!anyTime && windows('homework', '', plan.homeworkWindows)}`,
    action: `Save ${planLabel(planName).toLowerCase()} plan`,
  };
}
function windows(kind: 'leisure' | 'homework', legend: string, list: DayPlan['leisureWindows']): Html {
  return html`<fieldset class="windows"><legend class="${legend ? '' : 'hidden'}">${legend || 'Homework times'}</legend>
    ${list.map((w, i) => html`<div data-key="${kind}${i}of${list.length}">
      <input type="time" name="${kind}-from-${i}" value="${w.from}" aria-label="${kind} hours ${i + 1}, from"><span>to</span>
      <input type="time" name="${kind}-to-${i}" value="${w.to === '24:00' ? '00:00' : w.to}" aria-label="${kind} hours ${i + 1}, to">
      <button type="button" class="quiet" data-do="drop-window" data-kind="${kind}" data-index="${i}" aria-label="Remove these ${kind} hours">Remove</button></div>`)}
    ${list.length === 0 && html`<p class="aside">None, so ${kind} stays closed on these days.</p>`}
    <button type="button" class="quiet" data-do="add-window" data-kind="${kind}">Add hours</button></fieldset>`;
}

function sites(sheet: SitesSheet, { child, policy }: Family[number], family: Family): Content {
  const typed = readTypedSite(sheet.typed);
  const other = family.find((f) => f.child.id !== child.id);
  const match = typed.ok ? (sheet.part && typed.part ? typed.part : typed.whole) : null;
  const was = match && ruleFor(policy, match);
  return {
    heading: `${child.name}'s homework sites`,
    body: html`
      ${sheet.done && html`<p class="done" role="status">${sheet.done}</p>`}
      <label class="field"><span>Add a site</span>
        <input name="site" type="text" inputmode="url" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="bbc.co.uk/bitesize" value="${sheet.typed}"></label>
      ${typed.ok && typed.part && scope(sheet.part, typed.whole, typed.part)}
      ${match && html`<p class="result" role="status">${isHelpSite(policy, match)
        ? 'This is a help site. It is always open and never recorded, so it needs no rule.'
        : was === 'homework' ? 'This already counts as homework.'
        : `At the moment ${siteName(match)} is: ${categoryWord[was!].toLowerCase()}. As homework it opens in homework hours and never uses leisure time.`}</p>`}
      ${other && tick('both', sheet.both, `Add it for ${other.child.name} too`)}
      <div><h3>On the list</h3>
      <ul class="sites">${homeworkRules(policy).map((r) => html`<li data-key="${r.id}"><span>${siteName(r.match)}</span>
        <button type="button" class="quiet" data-do="remove-site" data-id="${r.id}" aria-label="${sheet.removing === r.id ? 'Confirm: remove' : 'Remove'} ${siteName(r.match)}">${sheet.removing === r.id ? 'Tap again to remove' : 'Remove'}</button></li>`)}</ul></div>`,
    action: 'Add site',
  };
}
