// The parents' page as one file for Home Assistant, which home-assistant/scripts/build.ts puts in its place.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

const src = import.meta.dirname + '/../src/';

/** `entry` is another one only for the tests and the practice page. */
export async function buildScript(entry = src + 'element.ts'): Promise<string> {
  const bundle = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2022', loader: { '.css': 'text' }, write: false, logLevel: 'warning' });
  return bundle.outputFiles[0]!.text.trim();
}

export type BuiltPage = { path: string; headers: Record<string, string>; body: string };
/** The child's page is the extension's, and so are its real headers. This is it by itself, for the tests and the practice page. */
export async function buildPage(entry: string, path: string, title: string): Promise<BuiltPage> {
  const parts: Record<string, string> = { title, script: (await buildScript(entry)).replaceAll('</script', '<\\/script'), style: readFileSync(src + 'style.css', 'utf8') };
  const hash = createHash('sha256').update(parts.script!).digest('base64');
  return {
    path, headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': `default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src blob: data:; connect-src 'self'` },
    body: readFileSync(src + 'page.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, name: string) => parts[name]!),
  };
}
