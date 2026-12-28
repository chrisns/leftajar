// Everything, in order, on the assembled system: npm run app (from prototypes/), or node app/scripts/all.ts.
//   --quick        no browser checks
//   --rivals       also the engines and parent pages that were not chosen
// Ends with a table. Exits 1 if anything failed. A step that did not run is listed as skipped, never as passed.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { quick: { type: 'boolean', default: false }, rivals: { type: 'boolean', default: false } } });
const root = new URL('../..', import.meta.url).pathname;
const engine = new URL('../src/engine/index.ts', import.meta.url).pathname;
const work = mkdtempSync(join(tmpdir(), 'leftajar-all-'));
const parts = ['contract', 'extension', 'server', 'sim', 'app'];
const rivals = ['engine-a', 'engine-b', 'engine-c', 'parent-a', 'parent-b', 'parent-c'];
const node = process.execPath;
const vitest = [node, 'node_modules/vitest/vitest.mjs', 'run'];

type Step = { name: string; run: string[]; env?: Record<string, string>; skip?: string | false };
const inBrowser = values.quick && 'asked for --quick';
const steps: Step[] = [
  { name: 'Types', run: [node, 'scripts/typecheck.mjs', ...parts, ...(values.rivals ? rivals : [])] },
  { name: 'Tests, with the story and simulator end to end', run: [...vitest, ...parts.map((p) => p + '/')] },
  { name: 'Extension tests again, over the chosen engine', run: [...vitest, 'extension/'], env: { ENGINE: engine } },
  { name: 'Tests of what was not chosen', run: [...vitest, ...rivals.map((r) => r + '/')], skip: !values.rivals && 'add --rivals' },
  { name: 'Simulator through the real server and extension worker', run: [node, 'app/scripts/simulate.ts'] },
  { name: 'Build the extension', run: [node, 'extension/scripts/build.ts', engine, join(work, 'extension')] },
  { name: 'Build the practice page', run: [node, 'app/scripts/build-parent.ts'] },
  { name: 'Extension in Chromium', run: [node, 'extension/scripts/browser.ts', engine], skip: inBrowser },
  { name: 'Parent page in Chromium', run: [node, 'app/test/parent/browser.ts'], skip: inBrowser },
  { name: 'The served page in Chromium, when things go wrong', run: [node, 'app/test/e2e/page.ts'], skip: inBrowser },
  { name: 'The whole system in Chromium', run: [node, 'app/test/e2e/browser.ts'], skip: inBrowser },
];

const results: string[] = [];
let failed = false;
try {
  for (const { name, run, env, skip } of steps) {
    if (skip) { results.push(`skipped  ${name} (${skip})`); continue; }
    console.log('\n=== ' + name);
    const began = performance.now();
    const { status, error } = spawnSync(run[0]!, run.slice(1), { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } });
    if (error) console.error(error);
    const ok = status === 0;
    failed ||= !ok;
    results.push(`${ok ? 'passed ' : 'FAILED '}  ${name} (${Math.round((performance.now() - began) / 1000)} s)`);
  }
} finally { rmSync(work, { recursive: true, force: true }); }
console.log('\n=== Result\n' + results.join('\n'));
console.log('\nNot covered by any of this: a Chromebook, a managed account, a listening port, passkeys, notices to parents.');
process.exit(failed ? 1 : 0);
