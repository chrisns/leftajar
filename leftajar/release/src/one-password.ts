import { spawnSync } from 'node:child_process';
import type { Ask } from './ask.ts';

/** Nothing in this file may print, return in an error or write down the passphrase. It goes from `op` to this program's memory by a pipe. */

/** op://vault/item/field. It names the passphrase and does not hold it, but it says where to look, so it stays in settings.local.json. */
export const isReference = (given: unknown): given is string => typeof given === 'string' && /^op:\/\/[^/\n]+\/[^/\n]+\/[^\n]+$/.test(given);

const op = (...words: string[]) => spawnSync('op', words, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120_000 });

/** Looks now for the program, so that a computer without it is refused before the tests. 1Password is asked only when the answer is called. */
export function fromOnePassword(reference: string): Ask {
  if (op('--version').status !== 0) throw new Error('settings.local.json says that the passphrase is in 1Password, but its command line program, op, does not run here');
  return async () => {
    const { status, stdout, stderr, error } = op('read', '--no-newline', reference);
    if (error || status !== 0 || stdout === '') {
      const why = error ? ((error as NodeJS.ErrnoException).code === 'ETIMEDOUT' ? 'nobody approved it within two minutes' : error.message) : stderr.trim() || 'it was empty';
      throw new Error(`1Password did not give the passphrase: ${why}`);
    }
    return stdout;
  };
}
