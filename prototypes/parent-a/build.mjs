// Writes dist/: index.html, app.js and app.css. Open dist/index.html directly, no server needed.
import { copyFileSync, mkdirSync } from 'node:fs';
import { build } from 'esbuild';

const here = (path) => new URL(path, import.meta.url).pathname;
const target = ['chrome125', 'safari17.5', 'firefox125'];
mkdirSync(here('dist'), { recursive: true });
await build({ entryPoints: { app: here('src/demo/main.ts') }, outdir: here('dist'), bundle: true, minify: true, format: 'iife', platform: 'browser', target, logLevel: 'info' });
await build({ entryPoints: { app: here('src/style.css') }, outdir: here('dist'), minify: true, target, logLevel: 'info' });
copyFileSync(here('index.html'), here('dist/index.html'));
