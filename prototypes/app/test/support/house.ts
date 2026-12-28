import { randomBytes } from 'node:crypto';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, exampleHousehold, type Call, type FetchHandler, type Policy, type PolicyDraft } from '@prototype/contract';
import { createServer, developmentSignIn, type Notice, type Server } from '@prototype/server';
import { createActions, type Actions } from '../../src/parent/actions.ts';
import { childNow, pauseEnd } from '../../src/parent/model.ts';
import { strays } from './chromes.ts';
import { homeOrigin, Laptop } from './laptop.ts';

export const juniper = 'child-juniper';
export const rowan = 'child-rowan';
export const game = 'https://scratch.mit.edu/projects/1';
export const essay = 'https://docs.google.com/document/d/essay/edit';
export const unlisted = 'https://museum.example/volcanoes';
export const help = 'https://www.childline.org.uk/get-support/';

/** The real server on a real database, real extension workers, and one clock for everyone. No port and no waiting. */
export class House {
  /** Tuesday in term, 17:00 in London. Juniper has 60 minutes of leisure and hours until 19:30. */
  now = Date.parse('2026-12-08T17:00:00Z');
  readonly #dataDir = mkdtempSync(join(tmpdir(), 'leftajar-app-'));
  readonly #household: typeof exampleHousehold;
  readonly secret = randomBytes(32).toString('base64url');
  readonly notices: Notice[] = [];
  readonly errors: unknown[] = [];
  readonly laptops: Laptop[] = [];
  #server: Server | null = null;

  /** juniper: what is different about Juniper's first policy. */
  constructor(options: { juniper?: Partial<PolicyDraft> } = {}) {
    this.#household = { ...exampleHousehold, policies: exampleHousehold.policies.map((p) => (p.childId === juniper ? { ...p, ...options.juniper } : p)) };
    this.startServer();
  }

  // ---------- The server ----------
  startServer(): void {
    this.#server = createServer({
      dataDir: this.#dataDir, household: this.#household, now: () => this.now,
      signIn: developmentSignIn({ secret: this.secret, nodeEnv: 'test' }),
      notifier: { send: async (notice) => { this.notices.push(notice); } },
      onInternalError: (error) => { this.errors.push(error); },
    });
  }
  /** Lets held requests go, then closes the database. The file stays. */
  async stopServer(): Promise<void> {
    const server = this.#server;
    this.#server = null;
    await server?.close();
  }
  /** Copies the data as it is now. Call what it gives to put the server back to this moment. */
  async backUp(): Promise<() => Promise<void>> {
    const copy = this.#dataDir + '-backup';
    const swap = async (from: string, to: string): Promise<void> => {
      await this.stopServer();
      rmSync(to, { recursive: true, force: true });
      cpSync(from, to, { recursive: true });
      this.startServer();
    };
    await swap(this.#dataDir, copy);
    return async () => { await swap(copy, this.#dataDir); rmSync(copy, { recursive: true }); };
  }
  readonly fetch: FetchHandler = async (request) => {
    if (!this.#server) throw new TypeError('Failed to fetch');
    return this.#server.fetch(request);
  };
  async close(): Promise<void> {
    await this.stopServer();
    rmSync(this.#dataDir, { recursive: true });
    if (this.errors.length > 0) throw this.errors[0];
    if (strays.length > 0) throw strays.splice(0)[0];
    const faults = this.laptops.flatMap((l) => [...l.faults].map((what) => l.name + ': ' + what));
    if (faults.length > 0) throw new Error('The worker caught and saved: ' + faults.join(' | '));
  }

  // ---------- People ----------
  async parent(name = 'Alex'): Promise<Call> {
    const response = await this.fetch(new Request(homeOrigin + '/auth/finish', { method: 'POST', body: JSON.stringify({ parent: name, secret: this.secret }) }));
    if (!response.ok) throw new Error('Signing in answered ' + response.status);
    const { token } = await response.json() as { token: string };
    return createClient({ origin: homeOrigin, token, fetch: this.fetch });
  }
  /** What the parent page does when a button is pressed, against this server. */
  async actions(name = 'Alex'): Promise<Actions> {
    const call = await this.parent(name);
    const policies = new Map<string, Policy>();
    const left = new Map<string, number>();
    const paused = new Map<string, number | null>();
    const now = (): string => new Date(this.now).toISOString();
    const look = async (): Promise<void> => {
      for (const child of (await call('overview', {})).children) {
        policies.set(child.childId, await call('getPolicy', { childId: child.childId }));
        left.set(child.childId, child.leisureAllowanceSeconds - child.leisureToday.seconds);
        paused.set(child.childId, pauseEnd(childNow(child, policies.get(child.childId)!, now()).pause));
      }
    };
    await look();
    const actions = createActions({ call, now, policy: (id) => policies.get(id)!, leftSeconds: (id) => left.get(id)!, pausedUntil: (id) => paused.get(id)! });
    // The page looks every few seconds. Here it looks before each press.
    return Object.fromEntries(Object.entries(actions).map(([key, act]) => [key, async (...given: unknown[]) => {
      await look();
      return (act as (...all: unknown[]) => Promise<string>)(...given);
    }])) as Actions;
  }
  async laptop(childId = juniper, name = 'Laptop'): Promise<Laptop> {
    const { code } = await (await this.parent())('createEnrolmentCode', { childId });
    const laptop = new Laptop({ name, now: () => this.now, server: this.fetch });
    this.laptops.push(laptop);
    await laptop.setUp(code);
    return laptop;
  }

  // ---------- Time ----------
  /** As it really passes: every laptop's alarm each half minute, and its one-off alarms when they are due. */
  async pass(minutes: number, options: { killWorkers?: boolean } = {}): Promise<void> {
    const end = this.now + minutes * 60_000;
    while (this.now < end) {
      if (options.killWorkers) for (const laptop of this.laptops) await laptop.restartWorker();
      const step = Math.min(end, this.now + 30_000);
      for (;;) {
        const due = this.laptops.filter((l) => l.deadline !== null && l.deadline <= step).sort((a, b) => a.deadline! - b.deadline!)[0];
        if (!due) break;
        this.now = Math.max(this.now, due.deadline!);
        await due.ringDeadline();
      }
      this.now = step;
      for (const laptop of this.laptops) await laptop.tick();
    }
  }
  /** News reaches a laptop at once in life, because the server is holding its request. Here it asks. */
  async news(): Promise<void> { for (const laptop of this.laptops) await laptop.tick(); }
}
