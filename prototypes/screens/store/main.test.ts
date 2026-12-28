import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, test } from 'vitest';
import { uploads } from '#fixtures/uploads';
import { household } from './testing.ts';

const main = new URL('./main.ts', import.meta.url).pathname;
const folder = mkdtempSync(join(tmpdir(), 'leftajar-main-'));
const data = join(folder, 'data');
const run = (...args: string[]): string => execFileSync(process.execPath, [main, ...args], { encoding: 'utf8' }).trim().split('\n').at(-1)!;
let server: ChildProcess | null = null;
afterEach(() => { server?.kill('SIGKILL'); rmSync(folder, { recursive: true, force: true }); });

async function freePort(): Promise<number> {
  const probe = createServer();
  await new Promise<void>((ready) => { probe.listen(0, '127.0.0.1', ready); });
  const { port } = probe.address() as AddressInfo;
  await new Promise((done) => { probe.close(done); });
  return port;
}
async function serve(port: number): Promise<ChildProcess> {
  const child = spawn(process.execPath, [main, 'serve', data, join(folder, 'household.json'), '--pictures-only'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise<void>((ready, failed) => {
    child.stdout!.on('data', (text: Buffer) => { if (text.includes('Listening')) ready(); });
    child.on('exit', () => { failed(new Error('The server stopped')); });
  });
  return child;
}

test('the real program, in its own process: set up, take a picture, be killed outright, start again and show it', async () => {
  writeFileSync(join(folder, 'household.json'), JSON.stringify(household()));
  const passphrase = run('init', data);
  const [jo, laptop] = [run('secret', data, 'parent', 'Jo'), run('secret', data, 'laptop', 'laptop-1')];
  const port = await freePort();
  const call = async (token: string | null, route: string, body: unknown): Promise<{ status: number; body: Record<string, unknown> }> => {
    const response = await fetch(`http://127.0.0.1:${port}/api/${route}`, { method: 'POST', body: JSON.stringify(body), headers: token ? { authorization: 'Bearer ' + token } : {} });
    return { status: response.status, body: await response.json() as Record<string, unknown> };
  };
  // Ours to keep for a week, so the invented day is moved to a few minutes ago.
  const upload = structuredClone(uploads[0]!);
  const takenAt = new Date(Date.now() - 300_000).toISOString();
  Object.assign(upload.event, { takenAt, minute: takenAt.slice(0, 16) + ':00Z' });

  server = await serve(port);
  expect((await call(laptop, 'uploadMinute', upload)).body).toMatchObject({ result: 'have-it' });
  const dead = new Promise((done) => { server!.once('exit', done); });
  server.kill('SIGKILL');
  await dead;

  server = await serve(port);
  expect((await call(laptop, 'uploadMinute', upload)).body).toMatchObject({ result: 'have-it' });
  const token = (await call(null, 'signIn', { secret: jo })).body['token'] as string;
  const wanted = { childId: 'nell', pictureId: upload.files[0]!.pictureId };
  expect((await call(token, 'picture', wanted)).status).toBe(423);
  expect((await call(token, 'unlock', { passphrase })).status).toBe(200);
  expect((await call(token, 'picture', wanted)).body['base64'] === upload.files[0]!.base64).toBe(true);
  const stopped = new Promise((done) => { server!.once('exit', done); });
  server.kill('SIGTERM');
  expect(await stopped).toBe(0);
});
