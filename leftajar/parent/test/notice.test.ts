import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { notice } from '../src/words.ts';

// Read aloud to a child once, before the first picture. A new line must push an old one out.
const most = 185;
const longest = 12;
const sentences = (days: number | null, messages = false, reading = false): string[] => notice(days, messages, reading).flatMap((line) => line.split(/(?<=[.?!])\s+/));
const length = (s: string): number => s.trim().split(/\s+/).length;
const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the list read to a child stays short', () => {
  for (const days of [7, null]) for (const [messages, reading] of [[true, true], [true, false], [false, false]] as const) {
    expect(sentences(days, messages, reading).filter((s) => length(s) > longest)).toEqual([]);
    expect(sentences(days, messages, reading).reduce((sum, s) => sum + length(s), 0)).toBeLessThanOrEqual(most);
  }
});
test('the list holds what a child must be told, and nothing untrue', () => {
  const told = notice(7, false, false).join(' ');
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
test('messages and reading: the child is told what is on, and what may be turned on, and never nothing', () => {
  const [all, some, none] = ([[true, true], [true, false], [false, false]] as const).map(([messages, reading]) => notice(7, messages, reading).join(' '));
  expect(all).toContain('Grown-ups can read and search Google document comments, and words in pictures.');
  expect(some).toContain('Grown-ups can read and search Google document comments. Words in pictures may follow.');
  expect(none).toContain('Grown-ups may turn on reading Google document comments, and words in pictures.');
});
test('a number of days that is not one is not said', () => {
  for (const days of [null, 0, 31, 2.5]) expect(notice(days, false, false).join(' ')).toContain('Pictures are kept for some days. Ask how many.');
});
test('the guide has a grown-up say what an open laptop shows, and keep out of the child account', () => {
  const guide = read('../../INSTALL.md').replaceAll('**', '');
  expect(guide).toContain('We will not show your pictures to any other child. Lock your laptop, or they can look.');
  expect(guide).toContain('Never use a child\'s account for your own things. Your mail would be in their pictures, and they can see them.');
  expect(guide).not.toContain('This version still leaves Zoom out');
});
