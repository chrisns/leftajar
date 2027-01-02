import { isNewer, localDate, type DayView, type LaptopView, type Overview } from '@leftajar/contract';
import { drawCalls, drawNews } from './calls.ts';
import { bare } from './care.ts';
import type { Control } from './control.ts';
import { dateBar, drawDay, drawKey } from './day.ts';
import { html, type Html } from './html.ts';
import { drawKept, dueSoon } from './kept.ts';
import { picture } from './pictures.ts';
import { inFrontOf, latestMinute, siteOf } from './strips.ts';
import { pathTo, type Place } from './tabs.ts';
import { clock, longDate, sayDay, sayWhen } from './times.ts';
import { count, elseInFront } from './words.ts';

type Child = Overview['children'][number];
/** All that is known, for the drawing of it. */
export type Known = {
  overview: Overview;
  /** The server's time, counted on by this device's clock. */ now: number;
  timeZone: string;
  days: ReadonlyMap<string, DayView>; todays: ReadonlyMap<string, DayView>;
  showAll: ReadonlySet<string>; lost: boolean; checking: boolean; moving: boolean;
  /** Children with a day that could not be read this time. */ unread: ReadonlySet<string>;
  /** Of something pressed. */ problem: string | null;
  admin: boolean;
  control: Pick<Control, 'asks' | 'time' | 'orders' | 'under' | 'gives' | 'look' | 'rules'>;
};

/** Laptops speak once a minute. The same limit as "just now". */
const freshMs = 150_000;
const twoDaysMs = 48 * 3_600_000;
/** Never "none" for a day that has not been read. */
const notLoaded = 'Pictures not loaded yet';

const dateOf = (ms: number, zone: string): string => localDate(new Date(ms).toISOString(), zone);
/** "21:00", or "21:00 (Yesterday)" once that day is over. */
const clockAndDay = (instant: string, today: string, zone: string): string => {
  const date = localDate(instant, zone);
  return clock(instant, zone) + (date === today ? '' : ` (${sayDay(date, today)})`);
};
export const childName = ({ children }: Overview, childId: string): string => children.find((c) => c.childId === childId)?.name ?? 'a child';
/** "just now" may be said only while the server is answering, and has lately. */
const isCurrent = ({ lost, checking, now, overview }: Known): boolean => !lost && !checking && now - Date.parse(overview.serverTime) < 90_000;

/** One tab. What cannot wait is at the top of them all. */
export function drawPlace(known: Known, { tab, childId }: Place): Html {
  const { overview, now, timeZone: zone, lost, checking, problem } = known;
  const asOf = clockAndDay(overview.serverTime, dateOf(now, zone), zone);
  return html`${lost ? html`<p class="alarm" role="alert">Leftajar is not answering. This is how things were at ${asOf}. <button data-do="again">Try again</button></p>`
    : checking && html`<p class="checking" role="status">Checking. This is how things were at ${asOf}.</p>`}
    ${problem !== null && html`<p class="alarm" role="alert" data-key="problem">${problem} <button data-do="noted">OK</button></p>`}
    ${drawNews(tab === 'now' ? overview.children : overview.children.map((c) => ({ ...c, calls: [] })), now, zone, isCurrent(known))}
    ${overview.children.length === 0 ? noChildren(known.admin) : { now: drawNow, pictures: drawPictures, limits: drawLimits, laptops: drawLaptops }[tab](known, childId)}`;
}

const noChildren = (admin: boolean): Html => html`<div class="nothing" data-key="none"><p>No children yet.</p>${admin
  ? html`<p><a class="button" href="/config/integrations/integration/leftajar" data-go>Add a child</a></p>`
  : html`<p>Somebody who looks after Home Assistant adds them: Settings, Devices &amp; services, Leftajar.</p>`}</div>`;

const unreadLine = (known: Known, childId: string, day: DayView | undefined): Html | false => known.unread.has(childId)
  && html`<p class="alarm" role="alert" data-key="unread">Pictures could not be read.${day && ' These may be old.'} <button data-do="again">Try again</button></p>`;

function drawNow(known: Known): Html {
  const { overview, timeZone: zone, todays, control } = known;
  return html`${overview.homeNearlyFull && html`<p class="alarm">The disk that keeps the pictures is nearly full. Pictures may stop. Whoever looks after it should make room.</p>`}
    ${(overview.lockedAway ?? []).map((l) => html`<p class="alarm" data-key="locked-${l.childId}-${l.at}">${count(l.pictures, 'picture')} from ${childName(overview, l.childId)}'s laptop, locked away by ${l.by} on ${longDate(dateOf(Date.parse(l.at), zone))}. The address: ${l.addresses.map(bare).join(', ')}. If nobody has rung the police about it, do it today. <button data-do="steps">What to do</button></p>`)}
    ${(overview.notPictured ?? []).map((n) => html`<p class="checking" data-key="refused-${n.childId}-${n.address}">No pictures of ${bare(n.address)} are being kept for ${childName(overview, n.childId)}, since it was locked away. <button data-do="picture-again" data-owner="${n.childId}" data-address="${n.address}">Picture it again</button></p>`)}
    ${[...todays.values()].flatMap((day) => dueSoon(day).map((k) => html`<p class="alarm" data-key="due-${k.keepId}">${day.childName}'s kept pictures: look again by ${longDate(k.reviewOn)}, or they are deleted on ${longDate(k.goesOn)}. <a href="${pathTo('pictures', childOf(overview, day))}" data-go>See "Kept for longer"</a></p>`))}
    ${control.asks()}
    <div class="now" data-key="now">${overview.children.map((child) => nowCard(child, known))}</div>
    ${control.orders()}`;
}
const childOf = ({ children }: Overview, day: DayView): string | null => children.find((c) => c.name === day.childName)?.childId ?? null;

/**
 * The first thing seen: every child, side by side, as they are now. It never says that all is well: a picture a minute
 * cannot know. And it never remarks that a laptop is awake with no new picture: that is how a visit to a help site looks.
 */
function nowCard(child: Child, known: Known): Html {
  const { overview, todays, control, now, timeZone: zone } = known;
  const day = todays.get(child.childId);
  const last = day && latestMinute(day);
  const taken = last && clockAndDay(last.minute.at, day.today, zone);
  const other = last && inFrontOf(last.minute);
  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
  const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
  // Set against when the server answered, not against now: a page that has slept knows nothing newer.
  const silentMs = (l: LaptopView, until: string): number => (l.lastHeardAt === null ? Infinity : Date.parse(until) - Date.parse(l.lastHeardAt));
  // A laptop replaced by another must not raise an alarm for ever. One that has only gone quiet keeps it.
  const failing = heard !== undefined && child.laptops.some((l) => l.picturesFailing && silentMs(l, heard) < twoDaysMs);
  const behind = child.laptops.find((l) => l.waiting > 10 && silentMs(l, overview.serverTime) < freshMs);
  const longSilent = heard !== undefined && child.laptops.every((l) => silentMs(l, overview.serverTime) > twoDaysMs);
  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><div class="both"><div class="seen"><h2>${child.name}</h2>
    ${unreadLine(known, child.childId, day)}
    ${failing && html`<p class="alarm">Pictures are having trouble. <a href="${pathTo('laptops')}" data-go>See Laptops</a></p>`}
    <p class="heard">${child.laptops.length === 0 ? html`No laptop joined. <a href="${pathTo('laptops')}" data-go>Join one</a>` : heard ? html`Last heard from <b>${sayWhen(heard, now, zone, isCurrent(known))}</b>` : 'Not heard from yet'}</p>
    ${behind && html`<p class="heard">${count(behind.waiting, 'minute')} of pictures still to arrive</p>`}
    ${longSilent && html`<p class="heard">If the laptop has been used at home since, something is wrong.</p>`}
    ${last && laptopId
      ? html`<button class="latest" data-key="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${taken}${other && '. ' + elseInFront}">
          ${picture(last.main.picture.id, 'full')}<span><time>Taken ${taken}</time><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small>${other && html`<small>${elseInFront}</small>`}</span></button>
        <a class="button all" data-key="all" href="${pathTo('pictures', child.childId)}" data-go>All of today's pictures</a>`
      : html`<p class="none">${day && day.localDate === day.today ? 'No pictures yet today' : notLoaded}</p>`}</div>${control.time(child.childId)}</div></section>`;
}

function drawPictures(known: Known, only: string | null): Html {
  const { overview, days, showAll, moving, control } = known;
  const one = overview.children.filter((c) => c.childId === only);
  const children = one.length > 0 ? one : overview.children;
  const views = children.flatMap(({ childId }) => days.get(childId) ?? []);
  const shown = views[0];
  return html`${overview.children.length > 1 && html`<nav class="chips who" data-key="who" aria-label="Whose pictures">${[{ childId: null, name: 'Everyone' }, ...overview.children].map(({ childId, name }) =>
      html`<a class="chip" href="${pathTo('pictures', childId)}" data-go ${(one[0]?.childId ?? null) === childId && html`aria-current="page"`}>${name}</a>`)}</nav>`}
    ${shown && dateBar(views, shown)}
    <div class="days" data-key="days" aria-busy="${String(moving)}">${children.map(({ childId, name }) => {
      const day = days.get(childId);
      return html`<section class="day" data-key="${childId}" aria-label="${name}"><h2>${name}</h2>${unreadLine(known, childId, day)}${control.look(childId)}${day ? drawDay(day, { owner: childId, showAll: showAll.has(childId), under: control.under(childId) }) : html`<p class="nothing">${notLoaded}</p>`}${control.gives(childId)}${day && drawCalls(day, true)}${day && drawKept(day, true)}</section>`;
    })}</div>
    ${shown && html`${drawKey()}${worried(shown.keptDays)}<footer><p>Pictures are kept for ${count(shown.keptDays, 'day')} from when they were taken, then deleted. After a trip, look at the oldest day first. The children can see the same ones. They show what was open on a child's account, not who was sitting there. "Keep this", on a picture, holds it for longer. There is no second copy of anything here.</p></footer>`}`;
}

const drawLimits = ({ control }: Known): Html => html`${control.rules() || html`<p class="loading">One moment</p>`}`;

function drawLaptops(known: Known): Html {
  const { overview, now, timeZone } = known;
  return html`<section class="laptops" data-key="laptops" aria-label="Laptops">${overview.children.map((child) => html`<div data-key="${child.childId}"><h2>${child.name}</h2>
    ${child.laptops.map((laptop) => laptopLine(laptop, offered(child, overview), now, timeZone, isCurrent(known)))}
    <button class="quiet" data-do="join" data-owner="${child.childId}">${child.laptops.length > 0 ? 'Join another laptop' : 'Join a laptop'}</button></div>`)}</section>`;
}

/** The one place that says what to do next. Always the same words, so it never points at a picture or a child. */
const worried = (keptDays: number): Html => html`<details class="key" data-key="worried"><summary>If something worries you</summary><dl>
  <dt>If a child is in danger now</dt><dd>Ring 999.</dd>
  <dt>If it may show anyone under 18 undressed</dt><dd>Press "Lock this away" on it. Do not save it, copy it or send it to anybody, not even the other parent. Ring the police on 101 the same day.</dd>
  <dt>For anything else, talk to your child first</dt><dd>A picture shows what was on the page. It does not show who wrote it, or why.</dd>
  <dt>If you may need it later</dt><dd>It is deleted here ${count(keptDays, 'day')} after it was taken. Press "Keep this" on it before then. Your child and the other parent will see that you did. If the worry is about someone at home, do not press it: ring the NSPCC. Do not reply on the page or delete anything there.</dd>
  <dt>If you want help</dt><dd>If a pupil is involved, tell the school. The NSPCC helpline for adults is 0808 800 5000. Ring it too if the worry is about someone at home.</dd></dl></details>`;

/** Each child has their own folder of releases, so one can be tried before the rest. null means nothing is offered, so do not use ?? here. */
const offered = (child: Child, { newestVersion }: Overview): string | null => (child.newestVersion === undefined ? newestVersion : child.newestVersion);

/** Exported for its test. */
export function laptopLine(laptop: LaptopView, newestVersion: string | null, now: number, zone: string, current = true): Html {
  const when = (at: string): string => sayWhen(at, now, zone, current);
  const { lastHeardAt, lastPictureAt, version, waiting, chrome } = laptop;
  const old = newestVersion !== null && isNewer(newestVersion, version);
  // After an undo, or one that came from somewhere else.
  const strange = newestVersion !== null && isNewer(version, newestVersion);
  return html`<div class="laptop" data-key="${laptop.deviceId}"><h3>${laptop.name}</h3>
    ${laptop.picturesFailing && html`<p class="alarm">Pictures are having trouble. Before you restart the laptop, open Settings, System preferences, Storage management on it. If it is nearly full, make room first: a full Chromebook can delete a child's account from itself when it starts. Then restart it. If it goes on, see <a href="${goneQuiet}" target="_blank" rel="noopener noreferrer">A laptop has gone quiet</a>.</p>`}
    <dl>${laptop.joinedAt && html`<dt>First joined</dt><dd>${when(laptop.joinedAt)}</dd>`}<dt>Last heard from</dt><dd>${lastHeardAt ? when(lastHeardAt) : 'not yet'}</dd>
      <dt>Last picture</dt><dd>${lastPictureAt ? when(lastPictureAt) : 'none yet'}</dd>
      <dt>Version</dt><dd>${version}${newestVersion && (old ? `, not the newest (${newestVersion}). Once this laptop is offered it, Chrome can take about 5 hours to fetch it. Signing out and in can be quicker.` : strange ? ', which is not the one we give out' : ', the newest')}</dd>
      ${chrome && html`<dt>Chrome</dt><dd>${chrome.version}, first seen ${when(chrome.firstSeen)}</dd>`}
      ${/* The minute just taken is always still queued when a laptop reports, so one means it is up to date. */ waiting > 1 && html`<dt>Still to arrive</dt><dd>${count(waiting, 'minute')} of pictures</dd>`}</dl>
    <button class="quiet" data-do="lost" data-owner="${laptop.deviceId}">Cut off this laptop</button></div>`;
}
export const goneQuiet = 'https://chrisns.github.io/leftajar/fix-quiet.html';
