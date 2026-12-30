import type { DayView } from '@leftajar/contract';
import { html, type Html } from './html.ts';
import { picture } from './pictures.ts';
import { countWindows, inFrontOf, rowsOf, siteOf, stopsOf, type GapStop, type Group, type Row, type Stop } from './strips.ts';
import { clock, duration, sayDay } from './times.ts';
import { count, elseInFront, gapWords } from './words.ts';

export type Strip = Extract<Row, { kind: 'strip' }>;
const stripsAtFirst = 4;
const iso = (ms: number): string => new Date(ms).toISOString();

/** One child's day, newest strip first. The same for a parent and for the child. */
export function drawDay(day: DayView, options: { owner: string; showAll: boolean; /** Goes under each strip. */ under?: (strip: Strip, deviceId: string) => Html | false }): Html {
  const { owner, showAll, under } = options;
  const some = day.laptops.some((l) => l.minutes.length > 0);
  return html`${!some && html`<p class="nothing">No pictures ${day.localDate === day.today ? 'yet today' : 'on this day'}.</p>`}
    ${day.laptops.map((laptop) => {
      const rows = rowsOf(stopsOf(laptop)).reverse();
      // Cut just before the strip that is one too many, so a gap stays with the strip it follows.
      const strips = rows.flatMap((row, i) => (row.kind === 'strip' ? [i] : []));
      const end = showAll ? rows.length : strips[stripsAtFirst] ?? rows.length;
      const hidden = strips.filter((i) => i >= end).length;
      return html`<div data-key="${laptop.deviceId}">${day.laptops.length > 1 && html`<h3>${laptop.name}</h3>`}
        <div class="rows">${rows.slice(0, end).map((row) => drawRow(row, day.timeZone, `${owner}/${laptop.deviceId}`, (strip) => under?.(strip, laptop.deviceId) ?? false))}</div>
        ${hidden > 0 && html`<button class="quiet wide" data-do="more" data-owner="${owner}">Show ${count(hidden, 'earlier strip')}</button>`}</div>`;
    })}`;
}

function drawRow(row: Row, timeZone: string, where: string, under: (strip: Strip) => Html | false): Html {
  if (row.kind === 'break') return drawBreak(row.stop, timeZone);
  const { sites } = row;
  const others = sites.length - 3;
  return html`<section class="strip" data-key="${row.key}" aria-label="From ${clock(iso(row.from), timeZone)}">
    <h4>${clock(iso(row.from), timeZone)} to ${clock(iso(row.to), timeZone)}<small>${count(row.pictures, 'picture')}</small></h4>
    <p class="sites">${sites.slice(0, 3).map(({ site, minutes }) => html`<span>${site} <small>${minutes} min</small></span>`)}${others > 0 && html`<span>and ${others} more</span>`}</p>
    ${sites.length > 0 && row.several > 0 && html`<p class="several">More than one page was on screen for ${row.several} min. The times above count only the one in front.</p>`}
    <div class="film">${row.groups.map((group) => drawGroup(group, timeZone, where))}</div>${under(row)}</section>`;
}

function drawGroup(group: Group, timeZone: string, where: string): Html {
  return html`<div class="group${group.page ? '' : ' gap'}" data-key="${group.key}">
    <p class="page">${group.page && html`<b>${group.page.title || siteOf(group.page.url)}</b>`}</p>
    <div class="frames">${group.stops.map((stop, i) => drawFrame(stop, timeZone, where, i ? -1 : 0))}</div></div>`;
}

/** By keyboard only the first of a page is stopped at (`tab` is 0). Open it, and the rest are an arrow key away. */
function drawFrame(stop: Stop, timeZone: string, where: string, tab: 0 | -1): Html {
  const time = clock(iso(stop.from), timeZone);
  if (stop.kind === 'gap') {
    const { short } = gapWords(stop.gap.reason);
    return html`<button class="frame" data-key="${stop.key}" data-do="open" data-where="${where}" data-stop="${stop.key}" tabindex="${tab}" aria-label="${time}, ${short}">
      <span class="empty">${short}</span><time>${time}</time></button>`;
  }
  const { main, minute } = stop;
  const { all, half } = countWindows(minute);
  const note = [all > 1 && all + ' windows', half && 'half seen'].filter(Boolean).join(', ');
  const other = inFrontOf(minute);
  const front = other && elseInFront;
  return html`<button class="frame" data-key="${stop.key}" data-do="open" data-where="${where}" data-stop="${stop.key}" tabindex="${tab}" aria-label="${time}, ${main.page.title || siteOf(main.page.url)}${front && '. ' + front}">
    ${picture(main.picture.id, main.picture.hasSmall ? 'small' : 'full')}<time>${time}${note && html`<small>${note}</small>`}</time>${front && html`<small class="front">${front}</small>`}</button>`;
}

const drawBreak = (stop: GapStop, timeZone: string): Html =>
  html`<p class="break" data-key="${stop.key}"><b>${gapWords(stop.gap.reason).short}</b> <span>${clock(iso(stop.from), timeZone)} to ${clock(iso(stop.to), timeZone)}, ${duration(stop.to - stop.from)}</span></p>`;

/** One pair of buttons for every child shown. Moves only between days that hold something. */
export function dateBar(views: DayView[], shown: DayView): Html {
  const { localDate, today } = shown;
  const all = [...new Set([today, localDate, ...views.flatMap((v) => v.days)])].sort();
  const at = all.indexOf(localDate);
  const [before, after] = [all[at - 1], all[at + 1]];
  return html`<nav class="date" data-key="date" aria-label="Day"><button data-do="date" data-date="${before}" ${!before && 'disabled'}>Day before</button><h2 aria-live="polite">${sayDay(localDate, today)}</h2>
    <button data-do="date" data-date="${after === today ? '' : after}" ${!after && 'disabled'}>Day after</button></nav>`;
}

/** What the grey words mean, for whoever wonders. Both pages show all of it, whatever happened that day. */
export const drawKey = (): Html => html`<details class="key" data-key="gaps"><summary>What the gaps mean</summary><dl>
  ${(['not-in-use', 'not-pictured', 'other-app', 'failed', 'no-room', 'no-word'] as const).map(gapWords).map(({ short, long }) => html`<dt>${short}</dt><dd>${long}</dd>`)}
  <dt>Pictures do not show everything</dt><dd>A video floating in a small box, a side panel, a menu, a notification and any sound are missed, with no mark to say so. A small window floated above a bigger one can be missed too. If a window is split in two, only the half last clicked is pictured. A grey box may be a window on another desk. With several desks in use, a page can be missed. At most eight windows are pictured in a minute. With more, they take turns.</dd></dl></details>`;
