import { createClient, fetchPicture, type ClientOptions } from '@leftajar-next/contract';
import { startParentPage } from '../src/index.ts';

const server: ClientOptions = { origin: location.origin, token: null, fetch: (request) => fetch(request) };
startParentPage({
  root: document.getElementById('app')!, call: createClient(server), loadPicture: (id, size) => fetchPicture(server, id, size),
  banner: 'Practice page. Pretend children. Any name and passphrase will do.',
});
