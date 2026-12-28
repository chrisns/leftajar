// Usage: npm run check            every folder
//        npm run check -- store   one or more, so a half-written folder elsewhere does not fail the run
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const root = new URL('.', import.meta.url).pathname;
const folders = ['contract', 'fixtures', 'capture', 'store', 'find', 'review-a', 'review-b', 'app'];
const wanted = process.argv.slice(2);
const unknown = wanted.filter((dir) => !folders.includes(dir));
if (unknown.length > 0) throw new Error('No such folder: ' + unknown.join(', '));

let failed = false;
const run = (label, command, args) => {
  const { status, error } = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (error) throw error;
  console.log(label + ': ' + (status === 0 ? 'ok' : 'FAILED'));
  failed ||= status !== 0;
};
const files = (dir) => readdirSync(root + dir, { recursive: true }).filter((f) => f.endsWith('.ts'));

run('dependencies', process.execPath, ['check-deps.mjs']);
const tested = [];
for (const dir of wanted.length > 0 ? wanted : folders) {
  if (files(dir).length === 0) { console.log(dir + ': EMPTY, nothing checked'); continue; }
  run(dir + ' types', 'node_modules/.bin/tsc', ['-p', dir]);
  if (files(dir).some((f) => f.endsWith('.test.ts'))) tested.push(dir + '/');
  else console.log(dir + ': NO TESTS');
}
if (tested.length > 0) run('tests in ' + tested.join(' '), 'node_modules/.bin/vitest', ['run', ...tested]);
process.exit(failed ? 1 : 0);
