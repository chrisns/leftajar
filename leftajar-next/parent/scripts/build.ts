// Writes the parent's page, and the list of pages for the server: node parent/scripts/build.ts
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const src = import.meta.dirname + '/../src/';
/** 0.1's page and style, with ours after. One of each once merged. */
const first = import.meta.dirname + '/../../../leftajar/parent/src/';
export type BuiltPage = { path: string; file: string; headers: Record<string, string>; body: string };

/** One whole page, with its script and style inside. The script runs only because its hash is in the header. */
export async function buildPage(entry: string, path: string, file: string, title: string): Promise<BuiltPage> {
  const bundle = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2022', write: false });
  const parts: Record<string, string> = { title, script: bundle.outputFiles[0]!.text.trim().replaceAll('</script', '<\\/script'), style: readFileSync(first + 'style.css', 'utf8') + readFileSync(src + 'control.css', 'utf8') };
  const hash = createHash('sha256').update(parts.script!).digest('base64');
  return {
    path, file,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': `default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src blob: data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      'cache-control': 'no-cache', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff',
    },
    body: readFileSync(first + 'page.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, name: string) => parts[name]!),
  };
}
export const buildPages = (): Promise<BuiltPage[]> => Promise.all([
  buildPage(src + 'entry-parent.ts', '/', 'parent.html', 'Leftajar'),
]);

if (process.argv[1] === import.meta.filename) {
  const dist = import.meta.dirname + '/../dist/';
  mkdirSync(dist, { recursive: true });
  const pages = await buildPages();
  for (const { file, body } of pages) { writeFileSync(dist + file, body); console.log(`parent/dist/${file}, ${Math.round(body.length / 1024)} KB`); }
  writeFileSync(dist + 'pages.json', JSON.stringify(pages.map(({ body: _, ...rest }) => rest), null, 2) + '\n');
}
