import { ApiError, type PageWords } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { Laptop, homework } from './laptop.ts';

const said = (text = 'your part is rubbish, go away') => ({
  comments: { state: 'read', messages: [{ kind: 'comment', author: 'Linden Example', timeShown: '4:12 PM Today', text }], cutShort: false }, chat: { state: 'shut' },
});
const texts = (words: readonly PageWords[]): string[] => words.flatMap((w) => (w.comments.state === 'read' ? w.comments.messages.map((m) => m.text) : [w.comments.state]));

it('sends the messages of a document after its picture, once each', async () => {
  const l = await new Laptop().joined();
  l.server.takesWords = true;
  l.chrome.open(homework, { words: said() });
  await l.pass(3);
  const pictures = l.server.minutes.flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [w.picture.id] : []));
  expect(l.server.words.map((w) => w.pictureId)).toEqual(pictures);
  expect(pictures).toHaveLength(3);
  expect(texts(l.server.words)).toEqual(Array(3).fill('your part is rubbish, go away'));
  expect([l.shelf.words.size, l.saved.problems, l.server.problems]).toEqual([0, [], []]);
});

it('copies nothing from any other page, or from a document with a password box', async () => {
  const l = await new Laptop().joined();
  l.server.takesWords = true;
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
  const l = await new Laptop().joined();
  l.server.takesWords = true;
  l.chrome.open(homework, { words: { surprise: true } });
  await l.pass(1);
  expect(texts(l.server.words)).toEqual(['unreadable']);
});

it('keeps them out of the house, and sends them after the pictures, eight at a time', async () => {
  const l = await new Laptop().joined();
  l.server.takesWords = true;
  l.chrome.open(homework, { words: said() });
  l.online = false;
  await l.pass(10, { kill: true });
  expect([l.server.words.length, l.shelf.words.size]).toEqual([0, 10]);
  l.online = true;
  await l.pass(1);
  expect([l.server.words.length, l.server.batches, l.shelf.words.size, l.server.problems]).toEqual([11, [8, 3], 0, []]);
});

it('a server that has never heard of them still gets every picture, and no note is written', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework, { words: said() });
  await l.pass(5);
  expect([l.server.minutes.length, l.shelf.words.size, l.saved.problems]).toEqual([5, 0, []]);
});

it('one page it will not take is dropped alone, and a fault at home drops none', async () => {
  const l = await new Laptop().joined();
  l.server.takesWords = true;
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
  const l = await new Laptop().joined();
  l.chrome.open(homework, { words: said() });
  l.shelf.addWords = async () => { throw new Error('QuotaExceededError'); };
  await l.pass(2);
  expect(l.server.minutes).toHaveLength(2);
  expect(l.gaps).toEqual(['other-app 1']); // from before the page was opened
  expect(l.saved.problems[0]?.what).toContain('could not be saved');
});

it('never sends one child\'s words as another\'s', async () => {
  const l = await new Laptop().joined();
  l.server.takesWords = true;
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
