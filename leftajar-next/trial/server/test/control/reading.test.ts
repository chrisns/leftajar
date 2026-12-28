import { join } from 'node:path';
import type { PageWords, PictureWords } from '@leftajar/contract';
import { findInDay } from '@leftajar/find';
import { expect, test, vi } from 'vitest';
import { all, openDatabase } from '../../src/db.ts';
import { beat, day, everything, failsAs, minute, pictured, ready, setUp, start } from './helpers.ts';

const lines = (...texts: string[]): PictureWords => ({ state: 'read', lines: texts.map((text, i) => ({ text, x: 10, y: 20 * i, width: 100, height: 12 })) });
const comments = (pictureId: string, text: string): PageWords =>
  ({ pictureId, comments: { state: 'read', messages: [{ kind: 'comment', author: 'Linden Example', timeShown: '4:12 PM Today', text }], cutShort: false }, chat: { state: 'shut' } });
const doc = 'https://docs.google.com/document/d/rivers/edit';

test('an unkind comment is at the top of the list, in the words of the page, for the parent and the child', async () => {
  const { alex, blue } = await ready({ findInDay });
  await alex.call('saveWords', { marked: ['go away'], topics: [] });
  await blue.call('sendMinute', pictured(start - 2 * minute, 'https://atlas.example/', 'Atlas', 'p0'));
  await blue.call('sendMinute', pictured(start - minute, doc, 'Rivers project', 'p1'));
  await blue.call('sendPageWords', { pages: [comments('p1', 'your part is rubbish, go away')] });
  const notes = await alex.call('notes', { childId: 'juniper', localDate: null });
  expect(notes.toLookAt[0]).toMatchObject({ kind: 'messages', pictureIds: ['p1'], why: expect.stringContaining('go away') as string });
  expect(notes.messages).toMatchObject([{ notRead: 0, messages: [{ from: 'page', message: { author: 'Linden Example', text: 'your part is rubbish, go away' } }] }]);
  expect(notes.reading).toEqual({ on: false, notReadYet: 2, couldNotRead: 0 }); // No program here, and it says so.
  expect(await blue.call('myNotes', { localDate: null })).toEqual(notes);
});

test('pictures are read one at a time after they are saved, sealed, and go with their picture', async () => {
  let [now, most, reads] = [0, 0, 0];
  const read = async (picture: Uint8Array): Promise<PictureWords> => {
    [now, reads] = [now + 1, reads + 1];
    most = Math.max(most, now);
    expect(Buffer.from(picture).toString('latin1')).toContain('PIXELWORDS'); // the opened picture, not the sealed one
    await new Promise((resolve) => { setTimeout(resolve, 5); });
    now -= 1;
    return reads === 1 ? { state: 'could-not-read' } : lines('MOATANDKEEP');
  };
  const { alex, blue, family, clock, dataDir } = await ready({ findInDay, reader: { read } });
  for (const i of [1, 2, 3]) await blue.call('sendMinute', pictured(start - i * minute, 'https://atlas.example/', 'Atlas', 'p' + i));
  const reading = async () => (await alex.call('notes', { childId: 'juniper', localDate: null })).reading;
  await vi.waitFor(async () => { expect(await reading()).toEqual({ on: true, notReadYet: 0, couldNotRead: 1 }); }, { timeout: 8000 });
  expect([most, reads]).toEqual([1, 3]);
  expect(everything(dataDir).includes('MOATANDKEEP')).toBe(false);
  clock.now = start + 8 * day;
  await family.cleanUp();
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  expect(all(db, 'SELECT * FROM picture_words')).toEqual([]);
  db.close();
});

test('stopping does not wait for a slow picture, and it is read after the next start', async () => {
  let reading = (): void => undefined;
  const under = new Promise<void>((begun) => { reading = begun; });
  const first = await ready({ findInDay, reader: { read: () => { reading(); return new Promise(() => undefined); } } });
  await first.blue.call('sendMinute', pictured(start - minute, 'https://atlas.example/', 'Atlas', 'p1'));
  await under; // or it would stop before it had looked
  const began = Date.now();
  await first.close();
  expect(Date.now() - began).toBeLessThan(2000);
  const again = await setUp({ dataDir: first.dataDir, key: first.key, findInDay, reader: { read: async () => lines('MOATANDKEEP') }, maySearch: true });
  const alex = await again.parent();
  const notes = async () => (await alex.call('notes', { childId: 'juniper', localDate: null })).reading;
  await vi.waitFor(async () => { expect(await notes()).toEqual({ on: true, notReadYet: 0, couldNotRead: 0 }); }, { timeout: 8000 });
});

test('searching is off until the household turns it on, and then the child sees each search', async () => {
  const off = await ready({ findInDay });
  await expect(off.alex.call('search', { childId: 'juniper', words: 'moat' })).rejects.toEqual(failsAs('not-found'));
  expect((await off.alex.call('control', {})).maySearch).toBe(false);
  expect((await off.blue.call('myNotes', { localDate: null })).searches).toEqual([]);

  const { alex, blue, clock, family, dataDir, laptop } = await ready({ findInDay, maySearch: true });
  await blue.call('heartbeat', beat('0.3.0'));
  const red = await laptop('rowan');
  await blue.call('sendMinute', pictured(start - minute, doc, 'Rivers project', 'p1'));
  await blue.call('sendPageWords', { pages: [comments('p1', 'the moat is too wide')] });
  await red.call('sendMinute', pictured(start - minute, 'https://theirs.example/', 'Moat games', 'theirs'));
  clock.now = start + day;
  await blue.call('sendMinute', pictured(clock.now - minute, 'https://castles.example/', 'Moats and keeps', 'p2'));
  expect(await alex.call('search', { childId: 'juniper', words: 'Moat' })).toEqual({
    found: [{ pictureId: 'p2', localDate: '2026-12-09', foundIn: 'page-name', line: 'Moats and keeps' }, { pictureId: 'p1', localDate: '2026-12-08', foundIn: 'message', line: 'Linden Example: the moat is too wide' }],
    more: false, notRead: 2,
  });
  await expect(alex.call('search', { childId: 'juniper', words: '?!' })).rejects.toEqual(failsAs('bad-request'));
  await expect(alex.call('search', { childId: 'nobody', words: 'moat' })).rejects.toEqual(failsAs('not-found'));
  expect((await blue.call('myNotes', { localDate: null })).searches).toEqual([{ by: 'Alex', at: new Date(clock.now).toISOString(), words: 'Moat' }]);
  expect((await blue.call('myNotes', { localDate: '2026-12-08' })).searches).toEqual([]);
  expect((await red.call('myNotes', { localDate: null })).searches).toEqual([]);
  expect(everything(dataDir).includes('Moat')).toBe(false);
  clock.now = start + 9 * day;
  await family.cleanUp();
  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
  expect(all(db, 'SELECT * FROM searches')).toEqual([]);
  db.close();
});
