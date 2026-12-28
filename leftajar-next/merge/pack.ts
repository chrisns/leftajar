// Keeps one step of the merge: node merge/pack.ts <merged directory> 0.2|0.3     Writes <step>.tgz and <step>-files.txt.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { changes, filesIn, listOf, unpack } from './repeat.ts';

const [from, step] = [resolve(process.argv[2]!), process.argv[3]!];
const work = mkdtempSync(join(tmpdir(), 'leftajar-pack-'));
try {
  const list = join(work, 'list');
  writeFileSync(list, filesIn(from).join('\n') + '\n');
  execFileSync('tar', ['czf', join(import.meta.dirname, step + '.tgz'), '-C', from, '-T', list], { env: { ...process.env, COPYFILE_DISABLE: '1' } });
  const all = changes(unpack('0.1-as-copied', work), unpack(step, work));
  writeFileSync(join(import.meta.dirname, step + '-files.txt'), listOf(all, join(work, step)));
  console.log(step + ': ' + (['added', 'changed', 'deleted'] as const).map((how) => all.filter((c) => c.how === how).length + ' ' + how).join(', '));
} finally { rmSync(work, { recursive: true, force: true }); }
