// Usage: node scripts/build.ts [--out directory]     0.1's extension with ours beside it, to load by hand. Never for release.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { helpSites } from '@leftajar-next/contract';
import { build } from 'esbuild';
import { buildExtension } from '../../../leftajar/extension/scripts/build.ts';

const here = new URL('..', import.meta.url).pathname;
type Manifest = { permissions: string[]; content_scripts?: object[] } & Record<string, unknown>;
const read = (path: string): Manifest => JSON.parse(readFileSync(path, 'utf8')) as Manifest;

/** before: put at the top of the worker. Only scripts/browser.ts uses it, to say whether somebody is at the laptop. */
export async function buildJoined(out: string, before = ''): Promise<void> {
  const { minimumChrome } = await buildExtension({ out, updateUrl: null });
  const [old, more] = [read(join(out, 'manifest.json')), read(join(here, 'static/manifest-additions.json'))];
  // A help page never carries a script of ours, not even an idle one.
  const scripts = more.content_scripts!.map((s) => ({ ...s, exclude_matches: helpSites.map((domain) => `*://*.${domain}/*`) }));
  writeFileSync(join(out, 'manifest.json'), JSON.stringify({ ...old, ...more, content_scripts: scripts, permissions: [...old.permissions, ...more.permissions] }, null, 2));
  cpSync(join(here, 'static/not-open.html'), join(out, 'not-open.html'));
  await build({
    absWorkingDir: here, entryPoints: { worker: 'src/joined.ts', page: 'src/page/main.ts', mark: 'src/page/mark.ts', 'our-page': 'src/our-page.ts' },
    outdir: out, bundle: true, format: 'iife', platform: 'browser', target: 'chrome' + minimumChrome, charset: 'utf8', legalComments: 'none', logLevel: 'warning',
    allowOverwrite: true,
  });
  if (before) writeFileSync(join(out, 'worker.js'), before + '\n' + readFileSync(join(out, 'worker.js'), 'utf8'));
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const out = resolve(parseArgs({ options: { out: { type: 'string' } } }).values.out ?? join(here, 'dist'));
  await buildJoined(out);
  console.log('Built into ' + out);
}
