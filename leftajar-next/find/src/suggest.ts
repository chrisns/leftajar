import {
  builtInSites, closest, pointsTo, Suggestion, within, type FindInput, type Page, type Reason, type SiteKind,
} from '@leftajar-next/contract';
import { minuteAfter, pageKey, sessionsOf, type Moment } from './day.ts';
import { count, joinWords, namesHelp, plainWords, quoted, short, shortTitle } from './text.ts';

export type Claimed = FindInput['claims'][number];
/** claim is what the child pressed for this stretch. ask: is there anything here to ask the child or a parent about? */
export type Suggested = { suggestion: Suggestion; claim: Claimed | null; ask: boolean; moments: readonly Moment[] };
type Settings = Pick<FindInput, 'rules' | 'pictures'>;

const fewest = 5;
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


type Clue = {
  pictureId: string; page: Page; school: boolean; beside: Page | null;
  /** The page's own name or address has a topic word. */
  named: string | null;
  /** fits: school page or named. off: neither, and the picture's words were read and do not have one either. Otherwise unclear. */
  state: 'fits' | 'off' | 'unclear'; read: boolean;
};

const kindOf = ({ url }: Page, { rules }: Settings): SiteKind => closest([...builtInSites, ...rules?.sites ?? []], url)?.kind ?? rules?.unlisted ?? 'either';

function clueFrom({ front, sights }: Moment, topics: Topics, settings: Settings): Clue | null {
  if (!front) return null; // what was in use is not in the picture, so that minute counts for nothing
  const { page, pictureId } = front;
  const isSchool = (p: Page): boolean => kindOf(p, settings) === 'school';
  const topicIn = (text: string): string | null => {
    if (namesHelp(text)) return null;
    const here = new Set(plainWords(text).map(stem));
    return [...topics].find(([topic]) => here.has(topic))?.[1] ?? null;
  };
  const beside = sights.find((s) => pageKey(s.page) !== pageKey(page) && isSchool(s.page))?.page ?? null;
  const named = topicIn(page.title + ' ' + decodePath(page.url));
  const seen = settings.pictures.get(pictureId);
  const read = seen?.state === 'read';
  const inPicture = read && seen.lines.some((line) => topicIn(line.text) !== null);
  const school = isSchool(page);
  return { pictureId, page, school, beside, named, read, state: school || named !== null ? 'fits' : read && !inPicture && beside === null ? 'off' : 'unclear' };
}
function decodePath(url: string): string {
  const path = new URL(url).pathname;
  try { return decodeURIComponent(path); } catch { return path; }
}

const ids = (clues: readonly Clue[]): string[] => clues.map((c) => c.pictureId);
const times = (n: number): string => (n === 2 ? 'twice' : n + ' times');
type Told = Pick<Suggestion, 'says' | 'because' | 'reasons' | 'changedAt'>;

/**
 * School or own interest, for one stretch of time. Facts come from page names, addresses and times. Words read from pictures
 * are used one way only: they can stop it saying "nothing here mentions volcanoes". They never count towards school.
 * It never says how sure it is, and nothing here can reach the minutes.
 */
function judge(moments: readonly Moment[], earlier: readonly Moment[], claim: Claimed | null, parentTopics: readonly string[], settings: Settings): Told & { pictures: number } {
  const topics = topicWords([...(claim?.words ? [claim.words] : []), ...parentTopics]);
  const cluesOf = (from: readonly Moment[]): Clue[] => from.map((m) => clueFrom(m, topics, settings)).filter((c) => c !== null);
  const clues = cluesOf(moments);
  const before = cluesOf(earlier);
  const answer = (says: Told['says'], reasons: readonly Reason[], because: string, changedAt: string | null = null) =>
    ({ says, because, changedAt, reasons: reasons.slice(0, 10).map((r) => ({ ...r, text: short(r.text) })), pictures: clues.length });
  if (clues.length === 0) return answer('cannot-tell', [], 'What was in use is not in these pictures.');
  if (clues.every((c) => c.school)) return answer('cannot-tell', [], 'Every page is on your homework list, so there was nothing to compare.');

  const topicList = joinWords([...topics.values()].slice(0, 5).map((t) => quoted(short(t, 30))), 'or') + (topics.size > 5 ? ' or your other topics' : '');
  const noTopic = (where: string, from: readonly Clue[]): Reason => ({ kind: 'no-page-matches-topic', text: 'No mention of ' + topicList + ' was found in ' + where, pictureIds: ids(from) });

  const tail = lastRun(clues, (c) => c.state === 'off');
  const first = clues.slice(0, clues.length - tail.length);
  if (topics.size > 0 && tail.length >= fewest && first.filter((c) => c.state === 'fits').length >= fewest) {
    const changedAt = moments.find((m) => m.front?.pictureId === tail[0]!.pictureId)!.at;
    return answer('changed-part-way', [
      noTopic('the last ' + tail.length + ' pictures', tail),
      { kind: 'no-school-page', text: 'No page from your homework list is in those pictures', pictureIds: ids(tail) },
      ...towardsSchool(first, before),
    ], 'It fitted at first, then the last ' + tail.length + ' pictures did not.', changedAt);
  }

  const facts = towardsSchool(clues, before);
  if (!clues.some((c) => c.school || c.beside)) facts.push({ kind: 'no-school-page', text: 'No page from your homework list is in these pictures', pictureIds: ids(clues) });
  const away = longestRun(clues, (c) => c.state === 'off');
  if (topics.size > 0 && away.length === clues.length) facts.push(noTopic('any page name or picture', clues));
  else if (topics.size > 0 && away.length >= fewest) facts.push(noTopic(away.length + ' pictures in a row', away));

  const kinds = (side: ReturnType<typeof pointsTo>): number => new Set(facts.map((r) => r.kind).filter((k) => pointsTo(k) === side)).size;
  const [school, own] = [kinds('school'), kinds('own-interest')];
  if (clues.length < fewest) return answer('cannot-tell', facts, 'Only ' + count(clues.length, 'picture') + '. It needs ' + fewest + '.');
  if (school >= 2 && own === 0) return answer('school', facts, 'Two kinds of fact point to school work.');
  if (own >= 2 && school === 0) return answer('own-interest', facts, 'Two kinds of fact point to their own interest.');
  if (school > 0 && own > 0) return answer('cannot-tell', facts, 'The facts point both ways.');
  if (facts.length > 0) return answer('cannot-tell', facts, 'Only one kind of fact. It needs two that agree.');
  if (clues.some((c) => !c.read)) return answer('cannot-tell', [], 'Some pictures have not been read, and the page names say nothing either way.');
  return answer('cannot-tell', [], 'The page names say nothing either way.');
}

/** 0.1 does not say which page opened another, so "opened from Classroom" can never be one of these. */
function towardsSchool(clues: readonly Clue[], earlier: readonly Clue[]): Reason[] {
  const reasons: Reason[] = [];
  const named = clues.filter((c) => !c.school && c.named !== null);
  const pages = new Set(named.map((c) => pageKey(c.page))).size;
  if (pages >= 3) {
    const found = [...new Set(named.map((c) => c.named!))].slice(0, 5).map((t) => quoted(short(t, 30)));
    reasons.push({ kind: 'pages-match-topic', text: pages + ' different pages have ' + joinWords(found, 'or') + ' in their name', pictureIds: ids(named) });
  }
  const returns = new Map<string, Clue[]>();
  const seen = new Set<string>();
  let last: string | null = null;
  for (const [i, c] of [...earlier, ...clues].entries()) {
    const key = pageKey(c.page);
    if (c.school && key !== last && seen.has(key) && i >= earlier.length) returns.set(key, [...(returns.get(key) ?? []), c]);
    seen.add(key);
    last = key;
  }
  for (const visits of returns.values()) if (visits.length >= 2) {
    reasons.push({ kind: 'returned-to-schoolwork', text: 'Went back to ' + shortTitle(visits[0]!.page.title) + ' ' + times(visits.length), pictureIds: ids(visits) });
  }
  const beside = clues.filter((c) => !c.school && c.beside);
  if (beside.length >= fewest) {
    reasons.push({ kind: 'returned-to-schoolwork', text: 'A page from your homework list, ' + shortTitle(beside[0]!.beside!.title) + ', was showing alongside in ' + beside.length + ' pictures', pictureIds: ids(beside) });
  }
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

/** The same choice as the contract's standing(): of two buttons at one moment, the later press. */
const claimAt = (claims: readonly Claimed[], { deviceId, at }: Moment): Claimed | null =>
  claims.filter((c) => c.deviceId === deviceId && within(c, at)).sort((a, b) => Date.parse(a.pressedAt) - Date.parse(b.pressedAt)).at(-1) ?? null;

/** A session, cut where the child's own button starts, stops or changes. */
function stretches(session: readonly Moment[], claims: readonly Claimed[]): { claim: Claimed | null; from: number; moments: Moment[] }[] {
  const out: { claim: Claimed | null; from: number; moments: Moment[] }[] = [];
  for (const [from, moment] of session.entries()) {
    const claim = claimAt(claims, moment);
    const last = out.at(-1);
    if (last && last.claim?.id === claim?.id) last.moments.push(moment); else out.push({ claim, from, moments: [moment] });
  }
  return out;
}

/**
 * One for each stretch where the child pressed a button, or where one was offered and nobody pressed. A stretch of only homework
 * pages, searches or games has nothing to ask about, so nothing is said. Where the child said "just finding out", only a
 * suggestion that helps them is given.
 */
export function suggestDay(moments: readonly Moment[], input: Pick<FindInput, 'rules' | 'pictures' | 'claims' | 'words'>): Suggested[] {
  const hasButton = (page: Page): boolean => ['either', 'play', 'ask'].includes(kindOf(page, input));
  return sessionsOf(moments).flatMap((session) => stretches(session, input.claims).flatMap(({ claim, from, moments: mine }): Suggested[] => {
    const ask = mine.some((m) => m.front && kindOf(m.front.page, input) !== 'school' && (claim !== null || hasButton(m.front.page)));
    if (!claim && !ask) return [];
    const told = judge(mine, session.slice(0, from), claim, input.words.topics, input);
    if (claim?.button === 'finding-out' && told.says !== 'school') return [];
    const last = mine.at(-1)!;
    const next = session[from + mine.length];
    const end = minuteAfter(last.at);
    const to = next && Date.parse(next.at) > Date.parse(last.at) && Date.parse(next.at) < Date.parse(end) ? next.at : end;
    return [{ suggestion: Suggestion.parse({ deviceId: last.deviceId, from: mine[0]!.at, to, ...told }), claim, ask, moments: mine }];
  }));
}
