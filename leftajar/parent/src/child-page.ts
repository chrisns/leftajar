import { ApiError, childlineSite, helpWords, localDate, usualHelpLine, type Call, type DayView } from '@leftajar/contract';
import { createChildNow, type MyControls } from './child-now.ts';
import { drawCalls, drawRules } from './calls.ts';
import { dateBar, drawDay, drawKey } from './day.ts';
import { sayDay } from './times.ts';
import { html, show, type Html } from './html.ts';
import { drawKept, putAwayWords } from './kept.ts';
import { createPictures, type LoadPicture } from './pictures.ts';
import { createViewer } from './viewer.ts';
import { notice, myPageBroke } from './words.ts';

const toChildline = html`<p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free. <a class="button" href="${childlineSite}" target="_blank" rel="noopener noreferrer">Go to Childline</a></p>`;

export type ChildPage = {
  root: HTMLElement; call: Call; loadPicture: LoadPicture; banner?: string;
  /** What there is to show when home does not answer: pictures not sent yet. null means today, as in the contract. */
  whenAway?: (localDate: string | null) => Promise<DayView | null>;
  /** Time, asking and saying. Without it there are only pictures. */
  controls?: MyControls;
  /** "Something on a call upset me". home: a grown-up can see it. waiting: it is saved on this laptop. Rejects if neither. */
  tell?: () => Promise<'home' | 'waiting'>;
  /** The home's help line as last heard, until its day arrives. null: not heard yet, so nothing is said. */
  helpLine: string | null;
};

const noAnswer = 'We cannot get your pictures right now. It is not your fault.';

/** The child's own day: the same strips, words and pictures that a parent gets. The extension puts it in its own page. */
export function startChildPage({ root, call, loadPicture, banner, whenAway, controls, tell, helpLine }: ChildPage): void {
  const page = document.createElement('div');
  page.className = 'mine';
  root.replaceChildren(page);
  const pictures = createPictures(loadPicture);
  const viewer = createViewer(root, pictures);
  let day: DayView | null = null;
  let date: string | null = null;
  let problem = '';
  let away = false; // `day` holds only what has not been sent
  let showAll = false;
  let telling: 'no' | 'sure' | 'sending' | 'home' | 'waiting' | 'failed' = 'no';
  let turn = 0;
  let readAt = 0; // when `day.today` was last true, on this laptop's clock
  const time = controls && createChildNow({ root, controls, call, day: () => day, date: () => date, changed: () => { draw(); } });

  /** An older server says nothing of it, and then it is Childline, as it was. */
  const line = (): string | null => (day ? day.helpLine ?? usualHelpLine : helpLine);
  const drawHelp = (): Html | '' => (line() === usualHelpLine ? toChildline : helpWords(line()) ? html`<p data-key="help-line">${helpWords(line())!}</p>` : '');
  /** A laptop can wake after midnight with home out of reach. Midnight is this laptop's own: a clock that is out turns the day that much early or late. */
  function turnTheDay(): void {
    if (!day) return;
    const zone = day.timeZone;
    const date = (ms: number): number => Date.parse(localDate(new Date(ms).toISOString(), zone));
    const passed = date(Date.now()) - date(readAt);
    if (passed <= 0) return;
    [day, readAt] = [{ ...day, today: new Date(Date.parse(day.today) + passed).toISOString().slice(0, 10) }, Date.now()];
    viewer.refresh(day); // the title of a picture left open
  }
  function draw(): void {
    try { turnTheDay(); drawPage(); }
    catch (error) { console.error(error); show(page, html`<main><p class="alarm" role="alert">${myPageBroke}</p>${drawHelp()}</main>`); }
  }
  /** It never asks what happened, and there is nowhere to write it. */
  function drawTell(): Html {
    const now = html`<p>If you are in danger, ring 999.</p>`;
    const orCall = line() === usualHelpLine ? ', or call Childline' : '';
    switch (telling) {
      case 'no': return html`<div class="tell" data-key="tell"><button data-do="tell">Something on a call upset me</button></div>`;
      case 'sure': case 'sending': return html`<div class="tell" role="status" data-key="tell-sure"><p><b>Tell your grown-ups?</b> All of them will see that a call upset you, and the time. You do not have to say what happened.</p>
        <button class="main" data-do="tell-yes">${telling === 'sending' ? 'Telling them' : 'Yes, tell them'}</button> <button data-do="tell-no">Not now</button>${now}</div>`;
      case 'home': return html`<div class="tell" role="status" data-key="tell-home"><p><b>It is sent. Well done for saying.</b> They will see it when they next look at Leftajar. That may not be soon. If you want someone now, go and find a grown-up${orCall}.</p>${now}</div>`;
      case 'waiting': return html`<div class="tell" role="status" data-key="tell-waiting"><p><b>It is saved, but your grown-ups cannot see it yet.</b> It goes when this laptop can reach home. If you want someone now, go and find a grown-up${orCall}.</p>${now}</div>`;
      case 'failed': return html`<div class="tell" role="alert" data-key="tell-failed"><p><b>That did not work.</b> It is our fault, not yours. Please find a grown-up you trust${orCall}.</p><button data-do="tell-yes">Try again</button>${now}</div>`;
    }
  }
  function sayIt(): void {
    if (!tell || telling === 'sending') return;
    telling = 'sending';
    draw();
    tell().then((reached) => { telling = reached; }, (error: unknown) => { console.error(error); telling = 'failed'; }).finally(() => { draw(); void refresh(); });
  }
  function drawPage(): void {
    const nothingYet = day !== null && !away && day.localDate === day.today && !day.laptops.some((l) => l.minutes.length > 0);
    // With home away we know only what is waiting here. None of those is not the same as none.
    const noneWaiting = day !== null && away && !day.laptops.some((l) => l.minutes.length > 0);
    // Home has not answered for the day asked for, and what is up is another one.
    const otherDay = day !== null && !away && problem !== '' && day.localDate !== (date ?? day.today);
    const says = otherDay && problem === noAnswer
      ? `We cannot get that day right now. It is not your fault. This is still ${sayDay(day!.localDate, day!.today).replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase())}.`
      : problem && (noneWaiting ? problem : away ? problem + ' These are the newest ones still waiting to go home.' : problem);
    show(page, html`${banner && html`<p class="banner">${banner}</p>`}<main>
      <header class="hello"><h1>${day ? `${day.childName}'s pictures` : 'My pictures'}</h1>
        <p>Your laptop takes a picture each minute while you use it. It shows what you type, and what your friends type.</p>
        <p>${problem ? 'Your grown-ups cannot see new ones just now. If something is wrong, please tell one.' : 'Your grown-ups can see the pictures. So can you.'}</p>
        ${drawHelp()}
        ${line() === usualHelpLine && html`<p>Use this button. A search might still be seen. Chrome may still list your visit in its History.</p>`}
        ${tell && drawTell()}</header>
      ${time?.draw()}
      ${says && html`<p class="alarm" role="alert">${says} <button data-do="again">Try again</button></p>`}
      ${!day && !problem && html`<p class="loading">One moment</p>`}
      ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${noneWaiting ? html`<p class="nothing">This laptop has none waiting from this day. Home may have some.</p>` : drawDay(day, { owner: 'me', showAll, ...(time ? { under: time.under } : {}) })}</section>${time?.look()}${drawCalls(day, false)}${drawKept(day, false)}${day.putAway && html`<p class="nothing" data-key="put-away">${putAwayWords}</p>`}${nothingYet && html`<p data-key="nothing-yet">This page is never pictured. Open another page for two minutes, then come back.</p>`}<p data-key="no-blame">A gap does not mean you did anything wrong.</p>${drawKey()}`}
      ${time?.rules()}
      <section class="told" data-key="told"><h2>What this laptop does</h2><ul>
        ${notice(day?.keptDays ?? null, day?.copyMessages === true, line() === usualHelpLine).map((line) => html`<li>${line}</li>`)}</ul></section>
      ${day?.callRules !== undefined && html`<section class="told" data-key="call-rules"><h2>Calls you can make</h2>${drawRules(day.callRules)}<p>Need one at another time? Ask a grown-up.</p></section>`}</main>`);
    pictures.fillIn(page);
  }
  /** Only while no day from home is up. One that is already there stays. */
  async function showWaiting(why: string, stillWanted: () => boolean): Promise<void> {
    if (!whenAway || (day && !away)) return;
    const kept = await whenAway(date).catch((error: unknown) => { console.error(error); return null; });
    if (!kept || !stillWanted()) return;
    [day, readAt, away, problem] = [kept, Date.now(), true, why];
    draw();
  }
  async function refresh(): Promise<void> {
    const mine = ++turn;
    void time?.refresh(); // this laptop knows the time left by itself, so it does not wait for home
    let answered = false;
    // Away from the house an address can swallow the question, and it takes twenty seconds to give up.
    const slow = setTimeout(() => { void showWaiting('Home is slow to answer. It is not your fault.', () => mine === turn && !answered); }, 1500);
    try {
      const next = await call('myDay', { localDate: date });
      if (mine !== turn) return;
      [day, readAt, problem, away] = [next, Date.now(), '', false];
      viewer.refresh(next);
    } catch (error) {
      if (mine !== turn) return;
      console.error(error);
      problem = error instanceof ApiError && error.code === 'unauthorised'
        ? 'Home has forgotten this laptop. It is not your fault. It still takes pictures. Please get a grown-up.' : noAnswer;
      await showWaiting(problem, () => mine === turn);
    } finally { answered = true; clearTimeout(slow); }
    if (mine === turn) draw();
  }
  page.addEventListener('click', (event) => {
    const pressed = (event.target as Element).closest<HTMLElement>('[data-do]');
    if (!pressed || time?.press(pressed)) return;
    switch (pressed.dataset.do) {
      case 'open': if (day) viewer.open(day, pressed.dataset.where!.split('/')[1]!, pressed.dataset.stop!); break;
      case 'more': showAll = true; draw(); break;
      case 'date': date = pressed.dataset.date || null; showAll = false; void refresh(); break;
      case 'again': void refresh(); break;
      case 'tell': telling = 'sure'; draw(); break;
      case 'tell-no': telling = 'no'; draw(); break;
      case 'tell-yes': sayIt(); break;
    }
  });
  function again(): void {
    if (document.hidden) return;
    draw(); // so "Today" is right before home answers
    void refresh();
  }
  setInterval(again, 60_000);
  document.addEventListener('visibilitychange', again);
  draw();
  void refresh();
}
