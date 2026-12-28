import {
  addMinutes, GAP_WORDS, minutesBetween, OUTSIDE_CHROME_WORDS, type Day, type LabelName, type Session, type StoredEvent, type Suggestion,
} from '#contract';
import { childOf, eventOf, isChild, me, type App } from './app.ts';
import { call, newId } from './api.ts';
import { button, h, icon, oops, sheet, toast } from './dom.ts';
import {
  answerOf, answersFor, childFlagWords, cleanTitle, coveredEvents, dayName, isFiltering, markWords, matching, messagesIn, notCopied, sameFiles, stretchesOf, tilesOf, timeOf, undoAnswers, wordsUnread, reasonsFor, type SeenRow, type Stretch, type Tile,
} from './model.ts';
import { changeKeep } from './parent-actions.ts';
import { screenOf } from './screen.ts';
import { openViewer } from './viewer.ts';
import { saidBy, words } from './words.ts';

/** A run this long shows its first and last picture, so what changed on the page can be seen without opening it. */
const LONG_RUN = 6;
const counted = (n: number, one: string): string => n + ' ' + one + (n === 1 ? '' : 's');

/** One sitting: its pictures, the messages in them, then what anyone said it was for. */
export function sittingCard(app: App, childId: string, day: Day, session: Session, match: ReadonlySet<string> | null): HTMLElement | null {
  const all = session.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : []));
  const matched = match ? all.filter((id) => match.has(id)) : all;
  if (matched.length === 0) return null;
  const stretches = stretchesOf(day, session, app.cuts.get(childId));
  const whole: Stretch = { span: { deviceId: session.deviceId, from: session.from, to: session.to }, cells: session.cells, pictures: all.length };
  const suggestions = day.suggestions.filter((s) => s.span.deviceId === session.deviceId && s.span.from < session.to && session.from < s.span.to);
  return h('article', { class: 'sitting', 'data-child': childId },
    h('header', {},
      h('h3', {}, !isChild(app) && h('span', { class: 'who' }, childOf(app, childId).name), timeOf(session.from) + ' to ' + timeOf(session.to)),
      h('span', { class: 'soft' }, match ? matched.length + ' of ' + counted(all.length, 'picture') : counted(all.length, 'picture'))),
    stretches.map((stretch, i) => {
      const ids = new Set(stretch.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : [])).filter((id) => !match || match.has(id)));
      if (ids.size === 0) return null;
      const ends = suggestions.filter((s) => s.span.from < stretch.span.to && (i === stretches.length - 1 || stretches[i + 1]!.span.from >= s.span.to));
      return h('section', { class: 'stretch', 'data-stretch': childId + ' ' + stretch.span.from },
        h('div', { class: 'grid' }, tilesOf(day, stretch.cells, match, app.unfold).map((tile) => tileEl(app, childId, day, tile, match))),
        ...messagesHere(app, childId, day, ids, match),
        ends.filter((s) => s.span.to > stretch.span.from).map((s) => suggestion(app, childId, day, session, s)),
        verdict(app, childId, day, stretch, stretches.length > 1));
    }),
    stretches.length > 1 && !match && !isChild(app) && h('div', { class: 'verdict whole' }, h('p', {}, 'The whole sitting'), answerButtons(app, childId, day, whole)));
}

function tileEl(app: App, childId: string, day: Day, tile: Tile, match: ReadonlySet<string> | null): HTMLElement {
  if (tile.kind === 'gap') {
    return h('div', { class: 'tile gap' }, h('div', { class: 'plate' + (tile.outsideChrome ? ' outside' : '') }, tile.outsideChrome ? OUTSIDE_CHROME_WORDS : GAP_WORDS),
      h('span', { class: 'cap' }, h('b', {}, timeOf(tile.from) + (tile.minutes > 1 ? ' to ' + timeOf(addMinutes(tile.from, tile.minutes - 1)) : ''))));
  }
  const first = tile.events[0]!, last = tile.events.at(-1)!, n = tile.events.length;
  const why = new Set(tile.events.flatMap((e) => [...reasonsFor(day, e)]));
  const unread = tile.events.some(wordsUnread);
  const name = tile.page ? cleanTitle(tile.page) : 'Not pictured';
  const differ = tile.events.some((e) => !sameFiles(e, first));
  return h('button', { type: 'button', class: 'tile' + (n >= LONG_RUN ? ' long' : ''), 'data-events': tile.events.map((e) => e.id).join(' '), 'aria-label': timeOf(first.minute) + ', ' + name + ', ' + counted(n, 'picture'), on: { click: () => openViewer(app, childId, first.id, match) } },
    h('span', { class: 'shots' }, (n >= LONG_RUN ? [first, last] : [first]).map((e) => screenOf(app, childId, e, { covered: tile.covered, lazy: true })),
      h('span', { class: 'pins' }, why.has('flag') && icon('flag'), !tile.covered && (why.has('marked') || why.has('new')) && h('i', { class: 'mark' })),
      n > 1 && h('span', { class: 'count' }, String(n))),
    h('span', { class: 'cap' }, h('b', {}, timeOf(first.minute) + (n > 1 ? ' to ' + timeOf(last.minute) : '')), h('span', {}, unread ? 'Words not read' : name), differ && h('span', {}, 'These pictures differ')));
}

/** On the parents' whole day the messages are already at the top, so here they are folded, never dropped. */
function messagesHere(app: App, childId: string, day: Day, ids: ReadonlySet<string>, match: ReadonlySet<string> | null): HTMLElement[] {
  const lists = messageList(app, childId, day, ids, match);
  const n = messagesIn(day, ids, match).reduce((sum, m) => sum + m.rows.length, 0);
  if (isChild(app) || match || n === 0) return lists;
  // What could not be copied is never folded away.
  const missing = lists.filter((x) => x.classList.contains('warn'));
  return [h('details', {}, h('summary', {}, counted(n, 'message') + ' first seen here'), lists.filter((x) => !missing.includes(x))), ...missing];
}

/** One message as a button that opens the picture it was first seen in. */
export function messageButton(app: App, childId: string, day: Day, { row, eventIds, from, gone }: SeenRow): HTMLElement {
  // On the child's page the words under a cover stay covered too.
  const covered = coveredEvents(day);
  const shut = eventIds.every((id) => covered.has(id) && !app.revealed.has(id));
  const text = row.from === 'page' ? row.message.text : row.line;
  const listed = row.from === 'page' ? day.highlights.flatMap((x) => (x.because.kind === 'listed-word' && x.because.message.text === text ? [x.because.word] : [])) : [];
  return button([
    h('span', { class: 'soft' }, timeOf(from)),
    h('span', {}, h('b', {}, row.from === 'page' ? row.message.author ?? 'No name shown' : 'Read from the picture'), ' ',
      shut ? h('i', {}, 'This one may be upsetting') : h('span', { class: 'said' }, markWords(text, listed).map((p) => (p.marked ? h('mark', {}, p.text) : p.text))),
      row.from === 'page' && row.copies > 1 && h('span', { class: 'soft' }, ' ' + row.copies + ' copies'),
      gone && h('span', { class: 'soft' }, ' No longer on the page after ' + timeOf(row.lastMinute) + '.')),
  ], () => openViewer(app, childId, eventIds[0]!, new Set(eventIds)), { class: 'message' });
}

/** Messages from other people, in order, under the pictures they were in. Listed words are marked in place and change nothing else. */
function messageList(app: App, childId: string, day: Day, ids: ReadonlySet<string>, match: ReadonlySet<string> | null): HTMLElement[] {
  const lists = messagesIn(day, ids, match).map(({ page, rows }) => h('div', { class: 'messages' },
    h('h4', {}, icon('words'), 'Messages on ' + cleanTitle(page)),
    rows.map((seen) => messageButton(app, childId, day, seen))));
  const unread = day.events.filter((e) => ids.has(e.id) && notCopied(e)).length;
  if (unread > 0) lists.push(h('p', { class: 'warn' }, 'Some or all comments or chat were not copied in ' + counted(unread, 'picture') + ', so a message may be missing here.' + (isChild(app) ? '' : ' Look at ' + (unread === 1 ? 'it' : 'them') + ' yourself.')));
  return lists;
}

/** Facts with the pictures that show them. It has no button that agrees with it. */
function suggestion(app: App, childId: string, day: Day, session: Session, s: Suggestion): HTMLElement {
  const w = words(app);
  const says = { homework: 'May be school', personal: 'May be their own interest', 'cannot-tell': 'Can’t tell', 'changed-part-way': 'May have changed at ' + timeOf(s.changedAt ?? s.span.from) }[s.says];
  const already = stretchesOf(day, session, app.cuts.get(childId)).some((x) => x.span.from === s.changedAt);
  return h('aside', { class: 'noticed' },
    h('p', {}, h('b', {}, w.noticed + ': '), isChild(app) && s.says === 'personal' ? 'May be your own interest' : says),
    h('ul', {}, s.reasons.map((r) => h('li', {}, button(r.text, () => openViewer(app, childId, r.eventIds[0]!, new Set(r.eventIds)), { class: 'link' })))),
    !isChild(app) && s.changedAt !== null && !already && session.from < s.changedAt && s.changedAt < session.to
      && button('Split the sitting at ' + timeOf(s.changedAt), () => { app.cuts.set(childId, [...(app.cuts.get(childId) ?? []), s.changedAt!]); app.render(); }, { class: 'quiet' }),
    h('p', { class: 'soft' }, w.noticedNote));
}

function verdict(app: App, childId: string, day: Day, stretch: Stretch, many: boolean): HTMLElement {
  const answers = answersFor(day, stretch);
  const given = day.corrections.filter((c) => c.span.deviceId === stretch.span.deviceId && stretch.span.from <= c.span.from && c.span.from < stretch.span.to);
  const mine = answerOf(day.labels, me(app), stretch.span.deviceId, stretch.span.from);
  return h('div', { class: 'verdict' },
    h('p', {}, many && h('b', {}, timeOf(stretch.span.from) + ' to ' + timeOf(stretch.span.to) + ' '),
      answers.length === 0 ? words(app).unsaid : answers.map((l) => saidBy(app, childId, l)).join('. ') + '.'),
    answerButtons(app, childId, day, stretch),
    given.map((c) => h('p', { class: 'soft' }, (c.by === me(app) ? 'You' : c.by) + (c.kind === 'give-back' ? ' gave back ' : ' took ') + counted(c.minutes, 'minute') + ' of play time.')),
    app.household.clock && !isChild(app) && mine?.label === 'homework' && given.length === 0 && button('Give play time back', () => giveBack(app, childId, day, stretch, mine.id), { class: 'link' }));
}

/** One tap. Neither button is ever filled in beforehand: it shows only what this person already said. */
export function answerButtons(app: App, childId: string, day: Day, stretch: Stretch, after: () => void = app.render): HTMLElement {
  const w = words(app);
  const pictured = stretch.cells.filter((c) => c.kind === 'pictures').map((c) => c.minute);
  const mine = new Set(pictured.map((m) => answerOf(day.labels, me(app), stretch.span.deviceId, m)?.label ?? null));
  const said = mine.size === 1 ? [...mine][0]! : null;
  const choices: [LabelName, string][] = [['homework', w.homework], ['personal', w.personal]];
  if (isChild(app)) choices.push(['not-sure', w.notSure]);
  return h('div', { class: 'answers', role: 'group', 'aria-label': 'What was ' + timeOf(stretch.span.from) + ' to ' + timeOf(stretch.span.to) + ' for?' },
    choices.map(([name, text]) => button(text, () => void answer(app, childId, day, stretch, name, after), { class: 'answer ' + name, 'aria-pressed': String(said === name) })));
}

async function answer(app: App, childId: string, day: Day, stretch: Stretch, label: LabelName, after: () => void): Promise<void> {
  const before = [...day.labels];
  const here = new Set(stretch.cells.flatMap((c) => (c.kind === 'pictures' ? c.eventIds : [])));
  const inView = [...matching(day, app.filter)].filter((id) => here.has(id));
  const give = async (span: Stretch['span'], name: LabelName, childWords: string | null): Promise<void> => {
    day.labels.push(isChild(app)
      ? await call('sayWhatFor', { id: newId(), from: span.from, to: span.to, label: name, words: childWords })
      : await call('label', { id: newId(), childId, span, label: name }));
  };
  try {
    await give(stretch.span, label, null);
    if (isFiltering(app.filter)) for (const id of inView) app.justMarked.add(id);
    after();
    const undo = (): void => void (async () => {
      for (const u of undoAnswers(before, me(app), stretch.span)) await give(u.span, u.label, u.words);
      after();
      app.render();
      toast('Undone.');
    })().catch(oops);
    if (isChild(app)) {
      toast(label === 'homework' ? 'We will tell ' + app.household.grown + '. They can look at the pictures.' : label === 'personal' ? 'That is fine. It is good to look things up.' : 'That is fine.', undo);
      if (label === 'homework' && childOf(app, childId).reader === 'older') whatIsItFor(give, stretch, app);
    } else toast(childOf(app, childId).name + ', ' + timeOf(stretch.span.from) + ' to ' + timeOf(stretch.span.to) + ': ' + label + '. No play time has moved.', undo);
  } catch (e) { oops(e); }
}

function whatIsItFor(give: (span: Stretch['span'], name: LabelName, words: string | null) => Promise<void>, stretch: Stretch, app: App): void {
  const input = h('input', { type: 'text', maxlength: '300', placeholder: 'volcano poster' });
  sheet('What is it for?', (shut) => h('form', { on: { submit: (e) => {
    e.preventDefault();
    if (input.value.trim()) void give(stretch.span, 'homework', input.value.trim()).then(() => { app.render(); }, oops);
    shut();
  } } }, h('p', {}, 'A few words help. You can leave this out.'), input, h('div', { class: 'row end' }, button('Leave it out', shut, { class: 'quiet' }), h('button', { class: 'main' }, 'Save'))), { class: 'child' });
}

function giveBack(app: App, childId: string, day: Day, stretch: Stretch, labelId: string): void {
  const label = day.labels.find((l) => l.id === labelId)!;
  const span = { deviceId: stretch.span.deviceId, from: stretch.span.from > label.span.from ? stretch.span.from : label.span.from, to: stretch.span.to < label.span.to ? stretch.span.to : label.span.to };
  const most = Math.min(stretch.pictures, minutesBetween(span.from, span.to));
  const minutes = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: String(most), required: true });
  sheet('Give play time back', (shut) => h('form', { on: { submit: (e) => {
    e.preventDefault();
    const shown = day.suggestions.find((s) => s.span.deviceId === span.deviceId && s.span.from < span.to && span.from < s.span.to) ?? null;
    void call('correctMinutes', { id: newId(), childId, span, labelId, kind: 'give-back', minutes: minutes.valueAsNumber, appliesOn: day.localDate, suggestionShown: shown })
      .then((c) => { day.corrections.push(c); shut(); app.render(); toast(counted(c.minutes, 'minute') + ' given back.'); }, oops);
  } } },
    h('p', {}, 'Only if ' + childOf(app, childId).name + ' was charged play time for this. This page cannot see how much was charged.'),
    h('label', { class: 'field' }, h('span', {}, 'Minutes, up to ' + most), minutes),
    h('div', { class: 'row end' }, button('Cancel', shut, { class: 'quiet' }), h('button', { class: 'main' }, 'Give back'))));
}

/** Parent flags as a short list, so a marker on the ruler always has words somewhere. */
export function flagLines(app: App, childId: string, day: Day): HTMLElement[] {
  return day.flags.filter((f) => f.raisedBy.who === 'parent' || isChild(app)).map((f) => h('p', { class: 'flagline' }, icon('flag'),
    timeOf(f.minute) + ' ' + (f.raisedBy.who === 'parent' ? f.raisedBy.name + ' flagged this: ' + f.raisedBy.reason : 'You told us: ' + childFlagWords[f.raisedBy.what] + '. ' + (f.seen ? f.seen.by + ' has seen this.' : 'Not opened yet. Go and find ' + app.household.grown + '.'))));
}
/** Kept pictures are never kept quietly. The child reads the same line, and the note, as the parents. */
export function keptLines(app: App, day: Day): HTMLElement[] {
  return day.holds.filter((x) => x.released === null).map((x) => h('p', { class: 'flagline soft' }, h('span', {},
    (x.because.kind === 'parent' ? (x.because.name === me(app) ? 'You' : x.because.name) + ' kept' : 'We kept') + ' the pictures from ' + timeOf(x.span.from) + ' to ' + timeOf(addMinutes(x.span.to, -1))
    + (x.because.kind === 'parent' ? ': ' + x.because.note : isChild(app) ? ', because you told us.' : ', because ' + day.childName + ' told you.') + ' To look at again on ' + dayName(x.reviewOn) + '.'),
    !isChild(app) && button('Change', () => changeKeep(app, day, x), { class: 'link' })));
}
export const firstPicture = (day: Day, minute: string): StoredEvent | undefined => day.events.find((e) => e.minute >= minute && e.pictures.length > 0) ?? eventOf(day, day.events.at(-1)?.id ?? '');
