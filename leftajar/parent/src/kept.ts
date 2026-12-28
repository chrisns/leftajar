import { localDate, type DayView, type Kept } from '@leftajar/contract';
import { html, type Html } from './html.ts';
import { clock, longDate, sayDay } from './times.ts';
import { count } from './words.ts';

/** What is kept past its days, in the same words for a parent and for the child. Only a parent gets the buttons. */
export function drawKept(day: DayView, forParent: boolean): Html | false {
  const kept = day.kept ?? [];
  return kept.length > 0 && html`<section class="kept" data-key="kept" aria-label="${day.childName}'s kept pictures"><h3>Kept for longer</h3>
    ${kept.map((k) => html`<div data-key="${k.keepId}"><p><b>${sayDay(dateOf(k, day), day.today)}, ${clock(k.from, day.timeZone)} to ${clock(k.to, day.timeZone)}</b>, ${count(k.pictures, 'picture')}</p>
      <p>${k.by} kept ${k.pictures === 1 ? 'it' : 'them'} on ${longDate(localDate(k.keptAt, day.timeZone))}.${k.extendedBy && ` ${k.extendedBy} asked for longer.`}${k.note && ` The note says: ${k.note}`}</p>
      ${k.letGoBy && html`<p>${k.letGoBy} would let ${k.pictures === 1 ? 'it' : 'them'} go. That takes both grown-ups.</p>`}
      <p>${forParent ? 'Look again' : 'A grown-up will look again'} by ${longDate(k.reviewOn)}. If nobody does, ${k.pictures === 1 ? 'it is' : 'they are'} deleted on ${longDate(k.goesOn)}.</p>
      <p class="row"><button data-do="date" data-date="${dateOf(k, day)}">See that day</button>${forParent && html`<button class="quiet" data-do="longer" data-owner="${k.keepId}">Keep for longer</button><button class="quiet" data-do="let-go" data-owner="${k.keepId}">Let go</button>`}</p></div>`)}
    ${forParent && html`<p>There is no second copy of these.</p>`}</section>`;
}
const dateOf = (k: Kept, day: DayView): string => localDate(k.from, day.timeZone);

/** Is it time to look again? From three days before. */
export const dueSoon = (day: DayView): Kept[] => (day.kept ?? []).filter((k) => Date.parse(k.reviewOn) - Date.parse(day.today) <= 3 * 86_400_000);

/** The stretch that holds this moment already, on whichever laptop, if there is one. */
export const keeping = (day: DayView, at: string): Kept | undefined =>
  day.kept?.find((k) => Date.parse(k.from) <= Date.parse(at) && Date.parse(at) <= Date.parse(k.to));

/** For the child, about pictures locked away. It must not shame or frighten, and it never says what or how many they were. */
export const putAwayWords = 'Some pictures are put away. A grown-up will talk to you.';
