import { randomUUID } from 'node:crypto';
import { open, readdir, readFile, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { PictureSize } from '@leftajar/contract';
import type { Core } from './core.ts';
import { all } from './db.ts';

const about = (pictureId: string, size: PictureSize): string => `picture:${pictureId}:${size}`;

/** Sealed before it touches the disk, and safely on it before this returns: the laptop deletes its own copy next. */
export async function writePicture(core: Core, pictureId: string, size: PictureSize, jpeg: Uint8Array): Promise<string> {
  // Our own name, not the laptop's: ids can differ only by case, and some disks do not notice.
  const name = randomUUID();
  const path = join(core.pictureDir, name);
  const file = await open(path + '.part', 'wx', 0o600);
  try {
    await file.writeFile(core.seal.close(jpeg, about(pictureId, size)));
    await file.sync();
  } finally { await file.close(); }
  await rename(path + '.part', path);
  return name;
}

/** null if clean-up got there first. */
export async function readPicture(core: Core, name: string, pictureId: string, size: PictureSize): Promise<Uint8Array<ArrayBuffer> | null> {
  const sealed = await readFile(join(core.pictureDir, name)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  return sealed && new Uint8Array(core.seal.open(sealed, about(pictureId, size)));
}

export async function removePictures(core: Core, names: readonly string[]): Promise<void> {
  for (const name of names) await rm(join(core.pictureDir, name), { force: true });
}

/** Files left by a crash between writing a picture and noting it down. The age spares an upload in progress. */
export async function removeStrays(core: Core, olderThanMs: number): Promise<void> {
  const known = new Set(all<{ full_file: string; small_file: string | null }>(core.db, 'SELECT full_file, small_file FROM pictures')
    .flatMap((row) => [row.full_file, row.small_file]));
  for (const name of await readdir(core.pictureDir)) {
    if (known.has(name)) continue;
    const info = await stat(join(core.pictureDir, name)).catch(() => null);
    if (info?.isFile() && info.mtimeMs <= Date.now() - olderThanMs) await removePictures(core, [name]);
  }
}
