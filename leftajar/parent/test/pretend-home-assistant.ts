// Just enough of Home Assistant to put the real page in: its address bar, its connection, and nothing else. The real one is in
// home-assistant/test/live.ts. ?as=dark-theme and ?admin are for looking round.
import '../src/element.ts';
import type { Hass } from '../src/hass.ts';

type Told = { news: () => void; ready: () => void };
const told: Told = { news: () => undefined, ready: () => undefined };
/** For a test to press: "something has changed", and "the connection is back". */
Object.assign(window, { homeAssistant: told });

const asked = new URLSearchParams(location.search);
const hass: Hass = {
  connection: {
    /** As page.py answers: what the server said, or a code of its own. */
    async sendMessagePromise(message) {
      const { name, input } = message as { name: string; input: unknown };
      const reply = await fetch('/api/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) }).catch(() => null);
      const body = await reply?.json().catch(() => null) as { error?: { code: string; message: string } } | null | undefined;
      if (reply?.ok) return body;
      const { code, message: why } = body?.error ?? { code: 'not_running', message: 'Leftajar is not running' };
      throw Object.assign({}, { code: code === 'unauthorised' ? 'not_a_parent' : code, message: why });
    },
    subscribeMessage: (then) => { told.news = then; return Promise.resolve(() => { told.news = () => undefined; }); },
    addEventListener: (_, then) => { told.ready = then; },
    removeEventListener: () => { told.ready = () => undefined; },
  },
  fetchWithAuth: (path, init) => fetch(path.replace('/api/leftajar/', '/api/'), init),
  config: { time_zone: asked.get('zone') ?? 'Europe/London' },
  user: { is_admin: asked.has('admin') },
  themes: { darkMode: matchMedia('(prefers-color-scheme: dark)').matches },
};

const page = document.createElement('leftajar-page') as HTMLElement & { hass: Hass; narrow: boolean; route: { path: string } };
const small = matchMedia('(max-width: 870px)');
const put = (): void => { page.narrow = small.matches; page.route = { path: location.pathname.slice('/leftajar'.length) }; };
page.hass = hass;
put();
small.addEventListener('change', put);
addEventListener('location-changed', put);
addEventListener('popstate', put);
document.body.append(page);
