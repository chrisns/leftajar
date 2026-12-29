import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** A pass is good for the same code on the same Node, for this long. */
const goodFor = 12 * 60 * 60_000;

const versionIn = 'extension/package.json';

/**
 * One number for every file that git holds or would take under this directory, the packages installed, and Node. Any change gives
 * another, but for the extension's version: a release changes that and nothing else, after the tests.
 */
export function fingerprint(root: string): string {
  const { status, stdout } = spawnSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 64_000_000 });
  const files = (stdout ?? '').split('\0').filter((file) => file !== '' && existsSync(join(root, file))).sort();
  if (status !== 0 || files.length === 0) throw new Error(`git lists no files in ${root}, so nothing can say which code was tested`);
  const all = createHash('sha256').update(process.version);
  for (const file of [...files, 'node_modules/.package-lock.json']) {
    const path = join(root, file);
    const text = existsSync(path) ? readFileSync(path) : 'none';
    all.update(`\0${file}\0`).update(createHash('sha256').update(file === versionIn ? text.toString().replace(/("version":\s*")[^"]*"/, '$1"') : text).digest());
  }
  return all.digest('hex');
}

/** Where the pass is noted. git ignores it. */
export const noteIn = (root: string): string => join(root, 'release/tested.json');

/** Whether this very code has passed everything already. */
export function hasPassed(root: string, now = Date.now()): boolean {
  if (!existsSync(noteIn(root))) return false;
  let note: { code?: unknown; at?: unknown };
  try { note = JSON.parse(readFileSync(noteIn(root), 'utf8')) as typeof note; } catch { return false; }
  return typeof note.at === 'number' && now >= note.at && now - note.at < goodFor && note.code === fingerprint(root);
}

/** Call it before every test there is, and what it returns once they have all passed. It throws if a file changed meanwhile. */
export function beginTests(root: string): (now?: number) => void {
  const code = fingerprint(root);
  rmSync(noteIn(root), { force: true });
  return (now = Date.now()) => {
    if (fingerprint(root) !== code) throw new Error('A file changed while the tests ran, so they say nothing about the code as it is now');
    writeFileSync(noteIn(root), JSON.stringify({ code, at: now }) + '\n');
  };
}
