// Everything that needs a browser, and a fresh install, after the checks: npm run prove
// Give some of them by name to run only those, or --list to see the names.
// --together runs them side by side, a few at a time: --at-once says how many. Without it, one at a time.
// --only quick, real or install runs that kind, and quick,real runs both. real: what is looked at is real minutes passing, or Chrome's own timer, so nothing can make it quicker.
// --share 2/3 runs the second of three shares that should take about as long as each other. GitHub runs each on a computer of its own.
// Every check is in one share of one kind, so nothing can be left out by forgetting to name it there.
// Leave this computer alone and unlocked. It carries on after a failure, so one run says all that is wrong.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { beginTests } from '@leftajar/release';
import { known, notRun, shareOf } from './known.ts';

const root = new URL('../../', import.meta.url).pathname;
const { values: { list, together, only, share, 'at-once': most }, positionals: wanted } = parseArgs({ allowPositionals: true, options: {
  list: { type: 'boolean' }, together: { type: 'boolean' }, only: { type: 'string' }, share: { type: 'string' }, 'at-once': { type: 'string', default: '6' },
} });
if (list) { console.log(known.map(({ script }) => script).join('\n')); process.exit(); }
// A Mac left alone would sleep, and a sleeping one pictures nothing. This ends when we do.
if (process.platform === 'darwin') spawn('caffeinate', ['-di', '-w', String(process.pid)], { stdio: 'ignore' }).unref();
if (share !== undefined) {
  const missing = notRun(readFileSync(root + '../.github/workflows/ci.yml', 'utf8'));
  if (missing.length > 0) throw new Error('ci.yml has no job for some or all of: ' + missing.join(', '));
}
const strange = wanted.filter((script) => !known.some((one) => one.script === script));
if (strange.length > 0) throw new Error('No such check: ' + strange.join(', '));
const kinds = only?.split(',') ?? ['quick', 'real', 'install'];
if (!kinds.every((kind) => ['quick', 'real', 'install'].includes(kind))) throw new Error('--only is quick, real or install, or some of them with commas between');
if (!(Number(most) >= 1)) throw new Error('--at-once is a number');
const scripts = wanted.length > 0 ? wanted : shareOf(known.filter(({ kind }) => kinds.includes(kind)), share ?? '1/1');

type Result = { ok: boolean; line: string };
/** Side by side, what each says is held until it ends, so that they do not mix. */
const run = (script: string): Promise<Result> => new Promise((done) => {
  if (!together) console.log('\n=== ' + script);
  const began = Date.now();
  const child = spawn(process.execPath, [root + script.split(' ')[0]!, ...script.split(' ').slice(1)], {
    cwd: root, stdio: together ? ['ignore', 'pipe', 'pipe'] : 'inherit', timeout: 20 * 60_000,
    // Unit tests run inside one of these. They must not take the computer from the ones where real minutes pass.
    env: together && scripts.length > 1 ? { ...process.env, VITEST_MAX_WORKERS: '2' } : process.env,
  });
  const said: Buffer[] = [];
  for (const stream of [child.stdout, child.stderr]) stream?.on('data', (part: Buffer) => said.push(part));
  let ended = false;
  const end = (ok: boolean, why = ''): void => {
    if (ended) return;
    ended = true;
    if (together) console.log(`\n=== ${script}\n${Buffer.concat(said).toString()}`);
    done({ ok, line: `${ok ? 'ok    ' : 'FAILED'}  ${String(Math.round((Date.now() - began) / 1000)).padStart(4)} s  ${script}${why}` });
  };
  child.on('error', (error) => { end(false, ': ' + error.message); });
  child.on('close', (status) => { end(status === 0); });
});
// All of them, unit tests too: fresh-install.ts runs those. So a pass is noted, and a release of this code need not test it again.
const noteThePass = known.every(({ script }) => scripts.includes(script)) ? beginTests(root) : null;
const results: Result[] = [];
if (together) {
  // Longest first. All at once would keep a busy computer so short of time that checks with a deadline fail.
  const waiting = [...scripts];
  await Promise.all(Array.from({ length: Number(most) }, async () => { for (let next = waiting.shift(); next !== undefined; next = waiting.shift()) results.push(await run(next)); }));
}
else for (const script of scripts) results.push(await run(script));
const passed = results.length > 0 && results.every(({ ok }) => ok);
console.log(['', ...results.map(({ line }) => line), passed ? 'Everything passed' : 'NOT READY'].join('\n'));
if (passed) noteThePass?.();
process.exitCode = passed ? 0 : 1;
