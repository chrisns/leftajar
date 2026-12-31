// Puts the pictures that the two pictures.ts scripts took into images/: node images.mjs <directory> [<directory>]     Needs cwebp.
// `from` in shots.mjs is the picture's name there. `crop` is what to keep of it, in the screen's own points: left, top, width, height.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { shots } from './shots.mjs';

const directories = process.argv.slice(2);
if (directories.length === 0) throw new Error('Which directory are the pictures in?');
for (const { from, crop, file } of Object.values(shots)) {
  if (!from) continue;
  const taken = directories.map((d) => join(d, from + '.png')).find(existsSync);
  if (!taken) { console.log('left as it was: ' + file); continue; }
  const kept = crop ? ['-crop', ...crop.map((n) => String(n * 2))] : [];
  execFileSync('cwebp', ['-quiet', '-q', '86', ...kept, taken, '-o', join(import.meta.dirname, 'images', file)]);
  console.log(file);
}
