import { clockAt, reportableUrl, withCodesCut, type Ask, type AskAnswer, type Call, type Claim, type DayNotes, type DayView } from '@leftajar/contract';
import { drawRules, funWords } from './cards.ts';
import type { Strip } from './day.ts';
import { funNow, type Held } from './fun.ts';
import { html, type Html } from './html.ts';
import { askWhat, buttonWords, homeworkWords, knowApps, orderWords, siteWords } from './say.ts';
import { createSender, newId } from './sender.ts';
import { chips, createSheets, field, type Sheet } from './sheet.ts';
import { createPicker } from './sheets/pick-site.ts';
import { partsOf } from './sheets/session.ts';
import { stopsOf, type MinuteStop } from './strips.ts';
import { sayWhen } from './times.ts';
import { drawLook } from './look.ts';
import { clockOn, drawTold, lookedLine } from './told.ts';
import { readSite } from './typed-site.ts';

/** What this laptop holds, so the child can see it with home out of reach. `used` includes minutes not sent yet. */
export type ChildNow = Held & { /** By the server's clock. */ at: string; asks: readonly { ask: Ask; /** Has home got it? */ sent: boolean; answer: AskAnswer | null; /** Nobody answered in time, so it may be asked again. */ lapsed?: boolean }[]; /** Can a one-time code be typed on this laptop? */ codes?: boolean };
/** enforce/ hands these over. The page never calls checkIn: only the laptop's worker may say which rules it holds. */
export type MyControls = {
  /** Only this laptop's own time can be spoken of here: a claim does not say which laptop. */
  deviceId: string;
  now: () => Promise<ChildNow>;
  /** Both resolve once it is safe on this laptop, sent or not, and may be given the same id again. */
  ask: (ask: Ask) => Promise<unknown>;
  claim: (claim: Claim) => Promise<unknown>;
  /** What a one-time code gave, in words. Throws why not, in words for the child. */
  code?: (typed: string) => Promise<string>;
};
type Options = { root: HTMLElement; controls: MyControls; call: Call; day: () => DayView | null; /** The day asked for. null is today. */ date: () => string | null; changed: () => void };
const minute = 60_000;
const iso = (ms: number): string => new Date(ms).toISOString();
const whole = (ms: number): number => Math.floor(ms / minute) * minute;

export function createChildNow({ root, controls, call, day, date, changed }: Options) {
  const sheets = createSheets(root);
  let now: ChildNow | null = null;
  let got = 0;
  let broken = false;
  let notes: DayNotes | null = null;
  let turn = 0;
  let showRest = false;
  /** Outlives a closed sheet, but not this page. Nothing half typed is ever stored: the start of a help site's name cannot be told from any other word. */
  let whyMoreTime = '';
  localStorage.removeItem('leftajar-half-typed'); // earlier versions did store it
  const at = (): string => iso(Date.parse(now!.at) + performance.now() - got);
  const zone = (): string => day()?.timeZone ?? now?.rules[0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const sender = () => createSender(() => { sheets.draw(); }, () => undefined, () => 'That did not work. It is not your fault. Go and ask a grown-up.');

  async function refresh(): Promise<void> {
    const mine = ++turn;
    try { now = await controls.now(); got = performance.now(); broken = false; } catch (error) { console.warn(error); broken = true; }
    for (const r of now?.rules ?? []) knowApps(r.apps);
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
    let [chosen, words] = [15, whyMoreTime];
    return {
      title: () => 'Ask for more time',
      body: () => html`${chips('minutes', 'How much?', [5, 10, 15, 30].map((m) => ({ value: String(m), words: m + ' min' })), String(chosen))}
        ${field('words', 'Why? You can leave this empty', words, { hint: 'I am nearly at the end' })}`,
      main: () => ({ words: 'Ask for ' + chosen + ' min' }),
      tap: (_, value) => { chosen = Number(value); },
      typed: (_, value) => { words = whyMoreTime = value; },
      press: () => send(sending, { id: newId(), at: at(), words: words.trim() || null, kind: 'time', minutes: chosen }),
      // Unless it was shut on the way and opened again for the next one.
      after: (done) => { if (done && whyMoreTime === words) whyMoreTime = ''; return refresh(); },
      sender: sending,
    };
  }
  function typeCode(): Sheet {
    let [typed, said, wrong, busy] = ['', '', '', false];
    return {
      title: () => 'Use a code',
      body: () => said ? html`<p role="status">${said}</p>` : html`<p>A grown-up can read you a code from their phone. It works with no internet.</p>
        ${field('code', 'Code', typed, { hint: '123 456', max: 9, mode: 'numeric' })}${wrong && html`<p class="alarm" role="alert">${wrong}</p>`}`,
      main: () => (said ? null : { words: busy ? 'Trying it' : 'Use it', off: busy || typed.trim() === '' }),
      typed: (_, value) => { typed = value; },
      async press() {
        busy = true;
        sheets.draw();
        try { said = await controls.code!(typed); } catch (error) { wrong = error instanceof Error ? error.message : String(error); }
        [typed, busy] = ['', false];
        await refresh();
        return false;
      },
    };
  }
  /** All that is typed here goes when it shuts, the reason too: either may name a help site. */
  function askSite(): Sheet {
    const sending = sender();
    let [address, words] = ['', ''];
    const picker = createPicker('', true);
    const help = (): boolean => 'help' in readSite(address);
    return {
      title: () => 'Ask for a site',
      body: () => html`${help() ? html`${field('site', 'Address', address, { mode: 'url', max: 2000 })}<p class="heads-up">You do not need to ask. That one is always open, and it is not noted.</p>` : picker.draw(false)}
        ${field('words', 'Why? You can leave this empty', words, { hint: 'It is for my poster' })}`,
      main: () => ({ words: 'Ask', off: help() || picker.chosen() === null }),
      tap: (_, value) => { picker.tap(value); },
      typed: (name, value) => { if (name === 'site') { address = value; picker.typed(value); } else words = value; },
      press() {
        const site = picker.chosen()!;
        return send(sending, { id: newId(), at: at(), words: words.trim() || null, kind: 'site', title: '', url: reportableUrl('https://' + siteWords(site))! });
      },
      after: () => refresh(),
      sender: sending,
    };
  }
  const send = (sending: ReturnType<typeof sender>, ask: Ask): Promise<boolean> => sending.start([() => controls.ask(ask)]);
  /** After the time it speaks of, so it changes no count. If a grown-up then says school, the minutes come back. */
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
        <p class="soft">Your grown-ups will see this. If they say it was school, you get the fun time back. You never lose minutes for saying it.</p>`,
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
        <div>${lines.map((l) => html`<p>${l}</p>`)}<p>${homeworkWords(fun.plan)} Homework sites never use your fun time.</p></div>
        <div class="buttons"><button class="main" data-do="ask-time">Ask for more time</button><button data-do="ask-site">Ask for a site</button>${now.codes && controls.code && html`<button data-do="code">Use a code</button>`}</div>
        ${told(now, at(), zone())}</section>`;
    },
    under: (strip: Strip, deviceId: string): Html | false => {
      const known = notes;
      if (!known || known.localDate !== day()?.localDate) return false;
      const span = { deviceId, from: iso(whole(strip.from)), to: iso(whole(strip.to)) };
      const clock = clockOn(known, now ?? { rules: [] });
      return drawTold(known, span, 'You', zone(), !clock && deviceId === controls.deviceId && now !== null && now.rules.length > 0 && html`<button class="quiet" data-do="what" data-laptop="${deviceId}" data-from="${span.from}" data-to="${span.to}" aria-label="Say what this was, ${strip.key}">What was it?</button>`, [], clock);
    },
    /** The same as a grown-up's, so that nothing is known about a child that the child cannot see. */
    look: (): Html | false => { const shown = day(); if (!shown || notes?.localDate !== shown.localDate) return false; const looked = lookedLine(notes); return html`${looked && html`<p class="soft">${looked}</p>`}${drawLook(shown, notes, { owner: 'me', showRest, child: true })}`; },
    rules: (): Html | false => now !== null && now.rules.length > 0 && html`<section class="told my-rules"><h2>Your limits</h2>${drawRules(now)}</section>`,
    press(pressed: HTMLElement): boolean {
      const { laptop = '', from = '', to = '' } = pressed.dataset;
      switch (pressed.dataset.do) {
        case 'ask-time': sheets.open(askTime()); return true;
        case 'code': sheets.open(typeCode()); return true;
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
  const asks = now.asks.map(({ ask, sent, answer, lapsed }) => {
    const what = ask.kind === 'time' ? askWhat(ask.minutes) : new URL(ask.url).hostname.replace(/^www\./, '');
    const said = lapsed ? (sent ? 'Nobody answered, and nobody said no.' : 'It did not reach your grown-ups in time.') + ' You can ask again, or go and find them.'
      : !answer ? (sent ? 'Your grown-ups have it. No answer yet? Go and ask them.' : 'Not sent yet. It goes when this laptop is back in touch with home. You can go and ask.')
      : `${answer.by} said ${answer.says}.${answer.note ? ` “${answer.note}”` : ''}`;
    return html`<li data-key="${ask.id}"><p><b>You asked for ${what}</b> <small>${lapsed ? sayWhen(ask.at, Date.parse(at), timeZone) : clockAt(ask.at, timeZone)}</small></p><p>${said}</p></li>`;
  });
  const orders = withCodesCut(now.orders).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((o) => html`<li data-key="${o.id}"><p><b>${orderWords(o, timeZone, at)}</b> <small>${o.by}, ${clockAt(o.at, timeZone)}</small></p></li>`);
  return asks.length + orders.length > 0 && html`<ul class="orders">${asks}${orders}</ul>`;
}
