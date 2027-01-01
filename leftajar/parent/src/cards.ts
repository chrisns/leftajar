import { appIn, clockAt, costOf, playDay, readable, rulesFor, withCodesCut, type Ask, type AskAnswer, type ChildControl, type Rules } from '@leftajar/contract';
import { funNow, heldBy, ofKind, type Fun, type Held } from './fun.ts';
import { html, type Html } from './html.ts';
import { waitingRules, type ShownChild } from './host.ts';
import { arrivalWords, askWhat, dayWords, homeworkWords, minutes, minutesOf, orderWords, siteWords, tomorrowOf, trustWords, unlistedWords } from './say.ts';
import type { Sender } from './sender.ts';
import { pathTo } from './tabs.ts';
import { sayWhen } from './times.ts';

/** The big number, and the one line under it that says what it means now. The same for a parent and a child. */
export function funWords(fun: Fun, timeZone: string): { big: string; small: string; lines: string[] } {
  const { pot, stop } = fun;
  const left = minutes(pot.funLeft);
  const shuts = clockAt(fun.shuts, timeZone);
  if (pot.funSeconds === 0 && fun.now !== 'stopped') return { big: 'None', small: 'of fun today', lines: ['No fun time is allowed today'] };
  switch (fun.now) {
    case 'stopped': return { big: 'Stopped', small: `until ${stopEnd(stop!.until, timeZone)}, by ${stop!.by}`, lines: [`${left} of fun ${fun.room > 0 ? 'kept' : 'not used'}`] };
    case 'not-yet': return { big: left, small: 'of fun today', lines: ['Fun opens at ' + clockAt(fun.opens, timeZone)] };
    case 'shut': return { big: 'Shut', small: 'for fun today', lines: [`It shut at ${shuts}`] };
    case 'used-up': return { big: '0 min', small: 'of fun left', lines: ['All used'] };
    case 'open': return { big: left, small: 'of fun left', lines: [
      stop ? `Stops at ${clockAt(stop.from, timeZone)}, by ${stop.by}` : 'Fun shuts at ' + shuts,
      ...(fun.fits < pot.funLeft - 59 ? [`Only ${minutes(fun.fits)} of it fits`] : []),
    ] };
    default: throw new Error('No words for this: ' + String(fun.now satisfies never));
  }
}
const stopEnd = (until: string, timeZone: string): string => (clockAt(until, timeZone) === '04:00' ? 'the end of today' : clockAt(until, timeZone));

/** Time left and the buttons, for a parent. */
export function drawTime(child: ShownChild, at: string, timeZone: string, sender: Sender | undefined): Html {
  const { childId, name, control } = child;
  const fun = funNow(heldBy(control), at);
  if (!fun) {
    return html`<div class="time"><p class="big">No limits</p><p class="small">Nothing is counted or shut.</p>${rulesComing(control)}${drawNotKept(child)}
      <button class="main wide" data-do="limits" data-owner="${childId}">Set limits</button></div>`;
  }
  const { big, small, lines } = funWords(fun, timeZone);
  const unlisted = control.used?.day === control.day ? Math.floor((costOf(fun.rules, control.used) - control.used.funSeconds) / 60) : 0;
  const heard = control.laptops.filter((l) => l.canObey).map((l) => l.lastCheckIn).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
  const stale = heard && Date.parse(at) - Date.parse(heard) > 5 * 60_000;
  // The number already has the press in it, so say here, beside it, that the laptop does not.
  const unheard = rulesUnheard(control) || (control.takenBack ?? []).length > 0 || control.orders.some(({ order, laptops }) => order.what !== null && !('to' in order.what && Date.parse(order.what.to) <= Date.parse(at)) && laptops.some((l) => l.arrival === 'waiting'));
  return html`<div class="time"><p class="big">${big}</p><p class="small">${small}</p>
    ${unlisted > 0 && html`<p>${minutesOf(unlisted)} of today's fun went on sites on no list. <a href="${pathTo('pictures', childId)}" data-go>${name}'s pictures</a> show which. Was it homework? Give it back there.</p>`}
    ${lines.map((l) => html`<p>${l}</p>`)}<p>${homeworkWords(fun.plan)}</p>
    ${stale && html`<p>Counted up to ${Date.parse(at) - Date.parse(heard) < 12 * 3_600_000 ? clockAt(heard, timeZone) : sayWhen(heard, Date.parse(at), timeZone)}</p>`}
    ${drawNotKept(child)}
    ${sender?.why && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="press-again" data-owner="${childId}">Try again</button>`}</p>`}
    ${unheard && html`<p class="unheard">Not on the laptop yet</p>`}
    <div class="buttons">${giveButton(childId, name, control, at, sender)}
      ${fun.stop && !fun.stop.after ? html`<button data-do="start" data-owner="${childId}" ${held(sender)}>${fun.now === 'stopped' ? 'Start fun again' : 'Do not stop'}</button>`
        : html`<button data-do="stop" data-owner="${childId}" aria-label="Stop fun for ${name}">Stop fun</button>`}
      <button class="quiet" data-do="open-site" data-owner="${childId}" aria-label="Open a site for ${name}">Open a site</button></div></div>`;
}
/** While one press is on its way, or may be lost, the next would be ignored. So it cannot be tapped. */
const held = (sender: Sender | undefined): string | false => (sender?.state === 'busy' || sender?.state === 'lost') && 'disabled';
/** One tap for 15. If somebody has just given some, it asks first, so two parents do not both give by accident. */
const giveButton = (childId: string, name: string, control: ChildControl, at: string, sender: Sender | undefined): Html => html`<div class="give"><button class="main" data-do="${justGiven(control, at) ? 'give' : 'give-15'}" data-owner="${childId}" aria-label="Give ${name} 15 min" ${held(sender)}>${sender?.state === 'busy' ? 'Sending' : 'Give 15 min'}</button><button class="main" data-do="give" data-owner="${childId}" aria-label="Give ${name} another amount" ${held(sender)}>…</button></div>`;
export const justGiven = (control: ChildControl, at: string): boolean =>
  ofKind(readable(control.orders.map((o) => o.order)), 'give').some((o) => Date.parse(at) - Date.parse(o.at) < 10 * 60_000);

/** Limits saved "from today" are not in force where they have not arrived. */
const rulesUnheard = (control: ChildControl): boolean => {
  const today = rulesFor(control.rules, control.day);
  return today !== null && control.laptops.some((l) => l.canObey && l.rulesRefused === null && l.rulesVersion < today.version);
};
const tooOld = (child: ShownChild): Html[] => child.control.laptops.filter((l) => !l.canObey)
  .map((l) => html`<p class="alarm">${nameOf(child, l.deviceId)} is too old to count or stop anything. It takes pictures, and must update first.</p>`);
/** Wherever limits are shown: a laptop that is not keeping to them, and why. */
export const drawNotKept = (child: ShownChild): Html => html`${tooOld(child)}${child.control.laptops.filter((l) => l.rulesRefused).map((l) => html`<p class="alarm">${nameOf(child, l.deviceId)} did not take the new limits: ${l.rulesRefused}. ${l.rulesVersion > 0 ? 'It keeps the old ones.' : 'It has none, so it counts and shuts nothing.'}</p>`)}`;
const rulesComing = (control: ChildControl): Html | false => { const waiting = waitingRules(control); return waiting !== null && html`<p>${waiting.savedBy} set some. They start tomorrow.</p>`; };
export const nameOf = (child: ShownChild, deviceId: string): string => child.laptops.find((l) => l.deviceId === deviceId)?.name ?? 'A laptop';

/** What has been pressed, and whether each laptop has heard. Nothing is called done before the laptop says so. */
/** A code that was stopped says when it ended, and what it gave until then. */
function shownOrders(child: ShownChild) {
  const cut = new Map(withCodesCut(readable(child.control.orders.map((o) => o.order))).map((o) => [o.id, o]));
  return child.control.orders.flatMap(({ order: { id }, laptops }) => { const order = cut.get(id); return order ? [{ child, order, laptops }] : []; });
}
export function drawOrders(children: readonly ShownChild[], at: string, timeZone: string, senders: ReadonlyMap<string, Sender>): Html | false {
  const rows = children.flatMap((child) => shownOrders(child).filter(({ order }) => playDay(order.at, timeZone) === child.control.day))
    .sort((a, b) => Date.parse(b.order.at) - Date.parse(a.order.at));
  // One taken back still counts on a laptop that has not heard of it.
  const gone = children.flatMap((child) => (child.control.takenBack ?? []).flatMap(({ order, by, waiting }) => (order.what === null ? [] : [{ child, order, by, waiting }])));
  return rows.length + gone.length > 0 && html`<section class="changed" aria-label="Changed today"><h2>Changed today</h2><ul>${gone.map(({ child, order, by, waiting }) => html`<li data-key="${order.id}"><div><p>${child.name}: <b>${orderWords(order, timeZone, at)}</b>, taken back</p>
      ${waiting.map((id) => html`<p class="where not-yet">${child.laptops.length > 1 && nameOf(child, id) + ': '}waiting for the laptop</p>`)}<p>${by}</p></div></li>`)}${rows.map(({ child, order, laptops }) => {
    const words = orderWords(order, timeZone, at);
    const over = 'to' in order.what && Date.parse(order.what.to) <= Date.parse(at);
    return html`<li data-key="${order.id}"><div><p>${child.name}: <b>${words}</b></p>
      ${laptops.length === 0 && html`<p class="where not-yet">No laptop has joined yet</p>`}${laptops.map((l) => html`<p class="where${l.arrival === 'done' ? '' : ' not-yet'}">${laptops.length > 1 && nameOf(child, l.deviceId) + ': '}${arrivalWords(l.arrival)}</p>`)}
      <p>${order.by}, ${clockAt(order.at, timeZone)}</p></div>
      ${!over && order.what.kind !== 'correct' && !answers(child, order.id) && html`<button class="quiet" data-do="take-back" data-owner="${child.childId}" data-order="${order.id}" aria-label="Take back: ${words}" ${held(senders.get(child.childId))}>Take back</button>`}</li>`;
  })}</ul></section>`;
}

/** A yes this page has counted, but not read back yet. Home knows the gift by another id, so it cannot be taken back from here until then. */
const answers = (child: ShownChild, orderId: string): boolean => child.control.asks.some(({ ask }) => ask.id === orderId);

/** What the children are waiting to hear, before anything else on the page. */
export function drawAsks(children: readonly ShownChild[], at: string, timeZone: string, senders: ReadonlyMap<string, Sender>): Html | false {
  const waiting = children.flatMap((child) => child.control.asks.filter((a) => a.answer === null).map(({ ask }) => ({ child, ask })))
    .sort((a, b) => Date.parse(a.ask.at) - Date.parse(b.ask.at));
  return waiting.length > 0 && html`<section class="asks" aria-label="Asked for">${waiting.map(({ child, ask }) => {
    const sender = senders.get(ask.id);
    const busy = sender?.state === 'busy' && 'disabled';
    const no = child.control.asks.findLast(({ ask: a, answer }) => answer?.says === 'no' && (a.kind === 'time' ? ask.kind === 'time' : ask.kind === 'site' && a.url === ask.url))?.answer;
    const what = askedFor(ask);
    const yes = ask.kind === 'time' ? html`<button class="main" data-do="yes" data-ask="${ask.id}" ${busy}>${busy ? 'Sending' : 'Give ' + minutesOf(ask.minutes)}</button><button data-do="yes-but" data-ask="${ask.id}" aria-label="Another amount for ${child.name}" ${busy}>Other</button>`
      : html`<button class="main" data-do="yes-but" data-ask="${ask.id}">Look and answer</button>`;
    return html`<div class="asking" data-key="${ask.id}"><p><b>${child.name}</b> asks for <b>${what}</b> <small>${sayWhen(ask.at, Date.parse(at), timeZone)}</small></p>
      ${ask.words && html`<p class="quote">“${ask.words}”</p>`}${no && html`<p class="soft">${no.by} said no at ${clockAt(no.at, timeZone)}.</p>`}<div class="buttons">${yes}<button class="quiet" data-do="no" data-ask="${ask.id}" aria-label="Say no to ${child.name}" ${busy}>No</button></div>
      ${sender?.why && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="ask-again" data-ask="${ask.id}">Try again</button>`}</p>`}</div>`;
  })}</section>`;
}
const askedFor = (ask: Ask): string => (ask.kind === 'time' ? askWhat(ask.minutes) : appIn(new URL(ask.url).hostname) && ask.title ? ask.title : siteWords({ domain: new URL(ask.url).hostname.replace(/^www\./, ''), path: null }));
/** Today's answers, whoever gave them. A no is shown nowhere else on a parent's page. */
export function drawAnswered(children: readonly ShownChild[], timeZone: string): Html | false {
  const rows = children.flatMap((child) => child.control.asks.flatMap(({ ask, answer }) => (answer ? [{ child, ask, answer }] : [])))
    .sort((a, b) => Date.parse(b.answer.at) - Date.parse(a.answer.at));
  return rows.length > 0 && html`<section class="changed" aria-label="Answered today"><h2>Answered today</h2><ul>${rows.map(({ child, ask, answer }) => html`<li data-key="${ask.id}"><div>
    <p>${child.name} asked for ${askedFor(ask)}: <b>${answer.by} said ${answer.says}</b>, ${clockAt(answer.at, timeZone)}</p>
    ${answer.note && html`<p class="quote">“${answer.note}”</p>`}</div></li>`)}</ul></section>`;
}
export const askOf = (children: readonly ShownChild[], askId: string): { child: ShownChild; ask: Ask; answer: AskAnswer | null } | null => {
  for (const child of children) for (const { ask, answer } of child.control.asks) if (ask.id === askId) return { child, ask, answer };
  return null;
};

/** Everything the rules say, in sentences, for a parent or for the child. */
export function drawRules(control: Pick<Held, 'rules' | 'day'>): Html {
  const rules = rulesFor(control.rules, control.day);
  const next = [...control.rules].sort((a, b) => a.version - b.version).at(-1);
  const tomorrow = tomorrowOf(control.day);
  return html`${rules ? html`<p>${dayWords(rules, control.day).slice(1).join(' ')}</p>` : html`<p>No limits today. Nothing is counted or shut.</p>`}
    ${next && html`<p>${tomorrowWords(rules, rulesFor(control.rules, tomorrow) ?? next, control.day, tomorrow)}</p>`}
    ${rules && html`<p>${trustWords(rules)}</p><p>${unlistedWords(rules)}</p>`}
    ${next && next !== rules && [trustWords, unlistedWords].filter((say) => !rules || say(rules) !== say(next)).map((say) => html`<p>From tomorrow: ${say(next)}</p>`)}`;
}
/** Short when nothing changes overnight, which is most days. */
function tomorrowWords(rules: Rules | null, next: Rules, day: string, tomorrow: string): string {
  const [type, ...then] = dayWords(next, tomorrow);
  const same = rules && dayWords(rules, day).slice(1).join() === then.join();
  return same ? `Tomorrow, ${type!.replace(/\.$/, '')}, with the same hours.` : `Tomorrow, ${[type, ...then].join(' ')}`;
}
