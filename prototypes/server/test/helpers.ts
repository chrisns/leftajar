import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, exampleHousehold, type Input, type ParentCommand } from '@prototype/contract';
import { onTestFinished, vi } from 'vitest';
import { createServer, developmentSignIn, type Notice, type SignInMethod } from '../src/index.ts';

export const juniper = 'child-juniper';
export const rowan = 'child-rowan';
/** A Tuesday in term time, 17:00 in London. */
export const start = Date.parse('2026-12-08T17:00:00Z');
export const localDate = '2026-12-08';
export const day = 86_400_000;
export const origin = 'http://test.invalid';
export const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString('base64');
export const later = new Date(start + 3_600_000).toISOString();

export function setUp(options: { signIn?: SignInMethod; dataDir?: string; allowErrors?: boolean; failNotices?: boolean; freeBytes?: () => Promise<number> } = {}) {
  const dataDir = options.dataDir ?? mkdtempSync(join(tmpdir(), 'leftajar-server-'));
  const clock = { now: start };
  const notices: Notice[] = [];
  const secret = randomBytes(32).toString('base64url');
  const onInternalError = vi.fn();
  const server = createServer({
    dataDir, household: exampleHousehold, now: () => clock.now, onInternalError,
    ...(options.freeBytes ? { freeBytes: options.freeBytes } : {}),
    signIn: options.signIn ?? developmentSignIn({ secret, nodeEnv: 'test' }),
    notifier: { async send(notice) { notices.push(notice); if (options.failNotices) throw new Error('phone is off'); } },
  });
  let open = true;
  const close = async (): Promise<void> => { if (open) { open = false; await server.close(); } };
  onTestFinished(async () => {
    await close();
    if (!options.dataDir) rmSync(dataDir, { recursive: true });
    if (!options.allowErrors && onInternalError.mock.calls.length > 0) throw onInternalError.mock.calls[0]![0];
  });

  const post = (path: string, body: unknown, token?: string): Promise<Response> => server.fetch(new Request(origin + path, {
    method: 'POST', body: JSON.stringify(body), headers: token ? { authorization: 'Bearer ' + token } : {},
  }));
  const as = (token: string | null) => createClient({ origin, token, fetch: server.fetch });
  async function parentToken(parent = 'Alex'): Promise<string> {
    const response = await post('/auth/finish', { parent, secret });
    if (!response.ok) throw new Error('Sign-in answered ' + response.status);
    return ((await response.json()) as { token: string }).token;
  }
  async function laptop(childId: string, deviceName = 'Laptop') {
    const { code } = await as(await parentToken())('createEnrolmentCode', { childId });
    const enrolled = await as(null)('enrol', { code, deviceName, extensionVersion: '0.0.1' });
    return { ...enrolled, call: as(enrolled.token) };
  }
  return { server, dataDir, clock, notices, onInternalError, secret, post, as, parentToken, laptop, close };
}

export const heartbeat = (change: Partial<Input<'sync'>> = {}): Input<'sync'> => ({
  sentAt: new Date(start).toISOString(), waitSeconds: 0, extensionVersion: '0.0.1', policyVersion: 1, acks: [], locked: false,
  leisureHere: { localDate, seconds: 0 }, tab: null, ...change,
});
export const command = (body: ParentCommand, childId = juniper, deviceId: string | null = null): Input<'sendCommand'> =>
  ({ childId, deviceId, expiresAt: later, body });
export const tab = (url: string) => ({ tabId: 1, url, title: 'A page' });
export const span = (url: string, change: Partial<Input<'reportActivity'>['spans'][number]> = {}) => ({
  id: randomUUID(), tab: tab(url), category: 'leisure' as const, localDate, startedAt: '2026-12-08T16:00:00Z', endedAt: '2026-12-08T16:10:00Z',
  activeSeconds: 600, ...change,
});
/** What the server needs before it keeps a picture that is not a regular one: a parent asking this laptop. */
export async function askForPicture(parent: ReturnType<typeof createClient>, deviceId: string, childId = juniper): Promise<string> {
  return (await parent('sendCommand', command({ type: 'capture-now' }, childId, deviceId))).commandIds[0]!;
}
/** Sent for a command that was really given, or null for a regular one. */
export const picture = (url: string, commandId: string | null, change: Partial<Input<'uploadScreenshot'>> = {}): Input<'uploadScreenshot'> => ({
  id: randomUUID(), takenAt: '2026-12-08T17:00:00Z', localDate, tab: tab(url), commandId, mime: 'image/jpeg', base64: jpeg, ...change,
});
export const timeGrant = (id: string, minutes = 15) => ({ id, issuedAt: new Date(start).toISOString(), kind: 'time' as const, localDate, minutes });
/** Lets everything already under way settle, without moving any clock. */
export const settle = async (): Promise<void> => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
