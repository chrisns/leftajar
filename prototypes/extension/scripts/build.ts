// Usage: node scripts/build.ts <engine package> [output directory]
// For example: node scripts/build.ts @prototype/engine-a
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync, crc32 } from 'node:zlib';
import { build } from 'esbuild';

const here = new URL('..', import.meta.url).pathname;

/** Each file is one self-contained script, so no page depends on a shared chunk or on being a module. */
export async function buildExtension(engine: string, out = join(here, 'dist')): Promise<string> {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'static'), out, { recursive: true });
  writeFileSync(join(out, 'icon.png'), icon(128));
  await build({
    absWorkingDir: here,
    entryPoints: ['background', 'content', 'popup', 'blocked'].map((name) => `src/${name}.ts`),
    outdir: out, bundle: true, format: 'iife', platform: 'browser', target: 'chrome140', logLevel: 'warning',
    plugins: [{
      name: 'engine',
      setup(b) { b.onResolve({ filter: /^#engine$/ }, () => b.resolve(engine, { resolveDir: here, kind: 'import-statement' })); },
    }],
  });
  return out;
}

/**
 * For browser checks only. chrome.idle reports whether anyone has touched the real computer lately, so without this the
 * result depends on who is sitting at it. Changes a built copy, never what is shipped.
 */
export function pretendSomeoneIsThere(built: string): void {
  const file = join(built, 'background.js');
  writeFileSync(file, "chrome.idle.queryState = async () => 'active';\n" + readFileSync(file, 'utf8'));
}

/** A plain leaf-green disc. Chrome will not show a notification without a real image. */
function icon(size: number): Buffer {
  const rows = Array.from({ length: size }, (_, y) => Buffer.from([0, ...Array.from({ length: size }, (_x, x) => {
    const inside = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) < size / 2 - 2;
    return inside ? [31, 111, 99, 255] : [0, 0, 0, 0];
  }).flat()]));
  const chunk = (type: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(8);
    out.writeUInt32BE(data.length, 0);
    out.writeUInt32BE(crc32(body), 4);
    return Buffer.concat([out.subarray(0, 4), body, out.subarray(4)]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]);
}

if (process.argv[1] === new URL(import.meta.url).pathname) { // import.meta.main needs a newer Node than the README asks for
  const [engine, out] = process.argv.slice(2);
  if (!engine) throw new Error('Name the engine to build in, for example @prototype/engine-a');
  console.log('Built with ' + engine + ' into ' + (await buildExtension(engine, out)));
}
