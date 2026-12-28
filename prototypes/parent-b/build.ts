// Makes one self-contained page: node parent-b/build.ts, then open parent-b/dist/index.html.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const here = import.meta.dirname;
const bundle = await build({ entryPoints: [here + '/src/demo.ts'], bundle: true, minify: true, format: 'iife', platform: 'browser', target: 'es2022', write: false });
const script = bundle.outputFiles[0]!.text.trim().replaceAll('</script', '<\\/script');
const parts: Record<string, string> = {
  script, style: readFileSync(here + '/src/style.css', 'utf8'),
  hash: 'sha256-' + createHash('sha256').update(script).digest('base64'),
};
const page = readFileSync(here + '/src/page.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, name: string) => parts[name]!);
mkdirSync(here + '/dist', { recursive: true });
writeFileSync(here + '/dist/index.html', page);
console.log('dist/index.html, ' + Math.round(page.length / 1024) + ' KB');
