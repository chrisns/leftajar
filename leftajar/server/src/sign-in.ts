import { ApiError, type Parent } from '@leftajar/contract';
import { dayMs, record, type Core } from './core.ts';
import { all, get, run, transaction } from './db.ts';
import { GuessLimit, hash, hashPassphrase, isPassphrase, newToken } from './secrets.ts';

/** The __Host- prefix makes the browser insist on HTTPS, this exact address and the whole site. */
const cookieName = '__Host-leftajar';
const sessionMs = 30 * dayMs;
/** Says only that this parent has signed in here before. Then a stranger's wrong tries elsewhere do not count here. */
const knownName = '__Host-leftajar-known';
const knownMs = 400 * dayMs; // the longest that Chrome keeps one
const cookie = (value: string, seconds: number, name = cookieName): string => `${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Strict`;
export const readCookie = (request: Request, name = cookieName): string | null =>
  new RegExp(`(?:^|;\\s*)${name}=([A-Za-z0-9_-]+)(?:;|$)`).exec(request.headers.get('cookie') ?? '')?.[1] ?? null;

export type SignIn = {
  start: (name: string, passphrase: string, request: Request, replyHeaders: Headers) => Promise<{ name: string }>;
  end: (request: Request, replyHeaders: Headers) => void;
};

export function createSignIn(core: Core): SignIn {
  const limit = new GuessLimit(core.now, 10);
  // Checked when the name is unknown, so that the wait does not show which names exist.
  const nobody = hashPassphrase(newToken());
  const about = (parent: { name: string; passphraseHash: string }): string => 'known-browser:' + parent.name + ':' + hash(parent.passphraseHash);
  /** This browser's own number, from inside the seal: the same sealed text can be spelt in more than one way. */
  function knownAs(request: Request, parent: { name: string; passphraseHash: string }): string | null {
    const sealed = readCookie(request, knownName);
    if (!sealed) return null;
    try { return core.seal.open(Buffer.from(sealed, 'base64url'), about(parent)).toString(); } catch { return null; }
  }
  // Each check is a tenth of a second of hard work, and strangers can ask for as many as they like. One at a time leaves room for the pictures.
  let line: Promise<unknown> = Promise.resolve();
  let waiting = 0;
  async function inLine(check: () => Promise<boolean>): Promise<boolean> {
    waiting += 1;
    const mine = line.then(check);
    line = mine.catch(() => undefined);
    try { return await mine; } finally { waiting -= 1; }
  }
  return {
    async start(typedName, passphrase, request, replyHeaders) {
      const parent = core.household.parents.find((p) => p.name.toLowerCase() === typedName.toLowerCase());
      const known = parent ? knownAs(request, parent) : null;
      // Every other name has its own limit, whether or not it is a parent's, so that the limit does not show which are.
      const counted = known !== null ? 'known ' + known : 'name ' + hash(typedName.toLowerCase());
      // Before it is counted: nobody looked at it, so it was not a try.
      if (known === null && waiting >= 50) throw new ApiError('too-many', 'Too many people are signing in. Try again in a minute');
      limit.guess(counted);
      const check = async (): Promise<boolean> => isPassphrase(passphrase, parent?.passphraseHash ?? await nobody);
      const right = await (known !== null ? check() : inLine(check));
      if (!parent || !right) throw new ApiError('unauthorised', 'That name and passphrase do not match');
      limit.right(counted);
      const token = newToken();
      const before = readCookie(request);
      transaction(core.db, () => {
        // Whoever was signed in on this browser is not any more, nor is any copy of it.
        if (before) run(core.db, 'DELETE FROM sessions WHERE token_hash = ?', hash(before));
        run(core.db, 'INSERT INTO sessions (token_hash, parent, proof, expires_at) VALUES (?, ?, ?, ?)',
          hash(token), parent.name, hash(parent.passphraseHash), core.now() + sessionMs);
        record(core, { kind: 'parent', name: parent.name }, 'signed-in', null, null);
      });
      replyHeaders.append('set-cookie', cookie(token, sessionMs / 1000));
      replyHeaders.append('set-cookie', cookie(core.seal.close(Buffer.from(newToken()), about(parent)).toString('base64url'), knownMs / 1000, knownName));
      return { name: parent.name };
    },
    end(request, replyHeaders) {
      const token = readCookie(request);
      if (token) run(core.db, 'DELETE FROM sessions WHERE token_hash = ?', hash(token));
      replyHeaders.append('set-cookie', cookie('', 0));
    },
  };
}

/** At the start: someone taken out of the household file, or given a new passphrase, is signed out for good. Putting either back must not bring old sign-ins back. */
export function dropEndedSignIns(core: Core): void {
  for (const { token_hash, parent, proof } of all<{ token_hash: string; parent: string; proof: string }>(core.db, 'SELECT token_hash, parent, proof FROM sessions')) {
    if (!isGood(core, parent, proof)) run(core.db, 'DELETE FROM sessions WHERE token_hash = ?', token_hash);
  }
}
const isGood = (core: Core, name: string, proof: string): boolean => core.household.parents.some((p) => p.name === name && proof === hash(p.passphraseHash));

/**
 * The cookie is "same site" only, and to a browser every name under the same domain is one site. So a page on another of
 * them does not count as the parent, though the cookie comes with it. A browser too old to say is let in.
 */
export function identifyParent(core: Core, request: Request): Parent | null {
  if (!['same-origin', 'none', null].includes(request.headers.get('sec-fetch-site'))) return null;
  const token = readCookie(request);
  if (!token) return null;
  const session = get<{ parent: string; proof: string }>(core.db,
    'SELECT parent, proof FROM sessions WHERE token_hash = ? AND expires_at > ?', hash(token), core.now());
  return session && isGood(core, session.parent, session.proof) ? { kind: 'parent', name: session.parent } : null;
}
