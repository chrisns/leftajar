import { addDays, clockAt, playDay, rulesFor, standing, within, type Counted, type DayNotes } from '@leftajar/contract';
import type { Held } from './fun.ts';
import { html, type Html } from './html.ts';
import { answersIn, claimsIn, correctionsIn, countedAs, type Span } from './judge.ts';
import { buttonWords, countedSince, countedWords, minutes, minutesOf, stillWords } from './say.ts';
import { longDate } from './times.ts';

// What was said and counted about a stretch, in the same words for a parent and a child.

/** Have the parents chosen what becomes of sites on no list? */
export const hasClock = ({ rules, day }: Pick<Held, 'rules' | 'day'>): boolean => rulesFor(rules, day)?.unlistedAfter !== undefined;

export function claimLine(c: DayNotes['claims'][number], who: string, timeZone: string, clock = false): string {
  const late = Date.parse(c.pressedAt) > Date.parse(c.to);
  // Pressed on a page that was in front of them, it says only that. Said afterwards, on My pictures, it is still the child's own word.
  if (clock && !late && c.page === null && c.button === 'for-school') return `${who} pressed “${stillWords}”${c.words ? `, and wrote “${c.words}”` : ''}. ${clockAt(c.from, timeZone)} to ${clockAt(c.to, timeZone)}.`;
  return `${who} said: ${buttonWords[c.button].toLowerCase()}${c.words ? `, “${c.words}”` : ''}. ${clockAt(c.from, timeZone)} to ${clockAt(c.to, timeZone)}${late ? ', said afterwards' : ''}.`;
}
export function countedLine(sum: Record<Counted['as'] | 'said', number>, clock = false): string {
  const parts = (['fun', 'trust', 'said', 'school'] as const).filter((as) => sum[as] > 0).map((as) => `${minutes(sum[as])} ${(clock ? countedSince : countedWords)[as]}`);
  return parts.length > 0 ? 'Counted: ' + parts.join(', ') + '.' : 'Nothing was counted.';
}
/** Seconds of fun here that a parent's answer stands for as school. */
export const freedIn = (notes: DayNotes, span: Span): number => notes.counted.filter((m) => m.as === 'fun' && m.deviceId === span.deviceId && within(span, m.at)
  && standing([], notes.answers, m.deviceId, m.at)?.says === 'school').reduce((sum, m) => sum + m.seconds, 0);
/** As it was that day: "for the next day" still reads right a week later. */
const forDay = (day: string, then: string): string => (day === addDays(then, 1) ? 'for the next day' : 'for ' + longDate(day));
export const answerLines = (notes: DayNotes, span: Span, timeZone: string): string[] => [
  ...answersIn(notes, span).map((a) => `${a.by} said ${{ school: 'school', 'own-interest': 'own interest', 'not-sure': 'not sure' }[a.says]} at ${clockAt(a.at, timeZone)}, for ${clockAt(a.from, timeZone)} to ${clockAt(a.to, timeZone)}.`),
  ...(freedIn(notes, span) > 0 ? [`${minutes(freedIn(notes, span))} no longer count as fun.`] : []),
  ...correctionsIn(notes, span).map((c) => (c.way === 'give-back' ? `${c.by} gave ${minutesOf(c.minutes)} back${c.day > playDay(c.at, timeZone) ? ' ' + forDay(c.day, playDay(c.at, timeZone)) : ''}.` : `${c.by} took ${minutesOf(c.minutes)} off.`)),
];
const guessWords = { school: 'this may be school', 'own-interest': 'this may be own interest', 'changed-part-way': 'this may have changed part way', 'cannot-tell': '' };
/** Goes under a strip. `clock`: the parents have chosen one for sites on no list. `who` is "Juniper", or "You" on the child's own page. */
export function drawTold(notes: DayNotes, span: Span, who: string, timeZone: string, button: Html | false, first: readonly string[] = [], clock = false): Html {
  const guess = notes.suggestions.find((g) => g.deviceId === span.deviceId && Date.parse(g.from) < Date.parse(span.to) && Date.parse(g.to) > Date.parse(span.from) && g.says !== 'cannot-tell');
  const lines = [...first, ...claimsIn(notes, span).map((c) => claimLine(c, who, timeZone, clock)), countedLine(countedAs(notes, span), clock), ...answerLines(notes, span, timeZone),
    ...(guess ? [`Only a guess, from page names: ${guessWords[guess.says]}.`] : [])];
  return html`<div class="told-under"><div>${lines.map((l) => html`<p>${l}</p>`)}</div>${button}</div>`;
}
