import { afterEach, expect, test, vi } from 'vitest';
import { mostWordsBytes, PageWords, type Page } from '@leftajar-next/contract';
import { copyWords, inMessages } from '../src/copy.ts';

// The page itself is read in a real browser by scripts/browser.ts. Here only what goes on around it.
const page: Page = { url: 'https://docs.google.com/document/d/rivers/edit', title: 'Rivers - Google Docs' };
const picture = { id: 'p1', page };
const inside = (run: () => Promise<unknown>) => { const executeScript = vi.fn(run); vi.stubGlobal('chrome', { scripting: { executeScript } }); return executeScript; };
const shut = { comments: { state: 'shut' }, chat: { state: 'shut' } };
const yes = async (): Promise<Page> => page;
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

test('words go with their picture', async () => {
  inside(async () => [{ result: shut }]);
  expect(await copyWords(1, picture, yes)).toEqual({ pictureId: 'p1', ...shut });
});
test('a page that may not be pictured is never looked into', async () => {
  const looked = inside(async () => [{ result: shut }]);
  expect(await copyWords(1, picture, async () => null)).toBeNull();
  expect(await copyWords(1, picture, async () => { throw new Error('no such tab'); })).toBeNull();
  expect(await copyWords(1, { id: 'p1', page: { url: 'https://chat.example/room', title: '' } }, async () => ({ url: 'https://chat.example/room', title: '' }))).toBeNull();
  expect(looked).not.toHaveBeenCalled();
});
test('if the page changes while it is read, the words are thrown away', async () => {
  for (const after of [null, { ...page, url: 'https://docs.google.com/document/d/other/edit' }]) {
    inside(async () => [{ result: shut }]);
    const answers = [page, after];
    expect(await copyWords(1, picture, async () => answers.shift() ?? null)).toBeNull();
  }
});
test('a failure, nonsense or a page that never answers is "unreadable", never empty', async () => {
  const unreadable = { pictureId: 'p1', comments: { state: 'unreadable' }, chat: { state: 'unreadable' } };
  for (const answer of [async () => { throw new Error('gone'); }, async () => [], async () => [{ result: { comments: { state: 'panel-shut' }, chat: { state: 'shut' } } }]]) {
    inside(answer);
    expect(await copyWords(1, picture, yes)).toEqual(unreadable);
  }
  vi.useFakeTimers();
  inside(() => new Promise(() => undefined));
  const waiting = copyWords(1, picture, yes);
  await vi.advanceTimersByTimeAsync(2100);
  expect(await waiting).toEqual(unreadable);
});
test('messages to the server fit, and what was cut says so', () => {
  const long = (id: string, n: number): PageWords => PageWords.parse({ pictureId: id, chat: { state: 'shut' }, comments: { state: 'read', cutShort: false, messages: Array.from({ length: n }, (_, i) => ({ kind: 'comment', author: 'Linden', timeShown: null, text: i + ' ' + '\u{1F984}'.repeat(2000) })) } });
  const size = (pages: PageWords[]): number => new TextEncoder().encode(JSON.stringify({ pages })).length;
  const [huge] = inMessages([long('a', 300)]);
  expect(size(huge!)).toBeLessThanOrEqual(mostWordsBytes);
  expect(huge![0]!.comments).toMatchObject({ state: 'read', cutShort: true });
  const many = inMessages([...Array.from({ length: 9 }, (_, i) => long('s' + i, 1)), long('b', 30), long('c', 30)]);
  expect(many.map((m) => m.length)).toEqual([8, 2, 1]);
  expect(many.every((m) => size(m) <= mostWordsBytes)).toBe(true);
});
