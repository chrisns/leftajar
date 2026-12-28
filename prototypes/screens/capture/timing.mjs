// Runs the probe in the cached Chromium with no debugger attached. Usage: node timing.mjs <minutes> <output.json> [plain]
// Do not run measure.mjs at the same time: its copy of the probe would report here too.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [minutes = '11', out = 'timing.json', mode = 'both'] = process.argv.slice(2);
const rows = [];
const server = createServer((request, response) => {
  if (request.url === '/log' && request.method === 'GET') { response.end(mode); return; }
  if (request.method !== 'POST') { response.setHeader('content-type', 'text/html'); response.end('<title>Page</title><h1>A quiet page</h1>'); return; }
  let body = '';
  request.on('data', (part) => { body += part; });
  request.on('end', () => { rows.push(JSON.parse(body)); response.end('ok'); });
});
await new Promise((done) => server.listen(8791, '127.0.0.1', done));
const work = mkdtempSync(join(tmpdir(), 'leftajar-timing-'));
const probe = new URL('./probe', import.meta.url).pathname;
const browser = spawn(chromium.executablePath(), ['--headless=new', '--no-first-run', '--user-data-dir=' + work, '--window-size=1366,768',
  '--disable-extensions-except=' + probe, '--load-extension=' + probe, 'http://127.0.0.1:8791/'], { stdio: 'ignore' });
await new Promise((done) => setTimeout(done, Number(minutes) * 60_000));
browser.kill();
server.close();
server.closeAllConnections();
writeFileSync(out, JSON.stringify(rows, null, 1));
await new Promise((done) => setTimeout(done, 1500));
rmSync(work, { recursive: true, force: true, maxRetries: 5 });
for (const rule of ['plain', 'prototype']) {
  const taken = rows.filter((r) => r.rule === rule && !r.skipped);
  console.log(rule, 'pictures', taken.length, 'gaps in seconds', taken.slice(1).map((r, i) => ((r.at - taken[i].at) / 1000).toFixed(1)).join(' '),
    'worker starts', new Set(rows.filter((r) => r.rule === rule).map((r) => r.boot)).size, 'latest alarm ms', Math.max(0, ...taken.map((r) => r.late)), 'errors', taken.filter((r) => r.error).length);
}
