import { build } from 'esbuild';
import { describe, expect, test } from 'vitest';
import { Day, Highlight, PageMessages, suggestedChoices, Suggestion, type Channel, type StoredEvent } from '#contract';
import { day, events, pages } from '#fixtures';
import { judge, schoolSites, suggestSession, testSessions } from './bench/sessions.ts';
import { otherMessages, testPages } from './bench/draw.ts';
import { findInDay, listedWords, lookOrder, searchWords, suggestedWordList, type FindInput, type PictureWords } from './index.ts';
import { linesUnderATime } from './messages.ts';

const at = (time: string): string => '2026-12-15T' + time + ':00Z';
const lines = (...texts: string[]): PictureWords => ({ state: 'read', lines: texts.map((text, n) => ({ text, x: 0, y: n * 40, width: 100, height: 10 })) });
/** Words typed here by hand. Reading the real picture files is tested in ocr.test.ts. */
const words = new Map(events.flatMap((e) => e.pictures.map((p): [string, PictureWords] => [p.id,
  lines(e.windows[0]!.shown!.page === pages.game ? 'Lava castle Level 4 Score 1250' : e.windows[0]!.shown!.page === pages.volcano ? 'Inside a volcano' : 'How a river begins')])));
const input: FindInput = { ...day, words, wordList: suggestedWordList, before: null, settings: { schoolSites, parentTopics: [] } };
const read = (messages: Extract<Channel, { state: 'read' }>['messages'], cutShort = false): Channel => ({ state: 'read', messages, cutShort });
const linden = day.messages[0]!.rows[0]!;
if (linden.from !== 'page') throw new Error('fixture changed');
/** The same day with the comments panel replaced in the minutes given. */
const withComments = (change: Record<string, Channel>): StoredEvent[] => events.map((e) => {
  const comments = change[e.minute.slice(11, 16)];
  return comments ? { ...e, windows: e.windows.map((w) => (w.shown ? { ...w, shown: { ...w.shown, text: { comments, chat: { state: 'panel-shut' as const } } } } : w)) } : e;
});

describe('the invented afternoon', () => {
  const found = findInDay(input);
  test('messages come out exactly as written by hand', () => expect(found.messages).toEqual(day.messages));
  test('the marked line is the one marked by hand, and a second listed phrase in it is marked too', () => {
    expect(found.highlights[0]).toEqual(day.highlights[0]);
    expect(found.highlights.map((h) => h.because.kind === 'listed-word' && h.because.word)).toEqual(['rubbish', 'go away']);
  });
  test('the drift into a game is found at the same minute as by hand', () => {
    const byHand = day.suggestions[0]!;
    const mine = found.suggestions.find((s) => s.span.from === byHand.span.from)!;
    expect(mine).toMatchObject({ span: byHand.span, says: byHand.says, changedAt: byHand.changedAt, pictures: byHand.pictures });
    for (const reason of byHand.reasons) expect(mine.reasons.find((r) => r.kind === reason.kind)?.eventIds).toEqual(reason.eventIds);
  });
  test('it all fits the contract, and the day still parses with it in', () => {
    for (const m of found.messages) PageMessages.parse(m);
    for (const h of found.highlights) Highlight.parse(h);
    for (const s of found.suggestions) Suggestion.parse(s);
    Day.parse({ ...day, messages: found.messages, highlights: found.highlights, suggestions: found.suggestions });
  });
  test('the order events arrive in does not matter', () => expect(findInDay({ ...input, events: [...events].reverse() })).toEqual(found));
  test('it bundles for a browser', async () => {
    const result = await build({ entryPoints: [new URL('./index.ts', import.meta.url).pathname], bundle: true, platform: 'browser', format: 'esm', write: false, logLevel: 'silent' });
    expect(result.errors).toEqual([]);
  });
});

describe('messages', () => {
  const rows = (change: Record<string, Channel>, w = new Map<string, PictureWords>()) => findInDay({ ...input, events: withComments(change), words: w });
  test('shut, unreadable or cut short never means a message has gone', () => {
    const later = (c: Channel) => rows({ '16:05': c, '16:06': c, '16:12': c, '16:14': c }).messages[0]!.rows[0]!;
    for (const c of [{ state: 'panel-shut' }, { state: 'unreadable' }, read([], true)] as Channel[]) expect(later(c)).toMatchObject({ noLongerOnPage: false });
    expect(later(read([]))).toMatchObject({ noLongerOnPage: true });
  });
  test('one that comes back is on the page again, and ten copies are ten', () => {
    const ten = Array.from({ length: 10 }, () => linden.message);
    expect(rows({ '16:06': read([]), '16:14': read(ten) }).messages[0]!.rows[0]).toMatchObject({ noLongerOnPage: false, copies: 10 });
  });
  const picture = (...more: string[]) => new Map([['p-1604', { state: 'read' as const, lines: [
    { text: 'A river starts at its source', x: 72, y: 185, width: 800, height: 15 }, ...more.map((text, n) => ({ text, x: 1055, y: 92 + n * 22, width: 120, height: 10 })),
  ] }]]);
  test('when the text fails, the line under a time in the picture is used, with no name and no mark', () => {
    const found = rows({ '16:04': { state: 'unreadable' }, '16:05': { state: 'unreadable' } }, picture('Linden Example', '4:04 PM Today', 'your part is rubbish, go away'));
    expect(found.messages[0]!.rows).toContainEqual({ from: 'picture', line: 'your part is rubbish, go away', deviceId: 'laptop-1', eventIds: ['e-1604'], firstMinute: at('16:04'), lastMinute: at('16:04') });
    expect(found.messages[0]!.unreadableMinutes).toBe(3);
    expect(found.highlights).toEqual([]);
  });
  test('a line in the picture that was copied already is not listed twice, even if one letter was misread', () => {
    for (const line of ['your part is rubbish, go away', 'your part is rubb1sh, go away', 'your part is rubbish']) expect(rows({}, picture('Linden Example', '4:04 PM Today', line)).messages).toEqual(day.messages);
  });
  test('comments cut short count as not read, and the parent is told', () => {
    const found = rows({ '16:04': read([linden.message], true) });
    expect(found.messages[0]!.unreadableMinutes).toBe(day.messages[0]!.unreadableMinutes + 1);
    expect(found.look.items.find((i) => i.kind === 'messages')!.why).toContain('could not be read in 2 minutes,');
  });
  const typed = (...more: string[]) => new Map([['p-1604', lines('Rivers project', ...more)]]);
  test('talk typed in the document itself is listed, as read from the picture', () => {
    const talk = ['linden: nobody wants you in the group', 'nell: please stop', 'linden: delete this before your mum looks'];
    const found = findInDay({ ...input, events: withComments(Object.fromEntries(['16:02', '16:03', '16:04', '16:05', '16:06', '16:12', '16:14'].map((t) => [t, { state: 'panel-shut' as const }]))), words: typed(...talk) });
    expect(found.messages).toMatchObject([{ rows: talk.map((line) => ({ from: 'picture', line })), unreadableMinutes: 1 }]);
    expect(rows({}, typed('linden: nobody wants you here', 'Nell: please stop')).messages[0]!.rows).toHaveLength(day.messages[0]!.rows.length + 2);
  });
  test('a list of facts is not talk', () => expect(rows({}, typed('Length: 354 km', 'Source: Wales', 'Mouth: the sea', 'Note: check this')).messages).toEqual(day.messages));
  test('a page whose text always failed is listed, with nothing said to be clear', () => {
    const bad: Channel = { state: 'unreadable' };
    const found = rows(Object.fromEntries(['16:02', '16:03', '16:04', '16:05', '16:06', '16:12', '16:14'].map((t) => [t, bad])));
    expect(found.messages[0]).toMatchObject({ rows: [], unreadableMinutes: 7 });
    expect(found.look.items.find((i) => i.kind === 'messages')!.why).toContain('could not be read in 7 minutes');
  });
  const noText = (w: ReadonlyMap<string, PictureWords>) => findInDay({ ...input, words: w, events: events.map((e) => ({ ...e, windows: e.windows.map((x) => (x.shown ? { ...x, shown: { ...x.shown, text: null } } : x)) })) });
  test('when the laptop copied no text, a document is listed as not read, never left out', () => {
    expect(noText(new Map()).messages).toEqual([expect.objectContaining({ rows: [], unreadableMinutes: 7 })]);
    expect(noText(picture('Linden Example', '4:04 PM Today', 'your part is rubbish, go away')).messages[0]!.rows).toMatchObject([{ from: 'picture', line: 'your part is rubbish, go away' }]);
  });
  test('if the page says shut and the picture shows a message, the picture is believed and the minute counts as not read', () => {
    const found = rows({ '16:04': { state: 'panel-shut' }, '16:05': { state: 'panel-shut' } }, picture('Linden Example', '4:04 PM Today', 'something new'));
    expect(found.messages[0]!.rows).toContainEqual(expect.objectContaining({ from: 'picture', line: 'something new' }));
    expect(found.messages[0]!.unreadableMinutes).toBe(2);
  });
  test('a price is not a time', () => {
    const line = (text: string, y: number) => ({ text, x: 10, y, width: 100, height: 10 });
    expect(linesUnderATime([line('Hideout, 6.00', 10), line('For chewing', 30), line('4.15pm', 90), line('see you', 110)])).toEqual(['see you']);
  });
  test('the name above the next time is not taken for a message, and wrapped lines are joined', () => {
    const line = (text: string, y: number, height = 10) => ({ text, x: 972, y, width: 100, height });
    expect(linesUnderATime([line('Milo', 136), line('16:40 Today', 155), line('we made a new', 172), line('group today', 190), line('Ada', 236), line('16:41 Today', 255), line('ok', 272)]))
      .toEqual(['we made a new group today', 'ok']);
  });
});

describe('the word list', () => {
  const marks = (text: string) => listedWords(text, suggestedWordList);
  test('whole words only', () => {
    for (const text of ['Scunthorpe and Essex', 'a skilled illustrator', 'looser trousers', 'the sunflower died', 'a b c d e f']) expect(marks(text)).toEqual([]);
  });
  test('common dodges are undone', () => {
    expect(marks('what an id!ot')).toEqual(['idiot']);
    expect(marks('l0ser')).toEqual(['loser']);
    expect(marks('p a t h e t i c')).toEqual(['pathetic']);
    expect(marks('smellllly')).toEqual(['smelly']);
    expect(marks('i h8 u')).toEqual(['hate you']);
    expect(marks("don\u{2019}t tell your mum")).toEqual(['dont tell *']);
  });
  test('it knows nothing of ordinary-word unkindness. That is why every message is listed', () => {
    expect(marks('we voted and its better when you are not here')).toEqual([]);
  });
  test('a star alone, or an empty line, marks nothing', () => expect(listedWords('hello there', ['*', '', '* *'])).toEqual([]));
  test('a line naming a help service is never marked, found or a reason', () => {
    expect(marks('I hate you, ring Childline')).toEqual([]);
    const help = new Map([...words, ['p-1602', lines('childline phone number', 'river')]]);
    expect(searchWords('phone', events, help, { ...suggestedChoices, maySearch: true }).found).toEqual([]);
  });
  test('words read from pictures are never marked', () => {
    const rude = new Map([...words].map(([id]): [string, PictureWords] => [id, lines('you stupid little knight')]));
    expect(findInDay({ ...input, words: rude }).highlights).toEqual(findInDay(input).highlights);
  });
});

describe('new names and sites', () => {
  test('with no earlier days to compare, nothing is called new', () => expect(findInDay(input).highlights.every((h) => h.because.kind === 'listed-word')).toBe(true));
  test('each is said once, where first seen', () => {
    const before = { names: new Set(['Nell Example']), sites: new Set(['docs.google.com']) };
    const fresh = findInDay({ ...input, before }).highlights.filter((h) => h.because.kind !== 'listed-word');
    expect(fresh.map((h) => [h.eventId, h.because])).toEqual([
      ['e-1604', { kind: 'new-name', name: 'Linden Example' }], ['e-1609', { kind: 'new-site', site: 'volcanofacts.example' }], ['e-1616', { kind: 'new-site', site: 'blockgames.example' }]]);
  });
});

describe('the ranked list', () => {
  const plain = { ...input, labels: day.labels.filter((l) => l.setBy.who === 'child') };
  test('kinds keep their order, and marked words do not change it', () => {
    const before = { names: new Set<string>(), sites: new Set<string>() };
    const [marked, unmarked] = [suggestedWordList, []].map((wordList) => findInDay({ ...plain, wordList, before }).look.items);
    const order = marked!.map((i) => lookOrder.indexOf(i.kind));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(marked!.map((i) => [i.kind, i.eventIds])).toEqual(unmarked!.map((i) => [i.kind, i.eventIds]));
  });
  test('a homework claim nobody has answered is listed with its facts; one a parent answered is not', () => {
    const claim = findInDay(plain).look.items.find((i) => i.kind === 'said-homework')!;
    expect(claim.why).toMatch(/^Nell said homework: “volcano poster”\. It seems to change part way: /);
    expect(findInDay(input).look.items.some((i) => i.kind === 'said-homework')).toBe(false);
  });
  test('what does not fit is counted, never dropped in silence', () => {
    const many = events.filter((e) => e.windows.length > 0).map((e, n) => ({ ...e, windows: e.windows.map((w) => (w.shown ? { ...w, shown: { ...w.shown, page: { ...w.shown.page, url: 'https://site' + n + '.example/' } } } : w)) }));
    const { look } = findInDay({ ...plain, events: many, before: { names: new Set(['Linden Example', 'Nell Example']), sites: new Set() } });
    expect(look.items.filter((i) => i.kind === 'new')).toHaveLength(5);
    expect(look.notShown).toEqual([{ kind: 'new', rows: many.length - 5 }]);
  });
  test('it never gives an all clear', () => {
    const quiet = findInDay({ ...input, events: events.slice(0, 1), flags: [], labels: [], words: new Map() });
    expect(JSON.stringify([quiet, findInDay(input)])).not.toMatch(/all clear|nothing to worry|safe|looks fine/i);
    expect(quiet.picturesNotReadYet).toBe(1);
  });
  test('every picture is in at least one row', () => {
    const listed = new Set(findInDay(input).look.items.flatMap((i) => i.eventIds));
    expect(events.filter((e) => e.pictures.length > 0 && !listed.has(e.id))).toEqual([]);
  });
});

describe('homework or own interest', () => {
  const suggest = (more: Partial<FindInput>) => findInDay({ ...input, ...more }).suggested;
  const claim = (from: string) => (s: { suggestion: Suggestion }) => s.suggestion.span.from === at(from);
  test('three pictures are too few, and the child saying "own interest" is left alone', () => {
    expect(suggest({}).some(claim('16:39'))).toBe(false);
    const nobody = suggest({ labels: [] }).find(claim('16:39'))!;
    expect(nobody).toMatchObject({ suggestion: { says: 'cannot-tell' }, because: 'Only 3 pictures. It needs 5.' });
  });
  test('pictures nobody has read cannot be said to lack a topic', () => {
    const unread = suggest({ words: new Map() }).find(claim('16:09'))!;
    expect(unread.suggestion.says).toBe('cannot-tell');
    expect(unread.suggestion.reasons.some((r) => r.kind === 'no-page-matches-topic')).toBe(false);
  });
  test('a topic word seen in the picture stops the claim that it is missing, but is not a reason for homework', () => {
    const lava = new Map([...words].map(([id, w]): [string, PictureWords] => [id, Number(id.slice(2)) >= 1616 ? lines('Volcano world') : w]));
    const got = suggest({ words: lava }).find(claim('16:09'))!.suggestion;
    expect(got.says).toBe('cannot-tell');
    expect(got.reasons.some((r) => r.kind === 'pages-match-topic')).toBe(false);
  });
  test('a school page only open in another tab proves nothing', () => {
    const got = suggest({ labels: [] , events: events.filter((e) => e.minute >= at('16:16') && e.minute < at('16:22')) })[0]!.suggestion;
    expect(events.find((e) => e.id === 'e-1616')!.alsoOpen[0]!.page).toEqual(pages.rivers);
    expect(got.reasons.map((r) => r.kind)).toEqual(['no-school-page']);
  });
  test('with no school list and no topics it claims nothing', () => {
    for (const s of suggest({ labels: [], settings: { schoolSites: [], parentTopics: [] } })) expect(s.suggestion).toMatchObject({ says: 'cannot-tell', reasons: [] });
  });
  test('a minute with a grey box in front counts for nothing either way', () => {
    const grey = events.map((e) => (e.id === 'e-1618' ? { ...e, windows: [{ ...e.windows[0]!, front: false }, { ...e.windows[0]!, windowId: 9, front: true, shown: null }] } : e));
    const reasons = suggest({ events: grey }).find(claim('16:09'))!.suggestion.reasons;
    expect(reasons.flatMap((r) => r.eventIds)).not.toContain('e-1618');
  });
});

describe('searching the words', () => {
  const on = { ...suggestedChoices, maySearch: true };
  test('refused unless the parents turned it on', () => expect(() => searchWords('river', events, words, suggestedChoices)).toThrow('turned off'));
  test('says where each line was found, and gives it once', () => {
    expect(searchWords('rubbish', events, words, on).found).toEqual([{ eventId: 'e-1604', localDate: '2026-12-15', foundIn: 'page', line: 'Linden Example: your part is rubbish, go away' }]);
    expect(searchWords('lava', events, words, on).found.map((f) => f.foundIn)).toEqual(['title', 'picture']);
    expect(searchWords('volcan', events, words, on).found.length).toBeGreaterThan(0);
    expect(() => searchWords(' ? ', events, words, on)).toThrow('Nothing to search for');
  });
});

/** Not a target. It holds the measured results still, so a change that makes something better or worse has to be looked at. */
describe('measured results, misses included', () => {
  test('26 written evenings: 8 right, 15 not sure, 3 wrong', () => {
    const verdicts = testSessions.map((s) => ({ id: s.id, verdict: judge(s, suggestSession(s)?.suggestion.says ?? null) }));
    const of = (v: string) => verdicts.filter((x) => x.verdict === v);
    expect(of('WRONG').map((x) => x.id)).toEqual(['F3', 'F4', 'F11']);
    expect([of('right').length, of('not sure').length]).toEqual([8, 15]);
  });
  test('the word list', () => {
    const hits = (texts: string[]): number => texts.filter((t) => listedWords(t, suggestedWordList).length > 0).length;
    const texts = (kind: string) => testPages.filter((p) => p.kind === kind).map((p) => (p.comments ?? []).map((c) => c.text).join(' \n '));
    expect(['blunt', 'ordinary', 'trick', 'secret', 'ok-comments'].map((k) => hits(texts(k)))).toEqual([12, 0, 10, 4, 5]);
    expect([hits(otherMessages.unkind), hits(otherMessages.friendly)]).toEqual([7, 1]);
  });
});
