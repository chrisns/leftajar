import { chmodSync, mkdirSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { join } from 'node:path';
import { routes } from '#contract';
import type { z } from 'zod';
import { backUp, DATABASE, nightlyBackup, PICTURES } from './backup.ts';
import { cleanUp } from './cleanup.ts';
import { type Caller, type Core, type Finder, type MinutesLedger, type Searcher, today } from './core.ts';
import { openDatabase } from './db.ts';
import { StoreError, statusOf } from './errors.ts';
import { createHandlers } from './handlers.ts';
import { Household } from './household.ts';
import { nameOf, writeAudit } from './looks.ts';
import { ownRoutes } from './own-routes.ts';
import { People } from './people.ts';
import { Vault } from './vault.ts';
import { nextUnread, type ReadPicture, saveWords } from './words.ts';

const allRoutes = { ...routes, ...ownRoutes };
/** Room for the most the contract allows: eight pictures and eight windows full of messages. A valid minute must never be too large. */
const UPLOAD_LIMIT = 110_000_000;
const BODY_LIMIT = 300_000;
const mustGetThrough = ['uploadMinute', 'tellParents'];

export type Store = {
  /** Not listening yet. The caller chooses the address. */
  http: Server;
  tidy: () => Promise<void>;
  backUp: (intoDir: string) => Promise<void>;
  nightlyBackup: (folder: string) => Promise<void>;
  /** Reads the words in one picture nobody has read. False when there are none left, or while the pictures are locked. */
  readNext: (read: ReadPicture) => Promise<boolean>;
  /** Waits for what is running, then forgets the key and closes the database. */
  close: () => Promise<void>;
};

/** Cleans up before it returns, so nothing out of time can be served. */
export async function openStore(options: {
  dataDir: string; household: Household;
  /** Null makes opening a day fail out loud. */
  finder: Finder | null;
  /** Null makes correcting minutes fail out loud. */
  ledger: MinutesLedger | null;
  /** Left out makes searching fail out loud, if the family has turned it on. */
  searcher?: Searcher;
  onFault: (error: unknown) => void;
  now?: () => number;
}): Promise<Store> {
  const { dataDir, finder, ledger, onFault } = options;
  const pictureDir = join(dataDir, PICTURES);
  mkdirSync(pictureDir, { recursive: true, mode: 0o700 });
  const vault = new Vault(dataDir);
  const db = openDatabase(join(dataDir, DATABASE));
  chmodSync(join(dataDir, DATABASE), 0o600);
  const core: Core = { db, vault, home: Household.parse(options.household), dataDir, pictureDir, backups: null, finder, searcher: options.searcher ?? null, ledger, onFault, now: options.now ?? Date.now };
  const people = new People(core);
  const handlers = createHandlers(core, people);

  /** One thing at a time. A household is small, and it means no two requests can ever interleave. */
  let last: Promise<unknown> = Promise.resolve();
  function alone<T>(work: () => Promise<T>): Promise<T> {
    const mine = last.then(work, work);
    last = mine.catch(() => undefined);
    return mine;
  }
  try {
    await cleanUp(core, { strayFiles: true });
  } catch (error) {
    db.close();
    throw error;
  }

  async function answer(request: IncomingMessage): Promise<unknown> {
    const name = /^\/api\/([A-Za-z]+)$/.exec(request.url ?? '')?.[1];
    if (request.method !== 'POST' || !name || !Object.hasOwn(allRoutes, name)) throw new StoreError('not-found', 'No such call');
    const route = allRoutes[name as keyof typeof allRoutes];
    let caller: Caller | null = null;
    if (route.caller !== 'anyone') {
      // Before the body, so a stranger cannot make us read 110 MB.
      caller = people.identify(/^Bearer (\S+)$/.exec(request.headers.authorization ?? '')?.[1] ?? '');
      if (caller.kind !== route.caller) {
        writeAudit(core, nameOf(caller), 'refused', null, name);
        throw new StoreError('not-allowed', 'Not for you');
      }
    }
    const input = (route.input as z.ZodType).safeParse(await readJson(request, name === 'uploadMinute' ? UPLOAD_LIMIT : BODY_LIMIT));
    if (!input.success) {
      // Where, never what: the content may be a child's page.
      throw new StoreError('bad-request', 'Not in the agreed form: ' + input.error.issues.slice(0, 5).map((i) => i.path.join('.') || 'the whole body').join(', '));
    }
    return alone(async () => {
      // A clean-up that fails must stop anybody looking. It must not stop a child asking for help or a picture arriving.
      await cleanUp(core, { strayFiles: false }).catch((error: unknown) => {
        if (!mustGetThrough.includes(name)) throw error;
        onFault(error);
      });
      try {
        const handle = handlers[name as keyof typeof handlers] as (caller: Caller | null, input: unknown) => unknown;
        return (route.output as z.ZodType).parse(await handle(caller, input.data));
      } catch (error) {
        if (caller && error instanceof StoreError && (error.code === 'not-found' || error.code === 'not-allowed')) writeAudit(core, nameOf(caller), 'refused', null, name);
        throw error;
      }
    });
  }

  const http = createServer((request, response) => {
    answer(request).then((body) => send(response, 200, body), (error: unknown) => {
      if (!(error instanceof StoreError)) onFault(error);
      const known = error instanceof StoreError ? error : null;
      // Without this a refused large upload would keep arriving.
      if (!request.complete) response.setHeader('connection', 'close');
      send(response, known ? statusOf[known.code] : 500, { error: { code: known?.code ?? 'fault', message: known?.message ?? 'Something went wrong' } });
    }).catch(onFault);
  });

  return {
    http,
    tidy: () => alone(() => cleanUp(core, { strayFiles: true })),
    backUp: (intoDir) => alone(() => backUp(core, intoDir)),
    nightlyBackup: (folder) => alone(() => nightlyBackup(core, folder, today(core))),
    readNext: async (read) => {
      const picture = await alone(() => nextUnread(core));
      if (!picture) return false;
      // Outside the queue: reading takes a third of a second, and a child's call for help must not wait behind it.
      const words = await read(picture.bytes);
      await alone(() => saveWords(core, picture.childId, picture.pictureId, words));
      return true;
    },
    close: () => alone(async () => { vault.lock(); db.close(); }),
  };
}

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  response.end(JSON.stringify(body));
}

async function readJson(request: IncomingMessage, limit: number): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > limit) throw new StoreError('too-large', 'Too large');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new StoreError('bad-request', 'Not JSON');
  }
}
