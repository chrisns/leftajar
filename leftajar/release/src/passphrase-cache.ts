import { existsSync, lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Ask } from './ask.ts';

/** FOR DEVELOPMENT ONLY. Keeps the passphrase in a file, so that nobody has to approve each build. The key is then as good as unlocked. */

/** What is kept, or else what `ask` says, which is then kept. Asked a second time, what it gave did not open the key, so that is thrown away. */
export function keptIn(path: string, ask: Ask): Ask {
  let gave = false;
  return async (question) => {
    if (gave) rmSync(path, { force: true });
    gave = true;
    if (existsSync(path)) {
      const about = lstatSync(path);
      if (!about.isFile() || (about.mode & 0o077) !== 0) throw new Error(`${path} must be an ordinary file that only you can read. Delete it, and it is made again`);
      return readFileSync(path, 'utf8');
    }
    const passphrase = await ask(question);
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    writeFileSync(path, passphrase, { flag: 'wx', mode: 0o600 });
    return passphrase;
  };
}
