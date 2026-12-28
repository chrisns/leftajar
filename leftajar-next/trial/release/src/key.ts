import { createPrivateKey, createPublicKey, generateKeyPairSync, type KeyObject } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { idOfPublicKey } from './verify.ts';

/** Nothing in this file may print, return or put in an error any part of the private key. */

/** Never makes a key: a mistyped path would otherwise give a new one, and with it a new extension. */
export function readKey(path: string): KeyObject {
  if (!existsSync(path)) throw new Error(`No signing key at ${path}. Restore the backup. A new key means a new extension ID, and every laptop would start again.`);
  const about = lstatSync(path);
  if (!about.isFile() || (about.mode & 0o077) !== 0) throw new Error(`${path} must be an ordinary file that only you can read: chmod 600`);
  let key: KeyObject;
  try { key = createPrivateKey(readFileSync(path)); } catch { throw new Error(`${path} is not a private key that can be read`); }
  if (key.asymmetricKeyType !== 'rsa') throw new Error(`${path} is not an RSA key`);
  return key;
}

export const extensionIdOf = (key: KeyObject): string => idOfPublicKey(createPublicKey(key).export({ type: 'spki', format: 'der' }));

/** Once, ever. Returns the extension ID. The file is opened so that an existing one can never be replaced. */
export function createKey(path: string): string {
  if (existsSync(path)) throw new Error(`There is already a key at ${path}. It is never replaced.`);
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  writeFileSync(path, privateKey.export({ type: 'pkcs8', format: 'pem' }), { flag: 'wx', mode: 0o600 });
  return extensionIdOf(readKey(path));
}
