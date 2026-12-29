import { spawnSync } from 'node:child_process';
import type { Ask } from './ask.ts';

/** Nothing in this file may print, return in an error or write down the passphrase. It goes from `op` to this program's memory by a pipe. */

const inItem = /^op:\/\/[^/\n]+\/[^/\n]+\/[^\n]+$/;
const inEnvironment = /^op-environment:\/\/([a-z0-9]{26})\/([A-Za-z_][A-Za-z0-9_]*)$/;

/**
 * op://vault/item/field, or op-environment://<its ID>/<name of the secret> for a 1Password Environment, which needs op 2.43 or later.
 * It names the passphrase and does not hold it, but it says where to look, so it stays in settings.local.json.
 */
export const isReference = (given: unknown): given is string => typeof given === 'string' && (inItem.test(given) || inEnvironment.test(given));

const op = (...words: string[]) => spawnSync('op', words, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120_000 });

/** Only the one named, out of all that the Environment holds. What op said is never put in an error, as it holds them all. */
function pick(list: string, name: string): string {
  let secrets: unknown;
  try { secrets = JSON.parse(list); } catch { throw new Error('1Password gave an answer that cannot be read'); }
  const found = Array.isArray(secrets) ? secrets.filter((s: { name?: unknown } | null) => s?.name === name) as { value?: unknown }[] : [];
  if (found.length !== 1 || typeof found[0]!.value !== 'string') throw new Error(`The 1Password Environment has no one secret called ${name}`);
  return found[0]!.value;
}

/** Looks now for the program, so that a computer without it is refused before the tests. 1Password is asked only when the answer is called. */
export function fromOnePassword(reference: string): Ask {
  if (op('--version').status !== 0) throw new Error('settings.local.json says that the passphrase is in 1Password, but its command line program, op, does not run here');
  const [, environment, name] = inEnvironment.exec(reference) ?? [];
  return async () => {
    const { status, stdout, stderr, error } = environment ? op('environment', 'secret', 'list', environment, '--reveal', '--format=json') : op('read', '--no-newline', reference);
    if (error || status !== 0) {
      const why = error ? ((error as NodeJS.ErrnoException).code === 'ETIMEDOUT' ? 'nobody approved it within two minutes' : error.message) : stderr.trim();
      throw new Error(`1Password did not give the passphrase: ${why}`);
    }
    const passphrase = name ? pick(stdout, name) : stdout;
    if (passphrase === '') throw new Error('1Password did not give the passphrase: it was empty');
    return passphrase;
  };
}
