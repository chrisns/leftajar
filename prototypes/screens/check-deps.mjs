// Node looks in parent folders too, so a missing dependency would quietly come from ../node_modules. This fails instead.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = new URL('.', import.meta.url).pathname;
const require = createRequire(import.meta.url);
const { dependencies, devDependencies } = JSON.parse(readFileSync(root + 'package.json', 'utf8'));
let bad = false;
for (const [name, wanted] of Object.entries({ ...dependencies, ...devDependencies })) {
  const file = require.resolve.paths(name).map((dir) => dir + '/' + name + '/package.json').find((path) => {
    try { readFileSync(path); return true; } catch { return false; }
  });
  const version = file && JSON.parse(readFileSync(file, 'utf8')).version;
  const ok = file?.startsWith(root + 'node_modules/') && version === wanted;
  console.log((ok ? 'ok   ' : 'WRONG') + ' ' + name + ' ' + version + ' ' + file);
  bad ||= !ok;
}
process.exit(bad ? 1 : 0);
