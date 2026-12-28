// Checks each directory on its own, so one half-written prototype does not hide another's result.
// Usage: npm run typecheck            (all)
//        npm run typecheck -- engine-a (one or more)
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const { workspaces } = JSON.parse(readFileSync(root + 'package.json', 'utf8'));
const wanted = process.argv.slice(2);
const unknown = wanted.filter((dir) => !workspaces.includes(dir));
if (unknown.length > 0) throw new Error('No such directory: ' + unknown.join(', '));

const hasTypeScript = (dir) =>
  readdirSync(root + dir, { recursive: true }).some((f) => /(?<!\.d)\.tsx?$/.test(f) && !f.includes('node_modules'));

let failed = false;
for (const dir of wanted.length > 0 ? wanted : workspaces) {
  if (!hasTypeScript(dir)) { console.log(dir + ': EMPTY, nothing checked'); continue; }
  const result = spawnSync(root + 'node_modules/.bin/tsc', ['-p', root + dir], { stdio: 'inherit' });
  if (result.error) throw result.error;
  console.log(dir + ': ' + (result.status === 0 ? 'ok' : 'FAILED'));
  failed ||= result.status !== 0;
}
process.exit(failed ? 1 : 0);
