import { createHash, createHmac, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Decrypter, Encrypter, generateIdentity, identityToRecipient } from 'age-encryption';
import { StoreError } from './errors.ts';

/** 160 random bits, so a plain fast hash is safe to store, and it cannot be guessed. Meant for a password manager. */
export const newSecret = (): string => randomBytes(20).toString('hex').replace(/(.{8})(?=.)/g, '$1-');
export const sha256 = (data: string | Uint8Array): string => createHash('sha256').update(data).digest('hex');

const keyFile = (dataDir: string): string => join(dataDir, 'key.age');
const recipientFile = (dataDir: string): string => join(dataDir, 'recipient.txt');

/**
 * Makes the key pair and returns the passphrase, once. Lose it and every picture is lost: there is no other way in.
 * workFactor is age's own setting for how slow a guess is. Leave it alone except in tests.
 */
export async function createKeys(dataDir: string, workFactor?: number): Promise<string> {
  if (existsSync(keyFile(dataDir))) throw new Error('This folder already has a key');
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const passphrase = newSecret();
  const identity = await generateIdentity();
  const encrypter = new Encrypter();
  encrypter.setPassphrase(passphrase);
  if (workFactor !== undefined) encrypter.setScryptWorkFactor(workFactor);
  const sealed = await encrypter.encrypt(identity);
  writeFileSync(recipientFile(dataDir), await identityToRecipient(identity), { mode: 0o600 });
  writeFileSync(keyFile(dataDir), sealed, { mode: 0o600, flag: 'wx' });
  return passphrase;
}

/** Can always seal. Can open only after a parent has typed the passphrase, and forgets the key when the server stops. */
export class Vault {
  readonly #dataDir: string;
  readonly #recipient: string;
  readonly #encrypter = new Encrypter();
  #identity: string | null = null;
  #decrypter: Decrypter | null = null;

  constructor(dataDir: string) {
    this.#dataDir = dataDir;
    this.#recipient = readFileSync(recipientFile(dataDir), 'utf8').trim();
    this.#encrypter.addRecipient(this.#recipient);
  }

  get unlocked(): boolean { return this.#identity !== null; }
  requireUnlocked(): void {
    if (!this.unlocked) throw new StoreError('locked', 'Pictures are locked. A parent must type the passphrase');
  }

  async unlock(passphrase: string): Promise<void> {
    const identity = await openKey(this.#dataDir, passphrase);
    if (await identityToRecipient(identity) !== this.#recipient) throw new Error('key.age and recipient.txt do not belong together');
    this.#decrypter = new Decrypter();
    this.#decrypter.addIdentity(identity);
    this.#identity = identity;
  }
  lock(): void { this.#identity = null; this.#decrypter = null; }

  seal(data: Uint8Array | string): Promise<Uint8Array> { return this.#encrypter.encrypt(data); }
  sealJson(value: unknown): Promise<Uint8Array> { return this.seal(JSON.stringify(value)); }
  async open(sealed: Uint8Array): Promise<Uint8Array> {
    this.requireUnlocked();
    return this.#decrypter!.decrypt(sealed);
  }
  async openJson(sealed: Uint8Array): Promise<unknown> { return JSON.parse(Buffer.from(await this.open(sealed)).toString('utf8')); }

  /**
   * Tells a repeat from a clash without keeping what was sent. Keyed with something that is not on this disk (the laptop's
   * own key, or ours while unlocked), because a plain hash of a page title or "volcano poster" could be guessed.
   */
  digest(laptopSecret: string | null, value: unknown): string {
    if (laptopSecret === null) this.requireUnlocked();
    return createHmac('sha256', laptopSecret ?? this.#identity!).update(stable(value)).digest('hex');
  }
}

export async function openKey(dir: string, passphrase: string): Promise<string> {
  const decrypter = new Decrypter();
  decrypter.addPassphrase(passphrase);
  const sealed = readFileSync(keyFile(dir));
  try {
    return await decrypter.decrypt(sealed, 'text');
  } catch {
    throw new StoreError('not-allowed', 'That passphrase did not work');
  }
}

/** The same text for the same content, whatever order the sender wrote it in. */
function stable(value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (value !== null && typeof value === 'object') {
    return '{' + Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => JSON.stringify(k) + ':' + stable(v)).join(',') + '}';
  }
  return JSON.stringify(value);
}
