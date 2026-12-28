import { statfs } from 'node:fs/promises';
import { type Acknowledgement, type CaptureEvent, type CaptureRules, helpSites, type Input, type Page, pageKey, siteCovers } from '#contract';
import { childOf, type Core, dayOf, heldMinute, type Laptop } from './core.ts';
import { all, get, run, transaction } from './db.ts';
import { StoreError } from './errors.ts';
import { removePictureFile, writePictureFile } from './events.ts';
import { dayMs } from './household.ts';
import { redact } from './redact.ts';
import { sha256 } from './vault.ts';

const LEAST_FREE_BYTES = 500_000_000;

export function captureRules(core: Core, childId: string): CaptureRules {
  const child = childOf(core, childId);
  return {
    on: child.on, toldAt: child.toldAt, neverPictured: child.neverPictured, moreHelpSites: child.moreHelpSites,
    refusedPages: all<{ page_key: string }>(core.db, 'SELECT page_key FROM refused_pages WHERE child_id = ? ORDER BY rowid', childId).map((r) => r.page_key),
  };
}

/** The laptop checks first. This is the second check, for a laptop whose rules are old. */
function mayNotKeep(core: Core, childId: string): (page: Page) => boolean {
  const rules = captureRules(core, childId);
  const sites = [...helpSites, ...rules.moreHelpSites, ...rules.neverPictured];
  return (page) => rules.refusedPages.includes(pageKey(page)) || sites.some((site) => siteCovers(site, page.url));
}

/** Works while the pictures are locked: sealing needs no secret. "have-it" is said only once it is all on the disk. */
export async function uploadMinute(core: Core, laptop: Laptop, input: Input<'uploadMinute'>): Promise<Acknowledgement> {
  const { event } = input;
  const { childId, deviceId } = laptop;
  const answer = <A extends object>(rest: A): { eventId: string } & A => ({ eventId: event.id, ...rest });

  const digest = core.vault.digest(laptop.secret, event);
  const before = get<{ digest: string; device_id: string }>(core.db, 'SELECT digest, device_id FROM events WHERE child_id = ? AND id = ?', childId, event.id);
  if (before) {
    if (before.digest !== digest || before.device_id !== deviceId) throw new StoreError('conflict', 'That id was used for something else');
    // The same minute again. What was refused is worked out, not stored: a stored refusal would tell it from a shut lid.
    const saved = all<{ id: string; sha256: string }>(core.db, 'SELECT id, sha256 FROM pictures WHERE child_id = ? AND event_id = ?', childId, event.id);
    return haveIt(event, saved);
  }

  const { toldAt } = childOf(core, childId);
  const takenAt = Date.parse(event.takenAt);
  if (toldAt === null || takenAt < Date.parse(toldAt)) return answer({ result: 'discard' });
  if (takenAt < core.now() - core.home.choices.keepDays * dayMs && !coveredByHold(core, childId, deviceId, event.minute)) return answer({ result: 'discard' });

  const files = new Map(input.files.map((f) => [f.pictureId, Buffer.from(f.base64, 'base64')]));
  const wrongType = new Set<string>();
  for (const picture of event.pictures) {
    const bytes = files.get(picture.id)!;
    if (bytes.length !== picture.bytes || sha256(bytes) !== picture.sha256) return answer({ result: 'retry', afterSeconds: 60 });
    if (!looksLike(picture.mime, bytes)) wrongType.add(picture.id);
  }
  if (wrongType.size > 0) core.onFault(new Error('A laptop sent something that is not a picture. It was refused'));

  const { event: kept } = redact(event, mayNotKeep(core, childId), wrongType);
  // Nothing may be kept, so nothing is written: not a row, not a time.
  if (!kept) return answer({ result: 'discard' });
  const written = new Map<string, string>();
  try {
    const disk = await statfs(core.pictureDir);
    if (disk.bavail * disk.bsize < LEAST_FREE_BYTES) throw new Error('The disk is nearly full, so pictures are not being accepted');
    const receivedAt = core.now();
    const sealed = await core.vault.sealJson({ ...kept, deviceId, receivedAt: new Date(receivedAt).toISOString() });
    for (const picture of kept.pictures) written.set(picture.id, await writePictureFile(core, await core.vault.seal(files.get(picture.id)!)));
    transaction(core.db, () => {
      run(core.db, `INSERT INTO events (child_id, id, device_id, minute, local_date, taken_at, received_at, digest, sealed)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      childId, event.id, deviceId, event.minute, dayOf(core, event.minute), takenAt, receivedAt, digest, sealed);
      for (const p of kept.pictures) {
        if (get(core.db, 'SELECT 1 FROM pictures WHERE child_id = ? AND id = ?', childId, p.id)) throw new StoreError('conflict', 'That id was used for something else');
        run(core.db, 'INSERT INTO pictures (child_id, id, event_id, device_id, minute, sha256, bytes, file) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          childId, p.id, event.id, deviceId, event.minute, p.sha256, p.bytes, written.get(p.id)!);
      }
      run(core.db, 'DELETE FROM not_saved WHERE child_id = ? AND local_date = ?', childId, dayOf(core, event.minute));
    });
    return haveIt(event, kept.pictures);
  } catch (error) {
    // Files with no row are ours to remove. If this fails too, the hourly clean-up finds them.
    for (const name of written.values()) await removePictureFile(core, name).catch(core.onFault);
    if (error instanceof StoreError) throw error;
    core.onFault(error);
    // A parent must be able to tell this from an empty day. Cleared when that day's pictures start to arrive again.
    try {
      run(core.db, 'INSERT INTO not_saved (child_id, local_date, at) VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET at = excluded.at', childId, dayOf(core, event.minute), core.now());
    } catch (worse) {
      core.onFault(worse);
    }
    return answer({ result: 'retry', afterSeconds: 300 });
  }
}

/** Saved, or refused by name with no reason. */
function haveIt(event: CaptureEvent, saved: readonly { id: string; sha256: string }[]): Acknowledgement {
  return {
    eventId: event.id, result: 'have-it',
    saved: event.pictures.flatMap((p) => saved.filter((s) => s.id === p.id).map((s) => ({ pictureId: s.id, sha256: s.sha256 }))),
    refused: event.pictures.filter((p) => !saved.some((s) => s.id === p.id)).map((p) => p.id),
  };
}

const coveredByHold = (core: Core, childId: string, deviceId: string, minute: string): boolean =>
  get(core.db, `SELECT 1 FROM (SELECT ? AS child_id, ? AS device_id, ? AS minute) AS m WHERE ${heldMinute('m')}`, childId, deviceId, minute) !== undefined;

const looksLike = (mime: CaptureEvent['pictures'][number]['mime'], bytes: Buffer): boolean => (mime === 'image/jpeg'
  ? bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
  : bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP');
