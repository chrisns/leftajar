import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { describe, expect, test } from 'vitest';
import { DayNotes, lookOrder, type Answer, type FindInput, type Flag, type Page, type Panel, type PictureWords, type Posted } from '@leftajar/contract';
import { findInDay, searchWords, seenBefore, suggestedWords } from '../src/index.ts';
import { linesUnderATime } from '../src/messages.ts';
import { listedWords } from '../src/text.ts';
import { at, claim, comments, copied, dayOf, evenings, eveningDay, fixture, lines, otherMessages, scenes, sessions, sessionDay, type Taken } from './made-up.ts';

const start = '2026-12-08T16:00:00Z';
const T = (minutes: number): string => at(start, minutes);
const google = (path: string, title: string): Page => ({ url: 'https://docs.google.com/document/d/' + path + '/edit', title: title + ' - Google Docs' });
const rivers = google('rivers', 'Rivers project');
const site = (host: string, title: string, path = '/'): Page => ({ url: 'https://' + host + path, title });
const volcano = site('volcanofacts.example', 'Inside a volcano', '/inside');
const game = site('blockgames.example', 'Lava castle', '/lava');
const cloudgame = site('cloudgame.example', 'Invented Racer', '/play');
const say = (text: string, author: string | null = 'Linden Example', kind: Posted['kind'] = 'comment'): Posted => ({ kind, author, timeShown: '4:04 PM Today', text });
const unkind = say('your part is rubbish, go away');
const reply = say('that is not kind', 'Nell Example', 'reply');
const read = (messages: Posted[], cutShort = false): Panel => ({ state: 'read', messages, cutShort });
const shut: Panel = { state: 'shut' };
const unreadable: Panel = { state: 'unreadable' };
/** Minute n, one window in front. */
const on = (n: number, page: Page, comments?: Panel, chat: Panel = shut): Taken => ({ at: T(n), show: [{ id: 'p' + n, page, words: comments ? { comments, chat } : null }] });
const run = (n: number, from: number, page: Page): Taken[] => Array.from({ length: n }, (_, i) => on(from + i, page));
const said = (words: PictureWords, ...minutes: number[]) => new Map(minutes.map((n) => ['p' + n, words]));
/** A comment drawn at the side of a document, as tesseract places it. */
const drawn = (...side: string[]): PictureWords => ({ state: 'read', lines: [{ text: 'A river starts at its source', x: 72, y: 185, width: 800, height: 15 }, ...side.map((text, n) => ({ text, x: 1055, y: 92 + n * 22, width: 120, height: 10 }))] });
const list = { marked: [...suggestedWords], topics: [] };
/** Whatever else is tested, what comes out must fit the contract. */
const find = (input: FindInput) => {
  const found = findInDay(input);
  DayNotes.parse({ localDate: input.day.localDate, claims: input.claims, answers: input.answers, corrections: [], counted: [], flags: input.flags, words: input.words, ...found });
  return found;
};

describe('messages', () => {
  const doc = (...panels: (Panel | undefined)[]) => panels.map((p, n) => on(n, rivers, p));
  test('every message from anybody is listed as written, in the order first seen, with its pictures', () => {
    const { messages } = find(dayOf(doc(read([unkind]), read([unkind, reply]), read([reply]))));
    expect(messages).toEqual([{ page: rivers, notRead: 0, messages: [
      { from: 'page', message: unkind, deviceId: 'laptop-1', pictureIds: ['p0', 'p1'], first: T(0), last: T(1), copies: 1, noLongerOnPage: true },
      { from: 'page', message: reply, deviceId: 'laptop-1', pictureIds: ['p1', 'p2'], first: T(1), last: T(2), copies: 1, noLongerOnPage: false }] }]);
  });
  test('shut, unreadable or cut short never means a message has gone', () => {
    const after = (p: Panel) => find(dayOf(doc(read([unkind]), p))).messages[0]!.messages[0];
    for (const p of [shut, unreadable, read([], true)]) expect(after(p)).toMatchObject({ noLongerOnPage: false });
    expect(after(read([]))).toMatchObject({ noLongerOnPage: true });
  });
  test('one that comes back is there again, and ten copies are ten', () => {
    expect(find(dayOf(doc(read([unkind]), read([]), read(Array.from({ length: 10 }, () => unkind))))).messages[0]!.messages[0]).toMatchObject({ noLongerOnPage: false, copies: 10 });
  });
  test('a document nobody could read, or from a 0.1 laptop, says so and never "no messages"', () => {
    for (const p of [undefined, unreadable]) {
      const found = find(dayOf(doc(p, p, p)));
      expect(found.messages).toEqual([{ page: rivers, messages: [], notRead: 3 }]);
      expect(found.toLookAt[0]).toMatchObject({ kind: 'messages', why: 'Messages on “Rivers project” could not be copied. Not read in 3 pictures, so look at them' });
    }
    expect(find(dayOf([on(0, site('classroom.google.com', 'Class page'))])).messages[0]!.notRead).toBe(1);
  });
  test('one read with nothing there, and a site where nobody writes, are not listed', () => {
    expect(find(dayOf([on(0, rivers, read([])), on(1, volcano)])).messages).toEqual([]);
  });
  test('if copying fails, or the page says shut and the picture shows a message, the picture is used, with no name and no mark', () => {
    const pictures = said(drawn('Linden Example', '4:04 PM Today', 'your part is rubbish, go away'), 0);
    for (const p of [undefined, unreadable, shut]) {
      const found = find(dayOf(doc(p), { pictures, words: list }));
      expect(found.messages).toEqual([{ page: rivers, notRead: 1, messages: [{ from: 'picture', line: 'your part is rubbish, go away', deviceId: 'laptop-1', pictureIds: ['p0'], first: T(0), last: T(0) }] }]);
      expect(found.marks).toEqual([]);
    }
    expect(find(dayOf(doc(read([])), { pictures })).messages).toEqual([]);
  });
  test('a site we never copy is listed too, if its picture shows messages', () => {
    const found = find(dayOf([on(0, site('clubhut.example', 'Coding club'))], { pictures: said(drawn('Milo', '16:40 Today', 'my robot goes backwards'), 0) }));
    expect(found.messages[0]).toMatchObject({ notRead: 1, messages: [{ from: 'picture', line: 'my robot goes backwards' }] });
  });
  test('two laptops on one document are kept apart in the list of what to look at', () => {
    const found = find(dayOf([on(0, rivers, read([unkind])), { ...on(1, rivers), deviceId: 'laptop-2' }]));
    expect(found.messages).toHaveLength(1);
    expect(found.toLookAt.filter((r) => r.kind === 'messages').map((r) => [r.deviceId, r.pictureIds])).toEqual([['laptop-1', ['p0']], ['laptop-2', ['p1']]]);
  });
  test('words for a picture we do not hold are not mentioned anywhere', () => {
    const input = dayOf(doc(read([])));
    const found = find({ ...input, pages: [...input.pages, { pictureId: 'gone', comments: read([unkind]), chat: shut }], pictures: said(lines('secret'), 99) });
    expect(found.messages).toEqual([]);
    expect(found.reading).toEqual({ on: true, notReadYet: 1, couldNotRead: 0 });
  });
  test('a price is not a time, a name above the next time is not a message, and wrapped lines are joined', () => {
    const line = (text: string, y: number, x = 972) => ({ text, x, y, width: 100, height: 10 });
    expect(linesUnderATime([line('Hideout, 6.00', 10), line('For chewing', 30), line('4.15pm', 90), line('see you', 110)])).toEqual(['see you']);
    expect(linesUnderATime([line('Milo', 136), line('16:40 Today', 155), line('we made a new', 172), line('group today', 190), line('Ada', 236), line('16:41 Today', 255), line('ok', 272)])).toEqual(['we made a new group today', 'ok']);
  });
});

describe('marks only point', () => {
  const words = (text: string) => listedWords(text, suggestedWords);
  test('whole words only, and common dodges are undone', () => {
    for (const text of ['Scunthorpe and Essex', 'a skilled illustrator', 'looser trousers', 'a b c d e f']) expect(words(text)).toEqual([]);
    expect(['what an id!ot', 'l0ser', 'p a t h e t i c', 'smellllly', 'i h8 u', 'don\u{2019}t tell your mum'].map(words)).toEqual([['idiot'], ['loser'], ['pathetic'], ['smelly'], ['hate you'], ['dont tell *']]);
    expect(listedWords('hello there', ['*', '', '* *'])).toEqual([]);
  });
  test('a marked word is marked once, and a whole afternoon of them moves no row', () => {
    const taken = [on(0, volcano), on(1, rivers, read([say('hello')])), on(2, google('b', 'Second'), read([unkind])), on(3, google('b', 'Second'), read([unkind])), on(4, game)];
    const [with_, without] = [list, { marked: [], topics: [] }].map((w) => find(dayOf(taken, { words: w })));
    expect(with_!.marks.map((m) => [m.pictureId, m.because.kind === 'listed-word' && m.because.word])).toEqual([['p2', 'rubbish'], ['p2', 'go away']]);
    const order = (f: typeof with_) => f!.toLookAt.map((r) => [r.kind, r.from, r.pictureIds]);
    expect(order(with_)).toEqual(order(without));
    expect(with_!.toLookAt.slice(0, 2).map((r) => r.why.split('. ')[0])).toEqual(['1 message on “Rivers project”', '1 message on “Second”']);
  });
  test('new names and sites are said once, and not at all with nothing to compare', () => {
    const taken = [on(0, rivers, read([unkind])), on(1, rivers, read([unkind, reply])), on(2, volcano), on(3, volcano)];
    expect(find(dayOf(taken)).marks).toEqual([]);
    expect(seenBefore([])).toBeNull();
    const before = seenBefore([dayOf([on(0, rivers, read([reply]))])]);
    expect(find(dayOf(taken, { before })).marks).toEqual([{ pictureId: 'p0', because: { kind: 'new-name', name: 'Linden Example' } }, { pictureId: 'p2', because: { kind: 'new-site', site: 'volcanofacts.example' } }]);
  });
});

describe('help stays private', () => {
  const search = site('www.google.com', 'childline number - Google Search', '/search');
  test('a pictured search for a help service is never named, picked out, marked, found or a reason', () => {
    const taken = [...run(6, 0, search), on(6, volcano)];
    const found = find(dayOf(taken, { pictures: said(lines('Childline: 0800 1111'), 0, 1, 2, 3, 4, 5), words: { marked: ['childline', 'number'], topics: ['childline'] }, before: { names: new Set(), sites: new Set(['google.com', 'volcanofacts.example']) } }));
    expect(JSON.stringify(found)).not.toMatch(/childline|0800/i);
    expect(found.toLookAt.filter((r) => r.kind === 'at-random').flatMap((r) => r.pictureIds)).not.toContain('p0');
    expect(searchWords('number', [dayOf(taken)], true).found).toEqual([]);
    expect(listedWords('I hate you, ring Childline', suggestedWords)).toEqual([]);
  });
  test('a long gap says nothing, and only ends the session', () => {
    const found = find(dayOf([...run(3, 0, volcano), ...run(3, 12, volcano)]));
    expect(found.suggestions.map((s) => [s.from, s.to])).toEqual([[T(0), T(3)], [T(12), T(15)]]);
    expect(JSON.stringify(found)).not.toMatch(/gap|missing|not pictured/i);
  });
});

describe('for school, or own interest', () => {
  const poster = (minutes: number, words: string | null = 'volcano poster') => [claim('for-school', T(0), T(minutes), words)];
  const drift = [...run(6, 0, volcano), ...run(6, 6, game)];
  const lava = said(lines('Lava castle Level 4'), 6, 7, 8, 9, 10, 11);
  const one = (input: FindInput) => { const { suggestions } = find(input); expect(suggestions).toHaveLength(1); return suggestions[0]!; };
  test('school work that turns into a game, with the minute it changed', () => {
    const got = one(dayOf(drift, { claims: poster(12), pictures: lava }));
    expect(got).toMatchObject({ says: 'changed-part-way', changedAt: T(6), pictures: 12, from: T(0), to: T(12) });
    expect(got.reasons.map((r) => r.pictureIds)).toEqual([['p6', 'p7', 'p8', 'p9', 'p10', 'p11'], ['p6', 'p7', 'p8', 'p9', 'p10', 'p11']]);
  });
  test('pictures nobody has read cannot be said to lack a topic, and a topic word in one holds the claim back', () => {
    for (const pictures of [new Map<string, PictureWords>(), said(lines('Volcano world'), 6, 7, 8, 9, 10, 11)]) {
      const got = one(dayOf(drift, { claims: poster(12), pictures }));
      expect(got.says).toBe('cannot-tell');
      expect(got.reasons.map((r) => r.kind)).toEqual(['no-school-page']);
    }
  });
  test('three pictures are too few', () => expect(one(dayOf(run(3, 0, volcano)))).toMatchObject({ says: 'cannot-tell', because: 'Only 3 pictures. It needs 5.' }));
  test('"just finding out" is left alone, unless a suggestion would help', () => {
    const finding = (taken: Taken[], n: number) => find(dayOf(taken, { claims: [claim('finding-out', T(0), T(n), 'rivers')] })).suggestions;
    expect(finding(run(8, 0, volcano), 8)).toEqual([]);
    const visits = ['a', 'b', 'c'].flatMap((p, i) => [on(i * 2, rivers, read([])), on(i * 2 + 1, site('wet.example', 'Rivers ' + p, '/' + p))]);
    expect(finding(visits, 6)).toMatchObject([{ says: 'school' }]);
  });
  test('games, homework pages and searches are not asked about. A game under "for school" is', () => {
    const quiet = find(dayOf([...run(6, 0, rivers), ...run(20, 6, cloudgame)]));
    expect(quiet.suggestions).toEqual([]);
    expect(quiet.toLookAt.some((r) => r.kind === 'nobody-said')).toBe(false);
    expect(find(dayOf(run(6, 0, cloudgame), { claims: poster(6), pictures: said(lines('Lap 1'), 0, 1, 2, 3, 4, 5) })).suggestions).toMatchObject([{ says: 'own-interest' }]);
  });
  test('a minute with something unseen in front counts for nothing either way', () => {
    const show = [{ id: 'grey', page: game, front: false }];
    for (const odd of [{ at: T(12), show: ['grey-in-front' as const, ...show] }, { at: T(12), show, otherAppInFront: true }]) {
      const got = one(dayOf([...drift, odd], { claims: poster(13), pictures: new Map([...lava, ['grey', lines('Lava')]]) }));
      expect(got.pictures).toBe(12);
      expect(got.reasons.flatMap((r) => r.pictureIds)).not.toContain('grey');
    }
  });
  test('with no rules saved, only the built-in homework pages count as school', () => {
    expect(find(dayOf(run(6, 0, rivers), { rules: null })).suggestions).toEqual([]);
    expect(one(dayOf(run(6, 0, volcano), { rules: null }))).toMatchObject({ says: 'cannot-tell', reasons: [{ kind: 'no-school-page' }] });
  });
  test('two videos have one address, and are told apart by name', () => {
    const video = (title: string) => site('www.youtube.com', title + ' - YouTube', '/watch');
    const rows = find(dayOf([...run(6, 0, video('Volcanoes for children')), ...run(6, 6, video('(3) Funny otters'))])).toLookAt;
    expect(rows.filter((r) => r.kind === 'nobody-said')).toHaveLength(1);
    expect(find(dayOf([on(0, rivers), ...['a', 'b', 'c', '(2) c'].map((t, i) => on(i + 1, video('River ' + t)))], { claims: poster(5, 'river') })).suggestions[0]!.reasons.map((r) => r.text)).toContain('4 different pages have “river” in their name');
  });
  test('it can say nothing about minutes', () => expect(JSON.stringify(sessions.map((s) => find(sessionDay(s, new Map())).suggestions))).not.toMatch(/minute|time left|%|score/i));
});

describe('what to look at', () => {
  const flag = (more: Partial<Flag>): Flag => ({ id: 'f', deviceId: 'laptop-1', at: T(30), pictureId: 'p1', raised: { who: 'child', what: 'someone-was-horrible' }, seen: null, ...more });
  test('flags, then messages, then the rest, always in that order', () => {
    const taken = [on(0, game), on(1, volcano), ...run(6, 2, volcano), on(8, rivers, read([unkind])), ...run(5, 9, cloudgame)];
    const { toLookAt } = find(dayOf(taken, { flags: [flag({})], before: { names: new Set(), sites: new Set() } }));
    const order = toLookAt.map((r) => lookOrder.indexOf(r.kind));
    expect(order).toEqual(Object.values(order).sort((a, b) => a - b));
    expect(toLookAt.slice(0, 2).map((r) => r.kind)).toEqual(['flag', 'messages']);
    // Raised half an hour later about an earlier picture: that picture is the one shown.
    expect(toLookAt[0]).toMatchObject({ from: T(1), why: 'Juniper told you: someone was horrible. Nobody has opened it yet' });
    expect(toLookAt[0]!.pictureIds).toContain('p1');
    expect(new Set(toLookAt.flatMap((r) => r.pictureIds)).size).toBe(taken.length);
  });
  test('a flag about a day with no picture is still shown', () => expect(find(dayOf([], { flags: [flag({ pictureId: null })] })).toLookAt).toMatchObject([{ kind: 'flag', pictureIds: [] }]));
  test('a claim a parent has answered is not asked again. "Not sure" leaves it', () => {
    const answer = (says: Answer['says']): Answer => ({ id: 'a', childId: 'child-1', deviceId: 'laptop-1', from: T(0), to: T(6), says, by: 'Alex', at: T(90) });
    const rows = (...answers: Answer[]) => find(dayOf(run(6, 0, volcano), { claims: [claim('for-school', T(0), T(6), 'poster')], answers })).toLookAt.filter((r) => r.kind === 'said-school');
    expect(rows()[0]!.why).toMatch(/^Juniper said it was for school: “poster”\. Leftajar can't tell: /);
    expect([rows(answer('school')), rows(answer('own-interest')), rows(answer('not-sure'))].map((r) => r.length)).toEqual([0, 0, 1]);
  });
  test('what does not fit is counted, never dropped in silence', () => {
    const many = Array.from({ length: 9 }, (_, n) => on(n, site('site' + n + '.example', 'Page ' + n)));
    expect(find(dayOf(many, { before: { names: new Set(), sites: new Set() } })).notShown).toEqual([{ kind: 'new', rows: 4 }]);
  });
  test('it never gives an all clear, and the longest words still fit', () => {
    const long = 'x'.repeat(290);
    const found = find(dayOf([on(0, google('a', 'x'.repeat(280)), read([say(long, long.slice(0, 200))])), ...run(6, 1, site('a.example', long))], {
      words: { marked: [long], topics: Array.from({ length: 9 }, (_, n) => n + long) }, claims: [claim('for-school', T(0), T(7), long)], before: { names: new Set(), sites: new Set() },
      flags: [flag({ raised: { who: 'parent', by: long, words: long } })],
    }));
    expect(JSON.stringify([found, find(dayOf([]))])).not.toMatch(/all clear|nothing to worry|safe|looks fine/i);
  });
});

test('an empty day, and the same day in any order', () => {
  expect(find(dayOf([], { reading: false }))).toEqual({ messages: [], marks: [], suggestions: [], toLookAt: [], notShown: [], reading: { on: false, notReadYet: 0, couldNotRead: 0 } });
  const input = dayOf([on(0, volcano), on(1, rivers, read([unkind])), on(2, game)]);
  const [laptop] = input.day.laptops;
  expect(find({ ...input, day: { ...input.day, laptops: [{ ...laptop!, minutes: laptop!.minutes.toReversed() }] } })).toEqual(find(input));
});
test('search is refused unless the parents allow it. It says where, once, and how much nobody has read', () => {
  const day = dayOf([on(0, rivers, read([unkind])), on(1, rivers, read([unkind])), on(2, volcano)], { pictures: said(lines('Magma is melted rock'), 2) });
  expect(() => searchWords('river', [day], false)).toThrow('turned off');
  expect(() => searchWords(' ? ', [day], true)).toThrow('Nothing to search for');
  expect(searchWords('rubbish', [day], true)).toEqual({ found: [{ pictureId: 'p0', localDate: '2026-12-08', foundIn: 'message', line: 'Linden Example: your part is rubbish, go away' }], more: false, notRead: 2 });
  expect(['magm', 'volcan'].map((w) => searchWords(w, [day], true).found.map((f) => f.foundIn))).toEqual([['picture'], ['page-name']]);
});
test('it bundles for a browser, with nothing of Node or Chrome in it', async () => {
  const made = await build({ entryPoints: [new URL('../src/index.ts', import.meta.url).pathname], bundle: true, platform: 'browser', format: 'esm', write: false, logLevel: 'silent' });
  expect(made.outputFiles[0]!.text).not.toMatch(/\bchrome\.|node:/);
});

/** Not targets. They hold the measured results still, so that a change for better or worse has to be looked at. scripts/measure.ts shows each one. */
describe('measured on the invented pages, misses included', () => {
  const pictures = new Map(Object.entries((JSON.parse(readFileSync(fixture('read.json'), 'utf8')) as { pictures: Record<string, PictureWords> }).pictures));
  test('every scene and session gives something that fits the contract', () => {
    for (const s of scenes) find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture] ?? null }] }], { pictures, words: list }));
    for (const s of sessions) find(sessionDay(s, pictures));
  });
  test('NOT CAUGHT: nothing tells a parent that a game or chat with no times on show holds messages', () => {
    const silent = scenes.filter((s) => s.visible.length > 0 && find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture] ?? null }] }], { pictures })).messages.length === 0);
    expect(silent.map((s) => s.picture)).toEqual(['so-bad-30s', 'everyone-leave-30s', 'fades-13s', 'fades-40s', 'which-school-30s', 'boss-30s', 'game-friendly-30s']);
  });
  test('if Google renames its comments, the copier says shut and the picture still shows them', () => {
    const s = scenes.find((x) => x.picture === 'doc-code-changed-30s')!;
    expect(copied[s.picture]!.comments.state).toBe('shut');
    const found = find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture]! }] }], { pictures }));
    expect(found.messages[0]).toMatchObject({ notRead: 1, messages: s.visible.map((v) => ({ from: 'picture', line: v.text })) });
    // With no reading, or a bad one, nothing would say so.
    expect(find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture]! }] }])).messages).toEqual([]);
  });
  test('for school, or own interest: 18 sessions and 26 evenings', () => {
    // Outside what the answer sheet calls fair. egypt-project only says less than it could; the others say something untrue, or nearly.
    const unfair = [...sessions.filter((s) => find(sessionDay(s, pictures)).suggestions.some((x) => !s.fair.includes(x.says))).map((s) => s.id),
      ...evenings.filter((e) => find(eveningDay(e)).suggestions.some((x) => x.says !== 'cannot-tell' && x.says !== e.truth)).map((e) => e.id)];
    expect(unfair).toEqual(['egypt-project', 'maths-is-karts', 'F3', 'F4', 'F11']);
  });
  test('the word list', () => {
    const hits = (texts: string[]): number => texts.filter((t) => listedWords(t, suggestedWords).length > 0).length;
    const pages = (kind: string) => comments.filter((c) => c.kind === kind).map((c) => c.comments.map((x) => x.text).join(' \n '));
    expect(['blunt', 'ordinary', 'trick', 'secret', 'ok-comments'].map((k) => hits(pages(k)))).toEqual([12, 0, 10, 4, 5]);
    expect([hits(otherMessages.unkind), hits(otherMessages.friendly)]).toEqual([7, 1]);
  });
});
