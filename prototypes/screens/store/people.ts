import { randomBytes, randomUUID } from 'node:crypto';
import { type Caller, type Core, iso, type Parent } from './core.ts';
import { type Db, get, run } from './db.ts';
import { StoreError } from './errors.ts';
import { dayMs } from './household.ts';
import { writeAudit } from './looks.ts';
import { newSecret, sha256 } from './vault.ts';

/** One secret for each parent and each laptop. Returned once; only its hash is kept. A new one replaces the old. */
export function issueSecret(db: Db, kind: Caller['kind'], who: string): string {
  const secret = newSecret();
  run(db, 'INSERT INTO credentials (kind, who, hash) VALUES (?, ?, ?) ON CONFLICT (kind, who) DO UPDATE SET hash = excluded.hash', kind, who, sha256(secret));
  return secret;
}

/** A parent is asked again after 15 minutes of not looking, and at most half a day after signing in. */
export const IDLE_MS = 15 * 60_000;
const LONGEST_MS = dayMs / 2;

type Sitting = { name: string; id: string; startedAt: number; usedAt: number };

/** Parents' sittings are in memory only, so a restart signs everyone out. */
export class People {
  readonly #core: Core;
  readonly #sittings = new Map<string, Sitting>();
  constructor(core: Core) { this.#core = core; }

  signIn(secret: string): { token: string; name: string; until: string } {
    const row = get<{ who: string }>(this.#core.db, "SELECT who FROM credentials WHERE kind = 'parent' AND hash = ?", sha256(secret));
    if (!row || !this.#core.home.parents.includes(row.who)) {
      writeAudit(this.#core, 'unknown', 'sign-in-failed', null, null);
      throw new StoreError('who-are-you', 'Sign-in failed');
    }
    const token = randomBytes(32).toString('base64url');
    const now = this.#core.now();
    for (const [key, sitting] of this.#sittings) if (this.#over(sitting)) this.#sittings.delete(key);
    this.#sittings.set(sha256(token), { name: row.who, id: randomUUID(), startedAt: now, usedAt: now });
    writeAudit(this.#core, row.who, 'signed-in', null, null);
    return { token, name: row.who, until: iso(now + LONGEST_MS) };
  }
  signOut(parent: Parent): void {
    for (const [key, sitting] of this.#sittings) if (sitting.id === parent.sitting) this.#sittings.delete(key);
  }

  identify(token: string): Caller {
    const { db, home, now } = this.#core;
    const sitting = this.#sittings.get(sha256(token));
    if (sitting && !this.#over(sitting)) {
      sitting.usedAt = now();
      return { kind: 'parent', name: sitting.name, sitting: sitting.id };
    }
    const row = get<{ who: string }>(db, "SELECT who FROM credentials WHERE kind = 'laptop' AND hash = ?", sha256(token));
    const laptop = row && home.laptops.find((l) => l.id === row.who);
    if (!laptop) throw new StoreError('who-are-you', 'Sign in first');
    return { kind: 'laptop', deviceId: laptop.id, childId: laptop.childId, secret: token };
  }
  #over(s: Sitting): boolean {
    const now = this.#core.now();
    return now - s.usedAt > IDLE_MS || now - s.startedAt > LONGEST_MS;
  }
}
