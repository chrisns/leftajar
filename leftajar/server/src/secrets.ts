import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { ApiError } from '@leftajar/contract';

/** 256 random bits, so a plain fast hash is enough to store it safely. */
export const newToken = (): string => randomBytes(32).toString('base64url');
export const hash = (secret: string): string => createHash('sha256').update(secret).digest('hex');

/** No 0, 1, I or O: a parent reads it out loud. 40 bits, and it lives for ten minutes. */
const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = (): string => Array.from({ length: 8 }, () => letters[randomInt(letters.length)]).join('');

// ---------- Passphrases ----------

/** 32 MB and about a tenth of a second for each guess. */
const cost = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
export const shortestPassphrase = 12;
const pattern = /^scrypt-1:([A-Za-z0-9_-]{22}):([A-Za-z0-9_-]{43})$/;
export const isPassphraseHash = (text: string): boolean => pattern.test(text);

const stretch = (passphrase: string, salt: Buffer): Promise<Buffer> => new Promise((resolve, reject) => {
  scrypt(passphrase.normalize('NFC'), salt, 32, cost, (error, key) => { if (error) reject(error); else resolve(key); });
});
export async function hashPassphrase(passphrase: string): Promise<string> {
  if (passphrase.length < shortestPassphrase) throw new Error(`A passphrase needs at least ${shortestPassphrase} characters`);
  const salt = randomBytes(16);
  return `scrypt-1:${salt.toString('base64url')}:${(await stretch(passphrase, salt)).toString('base64url')}`;
}
export async function isPassphrase(passphrase: string, stored: string): Promise<boolean> {
  const [, salt, expected] = pattern.exec(stored) ?? [];
  if (!salt || !expected) throw new Error('Not a passphrase hash');
  return timingSafeEqual(await stretch(passphrase, Buffer.from(salt, 'base64url')), Buffer.from(expected, 'base64url'));
}

// ---------- Slowing down guesses ----------

/** Forgets everything at a restart, which is rare enough not to matter. */
export class GuessLimit {
  readonly #guesses = new Map<string, number[]>();
  readonly #now: () => number;
  readonly #allowed: number;
  readonly #windowMs = 10 * 60_000;
  constructor(now: () => number, allowed: number) { this.#now = now; this.#allowed = allowed; }

  /** Counts the guess before it is checked, so a hundred at once do not slip through. */
  guess(about: string): void {
    // Strangers choose the names, so the oldest go rather than fill the memory. Checking this many takes longer than the window.
    for (const oldest of this.#guesses.keys()) { if (this.#guesses.size < 10_000) break; this.#guesses.delete(oldest); }
    // One from after now was counted before the clock was put right, and must not make the wait longer.
    const recent = (this.#guesses.get(about) ?? []).filter((at) => at > this.#now() - this.#windowMs && at <= this.#now());
    if (recent.length >= this.#allowed) throw new ApiError('too-many', 'Too many wrong tries. Try again in ten minutes');
    this.#guesses.set(about, [...recent, this.#now()]);
  }
  right(about: string): void { this.#guesses.delete(about); }
}
