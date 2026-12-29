import { createPrivateKey, createPublicKey, generateKeyPairSync, type KeyObject } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Ask } from './ask.ts';
import { idOfPublicKey } from './verify.ts';

/** Nothing in this file may print, return or put in an error any part of the private key or its passphrase. */

const isLocked = (pem: Buffer): boolean => pem.includes('-----BEGIN ENCRYPTED PRIVATE KEY-----');

/** Never makes a key: a mistyped path would otherwise give a new one, and with it a new extension. */
function readPem(path: string): Buffer {
  if (!existsSync(path)) throw new Error(`No signing key at ${path}. Restore the backup. A new key means a new extension ID, and every laptop would start again.`);
  const about = lstatSync(path);
  if (!about.isFile() || (about.mode & 0o077) !== 0) throw new Error(`${path} must be an ordinary file that only you can read: chmod 600`);
  return readFileSync(path);
}

/** An unlocked key is taken here, for tests and proofs. The commands use unlockFrom, which refuses one. */
export function readKey(path: string, passphrase?: string): KeyObject {
  const pem = readPem(path);
  if (isLocked(pem) && passphrase === undefined) throw new Error(`${path} is locked with a passphrase`);
  let key: KeyObject;
  try { key = createPrivateKey({ key: pem, ...(passphrase === undefined ? {} : { passphrase }) }); } catch {
    throw new Error(isLocked(pem) ? `That passphrase does not open ${path}` : `${path} is not a private key that can be read`);
  }
  if (key.asymmetricKeyType !== 'rsa') throw new Error(`${path} is not an RSA key`);
  return key;
}

/**
 * What the commands sign with. The file is looked at now, so a missing or unlocked key is refused before the tests run.
 * The passphrase is asked for only when the answer is called, just before signing. Three tries: the tests take a quarter
 * of an hour. A password manager gives the same answer each time, so it gets one. Mode 600 keeps out other people, not other programs, so an unlocked key is as good as given away.
 */
export function unlockFrom(path: string, ask: Ask, tries = 3): () => Promise<KeyObject> {
  if (!isLocked(readPem(path))) throw new Error(`${path} is not locked with a passphrase, so any program on this computer can copy it. Make a locked one: INSTALL.md, "Before you start", 2.`);
  return async () => {
    for (let left = tries - 1; ; left -= 1) {
      const passphrase = await ask('Passphrase of the signing key: ');
      try { return readKey(path, passphrase); } catch (error) {
        if (left === 0) throw error;
        console.error('That did not open it. Try again.');
      }
    }
  };
}

export const extensionIdOf = (key: KeyObject): string => idOfPublicKey(createPublicKey(key).export({ type: 'spki', format: 'der' }));

/** Returns the extension ID. The file is opened so that an existing one can never be replaced. Without a passphrase, only for tests and proofs. */
export function createKey(path: string, passphrase?: string): string {
  if (existsSync(path)) throw new Error(`There is already a key at ${path}. It is never replaced.`);
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const lock = passphrase === undefined ? {} : { cipher: 'aes-256-cbc', passphrase };
  writeFileSync(path, privateKey.export({ type: 'pkcs8', format: 'pem', ...lock }), { flag: 'wx', mode: 0o600 });
  return extensionIdOf(readKey(path, passphrase));
}

/** The one to use for real. */
export async function createLockedKey(path: string, ask: Ask): Promise<string> {
  if (existsSync(path)) throw new Error(`There is already a key at ${path}. It is never replaced.`);
  const passphrase = await ask('A new passphrase, 20 characters or more, from the password manager: ');
  if (passphrase.length < 20) throw new Error('That is under 20 characters. No key was made.');
  if (await ask('The same again: ') !== passphrase) throw new Error('Those two are different. No key was made.');
  return createKey(path, passphrase);
}
