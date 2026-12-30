// The server makes each guess at a passphrase slow on purpose. The tests sign in some thousand times with the same made-up one, and that was
// most of the time they took. The same passphrase, salt and cost always give the same key, so here it is worked out once and remembered.
// Not for the tests in vitest.config.ts that are about how slow or how busy it is: those do the real work each time.
import { vi } from 'vitest';

vi.mock('node:crypto', async (original) => {
  const real = await original<typeof import('node:crypto')>();
  const known = new Map<string, Promise<Buffer>>();
  const scrypt = (passphrase: string, salt: Buffer, length: number, cost: object, done: (error: Error | null, key: Buffer) => void): void => {
    const asked = JSON.stringify([passphrase, salt.toString('hex'), length, cost]);
    let key = known.get(asked);
    if (!key) known.set(asked, key = new Promise((yes, no) => { real.scrypt(passphrase, salt, length, cost, (error, made) => { if (error) no(error); else yes(made); }); }));
    key.then((made) => { done(null, Buffer.from(made)); }, (error: unknown) => { done(error as Error, Buffer.alloc(0)); });
  };
  return { ...real, default: { ...real, scrypt }, scrypt };
});
