// Usage: npm run typecheck                (everything)
//        npm run typecheck -- extension   (one package or more)
// Each package may have two settings files: tsconfig.json for what it ships, tsconfig.tools.json for its tests and scripts.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const { workspaces } = JSON.parse(readFileSync(root + 'package.json', 'utf8'));
const wanted = process.argv.slice(2);
const unknown = wanted.filter((name) => !workspaces.includes(name));
if (unknown.length > 0) throw new Error('No such package: ' + unknown.join(', '));

let failed = false;
for (const name of wanted.length > 0 ? wanted : workspaces) {
  for (const settings of ['tsconfig.json', 'tsconfig.tools.json']) {
    const path = `${root}${name}/${settings}`;
    if (!existsSync(path)) continue;
    const result = spawnSync(root + 'node_modules/.bin/tsc', ['-p', path], { encoding: 'utf8' });
    if (result.error) throw result.error;
    const empty = result.stdout.includes('error TS18003'); // no TypeScript files yet
    if (!empty) process.stdout.write(result.stdout + result.stderr);
    console.log(`${name}/${settings}: ${empty ? 'EMPTY, nothing checked' : result.status === 0 ? 'ok' : 'FAILED'}`);
    failed ||= !empty && result.status !== 0;
  }
}
process.exit(failed ? 1 : 0);
