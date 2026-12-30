import { createClient, fetchPicture, type ClientOptions, type DayView } from '@leftajar/contract';
import { startChildPage } from '../src/index.ts';

// Stands in for extension/src/day.ts, which has the real token.
const server: ClientOptions = { origin: location.origin, token: 'practice-token-practice-token-practice', fetch: (request) => fetch(request) };
startChildPage({ helpLine: 'usual', root: document.getElementById('app')!, call: createClient(server), loadPicture: (id, size) => fetchPicture(server, id, size), banner: 'Practice page. A pretend child.',
  tell: async () => { const said = (window as { practiceTell?: 'home' | 'waiting' }).practiceTell; if (!said) throw new Error('practice: not saved'); return said; },
  // What a test says is still waiting on the laptop. The extension reads it from its own shelf.
  whenAway: async () => (window as { practiceWaiting?: DayView }).practiceWaiting ?? null });
