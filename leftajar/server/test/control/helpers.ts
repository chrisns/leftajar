import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Claim, type Counted, type Input, type MinuteUpload, type Rules, type RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, vi } from 'vitest';
import { hashPassphrase } from '../../src/index.ts';
import { openFamily as openOldFamily } from '../stored/0.1.0-server.mjs';
import type { Reader } from '../../src/control/reading.ts';
import type { ControlCore } from '../../src/control/shared.ts';
import { createHttpServer } from '../../src/http.ts';
import { openFamily } from '../../src/family.ts';
import type { Household } from '../../src/household.ts';

/** A Tuesday in term time, 17:00 in London. The same made-up children as 0.1's tests. */
export const start = Date.parse('2026-12-08T17:00:00Z');
export const minute = 60_000;
export const day = 86_400_000;
export const at = (clock: string, date = '2026-12-08'): string => `${date}T${clock}:00.000Z`;
export const passphrase = 'correct horse battery';
const passphraseHash = await hashPassphrase(passphrase);
export const household: Household = {
  timeZone: 'Europe/London', keptDays: 7,
  parents: [{ name: 'Alex', passphraseHash }, { name: 'Sam', passphraseHash }],
  children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }, { childId: 'rowan', name: 'Rowan', updates: 'trial' }],
};
/** The same household, with messages turned on for these. They are off for everybody until a parent says. */
export const withMessages = (...on: string[]): Household => ({ ...household, children: household.children.map((c) => (on.includes(c.childId) ? { ...c, copyMessages: true } : c)) });
/** And with reading the words in their pictures. */
export const withReading = (...on: string[]): Household => ({ ...household, children: household.children.map((c) => (on.includes(c.childId) ? { ...c, copyMessages: true, readPictures: true } : c)) });
const draftOf = ({ childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft }: Rules): RulesDraft => draft;
export const drafts = { juniper: draftOf(exampleRules.juniper), rowan: draftOf(exampleRules.rowan) };

export function temporary(): string {
  const directory = mkdtempSync(join(tmpdir(), 'leftajar-control-'));
  onTestFinished(() => { rmSync(directory, { recursive: true, force: true }); });
  return directory;
}
export const pause = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms); });

/** One family server on a real port of this computer. `old` is version 0.1's own, untouched. */
export async function setUp(options: {
  dataDir?: string; key?: Buffer; at?: number; old?: boolean; household?: Household; reader?: Reader; findInDay?: ControlCore['findInDay']; readPictures?: ControlCore['readPictures'];
} = {}) {
  const dataDir = options.dataDir ?? temporary();
  const key = options.key ?? randomBytes(32);
  const clock = { now: options.at ?? start };
  const onInternalError = vi.fn();
  const family = await (options.old ? openOldFamily : openFamily)({
    dataDir, releaseDir: temporary(), parentDir: null, household: options.household ?? household, pictureKey: key,
    now: () => clock.now, onInternalError, onProblem: () => {}, ...(options.findInDay ? { findInDay: options.findInDay } : {}), ...(options.readPictures ? { readPictures: options.readPictures } : {}),
    ...(options.old ? {} : { reader: options.reader ?? null }),
  });
  const http = createHttpServer({ fetch: family.fetch, origin: 'http://server.test', onInternalError });
  let replying = 0;
  http.on('request', (_, reply) => { replying += 1; reply.once('close', () => { replying -= 1; }); });
  await new Promise<void>((resolve) => { http.listen(0, '127.0.0.1', resolve); });
  const origin = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
  let isOpen = true;
  const close = async (): Promise<void> => {
    if (!isOpen) return;
    isOpen = false;
    // As 0.1's serve.ts does it: no new callers, let the last replies out, then hang up.
    const closed = new Promise((resolve) => { http.close(resolve); });
    await family.close();
    while (replying > 0) await pause(5);
    http.closeAllConnections();
    await closed;
  };
  onTestFinished(async () => { await close(); expect(onInternalError.mock.calls).toEqual([]); });

  const as = (token: string | null) => createClient({ origin, token, fetch: (request) => fetch(request) });
  const post = (name: string, body: unknown, headers: Record<string, string> = {}, signal?: AbortSignal) =>
    fetch(`${origin}/api/${name}`, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...headers }, ...(signal ? { signal } : {}) });
  const withCookie = (cookie: string) => ({
    cookie, get: (path: string) => fetch(origin + path, { headers: { cookie } }),
    call: createClient({ origin, token: null, fetch: (request) => { request.headers.set('cookie', cookie); return fetch(request); } }),
  });
  async function parent(name = 'Alex') {
    const reply = await post('signIn', { name, passphrase });
    expect(reply.status).toBe(200);
    return withCookie(reply.headers.get('set-cookie')!.split(';')[0]!);
  }
  async function laptop(childId = 'juniper', version = '0.2.0', installId: string = randomUUID()) {
    const { code } = await (await parent()).call('makePairingCode', { childId });
    const paired = await as(null)('pair', { code, installId, laptopName: 'Blue laptop', version });
    return { ...paired, installId, call: as(paired.token), get: (path: string) => fetch(origin + path, { headers: { authorization: 'Bearer ' + paired.token } }) };
  }
  return { dataDir, key, clock, onInternalError, family, origin, as, post, withCookie, parent, laptop, close };
}
/** A parent, a laptop of 0.2 and rules that began today. */
export async function ready(options: Parameters<typeof setUp>[0] = {}) {
  const server = await setUp(options);
  const [alex, sam, blue] = [await server.parent('Alex'), await server.parent('Sam'), await server.laptop()];
  await alex.call('saveRules', { childId: 'juniper', basedOn: 0, from: 'today', draft: drafts.juniper });
  const control = async () => (await alex.call('control', {})).children[0]!;
  return { ...server, alex, sam, blue, control };
}

const area = { left: 0, top: 0, width: 1366, height: 768 };
export const pixels = (words: string): Buffer => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(words.repeat(20))]);
export function pictured(when: number, url = 'https://docs.example/castles', title = 'Castles', id: string = randomUUID()): MinuteUpload {
  return {
    id: randomUUID(), at: new Date(when).toISOString(), screens: [area], otherAppInFront: false,
    windows: [{ pictured: true, source: { kind: 'window', windowId: 1, area, front: true }, page: { url, title }, picture: {
      id, takenAt: new Date(when).toISOString(), mime: 'image/jpeg', full: pixels('PIXELWORDS ').toString('base64'), small: pixels('small ').toString('base64'),
    } }],
  };
}
export const beat = (version = '0.2.0'): Input<'heartbeat'> => ({ sentAt: new Date(start).toISOString(), version, waiting: 0, picturesFailing: false });
export const checking = (more: Partial<Input<'checkIn'>> = {}): Input<'checkIn'> => ({ waitSeconds: 0, rulesVersion: 1, rulesRefused: null, done: [], ...more });
export const give = (minutes: number): Input<'press'>['press'] => ({ kind: 'give', minutes });
export const counts = (from: string, n: number, as: Counted['as'], more: Partial<Counted> = {}): Counted[] =>
  Array.from({ length: n }, (_, i) => ({ at: new Date(Date.parse(from) + i * minute).toISOString(), as, seconds: 60, claimId: null, ...more }));
export const claim = (more: Partial<Claim> = {}): Claim => ({
  id: 'claim-1', button: 'for-school', from: at('16:00'), to: at('16:20'), pressedAt: at('16:02'), finishedAt: null, words: 'volcano poster', page: null, ...more,
});
export const failsAs = (code: string, message?: string) => expect.objectContaining({ code, ...(message ? { message: expect.stringContaining(message) as string } : {}) });
/** Every byte under the data directory. */
export const everything = (dataDir: string): Buffer => Buffer.concat(readdirSync(dataDir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile()).map((entry) => readFileSync(join(entry.parentPath, entry.name))));
