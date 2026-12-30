// Reads the words in one picture at a time, for the family server, with tesseract built as WebAssembly. A program of its own because
// reading holds a program up, and a thread would need --allow-worker, which lets code round Node's limits on files. This one has no key,
// no database and no picture on disk: a picture comes in, its words go back, and nothing is kept, logged or sent anywhere else.
import { readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { constants, setPriority } from 'node:os';
import { join } from 'node:path';
import type { PictureWords } from '@leftajar/contract';
import { tooBigToRead, wordsFromTsv } from '@leftajar/find/ocr';
import { logError } from './serve.ts';
import { need } from './settings.ts';

type Api = { Init: (folder: string, language: string, engine: number) => number; SetVariable: (name: string, value: string) => boolean; SetImageFile: (angle: number, turn: number) => number; Recognize: (monitor: null) => number; GetTSVText: (page: number) => string };
type Tesseract = { FS: { writeFile: (path: string, bytes: Uint8Array) => void }; TessBaseAPI: new () => Api };
type Load = (how: { print: () => void; printErr: () => void; instantiateWasm: (imports: WebAssembly.Imports, ready: (made: WebAssembly.Instance, program: WebAssembly.Module) => void) => object }) => Promise<Tesseract>;

const mostBytes = 20_000_000;
const { env } = process;
const socket = need(env, 'LEFTAJAR_READER');
const folder = join(import.meta.dirname, 'tesseract');
// It must never slow down a laptop that is sending.
try { setPriority(constants.priority.PRIORITY_LOW); } catch { /* not allowed here */ }

const load = createRequire(import.meta.url)(join(folder, 'tesseract-core.cjs')) as Load;
const program = await WebAssembly.compile(readFileSync(join(folder, 'tesseract-core.wasm')));
const english = readFileSync(join(folder, 'eng.traineddata'));

/** A new one for each picture, so that a fault, or the memory a big one took, does not outlive it. */
async function open(): Promise<{ files: Tesseract['FS']; api: Api }> {
  const quiet = (): void => undefined;
  const tesseract = await load({ print: quiet, printErr: quiet, instantiateWasm(imports, ready) { void WebAssembly.instantiate(program, imports).then((made) => { ready(made, program); }); return {}; } });
  // In this program's memory, not on the disk.
  tesseract.FS.writeFile('/eng.traineddata', english);
  const api = new tesseract.TessBaseAPI();
  if (api.Init('/', 'eng', 1) !== 0) throw new Error('The reader has no English data');
  // "Sparse text", which keeps a side panel apart from the page beside it.
  api.SetVariable('tessedit_pageseg_mode', '11');
  return { files: tesseract.FS, api };
}
async function read(picture: Uint8Array): Promise<PictureWords> {
  if (tooBigToRead(picture)) return { state: 'could-not-read' };
  try {
    const { files, api } = await open();
    files.writeFile('/input', picture);
    if (api.SetImageFile(1, 0) === 1 || api.Recognize(null) !== 0) return { state: 'could-not-read' };
    return wordsFromTsv(api.GetTSVText(0));
  } catch (error) { logError(error); return { state: 'could-not-read' }; }
}
await open(); // Or it would say that it is ready, and then read nothing.

const http = createServer((asked, reply) => {
  const answer = (value: unknown): void => { reply.writeHead(200, { 'content-type': 'application/json', connection: 'close' }).end(JSON.stringify(value)); };
  if (asked.method !== 'POST') { answer({ ready: true }); return; }
  const parts: Buffer[] = [];
  let size = 0;
  asked.on('data', (part: Buffer) => { size += part.length; if (size > mostBytes) asked.destroy(); else parts.push(part); });
  asked.on('error', () => undefined);
  asked.on('end', () => { void read(Buffer.concat(parts)).then(answer); });
});
rmSync(socket, { force: true }); // left by one that was killed
http.listen(socket, () => { console.log('Reader of pictures is ready'); });
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.on(signal, () => { http.close(); });
