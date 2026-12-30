import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { expect, onTestFinished, test, vi } from 'vitest';
import { openReader } from '../src/picture-reader.ts';

// Rendered in Chromium from made-up words.
const picture = readFileSync(new URL('stored/words.jpg', import.meta.url));

function folder(): string {
  // Not under a long name: a socket's whole path may be no more than about a hundred letters.
  const made = realpathSync(mkdtempSync(join(tmpdir(), 'lr-')));
  onTestFinished(() => { rmSync(made, { recursive: true, force: true }); });
  return made;
}
/** Home Assistant's Node.js, 24, does not hold programs back from sockets, and has no such option. 26 does. */
const net = process.allowedNodeEnvironmentFlags.has('--allow-net') ? ['--allow-net'] : [];
/** As Home Assistant has it: its own files and the socket's folder, and nothing else. */
async function theReader(socketFolder: string) {
  const at = folder();
  await build({ entryPoints: { reader: fileURLToPath(new URL('../src/reader-main.ts', import.meta.url)) }, bundle: true, platform: 'node', target: 'node22', format: 'esm', outdir: at, outExtension: { '.js': '.mjs' }, logLevel: 'error' });
  const from = (name: string): string => fileURLToPath(import.meta.resolve(name));
  cpSync(from('tesseract.js-core/tesseract-core-simd-lstm.js'), at + '/tesseract/tesseract-core.cjs');
  cpSync(from('tesseract.js-core/tesseract-core-simd-lstm.wasm'), at + '/tesseract/tesseract-core.wasm');
  writeFileSync(at + '/tesseract/eng.traineddata', gunzipSync(readFileSync(from('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'))));
  const program = spawn(process.execPath, ['--permission', ...net, '--allow-fs-read=' + at, '--allow-fs-read=' + socketFolder, '--allow-fs-write=' + socketFolder, at + '/reader.mjs'], { env: { NODE_NO_WARNINGS: '1', LEFTAJAR_READER: join(socketFolder, 'socket') } });
  let out = '';
  for (const stream of [program.stdout, program.stderr]) stream.on('data', (said: Buffer) => { out += said.toString(); });
  onTestFinished(() => { program.kill('SIGKILL'); });
  return { program, said: () => out };
}

test('the real reader, held to its own files, reads a picture, marks what is not one, and keeps nothing', async () => {
  const socket = join(folder(), 'socket');
  const asking = openReader(socket, () => undefined);
  const early = asking.read(picture); // before it has started
  const { program, said } = await theReader(join(socket, '..'));
  const words = await early;
  if (words.state !== 'read') throw new Error(said());
  const text = words.lines.map((l) => l.text).join('\n');
  expect(text).toContain('The castle has a deep moat');
  expect(text).toContain('Linden: you are so slow');
  expect(text).not.toContain('Childline'); // it is in the picture, and a line naming it is not kept
  expect(await asking.read(picture.subarray(0, 2000))).toEqual({ state: 'could-not-read' });
  expect(await asking.read(Buffer.from('not a picture'))).toEqual({ state: 'could-not-read' });
  expect((await asking.read(picture)).state).toBe('read');
  program.kill('SIGTERM');
  expect(await new Promise((done) => { program.once('exit', done); })).toBe(0);
  expect(said()).toMatch(/^Reader of pictures is ready\n(Internal error: .*\n(\s+at .*\n)*)*$/);
}, 60_000);

const standIn = async (answer: Parameters<typeof createServer>[1]): Promise<{ socket: string; server: Server }> => {
  const socket = join(folder(), 'socket');
  const server = createServer((request, reply) => { if (request.method === 'GET') reply.end('{"ready":true}'); else (answer as (a: typeof request, b: typeof reply) => void)(request, reply); });
  await new Promise<void>((done) => { server.listen(socket, done); });
  onTestFinished(() => { server.closeAllConnections(); server.close(); });
  return { socket, server };
};
test('a picture that stops the reader is tried once more, then marked, and the next is read', async () => {
  let asked = 0;
  const { socket } = await standIn((request, reply) => { asked += 1; if (asked <= 2) request.socket.destroy(); else request.resume().on('end', () => { reply.end('{"state":"read","lines":[]}'); }); });
  const reader = openReader(socket, () => undefined);
  await expect(reader.read(picture)).rejects.toThrow();
  expect(await reader.read(picture)).toEqual({ state: 'could-not-read' });
  expect(await reader.read(picture)).toEqual({ state: 'read', lines: [] });
});
test('one that takes too long is marked, and said once', async () => {
  const problems = vi.fn();
  const { socket } = await standIn(() => undefined);
  const reader = openReader(socket, problems, { slowMs: 200 });
  expect(await reader.read(picture)).toEqual({ state: 'could-not-read' });
  expect(problems.mock.calls).toEqual([['A picture took too long to read, so it is marked as not read']]);
});
