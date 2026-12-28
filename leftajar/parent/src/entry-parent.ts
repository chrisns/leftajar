import { createClient, fetchPicture, type Call, type ClientOptions } from '@leftajar/contract';
import { startParentPage } from './parent-page.ts';

// The browser sends the sign-in cookie by itself.
const server: ClientOptions = { origin: location.origin, token: null, fetch: (request) => fetch(request) };
const client = createClient(server);
/** Less than a minute, or the next refresh would take over and nobody would be told that this one failed. */
const call: Call = (name, input, signal) => client(name, input, AbortSignal.any([AbortSignal.timeout(20_000), ...(signal ? [signal] : [])]));
/** Longer, for a slow phone. Without an end, six stuck pictures would hold every connection and the page could not see home come back. */
startParentPage({ root: document.getElementById('app')!, call, loadPicture: (id, size) => fetchPicture(server, id, size, AbortSignal.timeout(60_000)) });
