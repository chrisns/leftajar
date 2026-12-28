import { ApiError, mayPicture, type Gap, type Laptop, type Minute, type MinuteUpload, type PictureUpload } from '@leftajar/contract';
import { dayMs, iso, keptSince, minuteMs, type Core } from './core.ts';
import { get, run, transaction } from './db.ts';
import { removePictures, writePicture } from './picture-files.ts';

/** All that a laptop's shelf can hold (3000 pictures) and then a whole day: room to catch up after a fortnight away, not to fill the disk. */
const mostMinutesADay = 4500;
const clockSlackMs = 10 * minuteMs;
type Kept = { id: string; full: string; small: string | null };

/** Ties a sealed minute to its own row, so it cannot be passed off as another laptop's. */
export const aboutMinute = (laptopId: string, minuteId: string): string => `minute:${laptopId}:${minuteId}`;

/**
 * Sending the same minute twice does no harm. Only something that can never succeed is a 'bad-request', because the
 * laptop drops those and sends everything else again for ever.
 */
export async function saveMinute(core: Core, laptop: Laptop, minute: MinuteUpload): Promise<void> {
  // A laptop away from home with its clock put forward sends these. A refusal would throw the pictures away, so they are kept at the time they came.
  const ahead = Date.parse(minute.at) > core.now() + clockSlackMs;
  const at = ahead ? core.now() : Date.parse(minute.at);
  if (at <= keptSince(core) || seen(core, laptop, minute.id)) return;

  const windows = minute.windows.map((w) => (w.pictured && !mayPicture(w.page.url, []) ? { pictured: false as const, source: w.source } : w));
  const pictures = windows.flatMap((w) => (w.pictured ? [w.picture] : []));
  if (pictures.length === 0) return saveGaps(core, laptop, [{ id: minute.id, from: iso(at), to: iso(at + minuteMs), reason: 'not-pictured' }]);
  if (pictures.some((p) => !isJpeg(p.full) || (p.small !== null && !isJpeg(p.small)))) throw new ApiError('bad-request', 'A picture is not a JPEG');
  const { n } = get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM minutes WHERE laptop_id = ? AND received_at > ?', laptop.deviceId, core.now() - dayMs)!;
  if (n >= mostMinutesADay) throw new ApiError('too-many', 'Too many minutes today');

  const plain: Omit<Minute, 'id'> = {
    at: iso(at), screens: minute.screens, otherAppInFront: minute.otherAppInFront,
    windows: windows.map((w) => (w.pictured
      ? { ...w, picture: { id: w.picture.id, takenAt: ahead ? iso(at) : w.picture.takenAt, hasSmall: w.picture.small !== null } } : w)),
  };
  const sealed = core.seal.close(Buffer.from(JSON.stringify(plain)), aboutMinute(laptop.deviceId, minute.id));
  const written: string[] = [];
  let kept = false;
  try {
    const files = await writeAll(core, pictures, written);
    kept = transaction(core.db, () => insert(core, laptop, minute.id, at, sealed, files));
  } finally {
    if (!kept) await removePictures(core, written);
  }
}

const seen = (core: Core, laptop: Laptop, minuteId: string): boolean =>
  get(core.db, 'SELECT 1 FROM minutes WHERE laptop_id = ? AND id = ?', laptop.deviceId, minuteId) !== undefined;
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

/** The same gap comes again as it grows. One odd gap must not cost the laptop the other 499, so it is trimmed or skipped. */
export function saveGaps(core: Core, laptop: Laptop, gaps: readonly Gap[]): void {
  transaction(core.db, () => {
    for (const gap of gaps) {
      const from = Date.parse(gap.from);
      const to = Math.min(Date.parse(gap.to), core.now() + clockSlackMs);
      if (to <= from || to <= keptSince(core)) continue;
      run(core.db, `INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT DO UPDATE SET to_at = MAX(to_at, excluded.to_at)`, laptop.deviceId, gap.id, laptop.childId, from, to, gap.reason);
    }
  });
}
