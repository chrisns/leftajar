import type { Minute, PictureWords } from '@leftajar/contract';
import { isHelpSearch } from '@leftajar/find';
import { close, open, type ControlCore } from './shared.ts';
import { get, run } from '../db.ts';
import { keptSince, messagesOn } from '../core.ts';
import { aboutMinute } from '../minutes.ts';
import { readPicture } from '../picture-files.ts';

/** The program that reads the words in a picture. find/src/ocr.ts has the real one. */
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

type Next = { id: string; full_file: string; laptop_id: string; minute_id: string };

/** The title is only in the sealed minute, which was saved with the picture. */
function pageIsHelpSearch(core: ControlCore, { id, laptop_id, minute_id }: Next): boolean {
  const row = get<{ sealed: Uint8Array }>(core.db, 'SELECT sealed FROM minutes WHERE laptop_id = ? AND id = ?', laptop_id, minute_id);
  if (!row) return false;
  const { windows } = JSON.parse(core.seal.open(row.sealed, aboutMinute(laptop_id, minute_id)).toString()) as Omit<Minute, 'id'>;
  return windows.some((w) => w.pictured && w.picture.id === id && isHelpSearch(w.page));
}

/**
 * Reads every picture held of a child with messages on, one at a time and the newest first, until the server stops. It is apart from saving, so a laptop
 * never waits for it, and whatever goes wrong here costs only the words. Resolves once it has let go of the database.
 */
export async function keepReading(core: ControlCore, reader: Reader, onError: (error: unknown) => void): Promise<void> {
  const { stopping } = core;
  const stopped = new Promise<'stopped'>((resolve) => { stopping.addEventListener('abort', () => { resolve('stopped'); }, { once: true }); if (stopping.aborted) resolve('stopped'); });
  const on = core.household.children.filter((c) => messagesOn(core, c.childId)).map((c) => c.childId);
  if (on.length === 0) return;
  while (!stopping.aborted) {
    try {
      const next = get<Next>(core.db, `SELECT id, full_file, laptop_id, minute_id FROM pictures WHERE at > ? AND child_id IN (${on.map(() => '?').join(', ')})
        AND NOT EXISTS (SELECT 1 FROM picture_words WHERE picture_id = pictures.id) ORDER BY at DESC, id LIMIT 1`, keptSince(core), ...on);
      if (!next) { await pause(lookAgainMs, stopping); continue; }
      // A help search is not read at all, so there is no line of it to keep or find. It is marked done with no lines.
      const help = pageIsHelpSearch(core, next);
      const picture = help ? null : await readPicture(core, next.full_file, next.id, 'full');
      const words = help ? { state: 'read' as const, lines: [] }
        : await Promise.race([picture ? reader.read(picture) : { state: 'could-not-read' as const }, stopped]);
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
