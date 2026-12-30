// Puts the integration together, ready to copy into Home Assistant: npm run build -w @leftajar/home-assistant
// What it writes, dist/leftajar, goes in Home Assistant's custom_components folder.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { routes } from '@leftajar/contract';
import { build } from 'esbuild';
import { buildPages } from '../../parent/scripts/build.ts';

const here = import.meta.dirname + '/../';
const out = here + 'dist/leftajar/';
const server = out + 'server/';
rmSync(out, { recursive: true, force: true });
cpSync(here + 'leftajar', out, { recursive: true, filter: (path) => !path.endsWith('__pycache__') });
mkdirSync(server + 'pages', { recursive: true });
// One number for both, the extension's, because a release changes only that one.
const read = (path: string): object => JSON.parse(readFileSync(here + path, 'utf8')) as object;
const { version } = read('../extension/package.json') as { version: string };
writeFileSync(out + 'manifest.json', JSON.stringify({ ...read('leftajar/manifest.json'), version }, null, 2) + '\n');

const src = here + '../server/src/';
// The same as "build" in server/package.json.
await build({
  entryPoints: { family: src + 'family-main.ts', updates: src + 'updates-main.ts', admin: src + 'admin.ts' },
  bundle: true, platform: 'node', target: 'node22', format: 'esm', outdir: server, outExtension: { '.js': '.mjs' }, logLevel: 'warning',
});
const pages = await buildPages();
for (const { file, body } of pages) writeFileSync(`${server}pages/${file}`, body);
writeFileSync(server + 'pages/pages.json', JSON.stringify(pages.map(({ body: _, ...rest }) => rest), null, 2) + '\n');
writeFileSync(server + 'calls.json', JSON.stringify(Object.keys(routes), null, 2) + '\n');
console.log('home-assistant/dist/leftajar is ready');
