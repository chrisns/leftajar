import { createClient, fetchPicture, type ClientOptions } from '@leftajar-next/contract';
import { startChildPage, type ChildNow } from '../src/index.ts';

// Stands in for the extension. enforce/ will hand over what the laptop holds; here a pretend laptop is asked at /pretend-laptop.
const server: ClientOptions = { origin: location.origin, token: 'practice-token-practice-token-practice', fetch: (request) => fetch(request) };
const call = createClient(server);
startChildPage({
  root: document.getElementById('app')!, call, loadPicture: (id, size) => fetchPicture(server, id, size), banner: 'Practice page. A pretend child.',
  controls: {
    now: async () => await (await fetch('/pretend-laptop', { method: 'POST', body: '{}' })).json() as ChildNow,
    ask: (ask) => call('ask', ask), claim: (claim) => call('sendClaims', { claims: [claim] }),
  },
});
