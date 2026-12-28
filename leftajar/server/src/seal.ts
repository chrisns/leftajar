import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import type { Db } from './db.ts';
import { all, get, run } from './db.ts';

/**
 * AES-256-GCM. "about" says what the bytes are and is checked on opening, so one picture's file cannot be passed off as
 * another's. Sealed form: a 1, a 12-byte nonce, a 16-byte tag, the rest.
 */
export type Seal = { close: (plain: Uint8Array, about: string) => Buffer; open: (sealed: Uint8Array, about: string) => Buffer };

const form = 1;
const headBytes = 29;
export const newPictureKey = (): string => randomBytes(32).toString('base64');

export function readPictureKey(text: string): Buffer {
  const key = Buffer.from(text, 'base64');
  if (key.length !== 32 || key.toString('base64') !== text) throw new Error('The picture key must be 32 bytes in base64. Make one with: node admin.mjs new-key');
  return key;
}

export function createSeal(key: Uint8Array): Seal {
  if (key.length !== 32) throw new Error('The picture key must be 32 bytes');
  return {
    close(plain, about) {
      const nonce = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, nonce).setAAD(Buffer.from(about));
      const body = Buffer.concat([cipher.update(plain), cipher.final()]);
      return Buffer.concat([Buffer.from([form]), nonce, cipher.getAuthTag(), body]);
    },
    open(sealed, about) {
      const bytes = Buffer.from(sealed.buffer, sealed.byteOffset, sealed.byteLength);
      if (bytes.length < headBytes || bytes[0] !== form) throw new Error('Not something we sealed');
      const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(1, 13), { authTagLength: 16 });
      decipher.setAAD(Buffer.from(about)).setAuthTag(bytes.subarray(13, headBytes));
      return Buffer.concat([decipher.update(bytes.subarray(headBytes)), decipher.final()]);
    },
  };
}

/** Refuses a different key from last time. Otherwise half the week would be sealed with each, and nobody would notice. */
export function checkKey(db: Db, seal: Seal): void {
  const about = 'key-check';
  const row = get<{ sealed: Uint8Array }>(db, 'SELECT sealed FROM key_check');
  // The check can be lost while what was sealed is not. Then any one of those tells us.
  const [other] = row ? [] : [
    ...all<{ sealed: Uint8Array; about: string }>(db, "SELECT sealed, 'minute:' || laptop_id || ':' || id AS about FROM minutes LIMIT 1"),
    ...all<{ sealed: Uint8Array; about: string }>(db, "SELECT address AS sealed, 'lock:' || id AS about FROM locks LIMIT 1"),
  ];
  if (other) try { seal.open(other.sealed, other.about); } catch { throw new Error('This is not the picture key this data was sealed with'); }
  if (!row) { run(db, 'INSERT INTO key_check (one, sealed) VALUES (1, ?)', seal.close(Buffer.from(about), about)); return; }
  try { seal.open(row.sealed, about); } catch { throw new Error('This is not the picture key this data was sealed with'); }
}
