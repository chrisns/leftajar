import { logProblem, serve } from './serve.ts';
import { need, readListen } from './settings.ts';
import { createUpdates } from './updates.ts';

const env = process.env;
// The one server that strangers can reach. It should not hold these even by accident.
for (const name of ['LEFTAJAR_PICTURE_KEY', 'LEFTAJAR_DATA_DIR', 'LEFTAJAR_HOUSEHOLD']) {
  if (env[name] !== undefined) throw new Error(`${name} must not be given to the public update server`);
}
const listen = readListen(env, 'LEFTAJAR_UPDATE_ORIGIN', '8081');
serve('Update server', listen, createUpdates({ origin: listen.origin, releaseDir: need(env, 'LEFTAJAR_RELEASE_DIR'), onProblem: logProblem }), async () => {});
