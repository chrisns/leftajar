import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { ApiError, type Caller } from '@prototype/contract';
import * as z from 'zod';
import { audit, iso, type Core } from './core.ts';
import { get, run, transaction } from './db.ts';
import { hash, newToken } from './secrets.ts';

/**
 * How a parent proves who they are: the server asks, the browser answers. What follows (sessions, audit) is the same
 * for every method, so a new method is one of these and nothing else.
 */
export interface ParentSignIn {
  readonly kind: 'development' | 'passkey';
  /** Sent to the browser as it is. */
  begin(): Promise<object>;
  /** The parent's name, or null if the proof is not good enough. */
  finish(answer: unknown): Promise<string | null>;
}
/** The server gives the method its database once that is open. */
export type SignInMethod = (core: Core) => ParentSignIn;

const sessionMs = 30 * 86_400_000;

export async function startSession(core: Core, parents: readonly string[], method: ParentSignIn, answer: unknown):
  Promise<{ token: string; parent: string; expiresAt: string }> {
  const parent = await method.finish(answer);
  if (parent === null || !parents.includes(parent)) throw new ApiError('unauthorised', 'Sign-in failed');
  const token = newToken();
  const expiresAt = core.now() + sessionMs;
  transaction(core.db, () => {
    run(core.db, 'INSERT INTO sessions (token_hash, parent, created_at, expires_at) VALUES (?, ?, ?, ?)', hash(token), parent, core.now(), expiresAt);
    audit(core, parent, 'signed-in', null, method.kind);
  });
  return { token, parent, expiresAt: iso(expiresAt) };
}

/** A parent taken out of the household file is signed out at once. */
export function identifyParent(core: Core, parents: readonly string[], token: string): Caller | null {
  const row = get<{ parent: string }>(core.db, 'SELECT parent FROM sessions WHERE token_hash = ? AND expires_at > ?', hash(token), core.now());
  return row && parents.includes(row.parent) ? { kind: 'parent', name: row.parent } : null;
}
export const endSession = (core: Core, token: string): void => {
  run(core.db, 'DELETE FROM sessions WHERE token_hash = ?', hash(token));
};

// ---------- Development only ----------

/** DEVELOPMENT ONLY. Whoever holds the secret can be either parent. Will not be created in production. */
export function developmentSignIn(options: { secret: string; nodeEnv: string | undefined }): SignInMethod {
  if (options.nodeEnv === 'production') throw new Error('Development sign-in refuses to run in production');
  if (options.secret.length < 32) throw new Error('The development secret must be at least 32 characters');
  const expected = Buffer.from(hash(options.secret));
  const Answer = z.strictObject({ parent: z.string(), secret: z.string() });
  return () => ({
    kind: 'development',
    begin: async () => ({ kind: 'development' }),
    async finish(answer) {
      const parsed = Answer.safeParse(answer);
      return parsed.success && timingSafeEqual(Buffer.from(hash(parsed.data.secret)), expected) ? parsed.data.parent : null;
    },
  });
}

// ---------- Passkeys: the flow is here, the cryptography is not ----------

/**
 * The missing piece. It must check the signature, the challenge, the origin, the relying party and that the person was
 * verified. Use a maintained WebAuthn library, not our own code.
 */
export interface PasskeyVerifier {
  verify(input: {
    answer: unknown; challenge: string; origin: string; relyingParty: string;
    publicKey: Uint8Array; counter: number;
  }): Promise<{ newCounter: number } | null>;
}

/**
 * Still needed before this can be used: a verifier, and a way to add a parent's first passkey. Plan for the second: a
 * command on the server prints a link that works once, so having the server is what proves you are a parent.
 */
export function passkeySignIn(options: { origin: string; verifier: PasskeyVerifier }): SignInMethod {
  const { origin, verifier } = options;
  const relyingParty = new URL(origin).hostname;
  const Answer = z.strictObject({ attempt: z.string(), credential: z.looseObject({ id: z.string() }) });
  const lifeMs = 5 * 60_000;
  return (core) => {
    // Anyone may start signing in, so nothing is kept for them: a full list would lock the parents out. We seal what we need to
    // know and the browser brings it back. The key lives and dies with this process.
    const key = randomBytes(32);
    const seal = (body: string): string => createHmac('sha256', key).update(body).digest('base64url');
    const Started = z.strictObject({ challenge: z.string(), expiresAt: z.number() });
    const open = (attempt: string): z.infer<typeof Started> | null => {
      const [body = '', given = '', ...more] = attempt.split('.');
      const [mine, theirs] = [Buffer.from(seal(body)), Buffer.from(given)];
      if (more.length > 0 || mine.length !== theirs.length || !timingSafeEqual(mine, theirs)) return null;
      return Started.parse(JSON.parse(Buffer.from(body, 'base64url').toString()));
    };
    /** Those that have signed someone in, until they would have run out anyway. Only a parent can add to it. */
    const used = new Map<string, number>();
    return {
      kind: 'passkey',
      async begin() {
        const challenge = randomBytes(32).toString('base64url');
        const body = Buffer.from(JSON.stringify({ challenge, expiresAt: core.now() + lifeMs })).toString('base64url');
        return { kind: 'passkey', attempt: body + '.' + seal(body), publicKey: { challenge, rpId: relyingParty, userVerification: 'required', timeout: lifeMs } };
      },
      async finish(answer) {
        const parsed = Answer.safeParse(answer);
        if (!parsed.success) return null;
        for (const [challenge, expiresAt] of used) if (expiresAt <= core.now()) used.delete(challenge);
        const { credential } = parsed.data;
        const started = open(parsed.data.attempt);
        const known = get<{ parent: string; public_key: Uint8Array; counter: number }>(core.db,
          'SELECT parent, public_key, counter FROM passkeys WHERE credential_id = ?', credential.id);
        if (!started || started.expiresAt <= core.now() || used.has(started.challenge) || !known) return null;
        used.set(started.challenge, started.expiresAt); // before waiting, or two at once would both get in
        let result: { newCounter: number } | null = null;
        try {
          result = await verifier.verify({
            answer: credential, challenge: started.challenge, origin, relyingParty, publicKey: known.public_key, counter: known.counter,
          });
        } finally { if (!result) used.delete(started.challenge); }
        if (!result) return null;
        run(core.db, 'UPDATE passkeys SET counter = ? WHERE credential_id = ?', result.newCounter, credential.id);
        return known.parent;
      },
    };
  };
}
