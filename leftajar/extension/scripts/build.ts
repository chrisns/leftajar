// Usage: node scripts/build.ts [--out directory] [--update-url address]
// The release package calls buildExtension() instead, with an update address. Without one Chrome never looks for updates.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { helpSites, Version } from '@leftajar/contract';
import { build } from 'esbuild';
import { icon } from './icons.ts';
import { putVlc } from './vlc.ts';

const here = new URL('..', import.meta.url).pathname;
export type Options = {
  out: string;
  /** Goes in the manifest as it is, and the package is public: never our server's address. null for a copy loaded by hand. */
  updateUrl: string | null;
  /** Only for tests of moving between versions. Otherwise it comes from package.json. */
  version?: string;
};
export type Built = { directory: string; version: string; minimumChrome: string };

export async function buildExtension({ out, updateUrl, version: asked }: Options): Promise<Built> {
  const version = Version.parse(asked ?? (JSON.parse(readFileSync(join(here, 'package.json'), 'utf8')) as { version: unknown }).version);
  // Emptied first, so only ever a directory of ours.
  if (existsSync(out) && !existsSync(join(out, 'manifest.json'))) throw new Error(out + ' exists and is not an earlier build. Not touching it.');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'icons'), { recursive: true });
  cpSync(join(here, 'static'), out, { recursive: true });
  cpSync(fileURLToPath(import.meta.resolve('@leftajar/parent/style.css')), join(out, 'day.css'));
  const { minimum_chrome_version: minimumChrome, content_scripts: scripts, ...rest } = JSON.parse(readFileSync(join(here, 'static/manifest.json'), 'utf8')) as { minimum_chrome_version: string; content_scripts: object[] };
  // A help page never carries a script of ours, not even an idle one.
  const content_scripts = scripts.map((s) => ({ ...s, exclude_matches: helpSites.map((domain) => `*://*.${domain}/*`) }));
  const manifest = { ...rest, content_scripts, version, minimum_chrome_version: minimumChrome, ...(updateUrl === null ? {} : { update_url: new URL(updateUrl).href }) };
  writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
  for (const size of [16, 32]) writeFileSync(join(out, `icons/off-${size}.png`), icon(size, 'off'));
  for (const size of [16, 32, 48, 128]) writeFileSync(join(out, `icons/on-${size}.png`), icon(size, 'on'));
  await build({
    absWorkingDir: here, entryPoints: {
      worker: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts', 'no-calls': 'src/no-calls.ts', film: 'src/film.ts',
      page: 'src/enforce/page/main.ts', mark: 'src/enforce/page/mark.ts', whole: 'src/enforce/page/whole.ts', 'our-page': 'src/enforce/our-page.ts',
    },
    outdir: out, bundle: true, format: 'iife', platform: 'browser', target: 'chrome' + minimumChrome, charset: 'utf8', legalComments: 'none', logLevel: 'warning',
  });
  await putVlc(out);
  return { directory: out, version, minimumChrome };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { values } = parseArgs({ options: { out: { type: 'string' }, 'update-url': { type: 'string' } } });
  const built = await buildExtension({ out: resolve(values.out ?? join(here, 'dist')), updateUrl: values['update-url'] ?? null });
  console.log(`Built ${built.version} into ${built.directory}` + (values['update-url'] ? '' : '. It has no update address, so it will not update itself.'));
}
