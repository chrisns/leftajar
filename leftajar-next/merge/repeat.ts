// Makes the merge again on a newer 0.1. It never touches the 0.1 it is given.
//   node merge/repeat.ts --from <0.1> --to <new directory> --step 0.2     (or 0.3, which holds 0.2 as well)
// For each file of the step's list it takes three copies: 0.1 as it was when the merge was made, 0.1 as it is now, and the merged one.
// Where 0.1 has not changed the merged file goes in whole. Where it has, both changes go in, or it stops with a list of clashes.
// Then: cd <new directory> && npm ci && npm run check
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const here = import.meta.dirname;
/** Never copied: what is built or installed, and what a release leaves behind or signs with. */
export const leftOut = (path: string): boolean => /(^|\/)(node_modules|dist|shots|\.git|staged|history|\.DS_Store)(\/|$)|\.(pem|crx|key|sqlite)$|(^|\/)deploy\/(addresses\.env|family\.env|household\.json|credentials\.json)$|^release\/(releases?|kept|history\.json|names\.txt)(\/|$)/.test(path);
export const filesIn = (root: string): string[] => readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => relative(root, join(e.parentPath, e.name))).filter((p) => !leftOut(p)).sort();
export function unpack(name: string, into: string): string {
  const to = join(into, name);
  mkdirSync(to, { recursive: true });
  execFileSync('tar', ['xzf', join(here, name + '.tgz'), '-C', to]);
  return to;
}
export type Change = { how: 'added' | 'changed' | 'deleted'; path: string };
export function changes(base: string, merged: string): Change[] {
  const [before, after] = [new Set(filesIn(base)), new Set(filesIn(merged))];
  return [...new Set([...before, ...after])].sort().flatMap((path): Change[] => {
    if (!before.has(path)) return [{ how: 'added', path }];
    if (!after.has(path)) return [{ how: 'deleted', path }];
    return readFileSync(join(base, path)).equals(readFileSync(join(merged, path))) ? [] : [{ how: 'changed', path }];
  });
}
export const listOf = (all: readonly Change[], merged: string): string => all.map(({ how, path }) =>
  `${how.padEnd(8)}${how === 'deleted' ? '-'.repeat(12) : createHash('sha256').update(readFileSync(join(merged, path))).digest('hex').slice(0, 12)}  ${path}\n`).join('');

/** Made by a program, so never merged by hand. */
const made = new Set(['server/test/stored/0.1.0-server.mjs']);

async function repeat(from: string, to: string, step: string): Promise<void> {
  if (existsSync(to)) throw new Error(to + ' is already there. Name a new directory.');
  if (!existsSync(join(from, 'contract/src/index.ts'))) throw new Error(from + ' is not a copy of 0.1');
  const work = mkdtempSync(join(tmpdir(), 'leftajar-repeat-'));
  try {
    const [base, merged] = [unpack('0.1-as-copied', work), unpack(step, work)];
    const all = changes(base, merged);
    if (readFileSync(join(here, step + '-files.txt'), 'utf8') !== listOf(all, merged)) throw new Error(step + '-files.txt does not match ' + step + '.tgz');
    for (const path of filesIn(from)) { mkdirSync(dirname(join(to, path)), { recursive: true }); cpSync(join(from, path), join(to, path)); }
    const clashes: string[] = [];
    let both = 0;
    for (const { how, path } of all) {
      const [was, now, next] = [join(base, path), join(to, path), join(merged, path)];
      const same = existsSync(now) && existsSync(was) && readFileSync(now).equals(readFileSync(was));
      if (how === 'deleted') { if (same || !existsSync(now)) rmSync(now, { force: true }); else clashes.push(path + ': deleted by the merge, changed in 0.1'); continue; }
      mkdirSync(dirname(now), { recursive: true });
      // The new 0.1's own lock file stays, and npm adds to it below.
      if (path === 'package-lock.json') { if (same) cpSync(next, now); continue; }
      if (made.has(path) || same) { cpSync(next, now); continue; }
      if (how === 'added') { if (existsSync(now) && !readFileSync(now).equals(readFileSync(next))) clashes.push(path + ': new in both'); else cpSync(next, now); continue; }
      if (!existsSync(now)) { clashes.push(path + ': changed by the merge, gone from 0.1'); continue; }
      const { status, stdout } = spawnSync('git', ['merge-file', '-p', '-L', '0.1 now', '-L', '0.1 as copied', '-L', step, now, was, next], { encoding: 'buffer', maxBuffer: 64_000_000 });
      if (status === null || status < 0 || status > 127) throw new Error('git merge-file failed on ' + path);
      writeFileSync(now, stdout);
      if (status > 0) clashes.push(path + ': ' + status + ' marked in the file'); else both += 1;
    }
    console.log(`${all.length} files in ${step}. ${both} had changed in 0.1 too, and took both changes.`);
    if (clashes.length > 0) { console.error(clashes.length + ' clash. Settle these by hand in ' + to + ':\n  ' + clashes.join('\n  ')); process.exitCode = 1; }
    // The 0.1 the tests change over from must be the one just given. It needs that one's node_modules, for zod.
    const { keepOldServer } = await import('./keep-old-server.ts');
    await keepOldServer(from, join(to, 'server/test/stored/0.1.0-server.mjs'));
    const lock = spawnSync('npm', ['install', '--package-lock-only', '--prefer-offline', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: to, encoding: 'utf8' });
    if (lock.status !== 0) { console.error('package-lock.json was not made again: ' + lock.stderr); process.exitCode = 1; }
  } finally { rmSync(work, { recursive: true, force: true }); }
}

if (import.meta.main) {
  const { from, to, step } = parseArgs({ options: { from: { type: 'string' }, to: { type: 'string' }, step: { type: 'string' } } }).values;
  if (!from || !to || !['0.2', '0.3'].includes(step ?? '')) throw new Error('node merge/repeat.ts --from <0.1> --to <new directory> --step 0.2|0.3');
  await repeat(resolve(from), resolve(to), step!);
}
