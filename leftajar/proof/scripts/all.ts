// Everything that needs a browser, after the checks: npm run prove
// Give some of them by name to run only those, or --list to see the names. GitHub runs each on a computer of its own.
// Real minutes pass, so leave this computer alone and unlocked. It carries on after a failure, so one run says all that is wrong.
import { spawn, spawnSync } from 'node:child_process';

const root = new URL('../../', import.meta.url).pathname;
// A Mac left alone would sleep, and a sleeping one pictures nothing. This ends when we do.
if (process.platform === 'darwin' && process.argv[2] !== '--list') spawn('caffeinate', ['-di', '-w', String(process.pid)], { stdio: 'ignore' }).unref();
/** One at a time: some of them write server/dist, parent/dist or parent/shots. prove.ts goes first because it must end before midnight. */
const known = ['proof/scripts/prove.ts', 'parent/test/browser.ts', 'parent/test/with-server.ts', 'extension/scripts/browser.ts --part clock', 'extension/scripts/browser.ts --part pages', 'extension/scripts/known-page.ts', 'extension/scripts/enforce-browser.ts', 'extension/scripts/mended-browser.ts', 'parent/test/control-browser.ts', 'parent/test/mended-browser.ts', 'proof/scripts/fresh-install.ts'];

if (process.argv[2] === '--list') { console.log(known.join('\n')); process.exit(); }
const wanted = process.argv.slice(2);
const strange = wanted.filter((script) => !known.includes(script));
if (strange.length > 0) throw new Error('No such check: ' + strange.join(', '));
const scripts = wanted.length > 0 ? wanted : known;

const results = scripts.map((script) => {
  console.log('\n=== ' + script);
  const began = Date.now();
  const { status } = spawnSync(process.execPath, [root + script.split(' ')[0]!, ...script.split(' ').slice(1)], { cwd: root, stdio: 'inherit', timeout: 20 * 60_000 });
  return { ok: status === 0, line: `${status === 0 ? 'ok    ' : 'FAILED'}  ${String(Math.round((Date.now() - began) / 1000)).padStart(4)} s  ${script}` };
});
const passed = results.every(({ ok }) => ok);
console.log(['', ...results.map(({ line }) => line), passed ? 'Everything passed' : 'NOT READY'].join('\n'));
process.exitCode = passed ? 0 : 1;
