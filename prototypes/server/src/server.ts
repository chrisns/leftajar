import { mkdirSync } from 'node:fs';
import { statfs } from 'node:fs/promises';
import { join } from 'node:path';
import { ApiError, createFetchHandler, whileKept, type Caller, type FetchHandler } from '@prototype/contract';
import type { Core } from './core.ts';
import { all, openDatabase } from './db.ts';
import { identifyDevice } from './devices.ts';
import { createHandlers } from './handlers.ts';
import { Hub } from './hub.ts';
import { liveStream } from './live.ts';
import type { Notifier } from './notify.ts';
import { Household, seedChildren } from './policies.ts';
import { purge } from './purge.ts';
import { endSession, identifyParent, startSession, type SignInMethod } from './sign-in.ts';

const bodyLimit = 5_000_000;
const smallBodyLimit = 20_000;
const openToAnyone = ['/api/enrol', '/auth/begin', '/auth/finish'];

export type AuditEntry = { at: number; parent: string; action: string; child_id: string | null; detail: string | null };
export type Server = {
  /** The whole server. main.ts puts it behind a socket; tests call it. */
  fetch: FetchHandler;
  purge: () => Promise<void>;
  /** Newest first. The contract has no call for this yet. */
  auditLog: (limit?: number) => AuditEntry[];
  /** Lets held requests go, then closes the database. */
  close: () => Promise<void>;
};

export function createServer(options: {
  /** Holds everything: the database and the pictures. */
  dataDir: string;
  household: Household;
  signIn: SignInMethod;
  /** null means nobody is told when a child asks. */
  notifier: Notifier | null;
  onInternalError: (error: unknown) => void;
  now?: () => number;
  freeBytes?: () => Promise<number>;
}): Server {
  const { dataDir, onInternalError } = options;
  const household = Household.parse(options.household);
  const parents = household.parents.map((p) => p.name);
  const screenshotDir = join(dataDir, 'screenshots');
  mkdirSync(screenshotDir, { recursive: true, mode: 0o700 });
  const databaseFile = join(dataDir, 'prototype.sqlite');
  const db = openDatabase(databaseFile);

  const core: Core = {
    db, databaseFile, screenshotDir, hub: new Hub(), now: options.now ?? Date.now, report: onInternalError,
    freeBytes: options.freeBytes ?? (async () => { const { bavail, bsize } = await statfs(dataDir); return bavail * bsize; }),
    notify: (notice) => { void Promise.resolve().then(() => options.notifier?.send(notice)).catch(onInternalError); },
  };
  const signIn = options.signIn(core);
  seedChildren(core, household.policies);

  const tidyUp = (): Promise<void> => purge(core).catch(onInternalError);
  const identify = async (token: string): Promise<Caller | null> => identifyDevice(core, token) ?? identifyParent(core, parents, token);
  const api = createFetchHandler({ handlers: createHandlers(core, tidyUp), identify, onInternalError });

  /** Our own routes, outside the contract: sign-in and the live stream. */
  async function other(request: Request, path: string): Promise<Response> {
    const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1] ?? null;
    switch (`${request.method} ${path}`) {
      case 'GET /health': return Response.json({ ok: true });
      case 'POST /auth/begin': return Response.json(await signIn.begin());
      case 'POST /auth/finish': return Response.json(await startSession(core, parents, signIn, await request.json().catch(() => null)));
      case 'POST /auth/sign-out':
        if (token) endSession(core, token);
        return Response.json({});
      case 'GET /live': {
        const caller = token ? await identify(token) : null;
        if (!token || !caller) throw new ApiError('unauthorised', 'Unknown or missing token');
        return liveStream(core, caller, async () => (await identify(token)) !== null, request.signal);
      }
      default: throw new ApiError('not-found', 'No such page');
    }
  }

  const running = new Set<Promise<unknown>>();
  function track<T>(promise: Promise<T>): Promise<T> {
    running.add(promise);
    const forget = (): void => { running.delete(promise); };
    promise.then(forget, forget);
    return promise;
  }
  async function answer(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname;
    let response: Response;
    try {
      const limited = limitBody(request, openToAnyone.includes(path) ? smallBodyLimit : bodyLimit);
      response = path.startsWith('/api/') ? await api(limited) : await other(limited, path);
    } catch (error) {
      if (!(error instanceof ApiError)) onInternalError(error);
      response = failure(error);
    }
    response.headers.set('cache-control', 'no-store');
    response.headers.set('x-content-type-options', 'nosniff');
    if (signIn.kind === 'development') response.headers.set('x-leftajar-mode', 'development');
    return response;
  }

  return {
    fetch: (request) => track(whileKept(request, () => answer(request))),
    purge: () => track(purge(core)),
    auditLog: (limit = 200) => all<AuditEntry>(db, 'SELECT at, parent, action, child_id, detail FROM audit ORDER BY seq DESC LIMIT ?', limit),
    async close() {
      core.hub.close();
      await Promise.allSettled(running);
      db.close();
    },
  };
}

/** The same shape as the contract's own errors, so one client reads both. */
function failure(error: unknown): Response {
  const status = error instanceof ApiError ? { unauthorised: 401, 'not-found': 404, 'too-many': 429, 'bad-request': 400, forbidden: 403, conflict: 409, internal: 500 }[error.code] : 500;
  const { code, message } = error instanceof ApiError ? error : { code: 'internal', message: 'Something went wrong' };
  return Response.json({ error: { code, message } }, { status });
}

/** Cuts the body off as it arrives. The contract then reports it as not being JSON. */
function limitBody(request: Request, limit: number): Request {
  if (Number(request.headers.get('content-length') ?? 0) > limit) throw new ApiError('bad-request', 'Too large');
  if (!request.body) return request;
  let size = 0;
  const body = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      size += chunk.byteLength;
      if (size > limit) controller.error(new Error('Too large'));
      else controller.enqueue(chunk);
    },
  }));
  // Node needs duplex for a streamed body; the DOM types do not know it.
  const init = { method: request.method, headers: request.headers, body, signal: request.signal, duplex: 'half' };
  return new Request(request.url, init as RequestInit);
}
