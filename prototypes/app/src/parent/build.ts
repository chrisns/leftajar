import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

/** One self-contained page. live talks to the server it came from. demo is a pretend household and may talk to nobody. */
export async function buildParentPage(which: 'live' | 'demo'): Promise<string> {
  const here = import.meta.dirname;
  const bundle = await build({ entryPoints: [`${here}/${which}.ts`], bundle: true, minify: true, format: 'iife', platform: 'browser', target: 'es2022', write: false });
  const script = bundle.outputFiles[0]!.text.trim().replaceAll('</script', '<\\/script');
  const parts: Record<string, string> = {
    script, style: readFileSync(here + '/style.css', 'utf8'), connect: which === 'live' ? "'self'" : "'none'",
    hash: 'sha256-' + createHash('sha256').update(script).digest('base64'),
  };
  return readFileSync(here + '/page.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, name: string) => parts[name]!);
}
