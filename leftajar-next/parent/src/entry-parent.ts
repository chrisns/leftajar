import { createClient, fetchPicture, type ClientOptions } from '@leftajar-next/contract';
import { startParentPage } from './parent-page.ts';

// The browser sends the sign-in cookie by itself.
const server: ClientOptions = { origin: location.origin, token: null, fetch: (request) => fetch(request) };
startParentPage({ root: document.getElementById('app')!, call: createClient(server), loadPicture: (id, size) => fetchPicture(server, id, size) });
