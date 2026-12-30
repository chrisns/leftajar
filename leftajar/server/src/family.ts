import { chmodSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { addedBodyLimits, ApiError, createFetchHandler, ErrorBody, isNewer, limits, statuses } from '@leftajar/contract';
import { cleanUp } from './clean-up.ts';
import { createControl } from './control/control.ts';
import { keepReading, wordsRead, type Reader } from './control/reading.ts';
import type { ControlCore } from './control/shared.ts';
import { databaseFile, get, openDatabase, run } from './db.ts';
import { createHandlers, openPicture } from './handlers.ts';
import type { Household } from './household.ts';
import { createInside, isInside, parentInside, type Inside } from './inside.ts';
import { identifyLaptop } from './laptops.ts';
import { loadParentPage } from './parent-page.ts';
import { watchChannel } from './release.ts';
import { checkKey, createSeal } from './seal.ts';
import { dropEndedSignIns, identifyParent } from './sign-in.ts';

const strayAgeMs = 3_600_000;
/** At start another server may still be finishing: Kubernetes allows it 30 seconds. Its newest file may have no row yet. */
const strayAgeAtStartMs = 120_000;

export type Family = {
  /** The whole private server. A test can call it without a port. */
  fetch: (request: Request) => Promise<Response>;
  cleanUp: () => Promise<void>;
  /** Waits for what is under way, then closes the database. */
  close: () => Promise<void>;
};

/** Ready only once everything past its days is gone, or cannot be shown, so a restored backup never shows an old picture. */
export async function openFamily(options: {
  /** Holds everything: the database and the pictures. */
  dataDir: string;
  /** A copy of what release/ staged. Only the version numbers are used here. */
  releaseDir: string;
  /** The built parent page. null serves none, for a test. */
  parentDir: string | null;
  household: Household;
  pictureKey: Uint8Array;
  onInternalError: (error: unknown) => void;
  onProblem: (message: string) => void;
  now?: () => number;
  /** find/ and the program that reads pictures, when there are any. */
  findInDay?: ControlCore['findInDay'];
  readPictures?: ControlCore['readPictures'];
  /** Or the program itself. Then every picture is read in its own time, and the words are kept with it. */
  reader?: Reader | null;
  /** Off unless the parents have settled that they may. */
  maySearch?: boolean;
  /** Only for a program that this one runs inside, on the same computer. null for nobody. */
  inside?: Inside | null;
}): Promise<Family> {
  const { dataDir, household, onInternalError, onProblem } = options;
  const pictureDir = join(dataDir, 'pictures');
  mkdirSync(pictureDir, { recursive: true, mode: 0o700 });
  const db = openDatabase(join(dataDir, databaseFile));
  const stopping = new AbortController();
  const core: ControlCore = {
    db, household, seal: createSeal(options.pictureKey), pictureDir, now: options.now ?? Date.now, looks: new Map(), going: new Set(),
    stopping: stopping.signal, findInDay: options.findInDay ?? null, readPictures: options.readPictures ?? null, maySearch: options.maySearch ?? false,
  };
  const { reader } = options;
  if (reader) core.readPictures = (ids) => wordsRead(core, ids);
  const control = createControl(core);
  // In this order: the second ends by emptying the write-ahead log.
  const cleanAll = async (as: ControlCore, ageMs: number): Promise<unknown> => { control.cleanUp(as); return cleanUp(as, ageMs, onProblem); };
  try {
    chmodSync(join(dataDir, databaseFile), 0o600);
    checkKey(db, core.seal);
    dropEndedSignIns(core);
    // The children were told the old number. If it went up while we were off, what is past the old one must not come back.
    const last = get<{ days: number }>(db, 'SELECT days FROM kept_days')?.days;
    const asTold: ControlCore = { ...core, household: { ...household, keptDays: Math.min(last ?? household.keptDays, household.keptDays) } };
    if (await cleanAll(asTold, strayAgeAtStartMs) !== null) {
      // One bad file must not shut the pages. A folder that nothing can be deleted from must: we would take in pictures that never go.
      const trial = join(pictureDir, 'can-this-go');
      writeFileSync(trial, '');
      rmSync(trial);
      onProblem('Old pictures were NOT all deleted. They are hidden. Trying again in an hour');
    }
    if (last !== household.keptDays) run(db, 'INSERT INTO kept_days (one, days) VALUES (1, ?) ON CONFLICT (one) DO UPDATE SET days = excluded.days', household.keptDays);
  } catch (error) {
    db.close();
    throw error;
  }

  const channels = new Set(core.household.children.map((c) => c.updates));
  const watches = new Map([...channels].map((channel) => [channel, watchChannel(options.releaseDir, channel, onProblem)]));
  /** What this child's laptops should have, or the newest that any of them should. */
  async function newestVersion(childId: string | null): Promise<string | null> {
    const wanted = childId === null ? [...watches.values()] : [watches.get(core.household.children.find((c) => c.childId === childId)?.updates ?? '')];
    // A laptop must be able to report, even when the releases cannot be read.
    const ready = await Promise.all(wanted.map((watch) => watch?.().catch((error: unknown) => { onInternalError(error); return null; })));
    return ready.reduce<string | null>((top, r) => (r && (top === null || isNewer(r.release.version, top)) ? r.release.version : top), null);
  }
  const inside = options.inside ?? null;
  const api = createFetchHandler({
    handlers: { ...createHandlers(core, newestVersion), ...control.handlers },
    identify: async (request) => (inside && isInside(inside, request) ? parentInside(request) : request.headers.has('authorization') ? identifyLaptop(core, request) : identifyParent(core, request)),
    picture: (id, size, caller) => openPicture(core, id, size, caller),
    onInternalError,
  });
  const fromInside = inside && createInside(core, async (name, input, caller) => {
    const { handlers } = control;
    const context = { caller, request: new Request('http://inside.invalid/'), replyHeaders: new Headers() };
    return (handlers[name] as (input: unknown, given: typeof context) => Promise<unknown>)(input, context);
  });
  const page = options.parentDir === null ? () => new Response('Not found', { status: 404 }) : loadParentPage(options.parentDir);

  async function answer(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/health') return new Response('ok');
    // Anybody else gets the same answer as for a page that never was.
    if (inside && fromInside && pathname.startsWith('/inside/') && isInside(inside, request)) return fromInside(request);
    if (!pathname.startsWith('/api/')) return page(request);
    const limit = bodyLimits[pathname] ?? 20_000;
    if (Number(request.headers.get('content-length') ?? 0) > limit) return tooBig();
    return api(cutOff(request, limit));
  }

  const running = new Set<Promise<unknown>>();
  function track<T>(work: Promise<T>): Promise<T> {
    running.add(work);
    const forget = (): void => { running.delete(work); };
    work.then(forget, forget);
    return work;
  }
  if (reader) void track(keepReading(core, reader, onInternalError));
  return {
    fetch: (request) => track(answer(request)),
    cleanUp: () => track(cleanAll(core, strayAgeMs).then((fault) => { if (fault !== null) throw fault; })),
    async close() {
      stopping.abort(); // Or we would wait for every held check-in.
      await Promise.allSettled(running);
      db.close();
    },
  };
}

/** Five hundred gaps are about 80 kB. Everything not listed is a few words. */
const bodyLimits: Record<string, number> = { '/api/sendMinute': limits.bodyBytes, '/api/sendGaps': 200_000, ...addedBodyLimits };

/** 'bad-request': it would be just as big next time. */
const tooBig = (): Response => Response.json(ErrorBody.parse({ error: { code: 'bad-request', message: 'Too big' } }),
  { status: statuses['bad-request'], headers: { 'cache-control': 'private, no-store' } });

/** For a body that did not say how long it was. The contract then reports it as not being JSON. */
function cutOff(request: Request, limit: number): Request {
  if (!request.body) return request;
  let size = 0;
  const body = request.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      size += chunk.byteLength;
      if (size > limit) controller.error(new ApiError('bad-request', 'Too big'));
      else controller.enqueue(chunk);
    },
  }));
  // Node needs duplex for a streamed body; the DOM types do not know it.
  return new Request(request.url, { method: request.method, headers: request.headers, body, duplex: 'half', signal: request.signal } as RequestInit);
}
