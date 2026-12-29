// Bundles the server of a released version into one file, so that the tests of the next can fill a database with it and then change over.
// node server/test/keep-old-server.ts <that version's directory, with its node_modules> server/test/stored/<version>-server.mjs
import { build } from 'esbuild';

const [from, outfile] = process.argv.slice(2);
if (!from || !outfile) throw new Error('Say where that version is, and where to write it');
await build({
  stdin: { contents: "export { openFamily } from './server/src/family.ts';\nexport { openDatabase } from './server/src/db.ts';\n", resolveDir: from, loader: 'ts' },
  bundle: true, platform: 'node', target: 'node22', format: 'esm', outfile, minifySyntax: true, minifyWhitespace: true, legalComments: 'none', logLevel: 'warning', absWorkingDir: from,
  banner: { js: '// The server of a released version, built from its own source by server/test/keep-old-server.ts. Only for the tests. Never edit it.' },
});
