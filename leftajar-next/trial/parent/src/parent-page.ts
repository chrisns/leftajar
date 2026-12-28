import { ApiError, isNewer, type Call, type DayView, type LaptopView, type Output, type Overview } from '@leftajar/contract';
import { createControl, type Control } from './control.ts';
import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
import { html, show, type Html } from './html.ts';
import { createPictures, picture, type LoadPicture } from './pictures.ts';
import { latestMinute, siteOf } from './strips.ts';
import { clock, sayWhen } from './times.ts';
import { createViewer, type Viewer } from './viewer.ts';
import { count, pageBroke } from './words.ts';

export type ParentPage = { root: HTMLElement; call: Call; loadPicture: LoadPicture; /** Said across the top. For the practice page. */ banner?: string };
type Child = Overview['children'][number];
type State = {
  overview: Overview; /** This page's own clock when the overview came, to count on from serverTime. */ fetched: number;
  /** null follows today, past midnight as well. */
  date: string | null;
  days: Map<string, DayView>; todays: Map<string, DayView>;
  showAll: Set<string>; lost: boolean; moving: boolean; control: Control | null;
  /** The limits have been asked for once. What sits below them waits, or it would jump from under a thumb. */
  settled: boolean;
};
/** Only to tell this parent's own answers from the other's. */
const nameKey = 'leftajar-name';
const everyMinute = 60_000;

export function startParentPage(options: ParentPage): void {
  const { root, call, banner } = options;
  const page = document.createElement('div');
  const joining = document.createElement('dialog');
  joining.className = 'joining';
  root.replaceChildren(page, joining);
  const bannerLine = banner && html`<p class="banner">${banner}</p>`;
  let stop: () => void = () => undefined;
  void begin();

  async function begin(): Promise<void> {
    show(page, html`${bannerLine}<p class="loading">One moment</p>`);
    try { signedIn(await call('overview', {})); }
    catch (error) {
      if (error instanceof ApiError && error.code === 'unauthorised') signIn();
      else {
        console.error(error);
        show(page, html`${bannerLine}<main class="sign-in"><h1>Cannot reach home</h1><p>The server at home did not answer. It may be off, or this phone may be offline.</p><button class="main wide" data-do="again">Try again</button></main>`);
        page.querySelector('button')!.addEventListener('click', () => void begin(), { once: true });
      }
    }
  }

  function signIn(problem = ''): void {
    stop();
    // Drawn afresh, so no name, passphrase or old day is left behind.
    page.replaceChildren();
    show(page, html`${bannerLine}<main class="sign-in"><h1>Leftajar</h1><p>Pictures from the children's laptops.</p>
      <form><p class="alarm" role="alert" hidden></p>
      <label>Your name<input name="name" autocomplete="username" required maxlength="300"></label>
      <label>Passphrase<input name="passphrase" type="password" autocomplete="current-password" required maxlength="500"></label>
      <button class="main wide">Sign in</button></form></main>`);
    const form = page.querySelector('form')!;
    const button = form.querySelector('button')!;
    const say = (text: string): void => { const p = form.querySelector<HTMLElement>('.alarm')!; p.textContent = text; p.hidden = !text; };
    say(problem);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const typed = new FormData(form);
      button.disabled = true;
      call('signIn', { name: String(typed.get('name')), passphrase: String(typed.get('passphrase')) }).then(({ name }) => { localStorage.setItem(nameKey, name); return begin(); }).catch((error: unknown) => {
        button.disabled = false;
        const code = error instanceof ApiError ? error.code : null;
        say(code === 'unauthorised' || code === 'bad-request' ? 'That name or passphrase is not right.'
          : code === 'too-many' ? 'Too many tries. Wait a few minutes.' : 'The server at home did not answer. Try again.');
      });
    });
  }

  function signedIn(overview: Overview): void {
    const pictures = createPictures(options.loadPicture);
    const viewer: Viewer = createViewer(root, pictures);
    const state: State = { overview, fetched: performance.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, moving: false, control: null, settled: false };
    const ending = new AbortController();
    const { signal } = ending;
    let turn = 0;
    const control = state.control = createControl({
      root, call, signal, overview: () => state.overview, now: () => nowOf(state), timeZone: () => zoneOf(state), me: () => localStorage.getItem(nameKey),
      day: (childId) => state.days.get(childId), look: (day, laptopId, key) => { viewer.open(day, laptopId, key); },
      fillIn: (drawn) => { pictures.fillIn(drawn); }, changed: () => { draw(); }, signedOut: () => { signIn('You have been signed out. Sign in again.'); },
    });
    stop = () => { ending.abort(); clearInterval(timer); viewer.remove(); pictures.forget(); if (joining.open) joining.close(); stop = () => undefined; };

    const draw = (): void => {
      try { show(page, html`${bannerLine}${home(state)}`); pictures.fillIn(page); }
      catch (error) { console.error(error); show(page, html`<main><p class="alarm" role="alert">${pageBroke}</p></main>`); }
    };
    async function refresh(first = false): Promise<void> {
      const mine = ++turn;
      const { date } = state;
      try {
        const latest = first ? overview : await call('overview', {}, signal);
        const read = (localDate: string | null) => Promise.all(latest.children.map(({ childId }) => call('day', { childId, localDate }, signal)));
        // Today as well, for the latest picture at the top.
        const [days, todays] = await Promise.all([read(date), date ? read(null) : []]);
        if (mine !== turn) return; // another day was asked for meanwhile
        Object.assign(state, { overview: latest, lost: false, moving: false, days: new Map(latest.children.map((c, i) => [c.childId, days[i]!])) });
        if (!first) state.fetched = performance.now();
        const fresh = date ? todays : days;
        state.todays = new Map(latest.children.map((c, i) => [c.childId, fresh[i]!]));
        for (const day of [...days, ...todays]) viewer.refresh(day);
        // The pictures are shown first, and do not wait for this.
        void control.refresh().then(() => { state.settled = true; if (mine === turn) draw(); });
      } catch (error) {
        if (mine !== turn || signal.aborted) return;
        if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
        console.error(error);
        Object.assign(state, { lost: true, moving: false, settled: true });
      }
      draw();
    }
    const timer = setInterval(() => { if (!document.hidden) void refresh(); }, everyMinute);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void refresh(); }, { signal });
    draw();
    void refresh(true);

    page.addEventListener('click', (event) => {
      const pressed = (event.target as Element).closest<HTMLElement>('[data-do]');
      if (!pressed || control.press(pressed)) return;
      const { owner = '', where = '', stop: key = '', date } = pressed.dataset;
      switch (pressed.dataset.do) {
        case 'open': {
          const [childId, laptopId] = where.split('/') as [string, string];
          const day = (pressed.dataset.today === undefined ? state.days : state.todays).get(childId);
          if (day) viewer.open(day, laptopId, key);
          break;
        }
        case 'find': findInStrip(pressed); break;
        case 'more': state.showAll.add(owner); draw(); break;
        case 'date': state.date = date || null; state.moving = true; state.showAll.clear(); draw(); void refresh(); break;
        case 'again': void refresh(); break;
        case 'join': void join(owner); break;
        case 'sign-out': localStorage.removeItem(nameKey); void call('signOut', {}).then(() => { signIn(); }, () => { state.lost = true; draw(); }); break;
      }
    }, { signal });

    async function join(childId: string): Promise<void> {
      const child = state.overview.children.find((c) => c.childId === childId);
      if (!child) return;
      const say = (inside: Html): void => { show(joining, html`<h2>Join a laptop for ${child.name}</h2>${inside}<button class="wide" data-done>Done</button>`); };
      say(html`<p>Making a code</p>`);
      joining.showModal();
      joining.querySelector('button')!.onclick = () => { joining.close(); void refresh(); };
      try {
        const { code, expiresAt } = await call('makePairingCode', { childId }, signal);
        say(html`<p>When the laptop asks for a code, type this one:</p><p class="code">${code.slice(0, 4)}-${code.slice(4)}</p>
          <p>It works once, until ${clock(expiresAt, zoneOf(state))}. Everything that laptop pictures will be kept under ${child.name}'s name.</p>`);
      } catch (error) {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
        say(html`<p class="alarm" role="alert">The server at home did not answer. Close this and try again.</p>`);
      }
    }
  }
}

/** Every day comes with the household's. Before the first arrives, the phone's own will do. */
const zoneOf = ({ days }: State): string => [...days.values()][0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

const nowOf = ({ overview, fetched }: State): number => Date.parse(overview.serverTime) + performance.now() - fetched;

function home(state: State): Html {
  const { overview, days, lost, moving, control, settled } = state;
  const now = nowOf(state);
  const zone = zoneOf(state);
  const views = [...days.values()];
  const shown = views[0];
  return html`<main>
    ${lost && html`<p class="alarm" role="alert">Cannot reach home. This is how things were at ${clock(overview.serverTime, zone)}. <button data-do="again">Try again</button></p>`}
    ${overview.children.length === 0 && html`<p class="nothing">No children yet. They are added on the server at home.</p>`}
    ${control?.asks()}
    <div class="now">${overview.children.map((child) => nowCard(child, state, now, zone))}</div>
    ${control?.orders()}
    ${shown && html`${dateBar(views, shown)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
      const day = days.get(childId);
      return html`<section class="day" data-key="${childId}" aria-label="${name}"><h2>${name}</h2>${control?.look(childId)}${day && drawDay(day, { owner: childId, showAll: state.showAll.has(childId), ...(control ? { under: control.under(childId) } : {}) })}</section>`;
    })}</div>${drawKey()}`}
    ${control?.rules()}
    ${settled && html`<section class="laptops" aria-label="Laptops"><h2>Laptops</h2>
      ${overview.children.map((child) => html`<div data-key="${child.childId}"><h3>${child.name}</h3>
        ${child.laptops.map((laptop) => laptopLine(laptop, overview, now, zone))}
        <button class="quiet" data-do="join" data-owner="${child.childId}">${child.laptops.length > 0 ? 'Join another laptop' : 'Join a laptop'}</button></div>`)}
    </section>`}
    <footer>${shown && html`<p>Pictures are kept for ${count(shown.keptDays, 'day')}, then deleted. The children can see the same ones.</p>`}<button class="quiet" data-do="sign-out">Sign out</button></footer></main>`;
}

/** The first thing seen: every child, side by side, as they are now. */
function nowCard(child: Child, { todays, control }: State, now: number, zone: string): Html {
  const day = todays.get(child.childId);
  const last = day && latestMinute(day);
  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
  const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p>
    ${last && laptopId
      ? html`<button class="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${clock(last.minute.at, zone)}">
          ${picture(last.main.picture.id, 'full')}<span><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small><small>${clock(last.minute.at, zone)}</small></span></button>`
      : html`<p class="none">No pictures yet today</p>`}
    ${child.laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}${control?.time(child.childId)}</section>`;
}

function laptopLine(laptop: LaptopView, { newestVersion }: Output<'overview'>, now: number, zone: string): Html {
  const { lastHeardAt, lastPictureAt, version, waiting } = laptop;
  const old = newestVersion !== null && isNewer(newestVersion, version);
  return html`<div class="laptop" data-key="${laptop.deviceId}"><h4>${laptop.name}</h4>
    ${laptop.picturesFailing && html`<p class="alarm">Pictures have not worked for at least ten minutes. Try restarting the laptop.</p>`}
    <dl><dt>Last heard from</dt><dd>${lastHeardAt ? sayWhen(lastHeardAt, now, zone) : 'not yet'}</dd>
      <dt>Last picture</dt><dd>${lastPictureAt ? sayWhen(lastPictureAt, now, zone) : 'none yet'}</dd>
      <dt>Version</dt><dd>${version}${newestVersion && (old ? `, ${newestVersion} is on its way` : ', the newest')}</dd>
      ${/* The minute just taken is always still queued when a laptop reports, so one means it is up to date. */ waiting > 1 && html`<dt>Still to arrive</dt><dd>${count(waiting, 'minute')} of pictures</dd>`}</dl></div>`;
}
