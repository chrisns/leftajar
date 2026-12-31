// Puts the integration together, ready to copy into Home Assistant: npm run build -w @leftajar/home-assistant
// What it writes, dist/leftajar, goes in Home Assistant's custom_components folder.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { bodyLimit, routes, type RouteName } from '@leftajar/contract';
import { build } from 'esbuild';
import { icon } from '../../extension/scripts/icons.ts';
import { buildScript } from '../../parent/scripts/build.ts';

const here = import.meta.dirname + '/../';
const out = here + 'dist/leftajar/';
rmSync(out, { recursive: true, force: true });
cpSync(here + 'leftajar', out, { recursive: true, filter: (path) => !/__pycache__|\/\.claude/.test(path) });
for (const folder of ['server', 'page', 'brand']) mkdirSync(out + folder, { recursive: true });
writeFileSync(out + 'brand/icon.png', icon(256, 'on'));
writeFileSync(out + 'brand/icon@2x.png', icon(512, 'on'));
// One number for both, the extension's, because a release changes only that one.
const read = (path: string): object => JSON.parse(readFileSync(here + path, 'utf8')) as object;
const { version } = read('../extension/package.json') as { version: string };
writeFileSync(out + 'manifest.json', JSON.stringify({ ...read('leftajar/manifest.json'), version }, null, 2) + '\n');

const src = here + '../server/src/';
// The same as "build" in server/package.json.
await build({
  entryPoints: { family: src + 'family-main.ts', updates: src + 'updates-main.ts', admin: src + 'admin.ts' },
  bundle: true, platform: 'node', target: 'node22', format: 'esm', outdir: out + 'server', outExtension: { '.js': '.mjs' }, logLevel: 'warning',
});
const script = await buildScript();
const page = `leftajar-${createHash('sha256').update(script).digest('hex').slice(0, 12)}.js`;
writeFileSync(`${out}page/${page}`, script);
// See Made in page.py. A laptop's calls get a web address of their own. A parent's are only for whoever is signed in to Home Assistant.
const callsOf = (wanted: (caller: string) => boolean): string[] => (Object.keys(routes) as RouteName[]).filter((name) => wanted(routes[name].caller));
writeFileSync(out + 'made.json', JSON.stringify({ page, laptops: Object.fromEntries(callsOf((caller) => caller !== 'parent').map((name) => [name, bodyLimit(name)])), parents: callsOf((caller) => caller === 'parent') }, null, 2) + '\n');
console.log('home-assistant/dist/leftajar is ready');
