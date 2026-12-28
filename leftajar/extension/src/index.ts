// The service worker. Everything here runs again each time Chrome wakes it, so it only wires the real browser in.
import { shrink } from './shrink.ts';
import { DatabaseShelf } from './shelf-database.ts';
import { startWorker } from './worker.ts';
import { ourFetch, wait } from './small.ts';

startWorker({ fetch: ourFetch, now: () => Date.now(), wait, shelf: new DatabaseShelf(), shrink });
