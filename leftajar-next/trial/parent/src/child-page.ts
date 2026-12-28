import { ApiError, type Call, type DayView } from '@leftajar/contract';
import { createChildNow, type MyControls } from './child-now.ts';
import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
import { html, show } from './html.ts';
import { createPictures, type LoadPicture } from './pictures.ts';
import { createViewer } from './viewer.ts';
import { notice, pageBroke } from './words.ts';

export type ChildPage = {
  root: HTMLElement; call: Call; loadPicture: LoadPicture; banner?: string;
  /** What there is to show when home does not answer: pictures not sent yet. null means today, as in the contract. */
  whenAway?: (localDate: string | null) => Promise<DayView | null>;
  /** Time, asking and saying. Without it there are only pictures. */
  controls?: MyControls;
};

/** The child's own day: the same strips, words and pictures that a parent gets. The extension puts it in its own page. */
export function startChildPage({ root, call, loadPicture, banner, whenAway, controls }: ChildPage): void {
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
  let turn = 0;
  const time = controls && createChildNow({ root, controls, call, day: () => day, date: () => date, changed: () => { draw(); } });

  function draw(): void {
    try { drawPage(); }
    catch (error) { console.error(error); show(page, html`<main><p class="alarm" role="alert">${pageBroke}</p></main>`); }
  }
  function drawPage(): void {
    show(page, html`${banner && html`<p class="banner">${banner}</p>`}<main>
      <header class="hello"><h1>${day ? `${day.childName}'s pictures` : 'My pictures'}</h1>
        <p>Your laptop takes a picture each minute while you use it. Your grown-ups can see them. These are the same ones.</p></header>
      ${time?.draw()}
      ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
      ${!day && !problem && html`<p class="loading">One moment</p>`}
      ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${time?.look()}${drawDay(day, { owner: 'me', showAll, ...(time ? { under: time.under } : {}) })}</section>${drawKey()}`}
      ${time?.rules()}
      <section class="told"><h2>What this laptop does</h2><ul>
        ${[...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
        <p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free.</p>
        <a class="button" href="https://www.childline.org.uk/" target="_blank" rel="noopener noreferrer">Go to Childline</a></section></main>`);
    pictures.fillIn(page);
  }
  /** Only while no day from home is up. One that is already there stays. */
  async function showWaiting(why: string, stillWanted: () => boolean): Promise<void> {
    if (!whenAway || (day && !away)) return;
    const kept = await whenAway(date).catch((error: unknown) => { console.error(error); return null; });
    if (!kept || !stillWanted()) return;
    [day, away, problem] = [kept, true, why + ' These are the newest ones still waiting to go home.'];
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
      [day, problem, away] = [next, '', false];
      viewer.refresh(next);
    } catch (error) {
      if (mine !== turn) return;
      console.error(error);
      problem = error instanceof ApiError && error.code === 'unauthorised'
        ? 'This laptop is not joined up any more. Please tell a grown-up.' : 'We cannot get your pictures right now. It is not your fault.';
      await showWaiting(problem, () => mine === turn);
    } finally { answered = true; clearTimeout(slow); }
    if (mine === turn) draw();
  }
  page.addEventListener('click', (event) => {
    const pressed = (event.target as Element).closest<HTMLElement>('[data-do]');
    if (!pressed || time?.press(pressed)) return;
    switch (pressed.dataset.do) {
      case 'open': if (day) viewer.open(day, pressed.dataset.where!.split('/')[1]!, pressed.dataset.stop!); break;
      case 'find': findInStrip(pressed); break;
      case 'more': showAll = true; draw(); break;
      case 'date': date = pressed.dataset.date || null; showAll = false; void refresh(); break;
      case 'again': void refresh(); break;
    }
  });
  setInterval(() => { if (!document.hidden) void refresh(); }, 60_000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void refresh(); });
  draw();
  void refresh();
}
