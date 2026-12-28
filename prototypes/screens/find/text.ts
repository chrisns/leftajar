import { helpSites } from '#contract';

/** One line of words read from a picture, and where it sits, in pixels. */
export type Line = { text: string; x: number; y: number; width: number; height: number };
/** What came of reading one picture. A picture that has no entry has not been read yet, which is a third thing. */
export type PictureWords = { state: 'read'; lines: Line[] } | { state: 'could-not-read' };
/** By picture id. */
export type WordsByPicture = ReadonlyMap<string, PictureWords>;

const helpNames = [
  ...helpSites.map((site) => site.domain), 'childline', 'nspcc', 'samaritans', 'kooth', 'give us a shout', 'ceop', '0800 1111', '08001111', '85258', '116 123',
];
/** A search page can be pictured, so a help service's name can be in the words. Such a line is never marked, found or used as a reason. */
export const namesHelp = (text: string): boolean => {
  const low = text.toLowerCase();
  return helpNames.some((name) => low.includes(name));
};

const swaps: Record<string, string> = { '0': 'o', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'ate', '@': 'a', '$': 's', '!': 'i' };
const chat: Record<string, string[]> = { u: ['you'], r: ['are'], ur: ['your'], youre: ['you', 'are'], im: ['i', 'am'] };
const squeeze = (word: string): string => word.replace(/(.)\1+/g, '$1');

/** Plain words: lower case, no accents, "don't" as "dont", punctuation as gaps. Keeps @, $ and ! when inside a word. */
export function plainWords(text: string): string[] {
  const flat = text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['‘’]/g, '');
  return (flat.match(/[\p{L}\p{N}@$!]+/gu) ?? []).map((w) => w.replace(/^!+|!+$/g, '')).filter((w) => w !== '');
}

type Token = { forms: string[]; spaced: boolean };
/** Undoes common dodges. Each token keeps every spelling it could be, so a wrong guess loses nothing. */
function tokens(text: string): Token[] {
  const out: Token[] = [];
  const words = plainWords(text);
  for (let i = 0; i < words.length; i++) {
    let end = i;
    while (end < words.length && words[end]!.length === 1) end++;
    if (end - i >= 3) { // "p a t h e t i c", "k.y.s"
      out.push({ forms: [words.slice(i, end).join('')], spaced: true });
      i = end - 1;
      continue;
    }
    const word = words[i]!;
    const long = chat[word];
    if (long) { out.push(...long.map((w) => ({ forms: [w], spaced: false }))); continue; }
    const forms = new Set([word]);
    if (/\p{L}/u.test(word)) for (const one of ['i', 'l']) forms.add([...word].map((c) => (c === '1' ? one : swaps[c] ?? c)).join(''));
    out.push({ forms: [...forms], spaced: false });
  }
  return out;
}

const same = (token: Token, wanted: string): boolean => wanted === '*' || token.forms.some((form) =>
  form === wanted || (/(.)\1\1/.test(form) && squeeze(form) === squeeze(wanted)) || (token.spaced && wanted.length >= 4 && form.includes(wanted)));

/** Entries of the list that are in the text, whole words only, spelled as the parents typed them. */
export function listedWords(text: string, list: readonly string[]): string[] {
  if (namesHelp(text)) return [];
  const here = tokens(text);
  return [...new Set(list)].filter((entry) => {
    const wanted = entry.toLowerCase().replace(/['’]/g, '').split(/\s+/).filter(Boolean);
    if (wanted.every((w) => w === '*')) return false;
    return here.some((_, at) => at + wanted.length <= here.length && wanted.every((w, n) => same(here[at + n]!, w)));
  });
}

/** Page titles without the app's name: "Rivers project - Google Docs" is "Rivers project". */
export const shortTitle = (title: string): string => {
  const plain = title.replace(/\s+[-|]\s+(Google (Docs|Slides|Sheets|Search|Drive)|YouTube)$/, '').trim() || 'A page with no name';
  return plain.length > 60 ? plain.slice(0, 57) + '...' : plain;
};
export const quoted = (text: string): string => '“' + text + '”';
export const joinWords = (words: readonly string[], last = 'and'): string =>
  words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' ' + last + ' ' + words.at(-1);
export const count = (n: number, one: string, many = one + 's'): string => n + ' ' + (n === 1 ? one : many);
