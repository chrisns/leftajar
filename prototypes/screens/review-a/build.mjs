// Makes dist/index.html, one file that opens straight from disk. Run from screens/: node review-a/build.mjs
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const here = new URL('./', import.meta.url);
const { outputFiles } = await build({
  entryPoints: [new URL('src/index.ts', here).pathname], bundle: true, minify: true, format: 'iife', platform: 'browser', target: 'es2024',
  loader: { '.jpg': 'dataurl' }, write: false,
});
const [page, style] = await Promise.all(['src/page.html', 'src/style.css'].map((f) => readFile(new URL(f, here), 'utf8')));
const script = outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = page.replace('/*STYLE*/', () => style).replace('/*SCRIPT*/', () => script);
await mkdir(new URL('dist/', here), { recursive: true });
await writeFile(new URL('dist/index.html', here), html);
console.log(`dist/index.html ${Math.round(html.length / 1024)} KB`);
