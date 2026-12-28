// Usage: node capture/build.ts [output folder]     default: capture/dist
import { cp, mkdir, rm } from 'node:fs/promises';
import { build } from 'esbuild';

const here = new URL('./', import.meta.url).pathname;
/** `testSettings` stands in for Chrome policy, which cannot be set for one test browser. `firstLine` runs first. A real build passes neither. */
export async function buildExtension(out: string, testSettings: unknown = null, firstLine = ''): Promise<string> {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(here + 'static', out, { recursive: true });
  await build({
    entryPoints: { background: here + 'src/background.ts', waiting: here + 'src/waiting.ts' }, outdir: out,
    bundle: true, format: 'esm', target: 'chrome140', logLevel: 'warning', define: { TEST_SETTINGS: JSON.stringify(testSettings) },
    banner: { js: firstLine },
  });
  return out;
}
if (import.meta.main) console.log('Built ' + await buildExtension(process.argv[2] ?? here + 'dist'));
