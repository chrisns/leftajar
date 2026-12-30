// Puts the integration together, ready to copy into Home Assistant: npm run build -w @leftajar/home-assistant
// What it writes, dist/leftajar, goes in Home Assistant's custom_components folder.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { routes } from '@leftajar/contract';
import { build } from 'esbuild';
import { buildPages } from '../../parent/scripts/build.ts';

const here = import.meta.dirname + '/../';
const out = here + 'dist/leftajar/';
const server = out + 'server/';
rmSync(out, { recursive: true, force: true });
cpSync(here + 'leftajar', out, { recursive: true, filter: (path) => !path.endsWith('__pycache__') });
mkdirSync(server + 'pages', { recursive: true });

const src = here + '../server/src/';
// The same as "build" in server/package.json.
await build({
  entryPoints: { family: src + 'family-main.ts', updates: src + 'updates-main.ts', admin: src + 'admin.ts', reader: src + 'reader-main.ts' },
  bundle: true, platform: 'node', target: 'node22', format: 'esm', outdir: server, outExtension: { '.js': '.mjs' }, logLevel: 'warning',
});
// What the reader reads with: tesseract as WebAssembly, and its English. Used only if a parent turns reading on.
const at = (name: string): string => fileURLToPath(import.meta.resolve(name));
mkdirSync(server + 'tesseract');
for (const kind of ['js', 'wasm']) cpSync(at('tesseract.js-core/tesseract-core-simd-lstm.' + kind), `${server}tesseract/tesseract-core.${kind === 'js' ? 'cjs' : kind}`);
writeFileSync(server + 'tesseract/eng.traineddata', gunzipSync(readFileSync(at('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'))));
cpSync(at('tesseract.js-core/LICENSE'), server + 'tesseract/LICENSE');
cpSync(here + 'NOTICES.md', server + 'tesseract/NOTICES.md');
const pages = await buildPages();
for (const { file, body } of pages) writeFileSync(`${server}pages/${file}`, body);
writeFileSync(server + 'pages/pages.json', JSON.stringify(pages.map(({ body: _, ...rest }) => rest), null, 2) + '\n');
writeFileSync(server + 'calls.json', JSON.stringify(Object.keys(routes), null, 2) + '\n');
console.log('home-assistant/dist/leftajar is ready');
