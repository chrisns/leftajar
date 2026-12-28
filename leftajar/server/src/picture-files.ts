import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { open, readdir, readFile, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { PictureSize } from '@leftajar/contract';
import type { Core } from './core.ts';
import { all } from './db.ts';

const about = (pictureId: string, size: PictureSize): string => `picture:${pictureId}:${size}`;

/** Sealed before it touches the disk. Nothing knows the file until its row is saved, so half of one is only a stray. */
export async function writePicture(core: Core, pictureId: string, size: PictureSize, jpeg: Uint8Array): Promise<string> {
  // Our own name, not the laptop's: ids can differ only by case, and some disks do not notice.
  const name = randomUUID();
  const path = join(core.pictureDir, name);
  const file = await open(path, 'wx', 0o600);
  try {
    await file.writeFile(core.seal.close(jpeg, about(pictureId, size)));
    await file.sync();
  } catch (error) {
    await rm(path, { force: true });
    throw error;
  } finally { await file.close(); }
  return name;
}

/** Syncing a file does not promise that its name is on the disk. Call it before the row is saved: the laptop deletes its own copy next. */
export async function syncNames(core: Core): Promise<void> {
  const directory = await open(core.pictureDir, 'r');
  try { await directory.sync(); } finally { await directory.close(); }
}

/** null if clean-up got there first. */
export async function readPicture(core: Core, name: string, pictureId: string, size: PictureSize): Promise<Uint8Array<ArrayBuffer> | null> {
  const sealed = await readFile(join(core.pictureDir, name)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  return sealed && new Uint8Array(core.seal.open(sealed, about(pictureId, size)));
}

/** One that will not go does not keep the rest. */
export async function removePictures(core: Pick<Core, 'pictureDir'>, names: readonly string[], from = core.pictureDir): Promise<void> {
  let stuck: unknown = null;
  for (const name of names) await rm(join(from, name), { force: true }).catch((error: unknown) => { stuck ??= error; });
  if (stuck !== null) throw stuck;
}

/** What is locked away has a folder of its own. No clean-up and no picture call looks in it, so an older database put back can neither delete one nor show one. */
export const lockedDir = (core: Pick<Core, 'pictureDir'>): string => join(dirname(core.pictureDir), 'locked');
/** The rows are what lock it. This only moves the files, so stopped half way it does no harm, and the next clean-up finishes it. */
export function moveLocked(core: Pick<Core, 'db' | 'pictureDir'>): void {
  for (const row of all<{ full_file: string; small_file: string | null }>(core.db, 'SELECT full_file, small_file FROM locked_pictures')) for (const name of [row.full_file, row.small_file]) {
    if (name === null || !existsSync(join(core.pictureDir, name))) continue;
    mkdirSync(lockedDir(core), { recursive: true, mode: 0o700 });
    renameSync(join(core.pictureDir, name), join(lockedDir(core), name));
  }
}

/** Files left by a crash between writing a picture and noting it down. The age spares an upload in progress. */
export async function removeStrays(core: Core, olderThanMs: number): Promise<void> {
  const known = new Set(all<{ full_file: string; small_file: string | null }>(core.db, 'SELECT full_file, small_file FROM pictures UNION ALL SELECT full_file, small_file FROM locked_pictures')
    .flatMap((row) => [row.full_file, row.small_file]));
  const strays: string[] = [];
  for (const name of await readdir(core.pictureDir)) {
    if (known.has(name)) continue;
    const info = await stat(join(core.pictureDir, name)).catch(() => null);
    if (info?.isFile() && info.mtimeMs <= Date.now() - olderThanMs) strays.push(name);
  }
  await removePictures(core, strays);
}
