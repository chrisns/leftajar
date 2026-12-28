// The laptop's extension: ../capture with the child's own page added.
// Usage: node app/extension.ts [output folder]     default: app/dist/extension
import { cp, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { buildExtension } from '../capture/build.ts';

const here = new URL('./', import.meta.url).pathname;
/** testSettings and firstLine are for tests only, as in capture/build.ts. */
export async function buildLaptop(out: string, testSettings: unknown = null, firstLine = ''): Promise<string> {
  await buildExtension(out, testSettings, firstLine);
  await build({ entryPoints: [here + 'page/child.ts'], outfile: out + '/child.js', bundle: true, format: 'esm', target: 'chrome140', logLevel: 'warning', define: { TEST_SETTINGS: JSON.stringify(testSettings) } });
  await cp(here + 'page/child.html', out + '/child.html');
  await cp(here + 'page/style.css', out + '/child.css');
  const popup = await readFile(out + '/waiting.html', 'utf8'), spot = '<ul id="pictures"></ul>';
  if (popup.split(spot).length !== 2) throw new Error('waiting.html changed, so there is nowhere to put the link to the child\'s page');
  await writeFile(out + '/waiting.html', popup.replace(spot, '<p><a href="child.html" target="_blank">See all my pictures</a></p>\n' + spot));
  return out;
}
if (import.meta.main) console.log('Built ' + await buildLaptop(process.argv[2] ?? here + 'dist/extension'));
