import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { Release } from '@leftajar/contract';

export type Ready = { release: Release; crx: Uint8Array<ArrayBuffer>; /** The one it replaced: a laptop may be about to fetch it. */ before: Ready | null };
export type Watch = () => Promise<Ready | null>;

/** release/ gives each group of laptops a folder, such as trial/ and child-1/, so that one can be tried before the rest. */
export const isChannel = (name: string): boolean => /^[a-z0-9-]{1,20}$/.test(name);
export function watchChannel(root: string, channel: string, onProblem: (message: string) => void): Watch {
  return watchReleases(join(root, channel), (message) => { onProblem(`Releases for ${channel}: ${message}`); });
}

/** A laptop gives up on a heartbeat after 20 seconds, and then sends no pictures that minute. */
const patienceMs = 2000;

/**
 * The newest release in a directory, looked at again whenever release.json changes, so a new version needs no restart.
 * Both servers use this, so neither can speak of a version whose file is missing or damaged. A bad release is reported
 * once and the last good one stays. Taking release.json away withdraws it. A disk that never answers holds nobody up:
 * after a moment they get the last good one, or null.
 */
function watchReleases(directory: string, onProblem: (message: string) => void): Watch {
  let good: Ready | null = null;
  let seen = '';
  let reported = '';
  let looking: Promise<Ready | null> | null = null;
  const report = (message: string): void => {
    if (message !== reported) onProblem(message);
    reported = message;
  };

  async function look(): Promise<Ready | null> {
    const path = join(directory, 'release.json');
    const info = await stat(path).catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (!info) {
      report('there is no release.json, so laptops are offered no version');
      seen = '';
      return (good = null);
    }
    const mark = `${info.ino} ${info.size} ${info.mtimeMs}`;
    if (mark === seen) {
      reported = '';
      return good;
    }
    try {
      const next = await load(directory, path);
      good = { ...next, before: good && { ...good, before: null } };
      seen = mark;
      reported = '';
    } catch (error) {
      report(`the new release was refused: ${error instanceof Error ? error.message : 'unknown'}`);
    }
    return good;
  }
  /** Shared until the look is over, however late, so a stuck one holds one thread and is waited for once. */
  function lookBriefly(): Promise<Ready | null> {
    let timer: NodeJS.Timeout;
    const tooLong = new Promise<Ready | null>((resolve) => {
      timer = setTimeout(() => {
        report('the disk is not answering, so the last good version stands');
        resolve(good);
      }, patienceMs);
    });
    return Promise.race([look().finally(() => { clearTimeout(timer); looking = null; }), tooLong]);
  }
  return () => (looking ??= lookBriefly());
}

async function load(directory: string, path: string): Promise<Omit<Ready, 'before'>> {
  let json: unknown;
  try { json = JSON.parse(await readFile(path, 'utf8')); } catch { throw new Error('release.json is not JSON, or is still being copied'); }
  const parsed = Release.safeParse(json);
  if (!parsed.success) throw new Error('release.json is not in the agreed form');
  const release = parsed.data;
  const crx = new Uint8Array(await readFile(join(directory, release.file)).catch(() => { throw new Error(`${release.file} cannot be read`); }));
  if (createHash('sha256').update(crx).digest('hex') !== release.sha256) throw new Error(`${release.file} does not match its sha256`);
  if (Buffer.from(crx.subarray(0, 4)).toString('latin1') !== 'Cr24' || crx[4] !== 3) throw new Error(`${release.file} is not a CRX3 file`);
  return { release, crx };
}
