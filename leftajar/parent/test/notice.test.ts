import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { notice } from '../src/words.ts';

// Read aloud to a child once, before the first picture. A new line must push an old one out.
const most = 185;
const longest = 12;
const sentences = (days: number | null, messages: boolean | null = null): string[] => notice(days, messages).flatMap((line) => line.split(/(?<=[.?!])\s+/));
const length = (s: string): number => s.trim().split(/\s+/).length;
const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the list read to a child stays short', () => {
  for (const days of [7, null]) for (const messages of [true, false, null]) {
    expect(sentences(days, messages).filter((s) => length(s) > longest)).toEqual([]);
    expect(sentences(days, messages).reduce((sum, s) => sum + length(s), 0)).toBeLessThanOrEqual(most);
  }
});
test('the list holds what a child must be told, and nothing untrue', () => {
  const told = notice(7, null).join(' ');
  for (const must of [
    /once a minute/, /[Hh]omework too/, /[Hh]iding our sign does not stop it/, /your friends type/, /your searches/, /name and address/,
    /So can you: click the Leftajar sign/, /camera or the microphone/, /leaves out video calls/, /see which call service you opened, and when/, /choose which work, and when/, /If a call upsets you, press the button/,
    /Fun time can be limited/, /ask for more/,
    /help pages like Childline/, /Other help pages might be pictured/, /banks/, /password/, /Nobody is told which page/, /kept for 7 days/,
    /keep some for longer/, /Pictures miss a lot/, /most searches naming a help service/, /AI chats are pictured/, /tell a grown-up/,
  ]) expect(told).toMatch(must);
  for (const never of ['does not look at you', 'all of them', 'blocked', 'monitor', 'flagged', 'screenshot', 'caught', 'secret', 'keep you safe', 'Help pages never shut', 'leaves out a search for']) {
    expect(told.toLowerCase()).not.toContain(never.toLowerCase());
  }
});
test('messages: said as they are when that is known, and as they could be when it is not', () => {
  const [on, off, unknown] = [true, false, null].map((m) => notice(7, m).join(' '));
  expect(on).toContain('Grown-ups can read and search Google document comments.');
  expect(unknown).toContain('may turn on reading Google document comments');
  expect(off).not.toContain('comments');
});
test('a number of days that is not one is not said', () => {
  for (const days of [null, 0, 31, 2.5]) expect(notice(days, null).join(' ')).toContain('The pictures are kept for some days. Ask how many.');
});
test('the guide has a grown-up say what an open laptop shows, and keep out of the child account', () => {
  const guide = read('../../INSTALL.md').replaceAll('**', '');
  expect(guide).toContain('We will not show your pictures to any other child. Lock your laptop, or they can look.');
  expect(guide).toContain('Never use a child\'s account for your own things. Your mail would be in their pictures, and they can see them.');
  expect(guide).not.toContain('This version still leaves Zoom out');
});
