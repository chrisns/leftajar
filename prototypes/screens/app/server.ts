// The home server: ../store with ../find joined on, and the parents' page. Not listening yet; the caller chooses the address.
import { createServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import type { PictureReader } from '../find/ocr.ts';
import { openStore, type Store } from '../store/server.ts';
import type { Family } from './family.ts';
import { finderFor, searcher } from './find.ts';

const here = new URL('./', import.meta.url).pathname;
const page = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Leftajar</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="style.css"></head><body><div id="app"></div><script type="module" src="parent.js"></script></body></html>`;

export const pageStyle = (): string => readFileSync(here + 'page/style.css', 'utf8');
async function bundle(): Promise<string> {
  const { outputFiles } = await build({ entryPoints: [here + 'page/parent.ts'], bundle: true, write: false, format: 'esm', target: 'chrome140', minify: true, absWorkingDir: here + '..' });
  return outputFiles[0]!.text;
}

export type Home = {
  http: Server; store: Store;
  /** Reads every picture nobody has read yet, one at a time. Stops at once if the pictures are locked. */
  readAll(): Promise<number>;
  /** Reads new pictures as they come, until close. */
  keepReading(): void;
  close(): Promise<void>;
};

export async function openHome(options: {
  dataDir: string; family: Family;
  /** Null when family.readPictures is false. */
  reader: PictureReader | null;
  onFault: (error: unknown) => void; now?: () => number;
}): Promise<Home> {
  const { family, reader, onFault } = options;
  if (family.readPictures !== (reader !== null)) throw new Error('Reading pictures is ' + (family.readPictures ? 'on, and there is no reader' : 'off, and there is a reader'));
  const script = await bundle(), style = pageStyle();
  const store = await openStore({
    dataDir: options.dataDir, household: family.household, finder: finderFor(family, () => reader !== null), searcher, ledger: null, onFault, ...(options.now ? { now: options.now } : {}),
  });
  const files: Record<string, [type: string, body: string]> = { '/': ['text/html', page], '/parent.js': ['text/javascript', script], '/style.css': ['text/css', style] };

  let closing = false, nudge: () => void = () => undefined, loop: Promise<void> = Promise.resolve();
  const http = createServer((request, response) => {
    if (request.method !== 'GET') {
      // New pictures, or the key to them, may have just arrived.
      if (request.url === '/api/uploadMinute' || request.url === '/api/unlock') response.once('finish', () => nudge());
      store.http.emit('request', request, response);
      return;
    }
    const file = files[request.url ?? ''];
    response.writeHead(file ? 200 : 404, {
      'content-type': (file?.[0] ?? 'text/plain') + '; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
      'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src blob: data:; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
    }).end(file?.[1] ?? 'Not here');
  });
  const readAll = async (): Promise<number> => {
    if (!reader) throw new Error('Reading pictures is off');
    let done = 0;
    while (!closing && await store.readNext((picture) => reader.read(picture))) done += 1;
    return done;
  };
  return {
    http, store, readAll,
    keepReading() {
      loop = (async () => {
        while (!closing) {
          // Ready before we start, so a picture that lands while we read the last one is not left waiting.
          const woken = new Promise<void>((wake) => { nudge = wake; });
          // A fault here must not stop later pictures being read. The page counts the ones not read.
          await readAll().catch(onFault);
          if (!closing) await woken;
        }
      })();
    },
    async close() {
      closing = true;
      nudge();
      await loop;
      await new Promise<void>((done) => { if (!http.listening) { done(); return; } http.close(() => done()); http.closeAllConnections(); });
      await store.close();
    },
  };
}
