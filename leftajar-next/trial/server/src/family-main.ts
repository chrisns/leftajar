import { readFileSync } from 'node:fs';
import { findInDay } from '@leftajar/find';
import { openPictureReader } from '@leftajar/find/ocr';
import { openFamily } from './family.ts';
import { parseHousehold } from './household.ts';
import { readPictureKey } from './seal.ts';
import { logError, logProblem, serve } from './serve.ts';
import { need, readListen, readSwitch } from './settings.ts';

const env = process.env;
const listen = readListen(env, 'LEFTAJAR_ORIGIN', '8080');
if (listen.origin.startsWith('http:')) logProblem('This is not HTTPS. Use made-up pictures only');

function readHousehold(path: string): unknown {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { throw new Error('LEFTAJAR_HOUSEHOLD cannot be read, or is not JSON'); }
}
// Pictures matter more than the words in them. Without the program they are still taken and shown, and the page says nobody has read them.
const reader = await openPictureReader().catch((error: unknown) => { logProblem((error instanceof Error ? error.message : String(error)) + '. Carrying on without'); return null; });
const maySearch = readSwitch(env, 'LEFTAJAR_SEARCH');
const family = await openFamily({
  dataDir: need(env, 'LEFTAJAR_DATA_DIR'), releaseDir: need(env, 'LEFTAJAR_RELEASE_DIR'), parentDir: need(env, 'LEFTAJAR_PARENT_DIR'),
  household: parseHousehold(readHousehold(need(env, 'LEFTAJAR_HOUSEHOLD'))),
  pictureKey: readPictureKey(need(env, 'LEFTAJAR_PICTURE_KEY')),
  onInternalError: logError, onProblem: logProblem,
  findInDay, reader, maySearch,
});
const hourly = setInterval(() => {
  family.cleanUp().catch((error: unknown) => { logProblem('Old pictures were NOT all deleted. Trying again in an hour'); logError(error); });
}, 3_600_000);
serve('Family server', listen, family.fetch, async () => { clearInterval(hourly); await family.close(); });
