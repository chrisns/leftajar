import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, type BuildOptions, type Plugin } from 'esbuild';

/**
 * Puts VLC's engine in the package, for static/vlc.html. What it does is not changed, only how its scripts are put together: behind the
 * wall Chrome starts a worker only from a plain script, and these are published as modules. The engine itself is ours, built from VLC's
 * source: see vlc-engine/README.md. The scripts round it are from the npm package, whose own engine is left out. release/src/vlc-parts.ts
 * holds the hash of all that comes out here.
 */
export async function putVlc(out: string): Promise<void> {
  const from = join(fileURLToPath(import.meta.resolve('libvlc-wasm')), '../..');
  const own = join(import.meta.dirname, '../vlc-engine');
  const to = join(out, 'vlc');
  mkdirSync(to, { recursive: true });
  const cut = (text: string, old: string, now: string): string => {
    if (text.split(old).length !== 2) throw new Error('VLC\'s scripts are not the ones this was written for: ' + old.slice(0, 60));
    return text.replace(old, () => now);
  };
  // Only for Node, and it waits at the top, which a plain script may not.
  const engine = cut(readFileSync(join(own, 'libvlc.js'), 'utf8'), 'if(isNode)isPthread=(await import("node:worker_threads")).workerData==="em-pthread";', '');
  const plain: Plugin = { name: 'plain', setup: (b) => { b.onLoad({ filter: /[\\/]wasm[\\/]libvlc\.js$/ }, () => ({ contents: engine })); } };
  // Nothing is ever fetched from here: every address is given to it.
  const shared: BuildOptions = { absWorkingDir: from, bundle: true, format: 'iife', charset: 'utf8', legalComments: 'none', logLevel: 'warning', external: ['node:*'], plugins: [plain], define: { 'import.meta.url': '"https://engine.invalid/src/index.js"' } };
  // Its threads are the engine's script once more, as plain scripts.
  const threads = 'const LeftajarWorker = Worker; globalThis.Worker = class extends LeftajarWorker { constructor(_, how) { super(self.leftajarEngine, { name: how?.name }); } };';
  await build({ ...shared, entryPoints: [join(from, 'src/element.js')], globalName: 'leftajarVlc', outfile: join(to, 'page.js') });
  await build({ ...shared, entryPoints: [join(from, 'src/worker.js')], banner: { js: threads }, outfile: join(to, 'worker.js') });
  await build({ ...shared, entryPoints: [join(from, 'wasm/libvlc.js')], outfile: join(to, 'engine.js') });
  // It asks for its worker as a module, and there is no saying otherwise.
  const page = readFileSync(join(to, 'page.js'), 'utf8');
  writeFileSync(join(to, 'page.js'), cut(page, 'new Worker(this.opts.workerUrl, { type: "module" })', 'new Worker(this.opts.workerUrl)'));
  for (const [name, as] of [['src/audio-worklet.js', 'worklet.js'], ['fonts/NotoSans-Regular.ttf', 'NotoSans-Regular.ttf'], ['fonts/OFL.txt', 'OFL.txt'], ['LICENSE', 'LICENSE'], ['COPYING', 'COPYING']] as const) cpSync(join(from, name), join(to, as));
  for (const name of ['libvlc.wasm', 'VLC_COMMIT', 'SOURCE.txt']) cpSync(join(own, name), join(to, name));
}
