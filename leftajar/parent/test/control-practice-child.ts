import { createClient, fetchPicture, type ClientOptions } from '@leftajar/contract';
import { startChildPage, type ChildNow } from '../src/index.ts';

// Stands in for extension/src/my-controls.ts, which hands over what the laptop holds. Here a pretend laptop is asked at /pretend-laptop.
const server: ClientOptions = { origin: location.origin, token: 'practice-token-practice-token-practice', fetch: (request) => fetch(request) };
const call = createClient(server);
startChildPage({ helpLine: 'usual',
  root: document.getElementById('app')!, call, loadPicture: (id, size) => fetchPicture(server, id, size), banner: 'Practice page. A pretend child.',
  controls: {
    deviceId: 'juniper-laptop',
    now: async () => await (await fetch('/pretend-laptop', { method: 'POST', body: '{}' })).json() as ChildNow,
    ask: (ask) => call('ask', ask), claim: (claim) => call('sendClaims', { claims: [claim] }),
    code: async (typed) => { if (typed.replace(/\s/g, '') !== '123456') throw new Error('That code did not work. Try the next one.'); return 'The code gave you 1 hr of fun. It is open until 18:00 at home.'; },
  },
});
