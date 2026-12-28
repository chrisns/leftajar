import type { PictureWords, WordsByPicture } from '../find/text.ts';
import type { Core } from './core.ts';
import { all, get, run } from './db.ts';
import { openPicture } from './events.ts';

export type ReadPicture = (picture: Uint8Array) => Promise<PictureWords>;
export type Unread = { childId: string; pictureId: string; bytes: Uint8Array };

/**
 * The newest picture nobody has read, opened. Null if there is none or the pictures are locked. A computer reading is not a
 * person looking, so no Look is written. Locked-away pictures are never opened.
 */
export async function nextUnread(core: Core): Promise<Unread | null> {
  if (!core.vault.unlocked) return null;
  const row = get<{ child_id: string; id: string }>(core.db, `SELECT p.child_id, p.id FROM pictures p JOIN events e ON e.child_id = p.child_id AND e.id = p.event_id
    WHERE p.words IS NULL AND p.lock_id IS NULL AND e.sealed IS NOT NULL ORDER BY p.minute DESC, p.id LIMIT 1`);
  if (!row) return null;
  try {
    const { file } = await openPicture(core, row.child_id, row.id);
    return { childId: row.child_id, pictureId: row.id, bytes: Buffer.from(file.base64, 'base64') };
  } catch (error) {
    // Said once and marked, or this one picture would stop all the others being read.
    core.onFault(error);
    await saveWords(core, row.child_id, row.id, { state: 'could-not-read' });
    return nextUnread(core);
  }
}

/** Does nothing if the picture went, or was locked away, while it was being read. */
export async function saveWords(core: Core, childId: string, pictureId: string, words: PictureWords): Promise<void> {
  run(core.db, 'UPDATE pictures SET words = ? WHERE child_id = ? AND id = ? AND lock_id IS NULL', await core.vault.sealJson(words), childId, pictureId);
}

export async function wordsBetween(core: Core, childId: string, from: string, to: string): Promise<WordsByPicture> {
  const found = new Map<string, PictureWords>();
  for (const row of all<{ id: string; words: Uint8Array }>(core.db, `SELECT p.id, p.words FROM pictures p JOIN events e ON e.child_id = p.child_id AND e.id = p.event_id
    WHERE p.child_id = ? AND e.local_date >= ? AND e.local_date <= ? AND p.words IS NOT NULL AND p.lock_id IS NULL`, childId, from, to)) {
    found.set(row.id, await core.vault.openJson(row.words) as PictureWords);
  }
  return found;
}
