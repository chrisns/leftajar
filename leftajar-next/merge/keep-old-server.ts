// Bundles a real 0.1 server into one file, so that the tests of 0.2 can fill a database with it and then change over.
// node merge/keep-old-server.ts <0.1 directory with node_modules> <where to write it>
import { build } from 'esbuild';

export async function keepOldServer(from: string, outfile: string): Promise<void> {
  await build({
    stdin: { contents: "export { openFamily } from './server/src/family.ts';\nexport { openDatabase } from './server/src/db.ts';\n", resolveDir: from, loader: 'ts' },
    bundle: true, platform: 'node', target: 'node22', format: 'esm', outfile, minifySyntax: true, minifyWhitespace: true, legalComments: 'none', logLevel: 'warning', absWorkingDir: from,
    banner: { js: "// A real 0.1.0 server, built from its own source by merge/keep-old-server.ts. Only for the tests. Never edit it." },
  });
}
if (import.meta.main) await keepOldServer(process.argv[2]!, process.argv[3]!);
