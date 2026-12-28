import { createHash, randomBytes, randomInt } from 'node:crypto';

/** 256 random bits, so a plain fast hash is enough to store it safely. */
export const newToken = (): string => randomBytes(32).toString('base64url');
export const hash = (secret: string): string => createHash('sha256').update(secret).digest('hex');

/** No 0, 1, I or O: a parent reads it out loud. 40 bits, so it also needs the short life and the rate limit. */
const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = (): string => Array.from({ length: 8 }, () => letters[randomInt(letters.length)]).join('');
