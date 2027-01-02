import {
  addDays, builtInSites, clockAt, closest, playDay, rulesFor, within, type Answer, type DayNotes, type DayView,
} from '@leftajar/contract';
import type { Split } from '@leftajar/rules';
import { givingOf, giveWords as backWords, nothingWords, totalOf } from '../give.ts';
import { html, type Html } from '../html.ts';
import { heldOf, newestRules, senderFor, type Host } from '../host.ts';
import { answersIn, claimsIn, correctionsIn, countedAs, outcomeOf, type Change, type Says, type Span } from '../judge.ts';
import { picture } from '../pictures.ts';
import { dayName, minutes, minutesOf } from '../say.ts';
import { newId, type Step } from '../sender.ts';
import { chips, well, type Choice, type Sheet } from '../sheet.ts';
import { answerLines, claimLine, clockOn, countedLine, freedIn } from '../told.ts';
import { siteOf, stopsOf, type MinuteStop } from '../strips.ts';
import { sitesSheet } from './sites.ts';

const minute = 60_000;
const iso = (ms: number): string => new Date(ms).toISOString();
export type Session = {
  childId: string; deviceId: string; from: number; to: number;
  day: () => DayView | null; notes: () => DayNotes | null;
  /** Fills the phone with one picture, on top of this. */
  look: (stopKey: string) => void;
};

/** What was this? A parent looks, says, and sees what it does to the minutes before it does it. Nothing is filled in for them. */
export function sessionSheet(host: Host, session: Session): Sheet {
  const { childId, deviceId } = session;
  const sender = senderFor(host, (e) => (e.code === 'conflict' || e.code === 'bad-request' ? `Home would not do this: ${e.message}. Look at the minutes again.` : null));
  let [from, to] = [session.from, session.to];
  /** With a clock chosen there is one thing to do here: give back only part of a stretch. */
  const clock = (): boolean => { const notes = session.notes(); return notes !== null && clockOn(notes, host.child(childId).control); };
  let says: Says | null = clock() ? 'school' : null;
  let moves = true;
  let take = 0;
  const span = (): Span => ({ deviceId, from: iso(from), to: iso(to) });
  const stops = (): MinuteStop[] => stopsOf(session.day()?.laptops.find((l) => l.deviceId === deviceId) ?? { deviceId, name: '', minutes: [], gaps: [] })
    .filter((s): s is MinuteStop => s.kind === 'minute' && s.from >= session.from && s.from < session.to);

  const parts = (): Choice[] => partsOf(stops(), claimsIn(session.notes()!, { deviceId, from: iso(session.from), to: iso(session.to) }), session.from, session.to, host.timeZone());
  const look = (notes: DayNotes) => {
    const held = heldOf(host, childId);
    const rules = rulesFor(held.rules, held.day);
    if (!rules || !says) return null;
    const about = { says, span: span(), notes, held, rules, by: host.me(), at: host.now() };
    // Only what must be sent can be left: what was played today comes back by the answer alone.
    return { ...outcomeOf({ ...about, gives: moves }), most: outcomeOf(about), held };
  };
  /** The other parent says school of some minute here, and the kinder answer stands. Only the last thing they said of it counts. */
  const kinder = (notes: DayNotes): Answer | undefined => {
    if (says !== 'own-interest') return undefined;
    const others = answersIn(notes, span()).filter((a) => a.by !== host.me()).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    for (let at = from; at < to; at += minute) for (const by of new Set(others.map((a) => a.by))) {
      const last = others.find((a) => a.by === by && within(a, iso(at)));
      if (last?.says === 'school') return last;
    }
    return undefined;
  };

  function effect(notes: DayNotes): { choices: Html; result: Html } {
    const { name } = host.child(childId);
    const now = look(notes);
    if (!now) return { choices: html``, result: html`` };
    const { before, after, back, canTake, held, most } = now;
    const day = (date: string): string => dayName(date, held.day);
    const over = playDay(iso(from), host.timeZone()) !== held.day;
    const told = correctionsIn(notes, span()).filter((c) => c.way === 'give-back');
    const lines: (string | false)[] = [];
    if (says === 'school') {
      const total = totalOf(back);
      if (total > 0) lines.push(`${name} gets ${minutesOf(total)} back${back.later ? (back.today > 0 ? `: ${splitWords(back, day)}` : ` ${day(back.later.day)}`) : ''}.`);
      if (back.later) lines.push(back.today > 0 ? 'The rest does not fit into today.' : 'It does not fit into today.');
      if (totalOf(most.back) === 0) lines.push(clock() ? nothingWords(notes) + '.' : countedAs(notes, span()).fun === 0 ? 'It cost no fun time.' : freedIn(notes, span()) > 0 ? 'What it cost has been given back already.' : 'Another laptop was used for fun in the same minutes, so they still count.');
      else lines.push(funLine(before, after));
      if (before.trustLeft !== after.trustLeft && !clock()) lines.push(freeLine(before, after));
    } else if (says === 'own-interest') {
      const first = kinder(notes);
      if (first) lines.push(`${first.by} said school, and the kinder answer stands. Nothing moves unless ${first.by} changes it.`);
      else {
        // Thinking again takes back what one's own "school" had given.
        const same = before.funLeft === after.funLeft;
        lines.push(take > 0 ? `${minutesOf(take)} come off ${name}'s fun tomorrow.` : same ? 'No minutes move. Following an interest is fine.' : funLine(before, after));
        if (take > 0 && !same) lines.push(funLine(before, after));
        if (before.trustLeft !== after.trustLeft) lines.push(freeLine(before, after));
        if (told.length > 0) lines.push('What was given back before stays given.');
      }
    } else {
      lines.push(before.funLeft === after.funLeft ? `No minutes move. What ${name} said stands.` : funLine(before, after));
      if (before.trustLeft !== after.trustLeft) lines.push(freeLine(before, after));
    }
    return { result: well(...lines), choices: html`${says === 'school' && over && !clock() && totalOf(most.back) > 0 && chips('moves', 'The fun time it used', [{ value: 'yes', words: `Give ${minutesOf(totalOf(most.back))} back` }, { value: '', words: 'Leave it' }], moves ? 'yes' : '')}
      ${says === 'own-interest' && canTake > 0 && !kinder(notes) && chips('take', 'Take minutes off tomorrow?', [{ value: '0', words: 'No' }, ...[...new Set([5, 10, 15, canTake])].filter((m) => m <= canTake).sort((a, b) => a - b).map((m) => ({ value: String(m), words: minutesOf(m) }))], String(take))}` };
  }

  return {
    title: () => (clock() ? 'Give back only part of it' : `What was ${host.child(childId).name} doing?`),
    body: () => {
      const notes = session.notes();
      if (!notes) return well('Home has not said what was counted here. Close this and try again in a minute.');
      const zone = host.timeZone();
      const inside = stops().filter((s) => s.from >= from && s.from < to);
      const claims = claimsIn(notes, span());
      const nudge = (edge: string, label: string, at: number) => html`<div class="nudge" role="group" aria-label="${label}"><span>${label}</span><button type="button" data-tap="${edge}" data-value="-1" aria-label="${label} one minute earlier">&minus;</button><b>${clockAt(iso(at), zone)}</b><button type="button" data-tap="${edge}" data-value="1" aria-label="${label} one minute later">+</button></div>`;
      const main = inside.map((s) => siteOf(s.main.page.url)).find((site) => { const rule = closest([...builtInSites, ...(newestRules(host.child(childId).control)?.sites ?? [])], 'https://' + site + '/'); return site && rule?.kind !== 'school' && !site.endsWith('google.com'); });
      // The pictures are last: an hour of them would push the question out of sight, and they are on the page behind too.
      return html`<ul class="facts">${claims.map((c) => html`<li>${claimLine(c, host.child(childId).name, zone, clock())}</li>`)}${claims.length === 0 && !clock() && html`<li>${host.child(childId).name} did not mark this.</li>`}
          <li>${countedLine(countedAs(notes, span()), clock())}</li>${answerLines(notes, span(), zone, clock()).map((l) => html`<li>${l}</li>`)}</ul>
        ${parts().length > 1 && chips('part', 'Which part?', parts(), `${from}/${to}`)}
        <div class="nudges">${nudge('from', 'From', from)}${nudge('to', 'To', to)}</div>
        ${!clock() && html`${chips('says', 'You say it was', [{ value: 'school', words: 'School' }, { value: 'own-interest', words: 'Own interest' }, { value: 'not-sure', words: 'Not sure' }], says)}
        ${effect(notes).choices}
        ${says === 'school' && main && html`<button type="button" class="quiet wide" data-tap="list" data-value="${main}">Put ${main} on the homework list</button>`}
        ${says === 'own-interest' && main && html`<button type="button" class="quiet wide" data-tap="list-fun" data-value="${main}">Choose what ${main} is from now on</button>`}`}
        <div class="film reel" tabindex="-1">${inside.map((s) => html`<button type="button" class="frame" data-key="${s.key}" data-tap="look" data-value="${s.key}" aria-label="${clockAt(iso(s.from), zone)}, ${s.main.page.title}">${picture(s.main.picture.id, s.main.picture.hasSmall ? 'small' : 'full')}<time>${clockAt(iso(s.from), zone)}</time></button>`)}</div>`;
    },
    foot: () => { const notes = session.notes(); return notes ? effect(notes).result : html``; },
    main: () => {
      const notes = session.notes();
      if (!notes) return null;
      const now = look(notes);
      if (clock()) { const giving = givingOf([span()], { notes, held: heldOf(host, childId), by: host.me(), at: host.now() }); return giving && totalOf(giving.back) > 0 ? { words: backWords(giving, heldOf(host, childId).day, host.timeZone()) } : { words: nothingWords(notes), off: true }; }
      if (!says || !now) return { words: 'Say what it was first', off: true };
      return { words: says === 'school' ? giveWords(now.back, (date) => dayName(date, now.held.day)) : says === 'own-interest' ? (take > 0 ? `Own interest, and take ${minutesOf(take)}` : 'It was own interest') : 'I am not sure' };
    },
    tap: (what, value) => {
      switch (what) {
        case 'look': session.look(value); break;
        case 'part': [from, to] = value.split('/').map(Number) as [number, number]; take = 0; break;
        case 'from': from = Math.min(to - minute, Math.max(session.from, from + Number(value) * minute)); take = 0; break;
        case 'to': to = Math.max(from + minute, Math.min(session.to, to + Number(value) * minute)); take = 0; break;
        case 'says': says = value as Says; take = 0; break;
        case 'moves': moves = value === 'yes'; break;
        case 'take': take = Number(value); break;
        case 'list': host.sheets.open(sitesSheet(host, { url: value })); break;
        case 'list-fun': host.sheets.open(sitesSheet(host, { url: value, childId, kind: 'just-play' })); break;
      }
    },
    press() {
      const now = look(session.notes()!);
      if (!now || !says) return undefined;
      const [answerId, where, answer, off] = [newId(), span(), says, kinder(session.notes()!) ? 0 : take];
      const steps: Step[] = [() => host.call('answer', { id: answerId, childId, ...where, says: answer })];
      const correct = (way: 'give-back' | 'take', amount: number, day: string): Step => {
        const id = newId(); // Kept, so that trying again never moves them twice.
        return () => host.call('correct', { id, childId, ...where, answerId, way, minutes: amount, day });
      };
      if (answer === 'school') steps.push(...now.sends.map((s) => correct('give-back', s.minutes, s.day)));
      if (answer === 'own-interest' && off > 0) steps.push(correct('take', off, addDays(now.held.day, 1)));
      return sender.start(steps);
    },
    after: () => host.refresh(),
    sender,
  };
}
const funLine = (before: Change, after: Change): string =>
  (before.funLeft === after.funLeft ? `Fun left today stays at ${minutes(after.funLeft)}.` : `Fun left today: ${minutes(before.funLeft)} now, ${minutes(after.funLeft)} after.`);
const freeLine = (before: Change, after: Change): string => `Free minutes left for the buttons: ${minutes(before.trustLeft)} now, ${minutes(after.trustLeft)} after.`;
const splitWords = (back: Split, day: (date: string) => string): string => `${back.today} today, ${back.later!.minutes} ${day(back.later!.day)}`;
/** The button names the day, so that a gift for tomorrow is never pressed as one for today. */
function giveWords(back: Split, day: (date: string) => string): string {
  if (totalOf(back) === 0) return 'It was school';
  if (!back.later) return `School, and give ${minutesOf(back.today)} back`;
  return back.today > 0 ? `School, and give ${totalOf(back)} back: ${splitWords(back, day)}` : `School, and give ${minutesOf(back.later.minutes)} back ${day(back.later.day)}`;
}

/** The whole of it, each site in turn, and what the child marked. A value is "from/to", on the minute. */
export function partsOf(stops: readonly MinuteStop[], claims: DayNotes['claims'], first: number, last: number, zone: string): Choice[] {
  const say = (a: number, b: number, what: string): Choice => ({ value: `${a}/${b}`, words: `${what}, ${clockAt(iso(a), zone)} to ${clockAt(iso(b), zone)}` });
  const runs: { site: string; from: number; to: number }[] = [];
  for (const s of stops) {
    const site = siteOf(s.main.page.url);
    const before = runs.at(-1);
    if (before?.site === site) before.to = floor(s.to); else runs.push({ site, from: floor(s.from), to: floor(s.to) });
  }
  // A few to tap. The rest are reached a minute at a time.
  const longest = [...runs].sort((a, b) => (b.to - b.from) - (a.to - a.from)).slice(0, 3).filter((r) => r.to - r.from >= 2 * minute).sort((a, b) => a.from - b.from);
  const all = [say(first, last, 'All of it'),
    ...claims.map((c) => say(Math.max(first, floor(Date.parse(c.from))), Math.min(last, ceil(Date.parse(c.to))), 'What was marked')),
    ...(runs.length > 1 ? longest.map((r) => say(r.from, r.to, r.site)) : [])];
  return all.filter((p, i) => all.findIndex((q) => q.value === p.value) === i);
}
const floor = (ms: number): number => Math.floor(ms / minute) * minute;
const ceil = (ms: number): number => Math.ceil(ms / minute) * minute;
