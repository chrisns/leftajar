import { clockAt, reportableUrl, type Ask, type AskAnswer, type Call, type Claim, type DayNotes, type DayView } from '@leftajar/contract';
import { drawRules, funWords } from './cards.ts';
import type { Strip } from './day.ts';
import { funNow, type Held } from './fun.ts';
import { html, type Html } from './html.ts';
import { askWhat, buttonWords, homeworkWords, orderWords, siteWords } from './say.ts';
import { createSender, newId } from './sender.ts';
import { chips, createSheets, field, type Sheet } from './sheet.ts';
import { createPicker } from './sheets/pick-site.ts';
import { partsOf } from './sheets/session.ts';
import { stopsOf, type MinuteStop } from './strips.ts';
import { drawLook } from './look.ts';
import { drawTold } from './told.ts';
import { readSite } from './typed-site.ts';

/** What this laptop holds, so the child can see it with home out of reach. `used` includes minutes not sent yet. */
export type ChildNow = Held & { /** By the server's clock. */ at: string; asks: readonly { ask: Ask; /** Has home got it? */ sent: boolean; answer: AskAnswer | null }[] };
/** enforce/ hands these over. The page never calls checkIn: only the laptop's worker may say which rules it holds. */
export type MyControls = {
  /** Only this laptop's own time can be spoken of here: a claim does not say which laptop. */
  deviceId: string;
  now: () => Promise<ChildNow>;
  /** Both resolve once it is safe on this laptop, sent or not, and may be given the same id again. */
  ask: (ask: Ask) => Promise<unknown>;
  claim: (claim: Claim) => Promise<unknown>;
};
type Options = { root: HTMLElement; controls: MyControls; call: Call; day: () => DayView | null; /** The day asked for. null is today. */ date: () => string | null; changed: () => void };
const minute = 60_000;
const iso = (ms: number): string => new Date(ms).toISOString();
const whole = (ms: number): number => Math.floor(ms / minute) * minute;

/** Words half typed outlive a closed sheet, a reload and an update of ours. Never an address of a help site. */
const store = 'leftajar-half-typed';
type Half = { /** Whose: a laptop that joins for another child gets another id. */ deviceId: string; words: string; site: string };
/** What another child left half typed is removed, never shown. */
function readHalf(deviceId: string): Half {
  const none = { deviceId, words: '', site: '' };
  let kept: Partial<Half>;
  try { kept = JSON.parse(localStorage.getItem(store) ?? '{}') as Partial<Half>; } catch { return none; }
  // Kept by a version before 0.3, which did not say whose: this child was the one here then.
  if (kept.deviceId === undefined || kept.deviceId === deviceId) return { ...none, ...kept, deviceId };
  localStorage.removeItem(store);
  return none;
}
function keepHalf(half: Half): void {
  const typed = readSite(half.site);
  localStorage.setItem(store, JSON.stringify({ ...half, site: 'help' in typed ? '' : half.site }));
}

export function createChildNow({ root, controls, call, day, date, changed }: Options) {
  const sheets = createSheets(root);
  let now: ChildNow | null = null;
  let got = 0;
  let broken = false;
  let notes: DayNotes | null = null;
  let turn = 0;
  let showRest = false;
  // Said whose at once, or the next child here would be given it.
  if (localStorage.getItem(store) !== null) keepHalf(readHalf(controls.deviceId));
  const at = (): string => iso(Date.parse(now!.at) + performance.now() - got);
  const zone = (): string => day()?.timeZone ?? now?.rules[0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const sender = () => createSender(() => { sheets.draw(); }, () => undefined, () => 'That did not work. It is not your fault. Go and ask a grown-up.');

  async function refresh(): Promise<void> {
    const mine = ++turn;
    try { now = await controls.now(); got = performance.now(); broken = false; } catch (error) { console.warn(error); broken = true; }
    changed();
    sheets.draw();
    // Older servers have no notes, and out of the house there is no server. The pictures are shown all the same.
    const read = await call('myNotes', { localDate: date() }).catch(() => null);
    if (mine !== turn) return;
    notes = read;
    changed();
  }

  function askTime(): Sheet {
    const sending = sender();
    const half = readHalf(controls.deviceId);
    let chosen = 15;
    return {
      title: () => 'Ask for more time',
      body: () => html`${chips('minutes', 'How much?', [5, 10, 15, 30].map((m) => ({ value: String(m), words: m + ' min' })), String(chosen))}
        ${field('words', 'Why? You can leave this empty', half.words, { hint: 'I am nearly at the end' })}`,
      main: () => ({ words: 'Ask for ' + chosen + ' min' }),
      tap: (_, value) => { chosen = Number(value); },
      typed: (_, value) => { half.words = value; keepHalf(half); },
      press: () => send(sending, { id: newId(), at: at(), words: half.words.trim() || null, kind: 'time', minutes: chosen }),
      after: asked,
      sender: sending,
    };
  }
  function askSite(): Sheet {
    const sending = sender();
    const half = readHalf(controls.deviceId);
    const picker = createPicker(half.site, true);
    const help = (): boolean => 'help' in readSite(half.site);
    return {
      title: () => 'Ask for a site',
      body: () => html`${help() ? html`${field('site', 'Address', half.site, { mode: 'url', max: 2000 })}<p class="heads-up">You do not need to ask. That one is always open, and it is not noted.</p>` : picker.draw(false)}
        ${field('words', 'Why? You can leave this empty', half.words, { hint: 'It is for my poster' })}`,
      main: () => ({ words: 'Ask', off: help() || picker.chosen() === null }),
      tap: (_, value) => { picker.tap(value); },
      typed: (name, value) => { if (name === 'site') { half.site = value; picker.typed(value); } else half.words = value; keepHalf(half); },
      press() {
        const site = picker.chosen()!;
        return send(sending, { id: newId(), at: at(), words: half.words.trim() || null, kind: 'site', title: '', url: reportableUrl('https://' + siteWords(site))! });
      },
      after: asked,
      sender: sending,
    };
  }
  const send = (sending: ReturnType<typeof sender>, ask: Ask): Promise<boolean> => sending.start([() => controls.ask(ask)]);
  const asked = async (done: boolean): Promise<void> => { if (done) localStorage.removeItem(store); await refresh(); };
  /** After the time it speaks of, so it changes no count. A grown-up may give minutes back because of it. */
  function sayWhat(deviceId: string, first: number, last: number): Sheet {
    const sending = sender();
    let button: Claim['button'] | null = null;
    let words = '';
    let part = `${first}/${last}`;
    const stops = (): MinuteStop[] => stopsOf(day()?.laptops.find((l) => l.deviceId === deviceId) ?? { deviceId, name: '', minutes: [], gaps: [] })
      .filter((s): s is MinuteStop => s.kind === 'minute' && whole(s.from) >= first && whole(s.from) < last);
    const parts = () => partsOf(stops(), [], first, last, zone());
    return {
      title: () => 'What was this?',
      body: () => html`${parts().length > 1 && chips('part', 'Which part?', parts(), part)}
        ${chips('button', 'It was', (['for-school', 'finding-out'] as const).map((b) => ({ value: b, words: buttonWords[b] })), button)}
        ${button === 'for-school' && field('words', 'What for?', words, { hint: 'Volcano poster' })}
        <p class="soft">Your grown-ups will see this. If they say it was school, they can give you the fun time back. You never lose minutes for saying it.</p>`,
      main: () => ({ words: 'Tell them', off: button === null }),
      tap: (what, value) => { if (what === 'part') part = value; else button = value as Claim['button']; },
      typed: (_, value) => { words = value; },
      press() {
        const [from, to] = part.split('/').map(Number) as [number, number];
        const claim: Claim = { id: newId(), button: button!, from: iso(from), to: iso(to), pressedAt: at(), finishedAt: at(), words: words.trim() || null, page: null };
        return sending.start([() => controls.claim(claim)]);
      },
      after: () => refresh(),
      sender: sending,
    };
  }

  return {
    refresh,
    draw(): Html | false {
      if (broken) return html`<p class="alarm" role="alert">We cannot show your time right now. It is not your fault.</p>`;
      if (!now) return false;
      const fun = funNow(now, at());
      if (!fun) return false; // no parent has set limits, so there is nothing to tell
      const { big, small, lines } = funWords(fun, zone());
      return html`<section class="card my-time" aria-label="My time"><div><p class="big">${big}</p><p class="small">${small}</p></div>
        <div>${lines.map((l) => html`<p>${l}</p>`)}<p>${homeworkWords(fun.plan)} It never uses your fun time.</p></div>
        <div class="buttons"><button class="main" data-do="ask-time">Ask for more time</button><button data-do="ask-site">Ask for a site</button></div>
        ${told(now, at(), zone())}</section>`;
    },
    under: (strip: Strip, deviceId: string): Html | false => {
      const known = notes;
      if (!known || known.localDate !== day()?.localDate) return false;
      const span = { deviceId, from: iso(whole(strip.from)), to: iso(whole(strip.to)) };
      return drawTold(known, span, 'You', zone(), deviceId === controls.deviceId && now !== null && now.rules.length > 0 && html`<button class="quiet" data-do="what" data-laptop="${deviceId}" data-from="${span.from}" data-to="${span.to}" aria-label="Say what this was, ${strip.key}">What was it?</button>`);
    },
    /** The same as a grown-up's, so that nothing is known about a child that the child cannot see. */
    look: (): Html | false => { const shown = day(); return shown !== null && notes !== null && notes.localDate === shown.localDate && drawLook(shown, notes, { owner: 'me', showRest }); },
    rules: (): Html | false => now !== null && now.rules.length > 0 && html`<section class="told my-rules"><h2>Your limits</h2>${drawRules(now)}</section>`,
    press(pressed: HTMLElement): boolean {
      const { laptop = '', from = '', to = '' } = pressed.dataset;
      switch (pressed.dataset.do) {
        case 'ask-time': sheets.open(askTime()); return true;
        case 'ask-site': sheets.open(askSite()); return true;
        case 'what': sheets.open(sayWhat(laptop, Date.parse(from), Date.parse(to))); return true;
        case 'look-rest': showRest = true; changed(); return true;
        default: return false;
      }
    },
  };
}

/** What a grown-up decided and what is still being asked, by name, because a person decided it. */
function told(now: ChildNow, at: string, timeZone: string): Html | false {
  const asks = now.asks.map(({ ask, sent, answer }) => {
    const what = ask.kind === 'time' ? askWhat(ask.minutes) : new URL(ask.url).hostname.replace(/^www\./, '');
    const said = !answer ? (sent ? 'Your grown-ups have it. No answer yet? Go and ask them.' : 'Not sent yet. It goes when this laptop is back in touch with home. You can go and ask.')
      : `${answer.by} said ${answer.says}.${answer.note ? ` “${answer.note}”` : ''}`;
    return html`<li data-key="${ask.id}"><p><b>You asked for ${what}</b> <small>${clockAt(ask.at, timeZone)}</small></p><p>${said}</p></li>`;
  });
  const orders = [...now.orders].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((o) => html`<li data-key="${o.id}"><p><b>${orderWords(o, timeZone, at)}</b> <small>${o.by}, ${clockAt(o.at, timeZone)}</small></p></li>`);
  return asks.length + orders.length > 0 && html`<ul class="orders">${asks}${orders}</ul>`;
}
