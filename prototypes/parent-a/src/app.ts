import { localNow, type Call, type DayView, type Overview, type Policy } from '@prototype/contract';
import { explain, h } from './dom.ts';
import { homePage } from './home.ts';
import { sitesPage } from './sites.ts';
import { iso } from './time.ts';
import { weekPage } from './week.ts';

export type Pause = { asked: 'pause' | 'unpause'; until: number | null };
/** Everything the page knows. Refilled from the server; nothing is kept between visits. */
export type State = {
  overview: Overview;
  policies: Map<string, Policy>;
  days: DayView[];
  /** null follows today, so the page rolls over at midnight. */
  pickedDate: string | null;
  only: string | null;
  showAll: boolean;
  /** What this page asked for. Overview says only whether a laptop is locked, not what is on its way or until when. */
  pauses: Map<string, Pause>;
  unreachableSince: number | null;
};
export type App = {
  call: Call;
  readonly state: State;
  now: () => number;
  today: () => string;
  /** Fetch now and redraw. */
  refresh: () => Promise<void>;
  redraw: () => void;
  say: (message: string) => void;
};

const pollEvery = 5000;

export function startParentApp({ call, root }: { call: Call; root: HTMLElement }): void {
  let clockOffset = 0;
  let state: State | null = null;
  let page: string | null = null;
  let shiftedAt = -Infinity;
  let latestFetch = 0;
  const said = h('p', { class: 'toast', role: 'status' });
  let hush: ReturnType<typeof setTimeout> | undefined;
  root.after(said);
  root.append(h('p', { class: 'quiet' }, 'Asking home for the latest.'));

  const now = (): number => Date.now() + clockOffset;
  const load = async (): Promise<void> => {
    const turn = ++latestFetch;
    const overview = await call('overview', {});
    const serverNow = Date.parse(overview.serverTime);
    const offset = serverNow - Date.now();
    const policies = new Map(await Promise.all(overview.children.map(async (child) => {
      const known = state?.policies.get(child.childId);
      return [child.childId, known?.version === child.policyVersion ? known : await call('getPolicy', { childId: child.childId })] as const;
    })));
    const date = state?.pickedDate ?? todayIn(policies, serverNow);
    const days = await Promise.all(overview.children.map((c) => call('day', { childId: c.childId, localDate: date })));
    if (turn !== latestFetch) return; // A later answer is on its way: do not go back in time.
    clockOffset = offset;
    const pauses = new Map(state?.pauses);
    for (const { childId, devices } of overview.children) {
      const asked = pauses.get(childId);
      const over = asked?.asked === 'unpause' ? devices.every((d) => !d.locked) : asked?.until ? asked.until <= serverNow : false;
      if (over) pauses.delete(childId);
    }
    state = { pickedDate: null, only: null, showAll: false, ...state, overview, policies, days, pauses, unreachableSince: null };
  };

  const app: App = {
    call, now, today: () => todayIn(app.state.policies, now()),
    get state() { if (!state) throw new Error('Nothing loaded yet'); return state; },
    refresh: async () => { await load(); draw(); },
    redraw: () => draw(),
    say: (message) => {
      clearTimeout(hush);
      said.textContent = message;
      hush = setTimeout(() => { said.textContent = ''; }, 8000);
    },
  };

  function draw(fromPoll = false): void {
    if (!state) return;
    const { hash } = location;
    const samePage = page === hash;
    const [name, childId = ''] = hash.slice(1).split('/');
    const policy = state.policies.get(childId);
    if (name === 'homework' || (name === 'week' && policy)) {
      // Drawn once and then left alone, so a refresh never wipes half-made changes.
      if (samePage) return;
      root.replaceChildren(...(name === 'week' && policy ? weekPage(app, policy) : sitesPage(app)));
    } else {
      const next = h('div', {}, homePage(app));
      for (const open of root.querySelectorAll('details[open]')) next.querySelector('#' + CSS.escape(open.id))?.setAttribute('open', '');
      if (samePage && next.innerHTML === root.innerHTML) return;
      const focused = root.contains(document.activeElement) ? document.activeElement?.id : null;
      const height = root.scrollHeight;
      root.replaceChildren(...next.childNodes);
      if (fromPoll && samePage && root.scrollHeight !== height) shiftedAt = performance.now();
      if (focused && samePage) (document.getElementById(focused) ?? document.getElementById('needs'))?.focus({ preventScroll: true });
    }
    if (samePage) return;
    const title = root.querySelector<HTMLElement>('h1');
    document.title = (title?.textContent ?? '') + ' - Leftajar';
    if (page !== null) {
      window.scrollTo(0, 0);
      title?.focus({ preventScroll: true });
    }
    page = hash;
  }

  // If the page has just moved under a finger, that tap was meant for something else.
  root.addEventListener('click', (event) => {
    if (performance.now() - shiftedAt < 400) { event.preventDefault(); event.stopPropagation(); }
  }, true);

  const poll = async (): Promise<void> => {
    const before = state && new Set(state.overview.openRequests.map((r) => r.request.id));
    try {
      await load();
      const fresh = before ? app.state.overview.openRequests.filter((r) => !before.has(r.request.id)) : [];
      if (fresh.length > 0) app.say(fresh.length === 1 ? 'A new request has arrived.' : fresh.length + ' new requests have arrived.');
    } catch (error) {
      if (state) state = { ...state, unreachableSince: state.unreachableSince ?? Date.parse(state.overview.serverTime) };
      else root.replaceChildren(h('h1', {}, 'Cannot show anything yet'), h('p', { role: 'alert' }, explain(error)), h('p', {}, 'Trying again every few seconds.'));
    }
    draw(true);
  };
  const loop = async (): Promise<void> => {
    if (!document.hidden) await poll();
    setTimeout(() => void loop(), pollEvery);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void poll(); });
  window.addEventListener('hashchange', () => draw());
  void loop();
}

function todayIn(policies: Map<string, Policy>, at: number): string {
  const zone = [...policies.values()][0]?.timeZone;
  return zone ? localNow(iso(at), zone).localDate : iso(at).slice(0, 10);
}
