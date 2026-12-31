import { ApiError, localDate, type DayView, type Overview } from '@leftajar/contract';
import { createCare } from './care.ts';
import { createControl } from './control.ts';
import { callThrough, picturesThrough, type Hass } from './hass.ts';
import { html, show, type Html } from './html.ts';
import { createPictures } from './pictures.ts';
import { frame, placeAt } from './tabs.ts';
import { childName, drawPlace } from './views.ts';
import { createViewer } from './viewer.ts';
import { pageBroke } from './words.ts';

export type Given = { hass: Hass; narrow: boolean; /** What follows /leftajar in the address. */ path: string };
export type Page = { /** Something Home Assistant hands us is another one now. */ given: () => void; stop: () => void };

const everyMinute = 60_000;
/** What is on show has missed a refresh. */
const oldMs = 90_000;
/** News comes in handfuls, and a laptop that has been away brings hours of it. */
const [settleMs, betweenMs] = [300, 3000];

/** Goes somewhere else in Home Assistant, as its own links do. */
function go(path: string): void {
  // From one tab to another is not a step for the back button.
  const replace = path.startsWith('/leftajar/') && location.pathname.startsWith('/leftajar');
  history[replace ? 'replaceState' : 'pushState'](null, '', path);
  dispatchEvent(new CustomEvent('location-changed', { detail: { replace } }));
}

type State = {
  overview: Overview; /** This device's clock when the overview came, only to count on from serverTime. performance.now() can stop while a phone sleeps. */ fetched: number;
  /** null follows today, past midnight as well. */ date: string | null;
  days: Map<string, DayView>; todays: Map<string, DayView>;
  showAll: Set<string>; lost: boolean; checking: boolean; moving: boolean; unread: Set<string>; problem: string | null;
};

export function startPage(root: ShadowRoot, given: () => Given): Page {
  const hass = (): Hass => given().hass;
  const [call, loadPicture] = [callThrough(hass), picturesThrough(hass)];
  const timeZone = (): string => hass().config.time_zone;
  const admin = (): boolean => hass().user?.is_admin ?? false;

  const page = document.createElement('div');
  page.className = 'page-frame';
  root.append(page);
  const ending = new AbortController();
  const { signal } = ending;

  /** Until there is something to show. */
  let before: 'asking' | 'not-a-parent' | 'away' = 'asking';
  let state: State | null = null;
  let turn = 0;

  const pictures = createPictures(loadPicture, root);
  // The dialogs go in the same place as the page, so that what is typed there and what has the focus are in one tree.
  const layer = document.createElement('div');
  root.append(layer);
  const viewer = createViewer(layer, pictures, {
    keep: (day, minute, [first]) => { care.keep(day, minute.at, first!); },
    lock: (day, minute, ids) => { care.lock(day, minute.at, ids); },
  }, (ids) => { control.opened(ids); });
  const care = createCare(layer, {
    call, signal, timeZone, refresh: () => void refresh(), signedOut: shutOut,
    hide: () => {
      turn += 1; // A refresh under way would put them back.
      state?.days.clear();
      state?.todays.clear();
      viewer.hide();
      pictures.forget();
      draw();
    },
  });
  const control = createControl({
    root: layer, call, signal, overview: () => state!.overview, now, timeZone, me: () => state?.overview.you ?? null,
    day: (childId) => (placeAt(given().path).tab === 'pictures' ? state?.days.get(childId) : undefined), look: (day, laptopId, key) => { viewer.open(day, laptopId, key); },
    fillIn: (drawn) => { pictures.fillIn(drawn); }, changed: draw, signedOut: shutOut,
  });

  /** The server's time, counted on by this device's clock. */
  function now(): number { return state ? Date.parse(state.overview.serverTime) + Date.now() - state.fetched : Date.now(); }

  function draw(): void {
    if (signal.aborted) return;
    const { narrow, path } = given();
    const place = placeAt(path);
    const { dockedSidebar, kioskMode, auth } = hass();
    const menu = !kioskMode && !auth?.external?.config?.hasSidebar && (narrow || dockedSidebar === 'always_hidden');
    const put = (inside: Html, tabs = true): void => { show(page, frame({ narrow, menu, settings: admin() && !kioskMode, tab: tabs ? place.tab : null }, inside)); };
    try {
      if (!state) { put(waiting(), false); return; }
      turnTheDay(state);
      put(drawPlace({ ...state, now: now(), timeZone: timeZone(), admin: admin(), control }, place));
      pictures.fillIn(page);
    } catch (error) { console.error(error); put(html`<p class="alarm" role="alert" data-key="broke">${pageBroke}</p>`); }
  }
  function waiting(): Html {
    switch (before) {
      case 'asking': return html`<p class="loading" data-key="asking">One moment</p>`;
      case 'not-a-parent': return html`<div class="nothing" data-key="no"><h2>For parents</h2><p>This login is not one of the parents'.</p>${admin()
        ? html`<p>You look after this Home Assistant, so you can choose whose logins are: press Configure there.</p><p><a class="button" href="/config/integrations/integration/leftajar" data-go>Leftajar's settings</a></p>`
        : html`<p>If it should be, ask whoever looks after Home Assistant.</p>`}</div>`;
      case 'away': return html`<div class="nothing" data-key="away"><h2>Leftajar is not answering</h2><p>If Home Assistant has just started, give it a minute. If not, whoever looks after it can see why under Settings, Devices &amp; services.</p><p><button class="main" data-do="again">Try again</button></p></div>`;
    }
  }
  /** This login has stopped being a parent's, or never was. Nothing stays on the screen. */
  function shutOut(): void {
    turn += 1;
    state = null;
    before = 'not-a-parent';
    viewer.hide();
    for (const open of layer.querySelectorAll<HTMLDialogElement>('dialog[open]')) open.close();
    pictures.forget();
    draw();
  }
  /** Midnight passes with the server away too. What was today's is then yesterday's, here and in an open picture. */
  function turnTheDay({ days, todays }: State): void {
    const today = localDate(new Date(now()).toISOString(), timeZone());
    for (const views of [days, todays]) for (const [childId, day] of views) {
      if (day.today >= today) continue;
      const older = { ...day, today };
      views.set(childId, older);
      viewer.refresh(older);
    }
  }

  async function refresh(): Promise<void> {
    const mine = ++turn;
    const gone = (): boolean => mine !== turn || signal.aborted;
    const redraw = (): void => { if (!gone()) draw(); };
    const { tab } = placeAt(given().path);
    const slow = setTimeout(() => {
      if (gone() || !state || state.lost || Date.now() - state.fetched < oldMs) return;
      state.checking = true;
      draw();
    }, 1000);
    try {
      const overview = await call('overview', {}, signal);
      if (gone()) return;
      const fetched = Date.now();
      if (state) Object.assign(state, { overview, fetched });
      else state = { overview, fetched, date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set(), problem: null };
      const known = state;
      // A child may be waiting for an answer. That waits for no picture, and a day that cannot be read does not hide it.
      const asked = control.refresh().then(redraw);
      const { date } = known;
      const unread = new Set<string>();
      let fault: unknown;
      // One child's day that fails must not hide the other's.
      const read = async (localDate: string | null): Promise<Map<string, DayView>> => new Map((await Promise.all(overview.children.map(async ({ childId }): Promise<[string, DayView][]> => {
        try { return [[childId, await call('day', { childId, localDate }, signal)]]; }
        catch (error) {
          if (error instanceof ApiError && error.code === 'unauthorised') throw error;
          fault = error;
          unread.add(childId);
          return [];
        }
      }))).flat());
      // Only what is on show: opening a day is written down as a look at it.
      const [days, todays] = await Promise.all([tab === 'pictures' ? read(date) : null, tab === 'now' ? read(null) : null]);
      if (gone()) return; // another day was asked for meanwhile
      const came = days ?? todays;
      const [first] = came?.values() ?? [];
      if (unread.size > 0) {
        if (!first) throw fault;
        console.error(fault);
      }
      /** What was there before stands in for a day that failed, but only under its own date. It goes last: what came knows best what today is. */
      const fill = (fresh: Map<string, DayView> | null, old: Map<string, DayView>): Map<string, DayView> => (fresh === null ? old
        : new Map([...fresh, ...[...old].filter(([childId, day]) => unread.has(childId) && !fresh.has(childId) && day.localDate === first?.localDate)]));
      Object.assign(known, { lost: false, checking: false, moving: false, unread, days: fill(days, known.days), todays: fill(todays, known.todays) });
      for (const day of came?.values() ?? []) viewer.refresh(day);
      // The pictures are shown first, and do not wait for this.
      void asked.then(() => control.readNotes()).then(redraw);
    } catch (error) {
      if (gone()) return;
      if (error instanceof ApiError && error.code === 'unauthorised') { shutOut(); return; }
      console.error(error);
      if (state) Object.assign(state, { lost: true, checking: false, moving: false });
      else before = 'away';
    } finally { clearTimeout(slow); }
    draw();
  }

  // ---------- When to look again ----------

  let soon: ReturnType<typeof setTimeout> | undefined;
  let lastNews = 0;
  /** Something has changed at home. Nobody who is not looking needs it. */
  function news(): void {
    if (document.hidden || soon !== undefined) return;
    soon = setTimeout(() => { soon = undefined; lastNews = performance.now(); void refresh(); }, Math.max(settleMs, lastNews + betweenMs - performance.now()));
  }
  const { connection } = hass();
  let unsubscribe: (() => unknown) | undefined;
  /** It says no to a login that is no parent's. That is said on the page already, and asked again each time it is asked to try again. */
  function listen(): void {
    if (unsubscribe) return;
    connection.subscribeMessage(news, { type: 'leftajar/subscribe' }).then((end) => { if (signal.aborted) end(); else unsubscribe = end; }, () => undefined);
  }
  const back = (): void => { void refresh(); };
  connection.addEventListener('ready', back);
  const timer = setInterval(() => { if (!document.hidden) { listen(); void refresh(); } }, everyMinute);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    draw(); // so the ages are right before the server answers
    void refresh();
  }, { signal });

  // ---------- Taps ----------

  root.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-go]');
    const { button, ctrlKey, metaKey, shiftKey } = event as MouseEvent;
    if (!link || button !== 0 || ctrlKey || metaKey || shiftKey) return;
    event.preventDefault();
    go(link.getAttribute('href')!);
  }, { signal });
  page.addEventListener('click', (event) => {
    const pressed = (event.target as Element).closest<HTMLElement>('[data-do]');
    if (!pressed) return;
    if (pressed.dataset.do === 'menu') { page.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true })); return; }
    if (pressed.dataset.do === 'again') { if (state) Object.assign(state, { lost: false, checking: true }); else before = 'asking'; draw(); listen(); void refresh(); return; }
    if (!state || control.press(pressed)) return;
    const { owner = '', where = '', stop: key = '', date } = pressed.dataset;
    const child = state.overview.children.find((c) => c.childId === owner);
    switch (pressed.dataset.do) {
      case 'open': {
        const [childId, laptopId] = where.split('/') as [string, string];
        const day = (pressed.dataset.today === undefined ? state.days : state.todays).get(childId);
        if (day) viewer.open(day, laptopId, key);
        break;
      }
      case 'more': state.showAll.add(owner); draw(); break;
      case 'date': state.date = date || null; state.moving = true; state.showAll.clear(); draw(); void refresh(); break;
      case 'longer': case 'let-go': {
        const day = [...state.days.values()].find((d) => d.kept?.some((k) => k.keepId === owner));
        const kept = day?.kept?.find((k) => k.keepId === owner);
        if (day && kept) care[pressed.dataset.do === 'longer' ? 'longer' : 'letGo'](day, kept);
        break;
      }
      case 'steps': care.steps(); break;
      case 'saw': void saw(owner, (pressed.dataset.ids ?? '').split(' ')); break;
      case 'noted': state.problem = null; draw(); break;
      case 'call-rules': care.callRules(child ? [child] : state.overview.children); break;
      case 'picture-again': care.pictureAgain(owner, childName(state.overview, owner), pressed.dataset.address!); break;
      case 'join': if (child) void care.join(child); break;
      case 'lost': {
        const theirs = state.overview.children.find((c) => c.laptops.some((l) => l.deviceId === owner));
        if (theirs) care.cutOff(theirs, theirs.laptops.find((l) => l.deviceId === owner)!);
        break;
      }
    }
  }, { signal });
  async function saw(childId: string, ids: string[]): Promise<void> {
    try { await call('sawCalls', { childId, ids }, signal); if (state) state.problem = null; }
    catch (error) {
      if (signal.aborted) return;
      if (error instanceof ApiError && error.code === 'unauthorised') { shutOut(); return; }
      console.error(error);
      if (state) state.problem = 'Leftajar did not answer, so this is still marked as not seen. Try again.';
    }
    void refresh();
  }

  let { tab: onTab } = placeAt(given().path);
  draw();
  listen();
  void refresh();
  return {
    given() {
      const { tab } = placeAt(given().path);
      const moved = tab !== onTab;
      onTab = tab;
      draw();
      if (moved) { page.querySelector('main')?.scrollTo(0, 0); void refresh(); }
    },
    stop() {
      ending.abort();
      clearInterval(timer);
      clearTimeout(soon);
      connection.removeEventListener('ready', back);
      void unsubscribe?.();
      care.remove();
      viewer.remove();
      pictures.forget();
      root.replaceChildren();
    },
  };
}
