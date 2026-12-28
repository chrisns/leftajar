import { ApiError, describePage, type Gap, type Laptop, type Minute, type MinuteUpload, type PictureUpload } from '@leftajar/contract';
import { dayMs, iso, keptSince, minuteMs, type Core } from './core.ts';
import { get, run, transaction } from './db.ts';
import { refusedOf } from './locks.ts';
import { removePictures, syncNames, writePicture } from './picture-files.ts';

/** Twice the minutes in a day: room to catch up after a weekend away, not to fill the disk. */
const mostMinutesADay = 2880;
/** Held for one laptop. Seven whole days with a gap every minute are 10,080. A million false ones would take a parent's page many seconds to open. */
const mostGaps = 20_000;
const clockSlackMs = 10 * minuteMs;
type Kept = { id: string; full: string; small: string | null };

/** Ties a sealed minute to its own row, so it cannot be passed off as another laptop's. */
export const aboutMinute = (laptopId: string, minuteId: string): string => `minute:${laptopId}:${minuteId}`;

/**
 * Sending the same minute twice does no harm. Only something that can never succeed is a 'bad-request'. The laptop keeps
 * even those, behind the rest, until they are too old: we may be the one that is wrong.
 */
export async function saveMinute(core: Core, laptop: Laptop, minute: MinuteUpload, ourOrigin: string): Promise<void> {
  const at = Date.parse(minute.at);
  if (at > core.now() + clockSlackMs) throw new ApiError('conflict', 'That minute has not happened yet'); // one of the two clocks is wrong, and will be put right
  if (at <= keptSince(core) || seen(core, laptop, minute.id)) return;

  const refused = refusedOf(core, laptop.childId, at, addresses(minute));
  // Our own pages may show another child. The laptop leaves them out as well.
  const allowed = ({ url, title }: { url: string; title: string }): boolean => !refused.has(url) && new URL(url).origin !== ourOrigin && describePage(url, title, []) !== null;
  const windows = minute.windows.map((w) => (w.pictured && !allowed(w.page) ? { pictured: false as const, source: w.source } : w));
  const pictures = windows.flatMap((w) => (w.pictured ? [w.picture] : []));
  if (pictures.length === 0) return saveGaps(core, laptop, [{ id: minute.id, from: iso(at), to: iso(at + minuteMs), reason: 'not-pictured' }]);
  if (pictures.some((p) => !isJpeg(p.full) || (p.small !== null && !isJpeg(p.small)))) throw new ApiError('bad-request', 'A picture is not a JPEG');
  const { n } = get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM minutes WHERE laptop_id = ? AND received_at > ?', laptop.deviceId, core.now() - dayMs)!;
  if (n >= mostMinutesADay) throw new ApiError('too-many', 'Too many minutes today');

  const plain: Omit<Minute, 'id'> = {
    at: iso(at), screens: minute.screens, otherAppInFront: minute.otherAppInFront,
    windows: windows.map((w) => (w.pictured
      ? { ...w, picture: { id: w.picture.id, takenAt: w.picture.takenAt, hasSmall: w.picture.small !== null } } : w)),
  };
  const sealed = core.seal.close(Buffer.from(JSON.stringify(plain)), aboutMinute(laptop.deviceId, minute.id));
  const written: string[] = [];
  let kept = false;
  try {
    const files = await writeAll(core, pictures, written);
    await syncNames(core);
    kept = transaction(core.db, () => {
      // Pressed while this one was being written. It comes again in a moment, and is left out then.
      if (refusedOf(core, laptop.childId, at, addresses({ windows })).size > 0) throw new ApiError('conflict', 'Send that again');
      return insert(core, laptop, minute.id, at, sealed, files);
    });
  } finally {
    if (!kept) await removePictures(core, written);
  }
}

const addresses = ({ windows }: { windows: MinuteUpload['windows'] }): string[] => windows.flatMap((w) => (w.pictured ? [w.page.url] : []));
/** Or a gap with its id: left out, or since forgotten by a parent, and then it must not come back. */
const seen = (core: Core, laptop: Laptop, minuteId: string): boolean =>
  get(core.db, 'SELECT 1 WHERE EXISTS (SELECT 1 FROM minutes WHERE laptop_id = ? AND id = ?) OR EXISTS (SELECT 1 FROM gaps WHERE laptop_id = ? AND id = ?)',
    laptop.deviceId, minuteId, laptop.deviceId, minuteId) !== undefined;
/** Four base64 characters are three bytes: FF D8 FF is always "/9j/". */
const isJpeg = (base64: string): boolean => base64.startsWith('/9j/');

async function writeAll(core: Core, pictures: readonly PictureUpload[], written: string[]): Promise<Kept[]> {
  const files: Kept[] = [];
  for (const picture of pictures) {
    const write = async (size: 'full' | 'small', base64: string): Promise<string> => {
      const name = await writePicture(core, picture.id, size, Buffer.from(base64, 'base64'));
      written.push(name);
      return name;
    };
    files.push({ id: picture.id, full: await write('full', picture.full), small: picture.small === null ? null : await write('small', picture.small) });
  }
  return files;
}

/** false if the same minute arrived twice at once and the other one won. */
function insert(core: Core, laptop: Laptop, minuteId: string, at: number, sealed: Buffer, files: readonly Kept[]): boolean {
  if (seen(core, laptop, minuteId)) return false;
  const { db } = core;
  run(db, 'INSERT INTO minutes (laptop_id, id, child_id, at, received_at, sealed) VALUES (?, ?, ?, ?, ?, ?)',
    laptop.deviceId, minuteId, laptop.childId, at, core.now(), sealed);
  for (const { id, full, small } of files) {
    const added = run(db, 'INSERT INTO pictures (id, laptop_id, minute_id, child_id, at, full_file, small_file) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
      id, laptop.deviceId, minuteId, laptop.childId, at, full, small);
    if (added === 0) throw new ApiError('bad-request', 'A picture id was used before');
  }
  run(db, 'UPDATE laptops SET last_picture_at = MAX(COALESCE(last_picture_at, 0), ?) WHERE id = ?', at, laptop.deviceId);
  return true;
}

/**
 * The same gap comes again as it grows. One odd gap must not cost the laptop the other 499, so it is trimmed or skipped.
 * So is one too many: refusing it would stop the pictures, because the laptop sends its gaps first.
 */
export function saveGaps(core: Core, laptop: Laptop, gaps: readonly Gap[]): void {
  transaction(core.db, () => {
    let { held } = get<{ held: number }>(core.db, 'SELECT COUNT(*) AS held FROM gaps WHERE laptop_id = ?', laptop.deviceId)!;
    for (const gap of gaps) {
      const from = Date.parse(gap.from);
      const to = Math.min(Date.parse(gap.to), core.now() + clockSlackMs);
      if (to <= from || to <= keptSince(core)) continue;
      if (run(core.db, 'UPDATE gaps SET to_at = MAX(to_at, ?) WHERE laptop_id = ? AND id = ?', to, laptop.deviceId, gap.id) > 0 || held >= mostGaps) continue;
      held += run(core.db, 'INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, ?)',
        laptop.deviceId, gap.id, laptop.childId, from, to, gap.reason);
    }
  });
}
