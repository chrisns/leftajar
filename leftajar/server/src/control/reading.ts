import type { PictureWords } from '@leftajar/contract';
import { close, open, type ControlCore } from './shared.ts';
import { get, run } from '../db.ts';
import { keptSince, readingOn } from '../core.ts';
import { readPicture } from '../picture-files.ts';

/** The program that reads the words in a picture. ../picture-reader.ts talks to the real one. */
export type Reader = { read: (picture: Uint8Array) => Promise<PictureWords> };
const lookAgainMs = 2000;
const afterTroubleMs = 60_000;
const about = (pictureId: string): string => `picture-words:${pictureId}`;

/** The words of these pictures. One that is not read yet is left out. */
export function wordsRead(core: ControlCore, pictureIds: readonly string[]): Map<string, PictureWords> {
  const words = new Map<string, PictureWords>();
  for (const id of pictureIds) {
    const row = get<{ sealed: Uint8Array }>(core.db, 'SELECT sealed FROM picture_words WHERE picture_id = ?', id);
    if (row) words.set(id, open<PictureWords>(core, row.sealed, about(id)));
  }
  return words;
}

type Next = { id: string; full_file: string; at: number };
function newestToRead(core: ControlCore): Next | undefined {
  const each = [...core.toldOfReading].flatMap(([laptopId, told]) => (readingOn(core, told.childId) ? get<Next>(core.db, `SELECT id, full_file, at FROM pictures WHERE laptop_id = ? AND child_id = ? AND at > ? AND at >= ?
    AND NOT EXISTS (SELECT 1 FROM picture_words WHERE picture_id = pictures.id) ORDER BY at DESC, id LIMIT 1`, laptopId, told.childId, keptSince(core), told.at) ?? [] : []));
  return each.toSorted((a, b) => b.at - a.at)[0];
}

/**
 * Reads the pictures of a child whose parents have turned reading on, from the moment that child was told on that laptop and none
 * from before, one at a time and the newest first, until the server stops. It is
 * apart from saving, so a laptop never waits for it, and whatever goes wrong here costs only the words. Resolves once it has let go of the database.
 */
export async function keepReading(core: ControlCore, reader: Reader, onError: (error: unknown) => void): Promise<void> {
  const { stopping } = core;
  const stopped = new Promise<'stopped'>((resolve) => { stopping.addEventListener('abort', () => { resolve('stopped'); }, { once: true }); if (stopping.aborted) resolve('stopped'); });
  if (!core.household.children.some((c) => readingOn(core, c.childId))) return;
  while (!stopping.aborted) {
    try {
      const next = newestToRead(core);
      if (!next) { await pause(lookAgainMs, stopping); continue; }
      const picture = await readPicture(core, next.full_file, next.id, 'full');
      const words = await Promise.race([picture ? reader.read(picture) : { state: 'could-not-read' as const }, stopped]);
      if (words === 'stopped' || stopping.aborted) return;
      // It may have been cleaned away while it was being read. Then nothing is kept.
      run(core.db, 'INSERT INTO picture_words (picture_id, sealed) SELECT id, ? FROM pictures WHERE id = ? ON CONFLICT DO NOTHING', close(core, words, about(next.id)), next.id);
    } catch (error) {
      if (stopping.aborted) return;
      onError(error);
      await pause(afterTroubleMs, stopping);
    }
  }
}

const pause = (ms: number, until: AbortSignal): Promise<void> => new Promise((resolve) => {
  const done = (): void => { clearTimeout(timer); until.removeEventListener('abort', done); resolve(); };
  const timer = setTimeout(done, ms);
  until.addEventListener('abort', done);
});
