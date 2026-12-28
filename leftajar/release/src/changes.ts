import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Files } from './zip.ts';

/**
 * Writes the package about to be signed beside the one before it, says which files differ, and asks. The extension is
 * bundled but not squeezed, so a person can read the difference. It is the only look at what a bad tool might have added.
 * before is the last package, null if there has been none, or why it could not be read.
 */
export async function showChanges(before: Files | null | string, after: Files, agree: (what: string) => Promise<boolean>): Promise<boolean> {
  const folder = mkdtempSync(join(tmpdir(), 'leftajar-changes-'));
  try {
    const [old, now] = [join(folder, 'before'), join(folder, 'now')];
    unpack(after, now);
    if (before === null || typeof before === 'string') {
      const why = before === null ? 'There has been no release yet, so there is nothing to compare this one with.' : `The last package could not be compared: ${before}`;
      return await agree(`${why}\nTo read it: ${now}`);
    }
    unpack(before, old);
    const lines = [...new Set([...before.keys(), ...after.keys()])].sort().flatMap((name) => {
      const [was, is] = [before.get(name), after.get(name)];
      if (!was || !is) return [`${name}: ${is ? 'NEW' : 'GONE'}`];
      return was.equals(is) ? [] : [`${name}: ${linesIn(join(old, name), join(now, name))}`];
    });
    return await agree(`Changed since the last release:\n${lines.map((line) => '  - ' + line).join('\n') || '  nothing'}\nTo read it, in another window: diff -ru ${old} ${now}`);
  } finally { rmSync(folder, { recursive: true }); }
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
