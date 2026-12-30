import { namesHelp } from '@leftajar/contract';

/** A search page can be pictured, so a help service's name can be in the words. Such a line is never kept or found. */
export { namesHelp };

/** Plain words: lower case, no accents, "don't" as "dont", punctuation as gaps. Keeps @, $ and ! when inside a word. */
export function plainWords(text: string): string[] {
  const flat = text.normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu, '').toLowerCase().replace(/['‘’]/g, '');
  return (flat.match(/[\p{L}\p{N}@$!]+/gu) ?? []).map(noEdges).filter((w) => w !== '');
}
/** By hand, since a pattern for the end of a word takes for ever on thousands of "!" with a letter after them. */
function noEdges(word: string): string {
  let [from, to] = [0, word.length];
  while (word[from] === '!') from += 1;
  while (to > from && word[to - 1] === '!') to -= 1;
  return word.slice(from, to);
}

/** Page titles without the app's name: "Rivers project - Google Docs" is "Rivers project". One that names a help service is not repeated. */
export const shortTitle = (title: string): string => {
  const plain = title.replace(/^\(\d+\+?\) /, '').replace(/\s+[-|]\s+(Google (Docs|Slides|Sheets|Search|Drive)|YouTube)$/, '').trim();
  return plain === '' || namesHelp(plain) ? 'a page' : quoted(short(plain, 60));
};
/** Everything we write goes into a field with room for 300. */
export const short = (text: string, most = 300): string => (text.length > most ? text.slice(0, most - 3).trimEnd() + '...' : text);
export const quoted = (text: string): string => '“' + text + '”';
/** A name is whatever its owner typed, so it is quoted, with nothing left in it that could end the quote or reorder the line. */
export const quotedName = (name: string): string => {
  const plain = name.replace(/\p{Bidi_Control}|[“”]/gu, '').replace(/\p{Cc}/gu, ' ').trim();
  return plain === '' ? 'someone with no name shown' : quoted(short(plain, 30));
};
export const joinWords = (words: readonly string[], last = 'and'): string =>
  words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' ' + last + ' ' + words.at(-1);
export const count = (n: number, one: string, many = one + 's'): string => n + ' ' + (n === 1 ? one : many);
