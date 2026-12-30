import { ApiError, type PageWords } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { Laptop, homework } from './laptop.ts';

const said = (text = 'your part is rubbish, go away') => ({
  comments: { state: 'read', messages: [{ kind: 'comment', author: 'Linden Example', timeShown: '4:12 PM Today', text }], cutShort: false }, chat: { state: 'shut' },
});
/** A laptop of a child whose parents have turned messages on, and which has heard so. */
async function on(): Promise<Laptop> {
  const l = new Laptop();
  l.server.copyMessages = true;
  return l.joined();
}
const texts = (words: readonly PageWords[]): string[] => words.flatMap((w) => (w.comments.state === 'read' ? w.comments.messages.map((m) => m.text) : [w.comments.state]));

it('sends the messages of a document after its picture, once each', async () => {
  const l = await on();
  l.chrome.open(homework, { words: said() });
  await l.pass(3);
  const pictures = l.server.minutes.flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.picture.id] : []));
  expect(l.server.words.map((w) => w.pictureId)).toEqual(pictures);
  expect(pictures).toHaveLength(3);
  expect(texts(l.server.words)).toEqual(Array(3).fill('your part is rubbish, go away'));
  expect([l.shelf.words.size, l.saved.problems, l.server.problems]).toEqual([0, [], []]);
});

it('copies nothing from any other page, or from a document with a password box', async () => {
  const l = await on();
  l.chrome.close(l.chrome.open('https://atlas.example/', { words: said() }));
  l.chrome.open('https://atlas.example/', { words: said() });
  await l.pass(2);
  l.chrome.windows = []; l.chrome.tabs = [];
  l.chrome.open(homework, { words: said(), password: true });
  await l.pass(2);
  expect(l.server.minutes).toHaveLength(2);
  expect([l.server.words, l.shelf.words.size]).toEqual([[], 0]);
});

it('says unreadable, never empty, when a document makes no sense', async () => {
  const l = await on();
  l.chrome.open(homework, { words: { surprise: true } });
  await l.pass(1);
  expect(texts(l.server.words)).toEqual(['unreadable']);
});

it('keeps them out of the house, and sends them after the pictures, eight at a time', async () => {
  const l = await on();
  l.chrome.open(homework, { words: said() });
  l.online = false;
  await l.pass(10, { kill: true });
  expect([l.server.words.length, l.shelf.words.size]).toEqual([0, 10]);
  l.online = true;
  await l.pass(1);
  expect([l.server.words.length, l.server.batches, l.shelf.words.size, l.server.problems]).toEqual([11, [8, 3], 0, []]);
});

it('a server that has not got the call still gets every picture, and no note is written', async () => {
  const l = await on();
  l.server.takesWords = false;
  l.chrome.open(homework, { words: said() });
  await l.pass(5);
  expect([l.server.minutes.length, l.shelf.words.size, l.saved.problems]).toEqual([5, 0, []]);
});

it('one page it will not take is dropped alone, and a fault at home drops none', async () => {
  const l = await on();
  const tab = l.chrome.open(homework, { words: said('one') });
  l.server.refuseWords = () => new ApiError('internal', 'Something went wrong');
  await l.pass(1);
  tab.page.words = said('bad');
  await l.pass(1);
  tab.page.words = said('three');
  await l.pass(1);
  expect([l.server.minutes.length, l.shelf.words.size]).toEqual([3, 3]);
  l.server.refuseWords = (pages) => (texts(pages).includes('bad') ? new ApiError('bad-request', 'No') : null);
  await l.pass(1);
  expect(texts(l.server.words).toSorted()).toEqual(['one', 'three', 'three']);
  expect(l.shelf.words.size).toBe(0);
  expect(l.saved.problems.map((p) => p.what)).toContain('The words of a page could not be sent, so they were dropped.');
});

it('words that cannot be saved cost no picture', async () => {
  const l = await on();
  l.chrome.open(homework, { words: said() });
  l.shelf.addWords = async () => { throw new Error('QuotaExceededError'); };
  await l.pass(2);
  expect(l.server.minutes).toHaveLength(2);
  expect(l.gaps).toEqual(['other-app 1']); // from before the page was opened
  expect(l.saved.problems[0]?.what).toContain('could not be saved');
});

it('never sends one child\'s words as another\'s', async () => {
  const l = await on();
  l.chrome.open(homework, { words: said() });
  l.online = false;
  await l.pass(2);
  l.online = true;
  l.server.places[0]!.token = 'gone';
  await l.pass(1);
  l.chrome.windows = []; l.chrome.tabs = [];
  expect(await l.chrome.join({ code: 'WXYZ6789' })).toEqual({ ok: true });
  await l.pass(2);
  expect([l.server.words, l.shelf.words.size]).toEqual([[], 0]);
});

it.each([[undefined, 'a server that does not say'], [false, 'messages off'], ['yes', 'an answer it cannot read']])('no document is even read with copyMessages %s: %s', async (copyMessages, _why) => {
  const l = new Laptop();
  l.server.copyMessages = copyMessages as boolean | undefined;
  await l.joined();
  l.chrome.open(homework, { words: said() });
  await l.pass(3);
  expect([l.server.minutes.length, l.chrome.read, l.server.batches, l.shelf.words.size, l.saved.problems]).toEqual([3, [], [], 0, []]);
});

it('turned off while home is out of reach: what was copied never leaves the laptop', async () => {
  const l = await on();
  l.chrome.open(homework, { words: said() });
  l.online = false;
  await l.pass(3);
  expect(l.shelf.words.size).toBe(3);
  l.server.copyMessages = false;
  l.online = true;
  await l.pass(1);
  expect([l.server.batches, l.server.words, l.shelf.words.size]).toEqual([[], [], 0]);
  expect(l.server.sent.join()).not.toContain('rubbish');
  const read = l.chrome.read.length;
  await l.pass(2);
  expect(l.chrome.read).toHaveLength(read);
});

it('joined for another child, it copies nothing until home has said that it may', async () => {
  const l = await on();
  l.server.places[0]!.token = 'gone';
  await l.pass(1);
  l.server.copyMessages = undefined;
  l.chrome.open(homework, { words: said() });
  expect(await l.chrome.join({ code: 'WXYZ6789' })).toEqual({ ok: true });
  await l.worker.settled();
  await l.pass(2);
  expect([l.saved.copyMessages, l.chrome.read, l.shelf.words.size]).toEqual([null, [], 0]);
});

it('copies nothing until the child has been told, and nothing if that cannot be known', async () => {
  const l = await on();
  l.chrome.open(homework, { words: said() });
  l.told = async () => false;
  await l.pass(2);
  l.told = async () => { throw new Error('no disk'); };
  await l.pass(1);
  expect([l.server.minutes.length, l.chrome.read, l.shelf.words.size, l.server.words]).toEqual([3, [], 0, []]);
  l.told = async () => true;
  await l.pass(1);
  expect(texts(l.server.words)).toEqual(['your part is rubbish, go away']);
});
