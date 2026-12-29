import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** A pass is good for the same code on the same Node, for this long. */
const goodFor = 12 * 60 * 60_000;

/** One number for every file that git holds or would take under this directory, the packages installed, and Node. Any change gives another. */
export function fingerprint(root: string): string {
  const { status, stdout } = spawnSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8', maxBuffer: 64_000_000 });
  const files = (stdout ?? '').split('\0').filter((file) => file !== '' && existsSync(join(root, file))).sort();
  if (status !== 0 || files.length === 0) throw new Error(`git lists no files in ${root}, so nothing can say which code was tested`);
  const all = createHash('sha256').update(process.version);
  for (const file of [...files, 'node_modules/.package-lock.json']) {
    const path = join(root, file);
    all.update(`\0${file}\0`).update(existsSync(path) ? createHash('sha256').update(readFileSync(path)).digest() : 'none');
  }
  return all.digest('hex');
}

/**
 * Runs the tests, and notes in `note` which code passed. With `again`, code that passed already is not tested a second time:
 * that is for the second half of a release with nobody at the keyboard, which signs what the first half tested.
 */
export function testOnce(root: string, note: string, test: () => void, again: boolean, now = Date.now()): 'tested' | 'passed before' {
  const code = fingerprint(root);
  if (again && existsSync(note)) {
    const passed = JSON.parse(readFileSync(note, 'utf8')) as { code?: string; at?: number };
    if (passed.code === code && typeof passed.at === 'number' && now >= passed.at && now - passed.at < goodFor) return 'passed before';
  }
  rmSync(note, { force: true });
  test();
  if (fingerprint(root) !== code) throw new Error('A file changed while the tests ran, so they say nothing about the code as it is now');
  writeFileSync(note, JSON.stringify({ code, at: now }) + '\n');
  return 'tested';
}
