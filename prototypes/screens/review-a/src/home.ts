// The page itself: what needs a look, then the day.
import type { Flag, Highlight, MessageRow, PageMessages, PostedMessage } from '#contract';
import { GAP_WORDS, messageKey, OUTSIDE_CHROME_WORDS } from '#contract';
import type { App, ChildDay } from './app.ts';
import { button, h } from './dom.ts';
import { answerRow, filmStrip, hue, openMoment, outcome, playLeft, worthAsking } from './film.ts';
import { activitiesOf, answerFor, claimsOf, flagsForMe, framesOf, type Activity, type Claim, type Frame } from './logic.ts';
import { addDays, childSaid, count, dayName, dayShort, firstWords, length, LISTEN, mins, SAMPLE, site, stretch, time, title, titles } from './words.ts';

const MOST_LINES = 30;

export function page(app: App): HTMLElement[] {
  const top = h('header', { class: 'top' },
    h('div', { class: 'days' },
      button('‹', () => goTo(app, -1), { 'aria-label': 'Day before', class: 'round', 'data-key': 'before' }),
      h('strong', {}, dayName(app.date)),
      button('›', () => goTo(app, 1), { 'aria-label': 'Day after', class: 'round', 'data-key': 'after', disabled: app.date >= app.home.today })));
  if (app.problem) return [top, h('main', {}, h('section', { class: 'card bad' }, h('h2', {}, app.problem), button('Try again', () => void app.load(), { class: 'main' })))];
  return [top, h('main', {}, h('div', { class: 'look' }, needsALook(app)), h('div', { class: 'day' }, theDay(app)))];
}

function goTo(app: App, days: number): void {
  app.date = addDays(app.date, days);
  app.stay.clear();
  app.note = null;
  void app.load();
}

const frameAt = (child: ChildDay, test: (f: Frame) => boolean): Frame | null =>
  child.day.sessions.flatMap((s) => framesOf(s, child.day)).find(test) ?? null;
const openEvent = (app: App, child: ChildDay, eventId: string): void => {
  const frame = frameAt(child, (f) => f.kind === 'picture' && f.event.id === eventId);
  if (frame) openMoment(app, child, frame);
};

// ---------- 1. What needs a look. Order: people asking, then messages, then homework claims. Never by software's marks. ----------

function needsALook(app: App): (HTMLElement | null)[] {
  const flags = app.children.flatMap((child) => child.day.flags.filter((f) => app.stay.has(f.id)).map((flag) => ({ child, flag })))
    .filter(({ flag }) => !(flag.raisedBy.who === 'parent' && flag.raisedBy.name === app.home.me))
    .sort((a, b) => Number(a.flag.raisedBy.who === 'parent') - Number(b.flag.raisedBy.who === 'parent'));
  const asked = app.children.flatMap((child) => child.day.flags.filter((f) => f.raisedBy.who === 'parent' && f.raisedBy.name === app.home.me).map((flag) => ({ child, flag })));
  const pages = app.children.flatMap((child) => child.day.messages.map((messages) => ({ child, messages })));
  const claims = app.children.flatMap((child) => claimsOf(child.day, app.home.me).filter((c) => c.open || app.stay.has(c.label.id)).map((claim) => ({ child, claim })));
  const waiting = app.children.flatMap((child) => flagsForMe(child.day, app.home.me).map((flag) => ({ child, flag })));
  const open = claims.filter(({ claim }) => claim.open).length;

  const lead = waiting.map(({ child, flag }) => flag.raisedBy.who === 'child' ? `${child.day.childName} asked for you.` : `${flag.raisedBy.name} asked you to look.`);
  const rest = [
    pages.length > 0 ? { text: `${count(pages.length, 'document')} had messages`, to: '.messages' } : null,
    open > 0 ? { text: `${count(open, 'homework claim')} to answer`, to: '.claim' } : null,
  ].filter((x) => x !== null);
  let lines = MOST_LINES;
  return [
    h('h1', {}, [...new Set(lead)].map((text) => h('span', {}, h('mark', {}, text))), lead.length > 0 ? null : rest.length > 0 ? 'Worth a look' : 'Nothing here is waiting for an answer'),
    rest.length > 0 ? h('nav', { 'aria-label': 'On this page' }, rest.map(({ text, to }) => button(text, () => document.querySelector(to)?.scrollIntoView({ block: 'start' }), { class: 'jump', 'data-key': 'jump ' + to }))) : null,
    lead.length + rest.length === 0 ? h('p', { class: 'soft' }, 'That is not an all clear. Pictures miss a lot, so still ask how the day was.') : null,
    ...app.children.map((child) => lockNotice(app, child)),
    ...app.children.map((child) => child.day.picturesBroken
      ? h('section', { class: 'card bad' }, h('h2', {}, `Pictures stopped working on ${child.day.childName}’s laptop`), h('p', {}, 'Some of this day is missing. It is not anything the child did.')) : null),
    ...flags.map(({ child, flag }) => flagCard(app, child, flag)),
    // One parent opening it must not hide it from the other.
    ...app.children.flatMap((child) => child.day.flags.filter((f) => f.raisedBy.who === 'child' && f.seen && !app.stay.has(f.id)).map((f) =>
      h('p', { class: 'asked' }, h('b', {}, `${child.day.childName} asked for help at ${time(f.at)}. `), `${f.seen!.by === app.home.me ? 'You' : f.seen!.by} opened it. `,
        button('See that moment', () => { const near = frameAt(child, (x) => x.deviceId === f.deviceId && x.minute >= f.minute); if (near) openMoment(app, child, near); }, { class: 'link', 'data-key': 'again ' + f.id })))),
    ...asked.map(({ child, flag }) => h('p', { class: 'soft asked' }, `You asked ${app.home.otherParent} to look at ${time(flag.minute)} in ${child.day.childName}’s day. `,
      flag.seen ? `${flag.seen.by} has opened it.` : 'Not opened yet.')),
    ...pages.map(({ child, messages }) => { const card = messagesCard(app, child, messages, lines); lines = Math.max(0, lines - messages.rows.length); return card; }),
    pages.length > 0 ? h('p', { class: 'soft small' }, SAMPLE) : null,
    ...claims.map(({ child, claim }) => claimCard(app, child, claim)),
  ];
}

function lockNotice(app: App, child: ChildDay): HTMLElement | null {
  const open = child.locks.filter((l) => l.closed === null);
  if (open.length === 0) return null;
  return h('section', { class: 'card bad' }, h('h2', {}, `${count(open.reduce((n, l) => n + l.pictures, 0), 'picture')} locked away, ${child.day.childName}`),
    h('p', {}, 'Nobody can open them here. Call the police today: 999 if a child is in danger now, otherwise 101. Do not delete anything until they have advised you.'),
    open.map((l) => h('p', { class: 'small' }, 'Page address, for a report: ', h('code', {}, l.address))));
}

function flagCard(app: App, child: ChildDay, flag: Flag): HTMLElement {
  const { day } = child;
  const by = flag.raisedBy;
  const go = async (): Promise<void> => {
    if (!flag.seen && !await app.send('sawFlag', { childId: day.childId, flagId: flag.id }, null)) return;
    const fresh = app.child(day.childId);
    const chosen = by.who === 'child' ? by.pictureId : null;
    const frame = frameAt(fresh, (f) => f.kind === 'picture' && chosen !== null && f.event.pictures.some((p) => p.id === chosen))
      ?? frameAt(fresh, (f) => f.deviceId === flag.deviceId && f.minute >= flag.minute) ?? null;
    if (frame) openMoment(app, fresh, frame);
    else { app.note = { text: 'No picture is left from that time. Go and ask.', bad: true }; app.draw(); }
  };
  return h('section', { class: 'card flag' },
    h('p', { class: 'who' }, by.who === 'child' ? `${day.childName}, ${time(flag.at)}` : `${by.name} to you, about ${day.childName} at ${time(flag.minute)}`),
    h('h2', {}, '“' + (by.who === 'child' ? childSaid[by.what] : by.reason) + '”'),
    by.who === 'child' ? h('p', {}, firstWords(flag), ' ', LISTEN) : null,
    by.who === 'child' && by.what === 'asked-for-photo-or-secret'
      ? h('p', {}, 'In danger now: 999. To report: CEOP. NSPCC, for adults: 0808 800 5000.') : null,
    button(by.who === 'child' ? 'See what happened' : 'Open that moment', () => void go(), { class: 'main', 'data-key': 'flag ' + flag.id }),
    h('p', { class: 'soft small' }, flag.seen
      ? `Opened by ${flag.seen.by}. ${by.who === 'child' ? `${day.childName} can see that.` : ''}`
      : by.who === 'child' ? `When you open it, ${day.childName} sees “${app.home.me} has seen this”.` : `${by.name} will see that you opened it.`));
}

function messagesCard(app: App, child: ChildDay, { page: on, rows, unreadableMinutes }: PageMessages, room: number): HTMLElement {
  const { day } = child;
  // Words in pictures joined to a child's flag are covered as the pictures are, until this parent asks for them.
  const hidden = rows.filter((r) => r.eventIds.every((id) => child.covered.has(id) && !app.uncovered.has(id)));
  const readable = rows.filter((r) => !hidden.includes(r));
  const shown = readable.slice(0, room);
  const failed = day.events.find((e) => e.windows.some((w) => w.shown?.page.url === on.url && [w.shown.text?.comments, w.shown.text?.chat].some((c) => c?.state === 'unreadable')));
  return h('section', { class: 'card messages' },
    h('p', { class: 'who' }, day.childName, ', messages on screen'),
    h('h2', {}, h('i', { class: 'dot', 'data-hue': hue(child, on) }), title(on)),
    rows.length === 0 ? h('p', {}, 'No messages could be read.') : null,
    h('ol', { class: 'lines' }, shown.map((row) => h('li', {}, button(messageLine(row, day.highlights), () => openEvent(app, child, row.eventIds[0]!), { class: 'line', 'data-key': `line ${on.url} ${row.firstMinute} ${lineText(row)}` })))),
    hidden.length > 0 ? button(`${day.childName} asked for help about this. ${count(hidden.length, 'message')} may upset you. Show`, () => {
      for (const id of hidden.flatMap((r) => r.eventIds)) app.uncovered.add(id);
      app.draw();
    }, { class: 'veil', 'data-key': 'veil ' + on.url }) : null,
    readable.length > shown.length ? h('p', { class: 'warn' }, `${count(readable.length - shown.length, 'more line')} not shown here. Open the day below to read them.`) : null,
    failed && unreadableMinutes > 0 ? button(`Words could not be read in ${count(unreadableMinutes, 'picture')}, so a message may be missing. Look yourself`,
      () => openEvent(app, child, failed.id), { class: 'line warn', 'data-key': 'unread ' + on.url }) : null);
}
const lineText = (row: MessageRow): string => (row.from === 'page' ? row.message.text : row.line);

function messageLine(row: MessageRow, highlights: readonly Highlight[]): HTMLElement[] {
  const at = h('time', {}, time(row.firstMinute));
  if (row.from === 'picture') return [at, h('span', {}, h('span', { class: 'words' }, row.line), h('small', {}, 'Read from the picture, so it may be wrong. Who wrote it is not known.'))];
  const { message } = row;
  return [at, h('span', {}, h('b', {}, (message.author ?? 'No name shown') + ' '), h('span', { class: 'words' }, marked(message, highlights)),
    row.copies > 1 ? h('small', {}, `On the page ${row.copies} times`) : null,
    row.noLongerOnPage ? h('small', {}, `No longer on the page after ${time(row.lastMinute)}`) : null)];
}

/** Marks a listed word where it stands. The line is not moved, counted or coloured as danger. */
export function marked(message: PostedMessage, highlights: readonly Highlight[]): (string | HTMLElement)[] {
  const hit = highlights.find((x) => x.because.kind === 'listed-word' && messageKey(x.because.message) === messageKey(message));
  if (hit?.because.kind !== 'listed-word') return [message.text];
  const { word } = hit.because;
  const at = message.text.toLowerCase().indexOf(word.toLowerCase());
  if (at < 0) return [message.text];
  return [message.text.slice(0, at), h('span', { class: 'listed', title: 'On your word list' }, message.text.slice(at, at + word.length)), message.text.slice(at + word.length)];
}

function claimCard(app: App, child: ChildDay, claim: Claim): HTMLElement {
  const { day } = child;
  const said = claim.label.setBy.who === 'child' ? claim.label.setBy.words : null;
  const suggestion = day.suggestions.find((s) => s.span.deviceId === claim.label.span.deviceId && s.span.from < claim.label.span.to && claim.label.span.from < s.span.to);
  return h('section', { class: 'card claim', id: 'claim-' + claim.label.id },
    h('p', { class: 'who' }, `${day.childName}, ${stretch(claim.label.span)}, said “for school”`),
    h('h2', {}, said ? `“${said}”` : `${day.childName} did not say what for`),
    claim.parts.map((part) => h('div', { class: 'part' }, partHead(child, part), filmStrip(app, child, part.frames, `claim ${claim.label.id} ${part.span.from}`),
      answerRow(app, child, part, `claim ${claim.label.id} ${part.span.from}`, suggestion ?? null))),
    suggestion ? h('div', { class: 'guess small soft' },
      h('p', {}, suggestion.says === 'cannot-tell' ? 'The software can’t tell.' : suggestion.says === 'changed-part-way' ? `It may have changed at ${time(suggestion.changedAt!)}. A guess, from titles and times only.`
        : `It may be ${suggestion.says === 'homework' ? 'homework' : 'own interest'}. A guess, from titles and times only.`),
      h('ul', {}, suggestion.reasons.map((r) => h('li', {}, button(r.text, () => openEvent(app, child, r.eventIds[0]!), { class: 'link' }))))) : null);
}

const partHead = (child: ChildDay, part: Activity): HTMLElement => h('div', { class: 'head' },
  h('h3', {}, h('i', { class: 'dot', 'data-hue': hue(child, part.pages[0] ?? null) }), titles(part.pages)),
  h('p', { class: 'soft small' }, `${stretch(part.span)}, ${length(part.span)}`, part.pages[0] ? ', ' + site(part.pages[0]) : ''));

// ---------- 2. The day, as a film ----------

function theDay(app: App): (HTMLElement | null)[] {
  const child = app.child(app.childId);
  const { day } = child;
  const fresh = day.highlights.flatMap((x) => (x.because.kind === 'new-name' ? [{ x, text: 'New name: ' + x.because.name }] : x.because.kind === 'new-site' ? [{ x, text: 'New site: ' + x.because.site }] : []));
  return [
    h('div', { class: 'tabs', role: 'group', 'aria-label': 'Whose day' }, app.children.map((c) =>
      button(`${c.day.childName}’s day`, () => { app.childId = c.day.childId; app.draw(); }, { 'aria-pressed': String(c === child), 'data-key': 'tab ' + c.day.childId }))),
    minutesLine(child),
    day.sessions.length === 0 ? h('p', { class: 'card' }, 'No pictures on this day.') : null,
    fresh.length > 0 ? h('p', { class: 'fresh' }, fresh.map(({ x, text }) => button(text, () => openEvent(app, child, x.eventId), { class: 'link' }))) : null,
    ...day.sessions.map((session, i) => h('section', { class: 'session' },
      i > 0 ? h('p', { class: 'break' }, `No pictures ${stretch({ from: day.sessions[i - 1]!.to, to: session.from })}`) : null,
      activitiesOf(session, day).map((part) => part.kind === 'activity' ? activityCard(app, child, part)
        : gaps(part.frames)))),
    day.sessions.length > 0 ? h('p', { class: 'soft small' }, 'Gaps are normal and give no reason. Please don’t ask about them. ',
      `Ordinary pictures go after ${count(day.choices.keepDays, 'day')}. ${day.childName} sees this same day, and that you looked.`,
      day.putAway > 0 ? ` ${count(day.putAway, 'picture')} put away.` : '') : null,
  ];
}
/** A stretch of gaps in words. An outside-Chrome minute is never run together with a plain gap beside it. */
function gaps(frames: readonly Frame[]): HTMLElement[] {
  const runs: { outside: boolean; from: string; last: string }[] = [];
  for (const frame of frames) {
    const outside = frame.kind === 'gap' && frame.outsideChrome;
    const run = runs.at(-1);
    if (run && run.outside === outside) run.last = frame.minute; else runs.push({ outside, from: frame.minute, last: frame.minute });
  }
  return runs.map(({ outside, from, last }) => h('p', { class: 'between' }, `${outside ? OUTSIDE_CHROME_WORDS : from === last ? GAP_WORDS : 'No pictures'}, ${stretch({ from, to: nextMinute(last) })}`));
}
const nextMinute = (minute: string): string => new Date(Date.parse(minute) + 60_000).toISOString().replace('.000Z', 'Z');

function minutesLine(child: ChildDay): HTMLElement {
  const { day, clock } = child;
  const left = playLeft(child);
  if (!clock || left === null) return h('p', { class: 'minutes soft' }, 'Play minutes are not known for this day.');
  return h('div', { class: 'minutes' },
    h('p', {}, h('strong', {}, mins(left)), ' play left of ', String(clock.allowance)),
    clock.appliesOn === day.localDate ? null : h('p', { class: 'soft small' }, `Play has closed, so minutes given back now count on ${dayShort(clock.appliesOn)}.`),
    day.corrections.length > 0 ? h('ul', {}, day.corrections.map((c) => h('li', {}, `${c.kind === 'give-back' ? '+' : '−'}${c.minutes}  ${c.by}, ${time(c.at)}, for ${stretch(c.span)}`,
      c.appliesOn === day.localDate ? '' : ', on ' + dayShort(c.appliesOn)))) : null);
}

function activityCard(app: App, child: ChildDay, part: Activity): HTMLElement {
  const { day } = child;
  const answer = answerFor(day, part, app.home.me);
  const name = `day ${day.childId} ${part.span.from}`;
  const claim = claimsOf(day, app.home.me).find((c) => (c.open || app.stay.has(c.label.id)) && c.parts.some((p) => p.span.from < part.span.to && part.span.from < p.span.to));
  const said = answer.child?.setBy.who === 'child'
    ? h('p', { class: 'soft small' }, `${day.childName} said ${answer.child.label === 'homework' ? 'for school' : answer.child.label === 'personal' ? 'own interest' : 'not sure'}`, answer.child.setBy.words ? `, “${answer.child.setBy.words}”` : '') : null;
  return h('article', { class: 'activity' }, partHead(child, part), said, filmStrip(app, child, part.frames, name),
    claim ? [answer.aParentAnswered ? outcome(app, child, part) : null, button(answer.aParentAnswered ? 'Change the answer' : 'Answer this claim', () => document.getElementById('claim-' + claim.label.id)?.scrollIntoView(), { class: 'link', 'data-key': name + ' up' })]
      : worthAsking(child, part) ? answerRow(app, child, part, name) : h('p', { class: 'soft small' }, 'Used no play time.'));
}
