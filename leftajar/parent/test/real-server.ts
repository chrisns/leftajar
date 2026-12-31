// The real server, with the parents' page in a pretend Home Assistant in front of it. `signedInAs` goes with everything a browser asks.
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Call, type FetchHandler } from '@leftajar/contract';
import { askingFor, openFamily } from '@leftajar/server';
import type { BuiltPage } from '../scripts/build.ts';
import { serve } from './serve.ts';

const loginHeader = 'x-practice-login';
/** For a browser's context. */
export const signedInAs = (name: string): { extraHTTPHeaders: Record<string, string> } => ({ extraHTTPHeaders: { [loginHeader]: name } });
/** As page.py does it: who is asking comes from the login, never from what is asked. */
function asParent(token: string, name: string, request: Request): Request {
  const headers = new Headers(request.headers);
  for (const [key, value] of Object.entries(askingFor(token, name))) headers.set(key, value);
  return new Request(request, { headers });
}
/** What Home Assistant does between a browser and the server: `token` is the one that the server was started with. */
export const withLogins = (token: string, server: FetchHandler): FetchHandler => (request) => {
  const who = request.headers.get(loginHeader);
  return server(who === null ? request : asParent(token, who, request));
};
export type Real = { origin: string; /** As that parent. */ parent: (name: string) => Call; /** Its own way in, which needs nobody's login. */ laptop: (token: string | null) => Call; faults: unknown[]; close: () => Promise<void> };
export async function realServer(page: BuiltPage, options: { children: { childId: string; name: string }[]; now: () => number }): Promise<Real> {
  const work = mkdtempSync(join(tmpdir(), 'leftajar-pages-'));
  const faults: unknown[] = [];
  const token = randomUUID();
  const family = await openFamily({
    dataDir: join(work, 'data'), releaseDir: join(work, 'release'), pictureKey: randomBytes(32), inside: { token }, now: options.now,
    household: { timeZone: 'Europe/London', keptDays: 7, parents: [{ name: 'Alex' }, { name: 'Sam' }], children: options.children.map((c) => ({ ...c, updates: 'trial' })) },
    onInternalError: (error) => { faults.push(error); }, onProblem: () => undefined,
  });
  const { origin, close } = await serve([page], withLogins(token, family.fetch));
  return {
    origin, faults,
    parent: (name) => createClient({ origin, token: null, fetch: (request) => family.fetch(asParent(token, name, request)) }),
    laptop: (laptopToken) => createClient({ origin, token: laptopToken, fetch: (request) => fetch(request) }),
    close: async () => { close(); await family.close(); rmSync(work, { recursive: true, force: true }); },
  };
}
