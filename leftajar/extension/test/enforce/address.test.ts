import { builtInSites } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { expect, test, vi } from 'vitest';
import { asYouTube, onePage, straightened } from '../../src/enforce/address.ts';
import { judgeAt } from '../../src/enforce/judge.ts';
import { State } from '../../src/enforce/state.ts';
import { FakeChrome } from './fake-chrome.ts';
import { juniper, start } from './laptop.ts';

async function kindOf(url: string): Promise<string> {
  const chrome = new FakeChrome(() => start);
  chrome.local.kept['enforce.rules'] = [juniper];
  vi.stubGlobal('chrome', chrome.api);
  const j = judgeAt(await State.load(), start, decide).of(url);
  return j.site + (j.shut ? ' ' + j.shut : '');
}

test('an address dressed up as homework is not homework', async () => {
  const tricks = [
    'https://www.bbc.co.uk/bitesize/..%2Fgames', 'https://www.bbc.co.uk/bitesize/%2e%2e%2fgames', 'https://www.bbc.co.uk/bitesize/..%252fgames',
    'https://www.bbc.co.uk/bitesize/..%5cgames', 'https://www.bbc.co.uk/bitesize/..;/games', 'https://www.bbc.co.uk/bitesize%2f..%2fgames',
    'https://docs.google.com/document/d/%65/abc/pub', 'https://docs.google.com/document/d%2Fe/abc/pub', 'https://docs.google.com/document/x/..%2Fd%2Fe%2Fabc%2Fpub', 'https://docs.google.com/document//d//e//abc',
    'https://docs.google.com@games.example/document/d/abc', 'https://docs.google.com.games.example/document/d/abc', 'https://games.example/docs.google.com/document/d/a', 'https://games.example/?x=https://docs.google.com/document/d/a',
    'https://games.example/#docs.google.com/document', 'https://bbc.co.uk.games.example/bitesize', 'https://www.bbc.co.uk/bitesizegames', 'https://xn--dcs-tna.google.com.evil.example/document',
    'blob:https://games.example/docs.google.com', 'https://games.example\\@docs.google.com/document/d/a', 'data:text/html,<title>docs.google.com/document</title>', 'view-source:https://docs.google.com/document/d/abc',
  ];
  for (const url of tricks) expect(['school', 'neutral', 'ours', 'help'], url).not.toContain(await kindOf(url));
});
test('a shut page stays shut however it is spelt', async () => {
  for (const url of ['https://www.youtube.com/shorts/a', 'https://m.youtube.com/%73horts/a', 'https://www.youtube.com/%2573horts/a', 'https://www.youtube.com//shorts/a', 'https://www.youtube.com/x/..%2fshorts/a', 'https://www.youtube.com./shorts/a', 'https://WWW.YOUTUBE.COM/shorts/a'])
    expect(await kindOf(url), url).toBe('closed closed');
});
test('ordinary homework, search and help are not mistaken for tricks', async () => {
  for (const url of ['https://docs.google.com/document/d/1aB_-x/edit?tab=t.0#heading=h.1', 'https://www.bbc.co.uk/bitesize/topics/z%20b', 'https://classroom.google.com/c/NjA/a/x', 'https://drive.google.com/drive/folders/1?q=a%2Fb', 'https://docs.google.com./document/d/abc'])
    expect(await kindOf(url), url).toBe('school');
  expect(await kindOf('https://www.google.com/search?q=..%2F')).toBe('neutral');
  expect(await kindOf('https://www.childline.org.uk/..%2F..%2Fx')).toBe('help');
  expect(builtInSites.map((s) => straightened('https://' + s.domain + (s.path ?? '/')))).toEqual(builtInSites.map(() => null));
});
test('straightening', () => {
  expect(straightened('https://a.example/x/..%2Fy;j=1//z%20w?q=1')).toBe('https://a.example/y/z%20w?q=1');
  expect(straightened('https://a.example/%zz%2f..%2f..%2fb')).toBe('https://a.example/b');
});
test('a youtu.be link is the video it stands for, and nothing else is', () => {
  for (const [url, video] of [['https://youtu.be/a-_B?t=4#x', 'a-_B&t=4#x'], ['http://www.youtu.be/abc/', 'abc&'], ['https://youtu.be/abc#x', 'abc&#x']] as const) expect(asYouTube(url)).toBe('https://www.youtube.com/watch?v=' + video);
  for (const url of ['', 'https://youtu.be/', 'https://youtu.be/a/b', 'https://youtu.be.evil.example/abc', 'https://notyoutu.be/abc', 'https://a.example/?x=https://youtu.be/abc']) expect(asYouTube(url)).toBe(url);
});
test('two videos are two pages, and one video is one however it is reached', () => {
  const keys = ['https://www.youtube.com/watch?v=abc', 'https://m.youtube.com/watch?t=9&v=abc&list=PL', 'https://youtu.be/abc?t=4'].map(onePage);
  expect(new Set(keys).size).toBe(1);
  expect(onePage('https://www.youtube.com/watch?v=xyz')).not.toBe(keys[0]);
  expect(onePage('https://a.example/p?level=1')).not.toBe(onePage('https://a.example/p?level=2'));
});
