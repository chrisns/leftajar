import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { describe, expect, test } from 'vitest';
import { DayNotes, lookOrder, type FindInput, type Flag, type Page, type Panel, type PictureWords, type Posted } from '@leftajar/contract';
import { findInDay, searchWords } from '../src/index.ts';
import { linesUnderATime } from '../src/messages.ts';
import { wordsFromTsv } from '../src/ocr.ts';
import { plainWords } from '../src/text.ts';
import { at, claim, copied, dayOf, fixture, lines, scenes, type Taken } from './made-up.ts';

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
/** Whatever else is tested, what comes out must fit the contract. */
const find = (input: FindInput) => {
  const found = findInDay(input);
  DayNotes.parse({ localDate: input.day.localDate, claims: input.claims, answers: input.answers, corrections: [], counted: [], flags: input.flags, words: input.words, ...found });
  return found;
};

/** What the reader makes of these lines, one under another. */
const readAs = (...texts: string[]): PictureWords => wordsFromTsv(['level\tpage',
  ...texts.flatMap((text, n) => text.split(' ').map((word, w) => ['5', '1', n, '1', '1', w, 100 + 40 * w, 20 * n, 30, 10, 95, word].join('\t')))].join('\n'));

describe('messages', () => {
  test('a line under a time that names a help service is not kept, but the parent is told the picture was not read', () => {
    const words = readAs('Ada', '4:04 PM', 'dont you dare tell childline');
    expect(JSON.stringify(words)).not.toMatch(/childline|dare/i);
    const chat = site('chat.example', 'Class chat');
    const found = find(dayOf([on(0, chat)], { pictures: said(words, 0) }));
    expect(found.messages).toEqual([{ page: chat, messages: [], notRead: 1 }]);
    expect(found.toLookAt[0]).toMatchObject({ kind: 'messages', why: 'Messages on “Class chat” could not be copied. Not read in 1 picture, so look at them' });
    expect(JSON.stringify(found)).not.toMatch(/childline|dare/i);
  });
  test('it says nothing for a help search, or for a help service named away from any time', () => {
    const search = site('www.google.com', 'childline number - Google Search', '/search');
    expect(find(dayOf([on(0, search)], { pictures: said(readAs('Childline', '4:04 PM', 'Call Childline free'), 0) })).messages).toEqual([]);
    expect(find(dayOf([on(0, volcano)], { pictures: said(readAs('Ring Childline on 0800 1111', 'Volcanoes are mountains'), 0) })).messages).toEqual([]);
  });
  test('with messages off there are none, nothing is called a fault, and no picture is hidden', () => {
    const { messages, toLookAt } = find({ ...dayOf(doc(undefined, read([unkind]))), messagesOff: true });
    expect(messages).toEqual([]);
    expect(toLookAt.map((r) => r.kind)).not.toContain('messages');
    expect(JSON.stringify(toLookAt)).not.toMatch(/could not be copied|not read|rubbish/i);
    expect(new Set(toLookAt.flatMap((r) => r.pictureIds))).toEqual(new Set(['p0', 'p1']));
  });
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
  test('replies folded away and messages since removed are both said in what to look at', () => {
    const [row] = find(dayOf(doc(read([unkind]), read([]), read([reply], true)))).toLookAt;
    expect(row!.why).toBe('2 messages on “Rivers project”. Some were folded away in 1 picture. 1 message no longer on the page. Names shown: “Linden Example” and “Nell Example”');
  });
  test('a document nobody could read, or from a 0.1 laptop, says so and never "no messages"', () => {
    for (const p of [undefined, unreadable]) {
      const found = find(dayOf(doc(p, p, p)));
      expect(found.messages).toEqual([{ page: rivers, messages: [], notRead: 3 }]);
      expect(found.toLookAt[0]).toMatchObject({ kind: 'messages', why: 'Messages on “Rivers project” could not be copied. Not read in 3 pictures, so look at them' });
    }
    for (const host of ['classroom.google.com', 'chat.google.com', 'mail.google.com']) for (const pictures of [new Map<string, PictureWords>(), said({ state: 'could-not-read' }, 0)]) {
      expect(find(dayOf([on(0, site(host, 'Class page'))], { pictures })).messages, host).toMatchObject([{ messages: [], notRead: 1 }]);
    }
  });
  test('a name is quoted as a title is, so it cannot pass for our words', () => {
    const why = (name: string) => find(dayOf(doc(read([say('hello', name)])))).toLookAt[0]!.why;
    const start = '1 message on “Rivers project”. Names shown: ';
    expect(why('nobody. No unkind words found')).toBe(start + '“nobody. No unkind words found”');
    // Line breaks, direction overrides and our own curly quotes are taken out before the name is cut to length.
    expect(why('Ann”.\n\x07No\u{202e} “x')).toBe(start + '“Ann.  No x”');
    expect(why('“”\x07')).toBe(start + 'someone with no name shown');
    const before = { names: new Set<string>(), sites: new Set(['docs.google.com']) };
    const rows = find(dayOf(doc(read([say('hello', 'Ann”. All fine')])), { before })).toLookAt;
    expect(rows.find((r) => r.kind === 'new')!.why).toBe('A name not seen on earlier days: “Ann. All fine”');
  });
  test('one read with nothing there, and a site where nobody writes, are not listed', () => {
    expect(find(dayOf([on(0, rivers, read([])), on(1, volcano)])).messages).toEqual([]);
  });
  test('if copying fails, or the page says shut and the picture shows a message, the picture is used, with no name and no mark', () => {
    const pictures = said(drawn('Linden Example', '4:04 PM Today', 'your part is rubbish, go away'), 0);
    for (const p of [undefined, unreadable, shut]) {
      const found = find(dayOf(doc(p), { pictures }));
      expect(found.messages).toEqual([{ page: rivers, notRead: 1, messages: [{ from: 'picture', line: 'your part is rubbish, go away', deviceId: 'laptop-1', pictureIds: ['p0'], first: T(0), last: T(0) }] }]);
      expect(found.marks).toEqual([]);
    }
    expect(find(dayOf(doc(read([])), { pictures })).messages).toEqual([]);
  });
  test('a story with a time in it, in a document whose comments are shut, is not a message', () => {
    const story = (text: string): PictureWords => ({ state: 'read', lines: [text, 'and nobody was on it'].map((text, n) => ({ text, x: 72, y: 185 + n * 17, width: 300, height: 10 })) });
    for (const text of ['The train left at 4:15', 'Lunch 12:30', 'Ada 16:41']) {
      const found = find(dayOf(doc(shut), { pictures: said(story(text), 0) }));
      expect(found.messages, text).toEqual([]);
      expect(found.toLookAt.filter((r) => r.kind === 'messages'), text).toEqual([]);
      // Where the copier could not say, nothing changes.
      for (const p of [undefined, unreadable]) expect(find(dayOf(doc(p), { pictures: said(story(text), 0) })).messages[0]?.messages, text).toMatchObject([{ line: 'and nobody was on it' }]);
    }
    // A line that is only a time, with a day or date either side of it or a stray mark before it, is still read.
    for (const time of ['4:04 PM', '4:04 PM Today', 'Yesterday 4:04 PM', '4:04 PM Dec 5', '16:40, 5 December', 'Dec 5, 16:40', '| 4:04 PM Today']) {
      expect(find(dayOf(doc(shut), { pictures: said(drawn('Linden Example', time, 'go away'), 0) })).messages[0]?.messages, time).toMatchObject([{ line: 'go away' }]);
    }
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
  test('a time that shares its line with a name takes nothing from the message above', () => {
    const tight = (...texts: string[]) => linesUnderATime(texts.map((text, i) => ({ text, x: 972, y: 136 + 17 * i, width: 100, height: 10 })));
    expect(tight('Milo 16:40', 'nobody likes you', 'Ada 16:41', 'stop it')).toEqual(['nobody likes you', 'stop it']);
    // A time on its own, with a day either side of it, still has the name on the line above.
    for (const time of ['16:41', '16:41 Today', 'Yesterday 4:04 PM', '4:04 PM Dec 5']) expect(tight('16:40', 'go away', 'Ada', time, 'ok'), time).toEqual(['go away', 'ok']);
  });
});

describe('marks only point', () => {
  test('new names and sites are said once, and not at all with nothing to compare', () => {
    const taken = [on(0, rivers, read([unkind])), on(1, rivers, read([unkind, reply])), on(2, volcano), on(3, volcano)];
    expect(find(dayOf(taken)).marks).toEqual([]);
    const before = { names: new Set(['Nell Example']), sites: new Set(['docs.google.com']) };
    expect(find(dayOf(taken, { before })).marks).toEqual([{ pictureId: 'p0', because: { kind: 'new-name', name: 'Linden Example' } }, { pictureId: 'p2', because: { kind: 'new-site', site: 'volcanofacts.example' } }]);
  });
});

describe('help stays private', () => {
  const search = site('www.google.com', 'childline number - Google Search', '/search');
  test('a help search does not make its search site "new", and an ordinary search there afterwards still does', () => {
    const before = { names: new Set<string>(), sites: new Set(['volcanofacts.example']) };
    const found = find(dayOf([on(0, search), on(1, volcano)], { before }));
    expect(found.marks).toEqual([]);
    expect(found.toLookAt.filter((r) => r.kind === 'new')).toEqual([]);
    const later = on(2, site('www.google.com', 'volcanoes - Google Search', '/search'));
    expect(find(dayOf([on(0, search), later], { before })).marks).toEqual([{ pictureId: 'p2', because: { kind: 'new-site', site: 'google.com' } }]);
  });
  test('a pictured search for a help service is never named, picked out, marked, found or a reason', () => {
    const taken = [...run(6, 0, search), on(6, volcano)];
    const found = find(dayOf(taken, { pictures: said(lines('Childline: 0800 1111'), 0, 1, 2, 3, 4, 5), before: { names: new Set(), sites: new Set(['google.com', 'volcanofacts.example']) } }));
    expect(JSON.stringify(found)).not.toMatch(/childline|0800/i);
    expect(searchWords('number', [dayOf(taken)]).found).toEqual([]);
  });
  test('a page that names a help service is never picked at random', () => {
    // Nothing else puts these in a row, so only the guard keeps them from being picked. p3 shows that picking did happen.
    const taken = [on(0, search), on(1, site('www.google.com', 'samaritans phone number - Google Search', '/search')), on(2, site('school.example', 'Ring Childline')), on(3, volcano)];
    // Without "just finding out" the whole sitting would be asked about, which lists every picture before picking.
    const picked = find(dayOf(taken, { claims: [claim('finding-out', T(0), T(4), 'volcanoes')] })).toLookAt.filter((r) => r.kind === 'at-random').flatMap((r) => r.pictureIds);
    expect(picked).toEqual(['p3']);
  });
  test('an invisible character inside a word does not hide it from search', () => {
    const day = dayOf([on(0, volcano)], { pictures: said(lines('the vol\u{ad}cano erupts'), 0) });
    expect(searchWords('erupts', [day]).found).toHaveLength(1);
  });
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
  test('a picture from one laptop flagged on another is the one shown, under its own laptop', () => {
    const elsewhere: Taken = { ...on(2, game), deviceId: 'laptop-2' };
    const [row] = find(dayOf([on(1, volcano), elsewhere], { flags: [flag({ deviceId: 'laptop-2' })] })).toLookAt;
    expect(row).toMatchObject({ kind: 'flag', deviceId: 'laptop-1', from: T(1), pictureIds: ['p1'] });
  });
  test('a flag about a day with no picture is still shown', () => expect(find(dayOf([], { flags: [flag({ pictureId: null })] })).toLookAt).toMatchObject([{ kind: 'flag', pictureIds: [] }]));
  test('what does not fit is counted, never dropped in silence', () => {
    const many = Array.from({ length: 9 }, (_, n) => on(n, site('site' + n + '.example', 'Page ' + n)));
    expect(find(dayOf(many, { before: { names: new Set(), sites: new Set() } })).notShown).toEqual([{ kind: 'new', rows: 4 }]);
  });
  test('it never gives an all clear, and the longest words still fit', () => {
    const long = 'x'.repeat(290);
    const found = find(dayOf([on(0, google('a', 'x'.repeat(280)), read([say(long, long.slice(0, 200))])), ...run(6, 1, site('a.example', long))], {
      claims: [claim('for-school', T(0), T(7), long)], before: { names: new Set(), sites: new Set() },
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
test('search says where, once, and how much nobody has read', () => {
  const day = dayOf([on(0, rivers, read([unkind])), on(1, rivers, read([unkind])), on(2, volcano)], { pictures: said(lines('Magma is melted rock'), 2) });
  expect(() => searchWords(' ? ', [day])).toThrow('Nothing to search for');
  expect(searchWords('rubbish', [day])).toEqual({ found: [{ pictureId: 'p0', localDate: '2026-12-08', foundIn: 'message', line: 'Linden Example: your part is rubbish, go away' }], more: false, notRead: 2 });
  expect(['magm', 'volcan'].map((w) => searchWords(w, [day]).found.map((f) => f.foundIn))).toEqual([['picture'], ['page-name']]);
});
test('a word found late in a long line is in the part shown, with who wrote it', () => {
  const late = 'go on and on '.repeat(31) + 'Zébra';
  const day = dayOf([on(0, rivers, read([say(late)]))], { pictures: said(lines(late), 0) });
  const found = searchWords('zebra', [day]).found;
  expect(found.map((f) => f.foundIn)).toEqual(['message', 'picture']);
  for (const { line } of found) {
    expect(line).toMatch(/\.\.\..*and on Zébra$/);
    expect(line.length).toBeLessThanOrEqual(300);
  }
  expect(found[0]!.line).toMatch(/^Linden Example: \.\.\./);
});
test('it bundles for a browser, with nothing of Node or Chrome in it', async () => {
  const made = await build({ entryPoints: [new URL('../src/index.ts', import.meta.url).pathname], bundle: true, platform: 'browser', format: 'esm', write: false, logLevel: 'silent' });
  expect(made.outputFiles[0]!.text).not.toMatch(/\bchrome\.|node:/);
});

/** Not targets. They hold the measured results still, so that a change for better or worse has to be looked at. scripts/measure.ts shows each one. */
describe('measured on the invented pages, misses included', () => {
  const pictures = new Map(Object.entries((JSON.parse(readFileSync(fixture('read.json'), 'utf8')) as { pictures: Record<string, PictureWords> }).pictures));
  test('every scene gives something that fits the contract', () => {
    for (const s of scenes) find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture] ?? null }] }], { pictures }));
  });
  test('NOT CAUGHT: nothing tells a parent that a game or chat with no times on show holds messages', () => {
    const silent = scenes.filter((s) => s.visible.length > 0 && find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture] ?? null }] }], { pictures })).messages.length === 0);
    expect(silent.map((s) => s.picture)).toEqual(['so-bad-30s', 'everyone-leave-30s', 'fades-13s', 'fades-40s', 'which-school-30s', 'boss-30s', 'game-friendly-30s']);
  });
  test('98 messages: listed, missed with a warning, and missed in silence', () => {
    const same = (text: string): string => plainWords(text).join(' ');
    const totals = (failed: boolean) => {
      const count = { listed: 0, warned: 0, silent: 0 };
      for (const s of scenes) {
        const words = !failed ? copied[s.picture] ?? null : s.words ? { comments: unreadable, chat: unreadable } : null;
        const pages = find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words }] }], { pictures })).messages;
        const got = pages.flatMap((p) => p.messages.map((m) => same(m.from === 'page' ? m.message.text : m.line)));
        const warned = pages.some((p) => p.notRead > 0);
        for (const v of s.visible) count[got.includes(same(v.text)) ? 'listed' : warned ? 'warned' : 'silent'] += 1;
      }
      return count;
    };
    expect([totals(false), totals(true)]).toEqual([{ listed: 76, warned: 5, silent: 17 }, { listed: 66, warned: 15, silent: 17 }]);
  });
  test('if Google renames its comments, the copier says shut and the picture still shows them', () => {
    const s = scenes.find((x) => x.picture === 'doc-code-changed-30s')!;
    expect(copied[s.picture]!.comments.state).toBe('shut');
    const found = find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture]! }] }], { pictures }));
    expect(found.messages[0]).toMatchObject({ notRead: 1, messages: s.visible.map((v) => ({ from: 'picture', line: v.text })) });
    // With no reading, or a bad one, nothing would say so.
    expect(find(dayOf([{ at: T(0), show: [{ id: s.picture, page: s.page, words: copied[s.picture]! }] }])).messages).toEqual([]);
  });
});

describe('nothing is worked out from a search for help', () => {
  const search = site('www.google.com', 'childline number - Google Search', '/search');
  test('a help search whose picture shows a time gives no message, row, title or mark, and no line to find', () => {
    const taken = [on(0, search), on(1, volcano)];
    const pictures = said(lines('Opening hours', 'Closes 10:00 pm', 'someone is hurting me'), 0);
    const day = dayOf(taken, { pictures, before: { names: new Set(), sites: new Set(['volcanofacts.example']) } });
    const found = find(day);
    expect(found.messages).toEqual([]);
    expect(found.marks).toEqual([]);
    expect(new Set(found.toLookAt.flatMap((r) => r.pictureIds))).toEqual(new Set(['p1']));
    expect(JSON.stringify(found)).not.toMatch(/childline|hurting|google|a page/i);
    expect(searchWords('hurting', [day]).found).toEqual([]);
  });
  test('only a search is left out: a message, or another page, that names a help service stays', () => {
    const taken = [on(0, rivers, read([say('ring childline, please')])), on(1, google('g', 'The good Samaritan'))];
    const found = find(dayOf(taken));
    expect(found.messages[0]!.messages).toHaveLength(1);
    expect(found.toLookAt.flatMap((r) => r.pictureIds)).toEqual(expect.arrayContaining(['p0', 'p1']));
  });
  test('a help search that somebody flags is still shown, at its own time', () => {
    const flag: Flag = { id: 'f', deviceId: 'laptop-1', at: T(30), pictureId: 'p0', raised: { who: 'child', what: 'something-else' }, seen: null };
    const [row] = find(dayOf([on(0, search), on(1, volcano)], { flags: [flag] })).toLookAt;
    expect(row).toMatchObject({ kind: 'flag', from: T(0) });
    expect(row!.pictureIds).toContain('p0');
    expect(row!.why).not.toMatch(/childline/i);
  });
});

test('exclamation marks go from the edges of a word and stay inside it, however many there are', () => {
  expect(plainWords('!!Stop!! ok! a!b !!! y')).toEqual(['stop', 'ok', 'a!b', 'y']);
  const began = performance.now();
  expect(plainWords('!'.repeat(200_000) + 'x' + '!'.repeat(200_000) + 'y')).toHaveLength(1);
  expect(performance.now() - began).toBeLessThan(2000);
});
