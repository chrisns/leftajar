import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FetchHandler } from '@prototype/contract';
import type { CreateHome } from './home.ts';

type ServerModule = {
  developmentSignIn: (options: { secret: string; nodeEnv: string }) => unknown;
  createServer: (options: object) => { fetch: FetchHandler; close: () => Promise<void> };
};

/** The real server from server/, in this process, on virtual time, with a throwaway database. No port. */
export const createRealHome: CreateHome = async ({ parents, policies, now }) => {
  // Held in a variable so a type error over there does not fail the check here.
  const name: string = '@prototype/server';
  const { createServer, developmentSignIn } = await import(name) as ServerModule;
  const dataDir = mkdtempSync(join(tmpdir(), 'leftajar-sim-'));
  const secret = randomBytes(32).toString('base64url');
  const errors: unknown[] = [];
  const server = createServer({
    dataDir, now, notifier: null, household: { parents: parents.map((parent) => ({ name: parent })), policies },
    signIn: developmentSignIn({ secret, nodeEnv: 'test' }), onInternalError: (error: unknown) => { errors.push(error); },
  });
  return {
    fetch: server.fetch,
    async parentToken(parent) {
      const response = await server.fetch(new Request('http://home.invalid/auth/finish', { method: 'POST', body: JSON.stringify({ parent, secret }) }));
      if (!response.ok) throw new Error(`Signing in as ${parent} answered ${response.status}`);
      return ((await response.json()) as { token: string }).token;
    },
    async close() {
      await server.close();
      rmSync(dataDir, { recursive: true });
      if (errors.length > 0) throw errors[0];
    },
  };
};
