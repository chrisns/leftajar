import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Files } from './zip.ts';

/** code is one number for exactly these files, so a yes can be given to them and to nothing else. diff gives every changed line. */
export type Agree = (what: string, change: { code: string; diff: () => string }) => Promise<boolean>;

/**
 * Writes the package about to be signed beside the one before it, says which files differ, and asks. The extension is
 * bundled but not squeezed, so a person can read the difference. It is the only look at what a bad tool might have added.
 * before is the last package, null if there has been none, or why it could not be read.
 */
export async function showChanges(before: Files | null | string, after: Files, agree: Agree): Promise<boolean> {
  const folder = mkdtempSync(join(tmpdir(), 'leftajar-changes-'));
  try {
    const [old, now] = [join(folder, 'before'), join(folder, 'now')];
    unpack(after, now);
    mkdirSync(old);
    const change = { code: codeOf(after), diff: () => diffOf(folder) };
    if (before === null || typeof before === 'string') {
      const why = before === null ? 'There has been no release yet, so there is nothing to compare this one with.' : `The last package could not be compared: ${before}`;
      return await agree(`${why}\nTo read it: ${now}`, change);
    }
    unpack(before, old);
    const lines = [...new Set([...before.keys(), ...after.keys()])].sort().flatMap((name) => {
      const [was, is] = [before.get(name), after.get(name)];
      if (!was || !is) return [`${name}: ${is ? 'NEW' : 'GONE'}`];
      return was.equals(is) ? [] : [`${name}: ${linesIn(join(old, name), join(now, name))}`];
    });
    return await agree(`Changed since the last release:\n${lines.map((line) => '  - ' + line).join('\n') || '  nothing'}\nTo read it, in another window: diff -ru ${old} ${now}`, change);
  } finally { rmSync(folder, { recursive: true }); }
}

/** Names and lengths go in too, so that no two packages give the same one. */
export function codeOf(files: Files): string {
  const all = createHash('sha256');
  for (const name of [...files.keys()].sort()) all.update(JSON.stringify([name, files.get(name)!.length])).update(files.get(name)!);
  return all.digest('hex').slice(0, 32);
}
function diffOf(folder: string): string {
  const { status, stdout, stderr } = spawnSync('diff', ['-ruN', '--text', 'before', 'now'], { cwd: folder, encoding: 'utf8', maxBuffer: 256_000_000 });
  if (status !== 0 && status !== 1) throw new Error(`The changes could not be written out: ${stderr}`);
  return stdout;
}
function unpack(files: Files, into: string): void {
  for (const [name, data] of files) {
    const path = join(into, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data);
  }
}
function linesIn(old: string, now: string): string {
  const { status, stdout } = spawnSync('diff', ['--text', old, now], { encoding: 'latin1', maxBuffer: 64_000_000 });
  if (status !== 1) return 'changed';
  const count = (mark: RegExp): number => stdout.match(mark)?.length ?? 0;
  return `lines added ${count(/^> /gm)}, taken out ${count(/^< /gm)}`;
}
