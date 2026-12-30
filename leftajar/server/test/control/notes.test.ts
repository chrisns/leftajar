import { join } from 'node:path';
import { picturePath, type FindInput, type PageWords } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { notLookedAt } from '../../src/control/notes.ts';
import { openDatabase } from '../../src/db.ts';
import { all } from '../../src/db.ts';
import { at, claim, counts, day, drafts, everything, failsAs, minute, pictured, ready, start, withMessages, withReading } from './helpers.ts';

const words = (pictureId: string, author = 'Linden Example', text = 'You can colour the lava'): PageWords =>
  ({ pictureId, comments: { state: 'read', messages: [{ kind: 'comment', author, timeShown: '4:12 PM Today', text }], cutShort: false }, chat: { state: 'shut' } });
const nothingFound = { messages: [], marks: [], suggestions: [], toLookAt: [], notShown: [], reading: { on: true, notReadYet: 0, couldNotRead: 0 } };

test('the child and the parent get the same day, and it says that nobody has looked', async () => {
  const { alex, blue } = await ready();
  await blue.call('sendMinute', pictured(start - minute, 'https://docs.example/castles', 'Castles', 'p1'));
  await blue.call('sendMinute', pictured(start - 2 * minute, 'https://docs.example/castles', 'Castles', 'p2'));
  await blue.call('sendClaims', { claims: [claim()] });
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 2, 'trust', { claimId: 'claim-1' }) });
  await alex.call('saveWords', { marked: ['stupid'], topics: ['volcanoes'] });
  const mine = await blue.call('myNotes', { localDate: null });
  expect(await alex.call('notes', { childId: 'juniper', localDate: '2026-12-08' })).toEqual(mine);
  expect(mine).toMatchObject({
    localDate: '2026-12-08', counted: [{ as: 'trust' }, { as: 'trust' }], words: { marked: ['stupid'], topics: ['volcanoes'] },
    messages: [{ page: { title: 'Castles' }, messages: [], notRead: 2 }], reading: { on: false, notReadYet: 2, couldNotRead: 0 }, notShown: [{ kind: 'the-rest', rows: 1 }],
  });
  expect(notLookedAt({ laptops: [] }).notShown).toEqual([]);
  await expect(alex.call('notes', { childId: 'nobody', localDate: null })).rejects.toEqual(failsAs('not-found'));
});

test('a day says which parents have looked at it, by name and once each, and what they had chosen for sites on no list', async () => {
  const { alex, sam, blue, clock } = await ready();
  const mine = async () => await blue.call('myNotes', { localDate: '2026-12-08' });
  await blue.call('myDay', { localDate: null });
  expect(await mine()).toMatchObject({ lookedBy: [] }); // the child's own look is nobody's news
  expect(await mine()).not.toHaveProperty('unlistedAfter');
  await sam.call('day', { childId: 'juniper', localDate: '2026-12-08' });
  await alex.call('day', { childId: 'juniper', localDate: null });
  clock.now += 10 * minute;
  await alex.call('day', { childId: 'juniper', localDate: null });
  await alex.call('day', { childId: 'rowan', localDate: null });
  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: { ...drafts.juniper, unlistedAfter: 'uses-fun', trustMinutes: 45 } });
  expect(await mine()).toMatchObject({ lookedBy: ['Alex', 'Sam'], unlistedAfter: 'uses-fun' });
});

test('find/ is handed one day of one child, with what was seen before', async () => {
  const given: FindInput[] = [];
  const asked: (readonly string[])[] = [];
  const { alex, blue, laptop, clock } = await ready({
    household: withReading('juniper', 'rowan'), findInDay: (input) => { given.push(input); return nothingFound; },
    readPictures: (ids) => { asked.push(ids); return new Map([['p2', { state: 'could-not-read' as const }]]); },
  });
  const red = await laptop('rowan');
  await blue.call('sendMinute', pictured(start - minute, 'https://www.atlas.example/', 'Atlas', 'p1'));
  await red.call('sendMinute', pictured(start - minute, 'https://theirs.example/', 'Theirs', 'theirs'));
  await blue.call('sendPageWords', { pages: [words('p1', 'Before')] });
  await red.call('sendPageWords', { pages: [words('theirs', 'Theirs')] });
  await alex.call('notes', { childId: 'juniper', localDate: null });
  clock.now = start + day;
  await blue.call('sendMinute', pictured(clock.now - minute, 'https://docs.example/castles', 'Castles', 'p2'));
  await blue.call('sendPageWords', { pages: [words('p2')] });
  const notes = await alex.call('notes', { childId: 'juniper', localDate: null });
  expect(notes.reading).toEqual(nothingFound.reading);
  expect(given.map((g) => g.before)).toEqual([null, { names: new Set(['Before']), sites: new Set(['atlas.example']) }]);
  expect(given[1]).toMatchObject({ reading: true, pages: [words('p2')], rules: { version: 1 }, day: { localDate: '2026-12-09' } });
  expect(asked).toEqual([['p1'], ['p2']]);
});

test('words for a picture we do not hold are dropped without complaint, and a second copy changes nothing', async () => {
  const given: FindInput[] = [];
  const { blue, laptop, dataDir } = await ready({ household: withMessages('juniper', 'rowan'), findInDay: (input) => { given.push(input); return nothingFound; } });
  const green = await laptop('juniper');
  await blue.call('sendMinute', pictured(start - minute, 'https://docs.example/castles', 'Castles', 'p1'));
  await green.call('sendPageWords', { pages: [words('p1', 'Somebody Else')] }); // Not the laptop that took it.
  await blue.call('sendPageWords', { pages: [words('never-was'), words('p1')] });
  await blue.call('sendPageWords', { pages: [words('p1', 'Changed')] });
  await blue.call('myNotes', { localDate: null });
  expect(given[0]!.pages).toEqual([words('p1')]);
  for (const text of ['Linden Example', 'colour the lava']) expect(everything(dataDir).includes(text), text).toBe(false);
});

test('a child\'s flag reaches both parents until one opens it, even after its picture has gone', async () => {
  const { alex, sam, blue, control, clock, family } = await ready();
  const flag = { id: 'flag-1', at: at('16:30'), pictureId: 'still-on-its-way', what: 'someone-was-horrible' as const };
  await blue.call('raiseFlag', flag);
  await blue.call('raiseFlag', flag);
  const shown = { id: 'flag-1', deviceId: blue.deviceId, at: at('16:30'), pictureId: 'still-on-its-way', raised: { who: 'child', what: 'someone-was-horrible' }, seen: null };
  expect((await control()).unseenFlags).toEqual([shown]);
  clock.now = start + 20 * day;
  await family.cleanUp();
  expect((await sam.call('control', {})).children[0]!.unseenFlags).toEqual([shown]);
  await expect(sam.call('sawFlag', { childId: 'rowan', flagId: 'flag-1' })).rejects.toEqual(failsAs('not-found'));
  await sam.call('sawFlag', { childId: 'juniper', flagId: 'flag-1' });
  await alex.call('sawFlag', { childId: 'juniper', flagId: 'flag-1' });
  expect((await control()).unseenFlags).toEqual([]);
});

test('a child\'s flag about yesterday\'s picture stands on the day of the picture only', async () => {
  const { alex, blue, clock } = await ready();
  await blue.call('sendMinute', pictured(start - minute, 'https://docs.example/castles', 'Castles', 'p1'));
  clock.now = start + day;
  const flag = { id: 'flag-1', at: at('16:30', '2026-12-09'), pictureId: 'p1', what: 'someone-was-horrible' as const };
  await blue.call('raiseFlag', flag);
  const flagsOn = async (localDate: string) => (await alex.call('notes', { childId: 'juniper', localDate })).flags;
  expect(await flagsOn('2026-12-08')).toMatchObject([{ id: 'flag-1', at: flag.at, pictureId: 'p1', raised: { who: 'child' } }]);
  expect(await flagsOn('2026-12-09')).toEqual([]);
});

test('a parent\'s flag stands on the day of its picture, and the child sees it', async () => {
  const { alex, blue, control, clock, sam } = await ready();
  await blue.call('sendMinute', pictured(start - minute, 'https://docs.example/castles', 'Castles', 'p1'));
  clock.now = start + 2 * day;
  const flag = { id: 'flag-1', childId: 'juniper', pictureId: 'p1', words: 'Lovely castle' };
  await alex.call('flagPicture', flag);
  await alex.call('flagPicture', flag);
  await expect(sam.call('flagPicture', flag)).rejects.toEqual(failsAs('conflict'));
  await expect(alex.call('flagPicture', { ...flag, id: 'other', childId: 'rowan' })).rejects.toEqual(failsAs('not-found'));
  expect((await blue.call('myNotes', { localDate: '2026-12-08' })).flags).toMatchObject([{ id: 'flag-1', raised: { who: 'parent', by: 'Alex', words: 'Lovely castle' }, seen: { by: 'Alex' } }]);
  expect((await blue.call('myNotes', { localDate: null })).flags).toEqual([]);
  expect((await control()).unseenFlags).toEqual([]);
});

test('a picture counts as looked at once a parent opens it, not when a page fetches it or a child does, and it is never written down who or when', async () => {
  const { alex, sam, blue, dataDir } = await ready();
  for (const [i, id] of ['p1', 'p2'].entries()) await blue.call('sendMinute', pictured(start - (i + 1) * minute, 'https://docs.example/castles', 'Castles', id));
  const opened = async () => (await alex.call('notes', { childId: 'juniper', localDate: null })).opened;
  expect(await opened()).toEqual([]);
  // A small picture is missing, so a page fetches the full one by itself.
  for (const [who, size] of [[alex, 'full'], [alex, 'small'], [blue, 'full']] as const) expect((await who.get(picturePath('p1', size))).status).toBe(200);
  await expect(blue.call('openedPicture', { pictureId: 'p1' })).rejects.toEqual(failsAs('forbidden'));
  expect(await opened()).toEqual([]);
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const lines = () => all(db, 'SELECT * FROM record').length;
  const before = lines();
  await alex.call('openedPicture', { pictureId: 'p1' });
  await sam.call('openedPicture', { pictureId: 'p1' });
  await expect(alex.call('openedPicture', { pictureId: 'nothing' })).rejects.toEqual(failsAs('not-found'));
  expect([lines() - before, all(db, 'SELECT * FROM opened')]).toEqual([0, [{ picture_id: 'p1' }]]);
  expect([await opened(), (await blue.call('myNotes', { localDate: null })).opened]).toEqual([['p1'], ['p1']]);
  await sam.call('answer', { id: 'a', childId: 'juniper', deviceId: blue.deviceId, from: at('16:50'), to: at('17:00'), says: 'school' });
  expect(await opened()).toEqual(['p1']); // An answer is not a look.
  db.prepare("DELETE FROM pictures WHERE id = 'p1'").run();
  expect(all(db, 'SELECT * FROM opened')).toEqual([]);
  db.close();
});

test('a picture that a parent keeps past its days can be marked as looked at then, and others cannot', async () => {
  const { alex, blue, clock } = await ready();
  for (const [i, id] of [[1, 'kept'], [30, 'gone']] as const) await blue.call('sendMinute', pictured(start - i * minute, 'https://docs.example/castles', 'Castles', id));
  await alex.call('keepPicture', { keepId: 'keep-1', pictureId: 'kept', note: 'To talk about', reviewOn: null });
  clock.now = start + 8 * day;
  await alex.call('openedPicture', { pictureId: 'kept' });
  await expect(alex.call('openedPicture', { pictureId: 'gone' })).rejects.toEqual(failsAs('not-found'));
  expect((await alex.call('notes', { childId: 'juniper', localDate: '2026-12-08' })).opened).toEqual(['kept']);
});

test('a picture kept for longer keeps its words no longer than the usual days', async () => {
  const { alex, blue, clock, dataDir, family } = await ready({ household: withMessages('juniper') });
  await blue.call('sendMinute', pictured(start - minute, 'https://docs.example/castles', 'Castles', 'p1'));
  await blue.call('sendPageWords', { pages: [words('p1')] });
  await alex.call('keepPicture', { keepId: 'keep-1', pictureId: 'p1', note: null, reviewOn: null });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const held = (): number[] => ['pictures', 'page_words'].map((t) => all(db, `SELECT * FROM ${t}`).length);
  expect(held()).toEqual([1, 1]);
  clock.now = start + 8 * day;
  await family.cleanUp();
  expect(held()).toEqual([1, 0]);
  db.close();
});

test('after seven days all that was said and counted is hidden at once, then off the disk', async () => {
  const { alex, blue, clock, dataDir, family } = await ready({ household: withMessages('juniper') });
  await blue.call('sendMinute', pictured(start - minute, 'https://docs.example/castles', 'Castles', 'p1'));
  await blue.call('sendPageWords', { pages: [words('p1')] });
  await blue.call('sendClaims', { claims: [claim()] });
  await blue.call('sendCounted', { minutes: counts(at('16:00'), 20, 'fun', { claimId: 'claim-1' }) });
  await blue.call('ask', { kind: 'site', id: 'ask-1', at: at('16:30'), words: null, url: 'https://new.example/', title: 'New' });
  const span = { childId: 'juniper', deviceId: blue.deviceId, from: at('16:00'), to: at('16:20') };
  await alex.call('answer', { id: 'a', ...span, says: 'school' });
  await alex.call('correct', { id: 'c', ...span, answerId: 'a', way: 'give-back', minutes: 5, day: '2026-12-09' });
  await alex.call('flagPicture', { id: 'f', childId: 'juniper', pictureId: 'p1', words: 'Lovely' });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  const tables = ['counted', 'claims', 'answers', 'corrections', 'orders', 'asks', 'flags', 'page_words'];
  const rows = (): number[] => tables.map((t) => all(db, `SELECT * FROM ${t}`).length);
  expect(rows()).toEqual([20, 1, 1, 1, 1, 1, 1, 1]);
  const sealed = ['claims', 'asks', 'flags', 'page_words'].map((t) => Buffer.from(all<{ sealed: Uint8Array }>(db, `SELECT sealed FROM ${t}`)[0]!.sealed).subarray(-40));
  expect(sealed.map((bytes) => everything(dataDir).includes(bytes))).toEqual([true, true, true, true]);
  clock.now = start + 7 * day;
  expect(await blue.call('myNotes', { localDate: '2026-12-08' })).toMatchObject({ claims: [], answers: [], corrections: [], counted: [], flags: [], messages: [] });
  clock.now = Date.parse(at('04:00', '2026-12-17')); // The order was for the 9th, a day that ended at 04:00 on the 10th.
  await family.cleanUp();
  expect(rows()).toEqual(tables.map(() => 0));
  expect(sealed.map((bytes) => everything(dataDir).includes(bytes))).toEqual([false, false, false, false]);
  db.close();
});

test('a laptop cannot do what a parent can, nor a parent what a laptop can, and each opening is written down', async () => {
  const { alex, blue, post, dataDir } = await ready();
  const bearer = { authorization: 'Bearer ' + blue.token };
  const press = { childId: 'juniper', id: 'mine', press: { kind: 'give', minutes: 60 } };
  expect((await post('press', press, bearer)).status).toBe(403);
  expect((await post('saveRules', { childId: 'juniper', basedOn: 1, from: 'today', draft: drafts.juniper }, bearer)).status).toBe(403);
  expect((await post('myRules', {}, { cookie: alex.cookie })).status).toBe(403);
  expect((await post('control', {})).status).toBe(401);
  // A name that the sender puts in is not believed.
  await post('press', { ...press, by: 'Sam' }, { cookie: alex.cookie });
  expect((await alex.call('control', {})).children[0]!.orders[0]!.order.by).toBe('Alex');
  expect((await post('sendCounted', { padding: 'A'.repeat(200_001) }, bearer)).status).toBe(400);
  await blue.call('myNotes', { localDate: null });
  await alex.call('notes', { childId: 'juniper', localDate: null });
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  expect(all(db, "SELECT who_kind, child_id, detail FROM record WHERE did = 'opened-notes' ORDER BY seq").map((r) => ({ ...(r as object) }))).toEqual(
    ['laptop', 'parent'].map((who_kind) => ({ who_kind, child_id: 'juniper', detail: '2026-12-08' })));
  db.close();
});

test('what a child said of a page that was locked away no longer names it, to a parent or to the child', async () => {
  const { alex, blue } = await ready();
  const url = 'https://pictures.example/one';
  await blue.call('sendMinute', pictured(start, url, 'A secret title', 'bad-1'));
  await blue.call('sendMinute', pictured(start + 2 * minute, 'https://maths.example/', 'Maths', 'good-1'));
  const span = { from: at('16:58'), to: at('17:10') };
  const claims = [claim({ ...span, id: 'about-it', words: 'my own words', page: { url, title: 'A secret title' } }), claim({ ...span, id: 'about-maths', words: 'sums', page: { url: 'https://maths.example/', title: 'Maths' } })];
  await blue.call('sendClaims', { claims });
  const both = async () => [await alex.call('notes', { childId: 'juniper', localDate: null }), await blue.call('myNotes', { localDate: null })];
  expect(JSON.stringify(await both())).toContain('A secret title');
  await alex.call('lockPictures', { pictureIds: ['bad-1'] });
  await blue.call('sendClaims', { claims }); // sent again as it grows
  for (const notes of await both()) {
    expect(JSON.stringify(notes)).not.toMatch(/secret title|pictures\.example|my own words/);
    expect(notes.claims.find((c) => c.id === 'about-it')).toMatchObject({ button: 'for-school', page: null, words: null });
    expect(notes.claims.find((c) => c.id === 'about-maths')).toMatchObject({ words: 'sums', page: { title: 'Maths' } });
  }
});

test('with earlier pictures but no page words held, find/ is told nothing was seen before, so that not everybody is "new". With messages off, sites still are', async () => {
  for (const on of [true, false]) {
    const given: FindInput[] = [];
    const { alex, blue, clock } = await ready({ household: withMessages(...(on ? ['juniper'] : [])), findInDay: (input) => { given.push(input); return nothingFound; } });
    await blue.call('sendMinute', pictured(start - minute, 'https://www.atlas.example/', 'Atlas', 'p1'));
    clock.now = start + day;
    await alex.call('notes', { childId: 'juniper', localDate: null });
    expect(given.map((g) => g.before)).toEqual([on ? null : { names: new Set(), sites: new Set(['atlas.example']) }]);
  }
});
