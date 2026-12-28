import {
  groupIntoSessions, inSpan, minuteOf, pageKey, siteCovers, standingLabel, Suggestion, addMinutes,
  type Label, type Page, type Reason, type Session, type Site, type Span, type StoredEvent, type WindowOnScreen,
} from '#contract';
import { inOrder } from './messages.ts';
import { count, joinWords, namesHelp, plainWords, quoted, shortTitle, type WordsByPicture } from './text.ts';

export type SuggestSettings = {
  /** The family's list of school sites. */
  schoolSites: readonly Site[];
  /** Words a parent typed from the school's termly note: "Vikings, electricity, rivers". */
  parentTopics: readonly string[];
};
/** because: one plain sentence on why it could or could not suggest anything. For the page to show under the pictures. */
export type Suggested = { suggestion: Suggestion; because: string; childSaid: Label | null; onlySchoolPages: boolean };

const FEWEST_PICTURES = 5;
/** A site or a child can put any of these on any page, so they show nothing. */
const emptyWords = new Set(('homework school schoolwork work project projects report topic topics fact facts kid kids child children learn learning '
  + 'education class classroom lesson year page pages document doc docs slides sheet google search video videos youtube watch game games play best top '
  + 'the and for with from how what why who when where which are was were you your our about into this that not all can did does has have its make made '
  + 'looking look finding find after com www html index').split(' '));
const stem = (word: string): string => word.replace(/(?<=\p{L}{3})ies$/u, 'y').replace(/(?<=o|sh|ch|x|ss)es$/, '').replace(/(?<=\p{L}{3}[^s])s$/u, '');
/** Each topic as it was typed, by its stem, so "volcanoes" also finds "volcano" and the page shows the family's own word. */
type Topics = ReadonlyMap<string, string>;
const topicWords = (texts: readonly string[]): Topics => new Map(texts.filter((t) => !namesHelp(t)).flatMap(plainWords)
  .filter((w) => w.length >= 3 && !emptyWords.has(w) && !emptyWords.has(stem(w))).map((w): [string, string] => [stem(w), w]));

type Moment = {
  id: string; front: Page; school: boolean; beside: Page | null; openedFrom: Page | null;
  /** The page's own name or address has a topic word. */
  named: string | null;
  /** fits: school page or named. off: neither, and the picture's words were read and do not have one either. Otherwise unclear. */
  state: 'fits' | 'off' | 'unclear'; read: boolean;
};

function toMoment(event: StoredEvent, topics: Topics, settings: SuggestSettings, words: WordsByPicture): Moment | null {
  const isSchool = (page: Page): boolean => settings.schoolSites.some((site) => siteCovers(site, page.url));
  const windows = event.windows.filter((w): w is WindowOnScreen & { shown: object } => w.shown !== null);
  // A grey box in front could be anything, so that minute counts for nothing.
  if (event.windows.some((w) => w.front && w.shown === null)) return null;
  const front = (windows.find((w) => w.front) ?? windows[0])?.shown;
  if (!front) return null;
  const others = [...windows.map((w) => w.shown.page), ...event.alsoOpen.filter((o) => o.onScreen).map((o) => o.page)];
  const beside = others.find((page) => pageKey(page) !== pageKey(front.page) && isSchool(page)) ?? null;
  const wordsIn = (text: string): string | null => {
    if (namesHelp(text)) return null;
    const here = new Set(plainWords(text).map(stem));
    return [...topics].find(([topic]) => here.has(topic))?.[1] ?? null;
  };
  const named = wordsIn(front.page.title + ' ' + decodePath(front.page.url));
  const seen = words.get(front.pictureId);
  const read = seen?.state === 'read';
  const inPicture = read && seen.lines.some((line) => wordsIn(line.text) !== null);
  const school = isSchool(front.page);
  return {
    id: event.id, front: front.page, school, beside, openedFrom: front.openedFrom && isSchool(front.openedFrom) ? front.openedFrom : null, named, read,
    state: school || named !== null ? 'fits' : read && !inPicture && beside === null ? 'off' : 'unclear',
  };
}
function decodePath(url: string): string {
  const path = new URL(url).pathname;
  try { return decodeURIComponent(path); } catch { return path; }
}

const ids = (moments: readonly Moment[]): string[] => moments.map((m) => m.id);
const times = (n: number): string => (n === 2 ? 'twice' : n + ' times');

/**
 * Homework or own interest, for one stretch of time. Facts come from page names, addresses and times. Words read from
 * pictures are used one way only: they can stop it saying "nothing here mentions volcanoes". They never count towards homework.
 * It never says how sure it is, and nothing here can reach the minutes.
 */
export function suggestFor(span: Span, events: readonly StoredEvent[], childSaid: Label | null, settings: SuggestSettings, words: WordsByPicture): Suggested {
  const childWords = childSaid?.setBy.who === 'child' && childSaid.setBy.words ? [childSaid.setBy.words] : [];
  const topics = topicWords([...childWords, ...settings.parentTopics]);
  const here = inOrder(events).filter((e) => inSpan(span, e.deviceId, e.minute) && e.pictures.length > 0);
  const moments = here.map((e) => toMoment(e, topics, settings, words)).filter((m) => m !== null);
  const earlier = inOrder(events).filter((e) => e.deviceId === span.deviceId && e.minute < span.from && sameSession(events, e, span))
    .map((e) => toMoment(e, topics, settings, words)).filter((m) => m !== null);
  const onlySchoolPages = moments.length > 0 && moments.every((m) => m.school);
  const answer = (says: Suggestion['says'], reasons: Reason[], because: string, changedAt: string | null = null): Suggested =>
    ({ suggestion: Suggestion.parse({ span, says, changedAt, pictures: here.length, reasons: reasons.slice(0, 10) }), because, childSaid, onlySchoolPages });

  if (onlySchoolPages) {
    return answer('cannot-tell', [], 'Every page is on your school list, so there was nothing to compare.');
  }
  const topicList = joinWords([...topics.values()].slice(0, 5).map(quoted), 'or') + (topics.size > 5 ? ' or your other topics' : '');
  const tail = lastRun(moments, (m) => m.state === 'off');
  const before = moments.slice(0, moments.length - tail.length);
  const list = settings.schoolSites.length > 0;

  if (topics.size > 0 && list && tail.length >= FEWEST_PICTURES && before.filter((m) => m.state === 'fits').length >= FEWEST_PICTURES) {
    const changedAt = here.find((e) => e.id === tail[0]!.id)!.minute;
    return answer('changed-part-way', [
      ...towardsHomework(before, earlier),
      { kind: 'no-page-matches-topic', text: 'No mention of ' + topicList + ' was found in the last ' + tail.length + ' pictures', eventIds: ids(tail) },
      { kind: 'no-school-page', text: 'No page from your school list is in those pictures', eventIds: ids(tail) },
    ], 'It fitted at first, then the last ' + tail.length + ' pictures did not.', changedAt);
  }

  const yes = towardsHomework(moments, earlier);
  const no: Reason[] = [];
  if (list && moments.length > 0 && !moments.some((m) => m.school || m.beside)) {
    no.push({ kind: 'no-school-page', text: 'No page from your school list is in these pictures', eventIds: ids(moments) });
  }
  const away = longestRun(moments, (m) => m.state === 'off');
  if (topics.size > 0 && moments.length > 0 && moments.every((m) => m.state === 'off')) {
    no.push({ kind: 'no-page-matches-topic', text: 'No mention of ' + topicList + ' was found in any page name or picture', eventIds: ids(moments) });
  } else if (topics.size > 0 && away.length >= FEWEST_PICTURES) {
    no.push({ kind: 'no-page-matches-topic', text: 'No mention of ' + topicList + ' was found in ' + away.length + ' pictures in a row', eventIds: ids(away) });
  }
  const kinds = (reasons: Reason[]): number => new Set(reasons.map((r) => r.kind)).size;
  const facts = [...yes, ...no];
  if (here.length < FEWEST_PICTURES) return answer('cannot-tell', facts, 'Only ' + count(here.length, 'picture') + '. It needs ' + FEWEST_PICTURES + '.');
  if (kinds(yes) >= 2 && no.length === 0) return answer('homework', yes, 'Two kinds of fact point to school work.');
  if (kinds(no) >= 2 && yes.length === 0) return answer('personal', no, 'Two kinds of fact point to their own interest.');
  if (yes.length > 0 && no.length > 0) return answer('cannot-tell', facts, 'The facts point both ways.');
  if (facts.length > 0) return answer('cannot-tell', facts, 'Only one kind of fact. It needs two that agree.');
  if (moments.some((m) => !m.read)) return answer('cannot-tell', [], 'Some pictures have not been read, and the page names say nothing either way.');
  return answer('cannot-tell', [], 'The page names say nothing either way.');
}

function towardsHomework(moments: readonly Moment[], earlier: readonly Moment[]): Reason[] {
  const reasons: Reason[] = [];
  const named = moments.filter((m) => !m.school && m.named !== null);
  const pages = new Map(named.map((m) => [pageKey(m.front), m.front]));
  if (pages.size >= 3) {
    const found = [...new Set(named.map((m) => m.named!))];
    reasons.push({ kind: 'pages-match-topic', text: count(pages.size, 'different page') + ' have ' + joinWords(found.map(quoted), 'or') + ' in their name', eventIds: ids(named) });
  }
  // A school page open in another tab proves nothing. It must be gone back to, or on show.
  const returns = new Map<string, Moment[]>();
  const seen = new Set<string>();
  let last: string | null = null;
  for (const [i, m] of [...earlier, ...moments].entries()) {
    const key = pageKey(m.front);
    if (m.school && key !== last && seen.has(key) && i >= earlier.length) returns.set(key, [...(returns.get(key) ?? []), m]);
    seen.add(key);
    last = key;
  }
  for (const visits of returns.values()) if (visits.length >= 2) {
    reasons.push({ kind: 'returned-to-schoolwork', text: 'Went back to ' + quoted(shortTitle(visits[0]!.front.title)) + ' ' + times(visits.length), eventIds: ids(visits) });
  }
  const beside = moments.filter((m) => !m.school && m.beside);
  if (beside.length >= FEWEST_PICTURES) {
    reasons.push({ kind: 'returned-to-schoolwork', text: quoted(shortTitle(beside[0]!.beside!.title)) + ' was showing alongside in ' + beside.length + ' pictures', eventIds: ids(beside) });
  }
  const opened = moments.filter((m) => !m.school && m.openedFrom);
  if (opened.length > 0) reasons.push({ kind: 'opened-from-school-page', text: 'Opened from ' + quoted(shortTitle(opened[0]!.openedFrom!.title)), eventIds: ids(opened) });
  return reasons;
}

function lastRun<T>(items: readonly T[], test: (item: T) => boolean): T[] {
  let start = items.length;
  while (start > 0 && test(items[start - 1]!)) start--;
  return items.slice(start);
}
function longestRun<T>(items: readonly T[], test: (item: T) => boolean): T[] {
  let best: T[] = []; let run: T[] = [];
  for (const item of items) { run = test(item) ? [...run, item] : []; if (run.length > best.length) best = run; }
  return best;
}
const sameSession = (events: readonly StoredEvent[], event: StoredEvent, span: Span): boolean =>
  groupIntoSessions(events).some((s) => s.deviceId === span.deviceId && s.from <= event.minute && event.minute < s.to && s.from <= span.from && span.from < s.to);

/** A session, cut where the child's own answer starts, stops or changes. */
export function stretches(session: Session, labels: readonly Label[]): { span: Span; childSaid: Label | null }[] {
  const own = labels.filter((l) => l.setBy.who === 'child');
  const out: { span: Span; childSaid: Label | null }[] = [];
  for (const { minute } of session.cells) {
    const childSaid = standingLabel(own, session.deviceId, minute);
    const last = out.at(-1);
    if (last && last.childSaid?.id === childSaid?.id) last.span.to = addMinutes(minute, 1);
    else out.push({ span: { deviceId: session.deviceId, from: minute, to: addMinutes(minute, 1) }, childSaid });
  }
  return out;
}

/** One for each stretch with a picture in it. Where the child said "my own interest", only a suggestion that helps them is given. */
export function suggestDay(events: readonly StoredEvent[], labels: readonly Label[], settings: SuggestSettings, words: WordsByPicture): Suggested[] {
  return groupIntoSessions(events).flatMap((session) => stretches(session, labels))
    .filter(({ span }) => events.some((e) => e.pictures.length > 0 && inSpan(span, e.deviceId, e.minute)))
    .map(({ span, childSaid }) => suggestFor(span, events, childSaid, settings, words))
    .filter(({ childSaid, suggestion }) => childSaid?.label !== 'personal' || suggestion.says === 'homework');
}
