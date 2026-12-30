// Everything that needs a browser, after the checks: npm run prove
// Give some of them by name to run only those, or --list to see the names. GitHub runs each on a computer of its own.
// --together runs them side by side, five at a time, which takes little longer than the slowest. Most of the time is real minutes passing. Without it, one at a time.
// Real minutes pass, so leave this computer alone and unlocked. It carries on after a failure, so one run says all that is wrong.
import { spawn } from 'node:child_process';
import { beginTests } from '@leftajar/release';

const root = new URL('../../', import.meta.url).pathname;
// A Mac left alone would sleep, and a sleeping one pictures nothing. This ends when we do.
if (process.platform === 'darwin' && process.argv[2] !== '--list') spawn('caffeinate', ['-di', '-w', String(process.pid)], { stdio: 'ignore' }).unref();
/** Only prove.ts writes server/dist and parent/dist, and the two in parent/ write different shots, so they can run together. */
const known = ['proof/scripts/prove.ts', 'parent/test/browser.ts', 'parent/test/with-server.ts', 'extension/scripts/browser.ts --part clock', 'extension/scripts/browser.ts --part pages', 'extension/scripts/browser.ts --part offline', 'extension/scripts/browser.ts --part boxes', 'extension/scripts/known-page.ts', 'extension/scripts/enforce-browser.ts', 'extension/scripts/codes-browser.ts', 'extension/scripts/mended-browser.ts', 'extension/scripts/resist-browser.ts', 'parent/test/control-browser.ts', 'parent/test/mended-browser.ts', 'proof/scripts/fresh-install.ts'];

if (process.argv[2] === '--list') { console.log(known.join('\n')); process.exit(); }
const together = process.argv.includes('--together');
const wanted = process.argv.slice(2).filter((word) => word !== '--together');
const strange = wanted.filter((script) => !known.includes(script));
if (strange.length > 0) throw new Error('No such check: ' + strange.join(', '));
const scripts = wanted.length > 0 ? wanted : known;

type Result = { ok: boolean; line: string };
/** Side by side, what each says is held until it ends, so that they do not mix. */
const run = (script: string): Promise<Result> => new Promise((done) => {
  if (!together) console.log('\n=== ' + script);
  const began = Date.now();
  const child = spawn(process.execPath, [root + script.split(' ')[0]!, ...script.split(' ').slice(1)], {
    cwd: root, stdio: together ? ['ignore', 'pipe', 'pipe'] : 'inherit', timeout: 20 * 60_000,
    // Unit tests run inside one of these. They must not take the computer from the ones where real minutes pass.
    env: together ? { ...process.env, VITEST_MAX_WORKERS: '2' } : process.env,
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
const noteThePass = wanted.length === 0 ? beginTests(root) : null;
const results: Result[] = [];
if (together) {
  // Five at a time, longest first. All fourteen at once kept a busy Mac so short of time that checks with a deadline failed, and took no less long.
  const longest = ['browser.ts --part pages', 'enforce', 'scripts/prove', 'fresh', '--part clock', '--part offline', 'extension/scripts/mended'];
  const place = (script: string): number => (longest.findIndex((part) => script.includes(part)) + longest.length + 1) % (longest.length + 1);
  const waiting = [...scripts].sort((a, b) => place(a) - place(b));
  await Promise.all(Array.from({ length: 5 }, async () => { for (let next = waiting.shift(); next !== undefined; next = waiting.shift()) results.push(await run(next)); }));
}
else for (const script of scripts) results.push(await run(script));
const passed = results.every(({ ok }) => ok);
console.log(['', ...results.map(({ line }) => line), passed ? 'Everything passed' : 'NOT READY'].join('\n'));
if (passed) noteThePass?.();
process.exitCode = passed ? 0 : 1;
