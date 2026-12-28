// Proves the installed Playwright can drive the cached Chromium with an extension, using no port and no download,
// and that the bundled contract runs under an extension's content security policy.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const work = mkdtempSync(join(tmpdir(), 'leftajar-browser-'));
const extension = join(work, 'extension');
mkdirSync(extension);
writeFileSync(join(extension, 'manifest.json'), JSON.stringify({
  manifest_version: 3, name: 'Browser check', version: '1', background: { service_worker: 'worker.js' }, permissions: ['tabs'],
}));
const bundle = await build({
  stdin: {
    contents: `import { exampleHousehold, Policy } from '@prototype/contract';
      globalThis.answer = Policy.parse(JSON.parse(JSON.stringify(exampleHousehold.policies[0]))).childName;`,
    resolveDir: new URL('../sim', import.meta.url).pathname,
  },
  bundle: true, minify: true, format: 'iife', platform: 'browser', target: 'chrome140', outfile: join(extension, 'worker.js'), metafile: true,
});

let context;
try {
  context = await chromium.launchPersistentContext(join(work, 'profile'), {
    channel: 'chromium', headless: true,
    args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension],
  });
  await context.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '<title>served in process</title>' }));
  const page = await context.newPage();
  await page.goto('https://page.example/');
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 10_000 });
  const seen = await worker.evaluate(async () => ({ answer: globalThis.answer, titles: (await chrome.tabs.query({})).map((t) => t.title) }));
  if (seen.answer !== 'Juniper' || !seen.titles.includes('served in process')) throw new Error('Unexpected: ' + JSON.stringify(seen));
  console.log('ok: Chromium ' + context.browser()?.version() + ', contract parsed in an extension worker ('
    + Math.round(Object.values(bundle.metafile.outputs)[0].bytes / 1024) + ' KB minified), page served by route()');
} finally {
  await context?.close();
  rmSync(work, { recursive: true, force: true });
}
