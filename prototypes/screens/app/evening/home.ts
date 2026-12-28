// An invented home for the tests: a real server, on this machine only, with a clock we can set. Secrets are made fresh each time.
import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import type { IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Input, Output, RouteName } from '#contract';
import { eveningRules } from '../../fixtures/set/evening.ts';
import type { PictureReader } from '../../find/ocr.ts';
import { DATABASE } from '../../store/backup.ts';
import { openDatabase } from '../../store/db.ts';
import type { OwnInput, OwnOutput, OwnRouteName } from '../../store/own-routes.ts';
import { issueSecret } from '../../store/people.ts';
import { createKeys } from '../../store/vault.ts';
import { Family } from '../family.ts';
import { openHome, type Home } from '../server.ts';

type In<R> = R extends RouteName ? Input<R> : R extends OwnRouteName ? OwnInput<R> : never;
type Out<R> = R extends RouteName ? Output<R> : R extends OwnRouteName ? OwnOutput<R> : never;

export const inventedFamily = (topics: Family['topics'], toldAt: string): Family => Family.parse({
  household: {
    timeZone: 'Europe/London', parents: ['Jo', 'Sam'], grown: 'Mum or Dad',
    children: [
      { id: 'nell', name: 'Nell', on: true, toldAt, reader: 'older', neverPictured: eveningRules.neverPictured, moreHelpSites: eveningRules.moreHelpSites },
      { id: 'kit', name: 'Kit', on: true, toldAt, reader: 'younger', neverPictured: eveningRules.neverPictured, moreHelpSites: eveningRules.moreHelpSites },
    ],
    laptops: [{ id: 'laptop-1', childId: 'nell' }, { id: 'laptop-2', childId: 'kit' }],
  },
  schoolSites: ['docs.google.com', 'classroom.google.com'].map((domain) => ({ domain, path: null })), topics, readPictures: false,
});

export class InventedHome {
  readonly folder = mkdtempSync(join(tmpdir(), 'leftajar-app-'));
  readonly faults: string[] = [];
  /** Every minute as a laptop sent it, before the server's own second look at what may be kept. Only this shows what the laptop did. */
  readonly arrived: Input<'uploadMinute'>[] = [];
  readonly family: Family;
  passphrase = '';
  readonly secrets = new Map<string, string>();
  url = '';
  #ahead = 0;
  #home: Home | null = null;
  private constructor(family: Family) { this.family = family; }

  static async make(family: Family, clock: string | null): Promise<InventedHome> {
    const made = new InventedHome(family);
    if (clock) made.setClock(clock);
    made.passphrase = await createKeys(made.data, 10);
    const db = openDatabase(join(made.data, DATABASE));
    for (const name of family.household.parents) made.secrets.set(name, issueSecret(db, 'parent', name));
    for (const { id } of family.household.laptops) made.secrets.set(id, issueSecret(db, 'laptop', id));
    db.close();
    await made.open(null);
    return made;
  }
  get data(): string { return join(this.folder, 'data'); }
  setClock(instant: string): void { this.#ahead = Date.parse(instant) - Date.now(); }
  /** Starts, or starts again with reading switched on or off. Starting again locks the pictures, as a real restart does. */
  async open(reader: PictureReader | null): Promise<void> {
    await this.#home?.close();
    this.#home = await openHome({
      dataDir: this.data, family: { ...this.family, readPictures: reader !== null }, reader, now: () => Date.now() + this.#ahead,
      onFault: (error) => { this.faults.push(error instanceof Error ? error.message : 'unknown'); },
    });
    const { http } = this.#home;
    http.prependListener('request', (request: IncomingMessage) => {
      if (request.url !== '/api/uploadMinute') return;
      // Listens in on the server's own reading, so the body is still read once and only when the server wants it.
      const read = request[Symbol.asyncIterator].bind(request) as () => AsyncIterable<Buffer>, { arrived } = this;
      request[Symbol.asyncIterator] = async function* () {
        const parts: Buffer[] = [];
        for await (const part of read()) { parts.push(part); yield part; }
        arrived.push(JSON.parse(Buffer.concat(parts).toString('utf8')) as Input<'uploadMinute'>);
        return undefined;
      };
    });
    await new Promise<void>((ready) => { http.listen(Number(new URL(this.url || 'http://x:0').port), '127.0.0.1', ready); });
    this.url = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
  }
  /** The server goes away, as when the power fails. open() brings it back at the same address. */
  async stop(): Promise<void> { await this.#home?.close(); this.#home = null; }
  get running(): Home { if (!this.#home) throw new Error('Not open'); return this.#home; }
  async end(): Promise<void> { await this.#home?.close(); this.#home = null; rmSync(this.folder, { recursive: true, force: true }); }

  async call<R extends RouteName | OwnRouteName>(token: string | null, route: R, input: In<R>): Promise<Out<R>> {
    const answer = await fetch(this.url + '/api/' + route, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(input) });
    const body = await answer.json() as unknown;
    if (!answer.ok) throw new Error(route + ': ' + JSON.stringify(body));
    return body as Out<R>;
  }
  secretOf(who: string): string { const secret = this.secrets.get(who); if (!secret) throw new Error('Nobody called ' + who); return secret; }
  async signIn(name: string): Promise<string> {
    const { token } = await this.call(null, 'signIn', { secret: this.secretOf(name) });
    await this.call(token, 'unlock', { passphrase: this.passphrase });
    return token;
  }
  /** Bytes on disk, everything sealed and the database included. */
  onDisk(): number {
    return readdirSync(this.data, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).reduce((sum, f) => sum + statSync(join(f.parentPath, f.name)).size, 0);
  }
}
