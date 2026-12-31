import { findInDay } from '@leftajar/find';
import { openFamily } from './family.ts';
import { readHousehold } from './household.ts';
import { readPictureKey } from './seal.ts';
import { logError, logProblem, serve } from './serve.ts';
import { need, readListen } from './settings.ts';

const env = process.env;
const listen = readListen(env, 'LEFTAJAR_ORIGIN', '8080');
if (listen.origin.startsWith('http:')) logProblem('This is not HTTPS. Use made-up pictures only');

const family = await openFamily({
  dataDir: need(env, 'LEFTAJAR_DATA_DIR'), releaseDir: need(env, 'LEFTAJAR_RELEASE_DIR'),
  household: readHousehold(need(env, 'LEFTAJAR_HOUSEHOLD')),
  pictureKey: readPictureKey(need(env, 'LEFTAJAR_PICTURE_KEY')),
  // The Home Assistant integration makes a new one at each start.
  inside: { token: need(env, 'LEFTAJAR_INSIDE_TOKEN') },
  onInternalError: logError, onProblem: logProblem, findInDay,
});
const hourly = setInterval(() => {
  family.cleanUp().catch((error: unknown) => { logProblem('Old pictures were NOT all deleted. Trying again in an hour'); logError(error); });
}, 3_600_000);
serve('Family server', listen, family.fetch, async () => { clearInterval(hourly); await family.close(); });
