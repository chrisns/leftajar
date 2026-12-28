// For tests only: a real server on a real local port, with a clock the test moves.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Input, Output, RouteName } from '#contract';
import { suggestedChoices } from '#contract';
import { uploads } from '#fixtures/uploads';
import { DATABASE } from './backup.ts';
import type { Finder, MinutesLedger } from './core.ts';
import { openDatabase } from './db.ts';
import type { Household } from './household.ts';
import type { OwnInput, OwnOutput, OwnRouteName } from './own-routes.ts';
import { issueSecret } from './people.ts';
import { openStore, type Store } from './server.ts';
import { createKeys } from './vault.ts';
import { picturesOnly } from './without-find.ts';

type In<R> = R extends RouteName ? Input<R> : R extends OwnRouteName ? OwnInput<R> : never;
type Out<R> = R extends RouteName ? Output<R> : R extends OwnRouteName ? OwnOutput<R> : never;
type Reply<R> = { status: number; body: Out<R>; error: string | null };

export const household = (): Household => ({
  timeZone: 'Europe/London', choices: suggestedChoices, parents: ['Jo', 'Sam'],
  children: ['nell', 'kit'].map((id) => ({
    id, name: id === 'nell' ? 'Nell' : 'Kit', on: true, toldAt: '2026-12-01T09:00:00Z', neverPictured: [], moreHelpSites: [],
  })),
  laptops: [{ id: 'laptop-1', childId: 'nell' }, { id: 'laptop-2', childId: 'kit' }],
});

export class TestHome {
  now = Date.parse('2026-12-15T17:00:00Z');
  home = household();
  finder: Finder | null = picturesOnly;
  ledger: MinutesLedger | null = null;
  faults: string[] = [];
  store: Store | null = null;
  url = '';
  readonly folder: string;
  dataDir: string;
  passphrase = '';
  readonly secrets = new Map<string, string>();

  private constructor() {
    this.folder = mkdtempSync(join(tmpdir(), 'leftajar-store-'));
    this.dataDir = join(this.folder, 'data');
  }
  static async make(setUp: (home: TestHome) => void = () => undefined): Promise<TestHome> {
    const made = new TestHome();
    setUp(made);
    made.passphrase = await createKeys(made.dataDir, 10);
    const db = openDatabase(join(made.dataDir, DATABASE));
    for (const name of ['Jo', 'Sam']) made.secrets.set(name, issueSecret(db, 'parent', name));
    for (const id of ['laptop-1', 'laptop-2']) made.secrets.set(id, issueSecret(db, 'laptop', id));
    db.close();
    await made.start();
    return made;
  }
  async start(): Promise<void> {
    this.store = await openStore({
      dataDir: this.dataDir, household: this.home, finder: this.finder, ledger: this.ledger, now: () => this.now,
      onFault: (error) => { this.faults.push(error instanceof Error ? error.message : 'unknown'); },
    });
    const { http } = this.store;
    await new Promise<void>((ready) => { http.listen(0, '127.0.0.1', ready); });
    this.url = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
  }
  async stop(): Promise<void> {
    const store = this.store;
    this.store = null;
    if (!store) return;
    const closed = new Promise((done) => { store.http.close(done); });
    store.http.closeAllConnections();
    await closed;
    await store.close();
  }
  async restart(): Promise<void> { await this.stop(); await this.start(); }
  async end(): Promise<void> { await this.stop(); rmSync(this.folder, { recursive: true, force: true }); }

  async call<R extends RouteName | OwnRouteName>(token: string | null, route: R, input: In<R>): Promise<Reply<R>> {
    const response = await fetch(`${this.url}/api/${route}`, {
      method: 'POST', body: JSON.stringify(input), headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
    });
    const body = await response.json() as Out<R> & { error?: { code: string } };
    return { status: response.status, body, error: response.ok ? null : body.error!.code };
  }
  async ok<R extends RouteName | OwnRouteName>(token: string | null, route: R, input: In<R>): Promise<Out<R>> {
    const reply = await this.call(token, route, input);
    if (reply.error) throw new Error(`${route}: ${JSON.stringify(reply.body)}`);
    return reply.body;
  }
  get nell(): string { return this.secrets.get('laptop-1')!; }
  get kit(): string { return this.secrets.get('laptop-2')!; }
  async signIn(name: 'Jo' | 'Sam'): Promise<string> { return (await this.ok(null, 'signIn', { secret: this.secrets.get(name)! })).token; }
  /** Signed in, with the pictures unlocked. */
  async parent(name: 'Jo' | 'Sam' = 'Jo'): Promise<string> {
    const token = await this.signIn(name);
    await this.ok(token, 'unlock', { passphrase: this.passphrase });
    return token;
  }
  async uploadAll(token = this.nell): Promise<Output<'uploadMinute'>[]> {
    const answers: Output<'uploadMinute'>[] = [];
    for (const upload of uploads) answers.push(await this.ok(token, 'uploadMinute', upload));
    return answers;
  }
  pictureFiles(): string[] { return readdirSync(join(this.dataDir, 'pictures')); }
}

/** Every byte of every file under a folder, for searching. */
export function allBytes(folder: string): Buffer {
  return Buffer.concat(readdirSync(folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => readFileSync(join(f.parentPath, f.name))));
}
export const minutesLater = (n: number): number => n * 60_000;
export const daysLater = (n: number): number => n * 86_400_000;
