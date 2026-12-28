import { createClient, fetchPicture, type ClientOptions } from '@leftajar/contract';
import { startChildPage } from '../src/index.ts';

// Stands in for extension/src/day.ts, which has the real token.
const server: ClientOptions = { origin: location.origin, token: 'practice-token-practice-token-practice', fetch: (request) => fetch(request) };
startChildPage({ root: document.getElementById('app')!, call: createClient(server), loadPicture: (id, size) => fetchPicture(server, id, size), banner: 'Practice page. A pretend child.' });
