import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Gap, type Input, type MinuteUpload } from '@leftajar/contract';
import { expect, onTestFinished, vi } from 'vitest';
import { createHttpServer, createUpdates, hashPassphrase, openFamily, type Household } from '../src/index.ts';

/** A Tuesday in term time, 17:00 in London. Made-up children. */
export const start = Date.parse('2026-12-08T17:00:00Z');
export const minute = 60_000;
export const day = 86_400_000;
export const passphrase = 'correct horse battery';
const passphraseHash = await hashPassphrase(passphrase);
export const household: Household = {
  timeZone: 'Europe/London', keptDays: 7,
  parents: [{ name: 'Alex', passphraseHash }, { name: 'Sam', passphraseHash }],
  children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }, { childId: 'rowan', name: 'Rowan', updates: 'trial' }],
};

export function temporary(): string {
  const directory = mkdtempSync(join(tmpdir(), 'leftajar-server-'));
  onTestFinished(() => { rmSync(directory, { recursive: true, force: true }); });
  return directory;
}
/** Starts with a JPEG's first bytes, then words we can look for on the disk. */
export const pixels = (words: string): Buffer => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(words.repeat(20))]);

export async function listen(fetch: (request: Request) => Promise<Response>, onInternalError: (error: unknown) => void): Promise<string> {
  const http = createHttpServer({ fetch, origin: 'http://server.test', onInternalError });
  await new Promise<void>((resolve) => { http.listen(0, '127.0.0.1', resolve); });
  onTestFinished(async () => { http.closeAllConnections(); await new Promise((resolve) => { http.close(resolve); }); });
  return `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
}

export function putRelease(directory: string, version: string, change: object = {}, crx = Buffer.concat([Buffer.from('Cr24'), Buffer.from([3, 0, 0, 0]), randomBytes(50)])): Buffer {
  const file = `leftajar-${version}.crx`;
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, file), crx);
  writeFileSync(join(directory, 'release.json'), JSON.stringify({
    extensionId: 'abcdefghijklmnopabcdefghijklmnop', version, file, sha256: createHash('sha256').update(crx).digest('hex'), minimumChrome: '120', ...change,
  }));
  return crx;
}

/** Both servers behind real sockets. */
export async function setUp(options: { dataDir?: string; releaseDir?: string; key?: Buffer; household?: Household; at?: number; parentDir?: string } = {}) {
  const dataDir = options.dataDir ?? temporary();
  const releaseDir = options.releaseDir ?? temporary();
  const key = options.key ?? randomBytes(32);
  const clock = { now: options.at ?? start };
  const problems: string[] = [];
  const onProblem = (message: string): void => { problems.push(message); };
  const onInternalError = vi.fn();
  const family = await openFamily({
    dataDir, releaseDir, parentDir: options.parentDir ?? null, household: options.household ?? household, pictureKey: key,
    now: () => clock.now, onInternalError, onProblem,
  });
  let open = true;
  const close = async (): Promise<void> => { if (open) { open = false; await family.close(); } };
  onTestFinished(async () => { await close(); expect(onInternalError.mock.calls).toEqual([]); });
  const origin = await listen(family.fetch, onInternalError);
  const publicOrigin = await listen(createUpdates({ origin: 'https://updates.example.org', releaseDir, onProblem }), onInternalError);

  const as = (token: string | null) => createClient({ origin, token, fetch: (request) => fetch(request) });
  const post = (name: string, body: unknown, headers: Record<string, string> = {}) =>
    fetch(`${origin}/api/${name}`, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...headers } });
  async function parent(name = 'Alex') {
    const reply = await post('signIn', { name, passphrase });
    expect(reply.status).toBe(200);
    const cookie = reply.headers.get('set-cookie')!.split(';')[0]!;
    const call = createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } });
    return { cookie, call, get: (path: string) => fetch(origin + path, { headers: { cookie } }) };
  }
  async function laptop(childId = 'juniper', installId: string = randomUUID()) {
    const { code } = await (await parent()).call('makePairingCode', { childId });
    const paired = await as(null)('pair', { code, installId, laptopName: 'Blue laptop', version: '0.1.0' });
    return { ...paired, call: as(paired.token), get: (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + paired.token } }) };
  }
  /** The folder that both children in the household above follow. */
  const trial = join(releaseDir, 'trial');
  return { dataDir, releaseDir, trial, key, clock, problems, onInternalError, family, origin, publicOrigin, as, post, parent, laptop, close };
}

const area = { left: 0, top: 0, width: 1366, height: 768 };
const source = (windowId: number) => ({ kind: 'window' as const, windowId, area, front: windowId === 1 });
export const unseen = (windowId = 2): MinuteUpload['windows'][number] => ({ pictured: false, source: source(windowId) });
export function shown(url = 'https://docs.example/castles', title = 'Castles', words = 'pixel words ', windowId = 1): Extract<MinuteUpload['windows'][number], { pictured: true }> {
  return { pictured: true, source: source(windowId), page: { url, title }, picture: {
    id: randomUUID(), takenAt: new Date(start).toISOString(), mime: 'image/jpeg', full: pixels(words).toString('base64'), small: pixels('small ' + words).toString('base64'),
  } };
}
export const minuteAt = (at: number, windows: MinuteUpload['windows'] = [shown()]): MinuteUpload =>
  ({ id: randomUUID(), at: new Date(at).toISOString(), screens: [area], windows, otherAppInFront: false });
export const gap = (from: number, to: number, reason: Gap['reason'] = 'not-in-use', id: string = randomUUID()): Gap =>
  ({ id, from: new Date(from).toISOString(), to: new Date(to).toISOString(), reason });
export const beat = (change: Partial<Input<'heartbeat'>> = {}): Input<'heartbeat'> =>
  ({ sentAt: new Date(start).toISOString(), version: '0.1.0', waiting: 0, picturesFailing: false, ...change });
export const failsAs = (code: string) => expect.objectContaining({ code });
export const pictureFiles = (dataDir: string): string[] => readdirSync(join(dataDir, 'pictures'));
/** Every byte under the data directory. */
export const everything = (dataDir: string): Buffer => Buffer.concat(readdirSync(dataDir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile()).map((entry) => readFileSync(join(entry.parentPath, entry.name))));
export function parentPage(): string {
  const directory = temporary();
  writeFileSync(join(directory, 'parent.html'), '<!doctype html><title>Leftajar</title>');
  writeFileSync(join(directory, 'pages.json'), JSON.stringify([
    { path: '/', file: 'parent.html', headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'" } },
  ]));
  return directory;
}
