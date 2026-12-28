import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ApiError, mayCapture, type Command, type DayView, type ScreenshotUpload } from '@prototype/contract';
import type { Core } from './core.ts';
import { all, get, run, transaction } from './db.ts';
import { currentPolicy } from './policies.ts';

type Picture = DayView['screenshots'][number];
const dailyLimit = 1500;
/** Kept free for the database: rules and pauses matter more than pictures. */
const spareBytes = 200_000_000;

/** Pictures the policy does not allow are dropped without an error, for the reason given in activity.ts. */
export async function savePicture(core: Core, device: { deviceId: string; childId: string }, upload: ScreenshotUpload): Promise<void> {
  const { base64, mime, ...picture } = upload;
  if (alreadyHave(core, device.deviceId, picture.id) || !wanted(core, device, picture)) return;
  const recent = get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM screenshots WHERE child_id = ? AND received_at > ?',
    device.childId, core.now() - 86_400_000)!.n;
  if (recent >= dailyLimit) throw new ApiError('too-many', 'Too many pictures today');

  if ((await core.freeBytes()) < spareBytes) throw new ApiError('too-many', 'The server is short of room for pictures');

  const bytes = Buffer.from(base64, 'base64');
  if (!looksLike(mime, bytes)) throw new ApiError('bad-request', 'The picture is not the type it says it is');
  // Our own name, not the laptop's: ids differ only by case and some disks do not.
  const file = randomUUID();
  const path = join(core.screenshotDir, file);
  try {
    await writeFile(path + '.part', bytes, { mode: 0o600 });
    await rename(path + '.part', path);
  } catch (error) {
    await rm(path + '.part', { force: true });
    throw error;
  }
  let kept = false;
  try {
    kept = transaction(core.db, () => {
      // The policy may have changed while the file was being written.
      if (alreadyHave(core, device.deviceId, picture.id) || !wanted(core, device, picture)) return false;
      run(core.db, 'INSERT INTO screenshots (id, device_id, child_id, local_date, received_at, file, mime, json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        picture.id, device.deviceId, device.childId, picture.localDate, core.now(), file, mime, JSON.stringify(picture));
      return true;
    });
  } finally {
    if (!kept) await rm(path, { force: true });
  }
}

/**
 * A picture is kept if the family chose interval pictures, or a parent asked this laptop for one and it has not come yet.
 * The laptop's word that it was asked is not enough: "only when we ask" is a promise to the child.
 */
function wanted(core: Core, { deviceId, childId }: { deviceId: string; childId: string }, picture: Picture): boolean {
  const policy = currentPolicy(core, childId);
  if (!mayCapture(policy, picture.tab.url)) return false;
  if (picture.commandId === null) return policy.screenshots.mode === 'interval';
  const asked = get<{ json: string }>(core.db, 'SELECT json FROM commands WHERE id = ? AND device_id = ?', picture.commandId, deviceId);
  if (!asked || (JSON.parse(asked.json) as Command).body.type !== 'capture-now') return false;
  return get(core.db, `SELECT 1 FROM screenshots WHERE device_id = ? AND json_extract(json, '$.commandId') = ?`, deviceId, picture.commandId) === undefined;
}

function alreadyHave(core: Core, deviceId: string, id: string): boolean {
  const row = get<{ device_id: string }>(core.db, 'SELECT device_id FROM screenshots WHERE id = ?', id);
  if (row && row.device_id !== deviceId) throw new ApiError('conflict', 'That id is taken');
  return row !== undefined;
}

const looksLike = (mime: ScreenshotUpload['mime'], bytes: Buffer): boolean =>
  mime === 'image/jpeg'
    ? bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
    : bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP';

export const pictureList = (core: Core, childId: string, localDate: string): Picture[] =>
  all<{ json: string }>(core.db, 'SELECT json FROM screenshots WHERE child_id = ? AND local_date = ?', childId, localDate)
    .map((row) => JSON.parse(row.json) as Picture)
    .sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));

export async function loadPicture(core: Core, id: string): Promise<{ childId: string; upload: ScreenshotUpload }> {
  const row = get<{ child_id: string; file: string; mime: string; json: string }>(core.db,
    'SELECT child_id, file, mime, json FROM screenshots WHERE id = ?', id);
  const missing = new ApiError('not-found', 'No such picture. It may have been deleted');
  if (!row) throw missing;
  const bytes = await readFile(join(core.screenshotDir, row.file)).catch((error: NodeJS.ErrnoException) => {
    throw error.code === 'ENOENT' ? missing : error;
  });
  return {
    childId: row.child_id,
    upload: { ...JSON.parse(row.json) as Picture, mime: row.mime as ScreenshotUpload['mime'], base64: bytes.toString('base64') },
  };
}
