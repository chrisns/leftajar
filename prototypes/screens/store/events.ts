import { randomUUID } from 'node:crypto';
import { open, readFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { type Output, StoredEvent } from '#contract';
import type { Core } from './core.ts';
import { all, get } from './db.ts';
import { missing } from './errors.ts';
import { sha256 } from './vault.ts';

export type EventRow = { id: string; device_id: string; minute: string; local_date: string; sealed: Uint8Array };

export const openEvent = async (core: Core, row: { sealed: Uint8Array }): Promise<StoredEvent> => StoredEvent.parse(await core.vault.openJson(row.sealed));

/** Minutes with nothing left to show are left out. Everyone then sees an ordinary gap. */
export async function loadEvents(core: Core, childId: string, where: string, ...values: string[]): Promise<StoredEvent[]> {
  core.vault.requireUnlocked();
  const rows = all<EventRow>(core.db,
    `SELECT id, device_id, minute, local_date, sealed FROM events WHERE child_id = ? AND sealed IS NOT NULL AND ${where} ORDER BY taken_at, id`, childId, ...values);
  const events: StoredEvent[] = [];
  for (const row of rows) events.push(await openEvent(core, row));
  return events;
}

/** On the disk for certain before it returns. Our own file name, so nothing a laptop sends becomes a path. */
export async function writePictureFile(core: Core, sealed: Uint8Array): Promise<string> {
  const name = randomUUID();
  const path = join(core.pictureDir, name);
  const file = await open(path + '.part', 'wx', 0o600);
  try {
    await file.writeFile(sealed);
    await file.sync();
  } finally {
    await file.close();
  }
  await rename(path + '.part', path);
  const dir = await open(core.pictureDir, 'r');
  try { await dir.sync(); } finally { await dir.close(); }
  return name;
}
export const removePictureFile = (core: Core, name: string): Promise<void> => rm(join(core.pictureDir, name), { force: true });

/** The only way any picture is opened. A locked-away one is not found, by anybody. */
export async function openPicture(core: Core, childId: string, pictureId: string):
  Promise<{ file: Output<'picture'>; event: StoredEvent; localDate: string }> {
  core.vault.requireUnlocked();
  const row = get<{ file: string; sha256: string } & EventRow>(core.db,
    `SELECT p.file, p.sha256, e.id, e.device_id, e.minute, e.local_date, e.sealed FROM pictures p
      JOIN events e ON e.child_id = p.child_id AND e.id = p.event_id
      WHERE p.child_id = ? AND p.id = ? AND p.lock_id IS NULL AND e.sealed IS NOT NULL`, childId, pictureId);
  if (!row) throw missing();
  const event = await openEvent(core, row);
  const picture = event.pictures.find((p) => p.id === pictureId);
  if (!picture) throw new Error('A picture row has no picture in its minute');
  const bytes = await core.vault.open(await readFile(join(core.pictureDir, row.file)));
  // The fingerprint inside the sealed minute is the one to trust: the row and the file could both have been swapped.
  if (sha256(bytes) !== picture.sha256 || row.sha256 !== picture.sha256) throw new Error('A stored picture no longer matches its fingerprint');
  return { file: { picture, base64: Buffer.from(bytes).toString('base64') }, event, localDate: row.local_date };
}
