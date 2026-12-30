import { ApiError, isNewer, localDate, type Call, type DayView, type LaptopView, type Overview } from '@leftajar/contract';
import { drawCallRules, drawCalls, drawNews } from './calls.ts';
import { bare, createCare } from './care.ts';
import { createControl, type Control } from './control.ts';
import { dateBar, drawDay, drawKey } from './day.ts';
import { html, show, type Html } from './html.ts';
import { drawKept, dueSoon } from './kept.ts';
import { createPictures, picture, type LoadPicture } from './pictures.ts';
import { inFrontOf, latestMinute, siteOf } from './strips.ts';
import { clock, longDate, sayDay, sayWhen } from './times.ts';
import { createViewer, type Viewer } from './viewer.ts';
import { count, elseInFront, pageBroke } from './words.ts';

export type ParentPage = { root: HTMLElement; call: Call; loadPicture: LoadPicture; /** Said across the top. For the practice page. */ banner?: string };
type Child = Overview['children'][number];
type State = {
  overview: Overview; /** The phone's clock when the overview came, only to count on from serverTime. performance.now() can stop while a phone sleeps. */ fetched: number;
  /** null follows today, past midnight as well. */
  date: string | null;
  days: Map<string, DayView>; todays: Map<string, DayView>;
  showAll: Set<string>; lost: boolean; checking: boolean; moving: boolean; control: Control | null;
  /** The limits have been asked for once. What sits below them waits, or it would jump from under a thumb. */ settled: boolean;
  /** Children with a day that could not be read this time. */ unread: Set<string>;
};
const everyMinute = 60_000;
/** What is on show has missed a refresh. */
const oldMs = 90_000;
/** Laptops speak once a minute. The same limit as "just now". */
const freshMs = 150_000;
const twoDaysMs = 48 * 3_600_000;
/** Never "none" for a day that has not been read. */
const notLoaded = 'Pictures not loaded yet';

/** Only to tell this parent's own answers from the other's, and only if the server does not say who is signed in. */
const nameKey = 'leftajar-name';

export function startParentPage(options: ParentPage): void {
  const { root, call, banner } = options;
  const page = document.createElement('div');
  const joining = document.createElement('dialog');
  joining.className = 'joining';
  root.replaceChildren(page, joining);
  const bannerLine = banner && html`<p class="banner">${banner}</p>`;
  let stop: () => void = () => undefined;
  /** Sign out in one tab empties the others at once: home may be away, and then they would keep the pictures for ever. */
  const tabs = new BroadcastChannel('leftajar-parent');
  let outs = 0;
  tabs.onmessage = () => { outs += 1; signIn('Sign out was pressed in another tab.'); };
  void begin();

  async function begin(): Promise<void> {
    show(page, html`${bannerLine}<p class="loading">One moment</p>`);
    const at = outs;
    try {
      const overview = await call('overview', {});
      if (at === outs) signedIn(overview);
    } catch (error) {
      if (at !== outs) return;
      if (error instanceof ApiError && error.code === 'unauthorised') signIn();
      else {
        console.error(error);
        show(page, html`${bannerLine}<main class="sign-in"><h1>Cannot reach home</h1><p>This page works only on the home Wi-Fi. If this phone is on it, the server is off or has a fault.</p><button class="main wide" data-do="again">Try again</button></main>`);
        page.querySelector('button')!.addEventListener('click', () => void begin(), { once: true });
      }
    }
  }

  /** They want the pictures off this phone, so those go first, whatever home says. */
  async function signOut(): Promise<void> {
    tabs.postMessage('out');
    stop();
    page.replaceChildren();
    show(page, html`${bannerLine}<p class="loading">One moment</p>`);
    try { await call('signOut', {}, AbortSignal.timeout(20_000)); }
    catch (error) {
      if (!(error instanceof ApiError && error.code === 'unauthorised')) {
        console.error(error);
        // "May": home could have signed them out and only its answer been lost.
        show(page, html`${bannerLine}<main class="sign-in"><h1>You may still be signed in</h1><p role="alert">Signing out did not work. The pictures are off the screen, but anyone who opens this page on this phone could see them. Try again when this phone can reach home.</p><button class="main wide" data-do="out">Try again</button></main>`);
        page.querySelector('button')!.addEventListener('click', () => void signOut(), { once: true });
        return;
      }
    }
    localStorage.removeItem(nameKey); // not before: still signed in without it, their own answers would look like the other parent's
    signIn();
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
          : code === 'too-many' ? 'Too many tries. Wait ten minutes, then try again.' : 'The server at home did not answer. Try again.');
      });
    });
  }

  function signedIn(overview: Overview): void {
    const pictures = createPictures(options.loadPicture);
    const viewer: Viewer = createViewer(root, pictures, {
      keep: (day, minute, [first]) => { care.keep(day, minute.at, first!); },
      lock: (day, minute, ids) => { care.lock(day, minute.at, ids); },
    }, (ids) => { state.control?.opened(ids); });
    const state: State = { overview, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set(), control: null, settled: false };
    const ending = new AbortController();
    const { signal } = ending;
    let turn = 0;
    const care = createCare(root, {
      call, signal, refresh: () => void refresh(), signedOut: () => { signIn('You have been signed out. Sign in again.'); },
      hide: () => {
        turn += 1; // A refresh under way would put them back.
        state.days.clear();
        state.todays.clear();
        viewer.hide();
        pictures.forget();
        draw();
      },
    });
    const control = state.control = createControl({
      root, call, signal, overview: () => state.overview, now: () => nowOf(state), timeZone: () => zoneOf(state), me: () => state.overview.you ?? localStorage.getItem(nameKey),
      day: (childId) => state.days.get(childId), look: (day, laptopId, key) => { viewer.open(day, laptopId, key); },
      fillIn: (drawn) => { pictures.fillIn(drawn); }, changed: () => { draw(); }, signedOut: () => { signIn('You have been signed out. Sign in again.'); },
    });
    stop = () => { ending.abort(); care.remove(); clearInterval(timer); viewer.remove(); pictures.forget(); if (joining.open) joining.close(); stop = () => undefined; };

    const draw = (): void => {
      if (signal.aborted) return; // signed out: a late reply must not cover the form
      try { turnTheDay(); show(page, html`${bannerLine}${home(state)}`); pictures.fillIn(page); }
      catch (error) { console.error(error); show(page, html`<main><p class="alarm" role="alert">${pageBroke}</p></main>`); }
    };
    /** Midnight passes with home out of reach too. What was today's is then yesterday's, here and in an open picture. */
    function turnTheDay(): void {
      const today = dateOf(nowOf(state), zoneOf(state));
      for (const views of [state.days, state.todays]) for (const [childId, day] of views) {
        if (day.today >= today) continue;
        const older = { ...day, today };
        views.set(childId, older);
        viewer.refresh(older);
      }
    }
    async function refresh(first = false): Promise<void> {
      const mine = ++turn;
      const { date } = state;
      const redraw = (): void => { if (mine === turn && !signal.aborted) draw(); };
      // A child may be waiting for an answer. That waits for no picture, and a day that cannot be read does not hide it.
      const asked = control.refresh().then((came) => { if (came) redraw(); });
      const slow = setTimeout(() => {
        if (mine !== turn || signal.aborted || state.lost || Date.now() - state.fetched < oldMs) return;
        state.checking = true;
        draw();
      }, 1000);
      try {
        const latest = first ? overview : await call('overview', {}, signal);
        const unread = new Set<string>();
        let fault: unknown;
        // One child's day that fails must not hide the other's.
        const read = async (localDate: string | null): Promise<Map<string, DayView>> => new Map((await Promise.all(latest.children.map(async ({ childId }): Promise<[string, DayView][]> => {
          try { return [[childId, await call('day', { childId, localDate }, signal)]]; }
          catch (error) {
            if (error instanceof ApiError && error.code === 'unauthorised') throw error;
            fault = error;
            unread.add(childId);
            return [];
          }
        }))).flat());
        // Today as well, for the latest picture at the top.
        const [days, todays] = await Promise.all([read(date), date ? read(null) : null]);
        if (mine !== turn || signal.aborted) return; // another day was asked for meanwhile
        const [came] = days.values();
        if (unread.size > 0) {
          if (!came) throw fault;
          console.error(fault);
        }
        /** What was there before stands in for a day that failed, but only under its own date. It goes last: what came knows best what today is. */
        const fill = (fresh: Map<string, DayView>, old: Map<string, DayView>, localDate: string | undefined) =>
          new Map([...fresh, ...[...old].filter(([childId, day]) => unread.has(childId) && !fresh.has(childId) && day.localDate === localDate)]);
        Object.assign(state, { overview: latest, lost: false, checking: false, moving: false, unread, days: fill(days, state.days, came?.localDate), todays: fill(todays ?? days, state.todays, came?.today) });
        if (!first) state.fetched = Date.now();
        for (const day of [...days.values(), ...(todays?.values() ?? [])]) viewer.refresh(day);
        // The pictures are shown first, and do not wait for this.
        void asked.then(() => control.readNotes()).then(() => { state.settled = true; redraw(); });
      } catch (error) {
        if (mine !== turn || signal.aborted) return;
        if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
        console.error(error);
        Object.assign(state, { lost: true, checking: false, moving: false, settled: true });
      } finally { clearTimeout(slow); }
      draw();
    }
    const timer = setInterval(() => { if (!document.hidden) void refresh(); }, everyMinute);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      draw(); // so the ages are right before home answers
      void refresh();
    }, { signal });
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
        case 'more': state.showAll.add(owner); draw(); break;
        case 'date': state.date = date || null; state.moving = true; state.showAll.clear(); draw(); void refresh(); break;
        case 'again': Object.assign(state, { lost: false, checking: true }); draw(); void refresh(); break;
        case 'longer': case 'let-go': {
          const day = [...state.days.values()].find((d) => d.kept?.some((k) => k.keepId === owner));
          const kept = day?.kept?.find((k) => k.keepId === owner);
          if (day && kept) care[pressed.dataset.do === 'longer' ? 'longer' : 'letGo'](day, kept);
          break;
        }
        case 'steps': care.steps(); break;
        case 'saw': void saw(owner, (pressed.dataset.ids ?? '').split(' ')); break;
        case 'call-rules': { const child = state.overview.children.find((c) => c.childId === owner); if (child) care.callRules(child); break; }
        case 'picture-again': care.pictureAgain(owner, childName(state.overview, owner), pressed.dataset.address!); break;
        case 'join': void join(owner); break;
        case 'lost': void cutOff(owner); break;
        case 'sign-out': void signOut(); break;
      }
    }, { signal });

    async function saw(childId: string, ids: string[]): Promise<void> {
      try { await call('sawCalls', { childId, ids }, signal); }
      catch (error) {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
        alert('The server at home did not answer, so this is still marked as not seen. Try again.');
      }
      void refresh();
    }
    async function cutOff(deviceId: string): Promise<void> {
      const child = state.overview.children.find((c) => c.laptops.some((l) => l.deviceId === deviceId));
      const laptop = child?.laptops.find((l) => l.deviceId === deviceId);
      if (!child || !laptop || !confirm(`Cut off ${laptop.name}, joined for ${child.name}? It can send nothing more here, and see nothing here. Pictures already here stay until their days are up. To use it again you need a new code.\n\nThis does not lock the laptop. If it was stolen, reset ${child.name}'s Google password too.`)) return;
      try { await call('removeLaptop', { deviceId }, signal); await refresh(); }
      catch (error) {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
        void refresh();
        alert('We could not tell whether that worked. If the laptop is still in the list, try again.');
      }
    }

    let opening = 0;
    async function join(childId: string): Promise<void> {
      const child = state.overview.children.find((c) => c.childId === childId);
      if (!child) return;
      const mine = ++opening;
      // A late reply must not put one child's code where the other's is showing: that laptop's pictures would be kept under the wrong name.
      const say = (inside: Html): void => { if (mine === opening) show(joining, html`<h2>Join a laptop for ${child.name}</h2>${inside}<button class="wide" data-done>Done</button>`); };
      say(html`<p>Making a code</p>`);
      joining.showModal();
      joining.querySelector('button')!.onclick = () => { joining.close(); void refresh(); };
      try {
        const { code, expiresAt } = await call('makePairingCode', { childId }, signal);
        say(html`<p>When the laptop asks for a code, type this one:</p><p class="code">${code.slice(0, 4)}-${code.slice(4)}</p>
          <p>It works once, until ${clock(expiresAt, zoneOf(state))}. Making another code for ${child.name}, on any phone, ends this one. Everything that laptop pictures will be kept under ${child.name}'s name.</p>`);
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

/** The server's time, counted on by the phone's clock. */
const nowOf = ({ overview, fetched }: State): number => Date.parse(overview.serverTime) + Date.now() - fetched;
const dateOf = (ms: number, zone: string): string => localDate(new Date(ms).toISOString(), zone);
/** "21:00", or "21:00 (Yesterday)" once that day is over. */
const clockAndDay = (instant: string, today: string, zone: string): string => {
  const date = localDate(instant, zone);
  return clock(instant, zone) + (date === today ? '' : ` (${sayDay(date, today)})`);
};

const childName = ({ children }: Overview, childId: string): string => children.find((c) => c.childId === childId)?.name ?? 'a child';

/** The whole page once signed in. Exported for its test. */
export function home(state: State): Html {
  const { overview, days, lost, checking, moving, control, settled } = state;
  const now = nowOf(state);
  const zone = zoneOf(state);
  const views = [...days.values()];
  const shown = views[0];
  /** "just now" may be said only while home is answering, and has lately. */
  const current = !lost && !checking && now - Date.parse(overview.serverTime) < 90_000;
  const asOf = clockAndDay(overview.serverTime, dateOf(now, zone), zone);
  // Limits on calls stand with the others. A server with no others still has these.
  const limits = control?.rules();
  return html`<main>
    ${lost ? html`<p class="alarm" role="alert">Cannot reach home. This is how things were at ${asOf}. <button data-do="again">Try again</button></p>`
      : checking && html`<p class="checking" role="status">Checking. This is how things were at ${asOf}.</p>`}
    ${drawNews(overview.children, now, zone, current)}
    ${overview.homeNearlyFull && html`<p class="alarm">The computer at home is nearly full. Pictures may stop. Whoever looks after it should make room.</p>`}
    ${overview.children.length === 0 && html`<p class="nothing">No children yet. They are added on the server at home.</p>`}
    ${(overview.lockedAway ?? []).map((l) => html`<p class="alarm" data-key="locked-${l.childId}-${l.at}">${count(l.pictures, 'picture')} from ${childName(overview, l.childId)}'s laptop, locked away by ${l.by} on ${longDate(dateOf(Date.parse(l.at), zone))}. The address: ${l.addresses.map(bare).join(', ')}. If nobody has rung the police about it, do it today. <button data-do="steps">What to do</button></p>`)}
    ${(overview.notPictured ?? []).map((n) => html`<p class="checking" data-key="refused-${n.childId}-${n.address}">No pictures of ${bare(n.address)} are being kept for ${childName(overview, n.childId)}, since it was locked away. <button data-do="picture-again" data-owner="${n.childId}" data-address="${n.address}">Picture it again</button></p>`)}
    ${views.flatMap((day) => dueSoon(day).map((k) => html`<p class="alarm" data-key="due-${k.keepId}">${day.childName}'s kept pictures: look again by ${longDate(k.reviewOn)}, or they are deleted on ${longDate(k.goesOn)}. See "Kept for longer", below.</p>`))}
    ${control?.asks()}
    <div class="now" data-key="now">${overview.children.map((child) => nowCard(child, state, now, zone, current))}</div>
    ${control?.orders()}
    ${shown && html`${dateBar(views, shown)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
      const day = days.get(childId);
      return html`<section class="day" data-key="${childId}" aria-label="${name}"><h2>${name}</h2>${control?.look(childId)}${day ? drawDay(day, { owner: childId, showAll: state.showAll.has(childId), ...(control ? { under: control.under(childId) } : {}) }) : html`<p class="nothing">${notLoaded}</p>`}${control?.gives(childId)}${day && drawCalls(day, true)}${day && drawKept(day, true)}</section>`;
    })}</div>${drawKey()}${worried(shown.keptDays)}`}
    ${limits}
    ${settled && html`<section class="laptops" aria-label="Laptops"><h2>Laptops</h2>
      ${overview.children.map((child) => html`<div data-key="${child.childId}"><h3>${child.name}</h3>
        ${child.laptops.map((laptop) => laptopLine(laptop, offered(child, overview), now, zone, current))}
        ${!limits && drawCallRules(child)}
        <button class="quiet" data-do="join" data-owner="${child.childId}">${child.laptops.length > 0 ? 'Join another laptop' : 'Join a laptop'}</button></div>`)}
    </section>`}
    <footer>${shown && html`<p>Pictures are kept for ${count(shown.keptDays, 'day')} from when they were taken, then deleted. After a trip, look at the oldest day first. The children can see the same ones. They show what was open on a child's account, not who was sitting there. "Keep this", on a picture, holds it for longer. There is no second copy of anything here.</p>`}<button class="quiet" data-do="sign-out">Sign out</button></footer></main>`;
}

/**
 * The first thing seen: every child, side by side, as they are now. It never says that all is well: a picture a minute
 * cannot know. And it never remarks that a laptop is awake with no new picture: that is how a visit to a help site looks.
 */
function nowCard(child: Child, { overview, todays, unread, control }: State, now: number, zone: string, current: boolean): Html {
  const day = todays.get(child.childId);
  const last = day && latestMinute(day);
  const taken = last && clockAndDay(last.minute.at, day.today, zone);
  const other = last && inFrontOf(last.minute);
  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
  const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
  // Set against when home answered, not against now: a page that has slept knows nothing newer.
  const silentMs = (l: LaptopView, until: string): number => (l.lastHeardAt === null ? Infinity : Date.parse(until) - Date.parse(l.lastHeardAt));
  // A laptop replaced by another must not raise an alarm for ever. One that has only gone quiet keeps it.
  const failing = heard !== undefined && child.laptops.some((l) => l.picturesFailing && silentMs(l, heard) < twoDaysMs);
  const behind = child.laptops.find((l) => l.waiting > 10 && silentMs(l, overview.serverTime) < freshMs);
  const longSilent = heard !== undefined && child.laptops.every((l) => silentMs(l, overview.serverTime) > twoDaysMs);
  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
    ${unread.has(child.childId) && html`<p class="alarm" role="alert">Pictures could not be read.${day && ' These may be old.'} <button data-do="again">Try again</button></p>`}
    ${failing && html`<p class="alarm">Pictures are having trouble. See Laptops, below.</p>`}
    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone, current)}</b>` : 'Not heard from yet'}</p>
    ${behind && html`<p class="heard">${count(behind.waiting, 'minute')} of pictures still to arrive</p>`}
    ${longSilent && html`<p class="heard">If the laptop has been used at home since, something is wrong.</p>`}
    ${last && laptopId
      ? html`<button class="latest" data-key="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${taken}${other && '. ' + elseInFront}">
          ${picture(last.main.picture.id, 'full')}<span><time>Taken ${taken}</time><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small>${other && html`<small>${elseInFront}</small>`}</span></button>`
      : html`<p class="none">${day && day.localDate === day.today ? 'No pictures yet today' : notLoaded}</p>`}${control?.time(child.childId)}</section>`;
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
  return html`<div class="laptop" data-key="${laptop.deviceId}"><h4>${laptop.name}</h4>
    ${laptop.picturesFailing && html`<p class="alarm">Pictures are having trouble. Before you restart the laptop, open Settings, System preferences, Storage management on it. If it is nearly full, make room first: a full Chromebook can delete a child's account from itself when it starts. Then restart it. If it goes on, see "A laptop has gone quiet" in INSTALL.md.</p>`}
    <dl>${laptop.joinedAt && html`<dt>First joined</dt><dd>${when(laptop.joinedAt)}</dd>`}<dt>Last heard from</dt><dd>${lastHeardAt ? when(lastHeardAt) : 'not yet'}</dd>
      <dt>Last picture</dt><dd>${lastPictureAt ? when(lastPictureAt) : 'none yet'}</dd>
      <dt>Version</dt><dd>${version}${newestVersion && (old ? `, not the newest (${newestVersion}). Once this laptop is offered it, Chrome can take about 5 hours to fetch it. Signing out and in can be quicker.` : strange ? ', which is not the one we give out' : ', the newest')}</dd>
      ${chrome && html`<dt>Chrome</dt><dd>${chrome.version}, first seen ${when(chrome.firstSeen)}</dd>`}
      ${/* The minute just taken is always still queued when a laptop reports, so one means it is up to date. */ waiting > 1 && html`<dt>Still to arrive</dt><dd>${count(waiting, 'minute')} of pictures</dd>`}</dl>
    <button class="quiet" data-do="lost" data-owner="${laptop.deviceId}">Cut off this laptop</button></div>`;
}
