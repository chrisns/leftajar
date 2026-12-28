import { ApiError, type Parent } from '@leftajar/contract';
import { dayMs, record, type Core } from './core.ts';
import { get, run, transaction } from './db.ts';
import { GuessLimit, hash, hashPassphrase, isPassphrase, newToken } from './secrets.ts';

/** The __Host- prefix makes the browser insist on HTTPS, this exact address and the whole site. */
const cookieName = '__Host-leftajar';
const sessionMs = 30 * dayMs;
const cookie = (value: string, seconds: number): string => `${cookieName}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Strict`;
export const readCookie = (request: Request): string | null =>
  new RegExp(`(?:^|;\\s*)${cookieName}=([A-Za-z0-9_-]+)(?:;|$)`).exec(request.headers.get('cookie') ?? '')?.[1] ?? null;

export type SignIn = {
  start: (name: string, passphrase: string, replyHeaders: Headers) => Promise<{ name: string }>;
  end: (request: Request, replyHeaders: Headers) => void;
};

export function createSignIn(core: Core): SignIn {
  const limit = new GuessLimit(core.now, 10);
  // Checked when the name is unknown, so that the wait does not show which names exist.
  const nobody = hashPassphrase(newToken());
  return {
    async start(typedName, passphrase, replyHeaders) {
      const parent = core.household.parents.find((p) => p.name.toLowerCase() === typedName.toLowerCase());
      const about = parent?.name ?? '';
      limit.guess(about);
      const right = await isPassphrase(passphrase, parent?.passphraseHash ?? await nobody);
      if (!parent || !right) throw new ApiError('unauthorised', 'That name and passphrase do not match');
      limit.right(about);
      const token = newToken();
      transaction(core.db, () => {
        run(core.db, 'INSERT INTO sessions (token_hash, parent, proof, expires_at) VALUES (?, ?, ?, ?)',
          hash(token), parent.name, hash(parent.passphraseHash), core.now() + sessionMs);
        record(core, { kind: 'parent', name: parent.name }, 'signed-in', null, null);
      });
      replyHeaders.append('set-cookie', cookie(token, sessionMs / 1000));
      return { name: parent.name };
    },
    end(request, replyHeaders) {
      const token = readCookie(request);
      if (token) run(core.db, 'DELETE FROM sessions WHERE token_hash = ?', hash(token));
      replyHeaders.append('set-cookie', cookie('', 0));
    },
  };
}

/** Someone taken out of the household file, or given a new passphrase, is signed out everywhere at the next start. */
export function identifyParent(core: Core, request: Request): Parent | null {
  const token = readCookie(request);
  if (!token) return null;
  const session = get<{ parent: string; proof: string }>(core.db,
    'SELECT parent, proof FROM sessions WHERE token_hash = ? AND expires_at > ?', hash(token), core.now());
  const parent = core.household.parents.find((p) => p.name === session?.parent);
  return parent && session?.proof === hash(parent.passphraseHash) ? { kind: 'parent', name: parent.name } : null;
}
