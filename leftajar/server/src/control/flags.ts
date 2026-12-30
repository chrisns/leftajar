import { ApiError, type FamilyWords, type Flag, type Input, type Laptop, type PageWords } from '@leftajar/contract';
import { close, isSame, open, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { childNamed } from '../laptops.ts';
import { iso, keptSince, messagesOn, record } from '../core.ts';

// ---------- Words copied from the page ----------

const aboutWords = (pictureId: string): string => `page-words:${pictureId}`;
/**
 * Of a picture this laptop did not send, or that we do not hold, nothing is kept and nothing is said. Nor with messages off:
 * a laptop that has not heard yet then clears what it was holding.
 */
export function savePageWords(core: ControlCore, laptop: Laptop, pages: readonly PageWords[]): void {
  if (!messagesOn(core, laptop.childId)) return;
  transaction(core.db, () => {
    for (const page of pages) {
      run(core.db, `INSERT INTO page_words (picture_id, sealed) SELECT id, ? FROM pictures WHERE id = ? AND laptop_id = ? AND child_id = ? AND at > ? ON CONFLICT DO NOTHING`,
        close(core, page, aboutWords(page.pictureId)), page.pictureId, laptop.deviceId, laptop.childId, keptSince(core));
    }
  });
}
export const pageWordsBetween = (core: ControlCore, childId: string, from: number, to: number): PageWords[] => !messagesOn(core, childId) ? [] :
  all<{ picture_id: string; sealed: Uint8Array }>(core.db,
    'SELECT picture_id, page_words.sealed FROM page_words JOIN pictures ON pictures.id = picture_id WHERE child_id = ? AND at >= ? AND at < ? AND at > ? ORDER BY at, picture_id',
    childId, from, to, keptSince(core)).map((r) => open<PageWords>(core, r.sealed, aboutWords(r.picture_id)));

// ---------- Flags ----------

type Row = { id: string; laptop_id: string; at: number; picture_id: string | null; sealed: Uint8Array; seen_by: string | null; seen_at: number | null };
const aboutFlag = (id: string): string => `flag:${id}`;
const asFlag = (core: ControlCore, r: Row): Flag => ({
  id: r.id, deviceId: r.laptop_id, at: iso(r.at), pictureId: r.picture_id, raised: open<Flag['raised']>(core, r.sealed, aboutFlag(r.id)),
  seen: r.seen_by === null || r.seen_at === null ? null : { by: r.seen_by, at: iso(r.seen_at) },
});

/** Kept whatever its picture: that may still be on its way, and "we have told them" must be true. */
export function raiseFlag(core: ControlCore, laptop: Laptop, { id, at, pictureId, what }: Input<'raiseFlag'>): void {
  transaction(core.db, () => {
    const before = get<Row>(core.db, 'SELECT * FROM flags WHERE id = ?', id);
    if (before && before.laptop_id !== laptop.deviceId) throw new ApiError('bad-request', 'That id was used before');
    if (before) return;
    const moment = Math.min(Date.parse(at), core.now());
    const picture = pictureId === null ? undefined : get<{ at: number }>(core.db, 'SELECT at FROM pictures WHERE id = ? AND child_id = ?', pictureId, laptop.childId);
    add(core, { id, deviceId: laptop.deviceId, childId: laptop.childId, at: moment, aboutAt: picture?.at ?? moment, pictureId, raised: { who: 'child', what } });
  });
}
/** The parent who raises it has seen it, so it does not wait in either parent's list. It stands beside the picture for everybody, the child too. */
export function flagPicture(core: ControlCore, by: string, { id, childId, pictureId, words }: Input<'flagPicture'>): void {
  childNamed(core, childId);
  transaction(core.db, () => {
    const before = get<Row & { child_id: string }>(core.db, 'SELECT * FROM flags WHERE id = ?', id);
    if (before) {
      const { raised } = asFlag(core, before);
      if (before.child_id === childId && before.picture_id === pictureId && raised.who === 'parent' && raised.by === by && raised.words === words) return;
      throw new ApiError('conflict', 'That id was used for something else');
    }
    const picture = get<{ laptop_id: string; at: number }>(core.db, 'SELECT laptop_id, at FROM pictures WHERE id = ? AND child_id = ? AND at > ?', pictureId, childId, keptSince(core));
    if (!picture) throw new ApiError('not-found', 'No such picture');
    add(core, { id, deviceId: picture.laptop_id, childId, at: core.now(), aboutAt: picture.at, pictureId, raised: { who: 'parent', by, words } });
    see(core, by, id);
    record(core, parent(by), 'flagged', childId, pictureId);
  });
}
export function sawFlag(core: ControlCore, by: string, { childId, flagId }: Input<'sawFlag'>): void {
  transaction(core.db, () => {
    if (!get(core.db, 'SELECT 1 FROM flags WHERE id = ? AND child_id = ?', flagId, childId)) throw new ApiError('not-found', 'No such flag');
    if (see(core, by, flagId)) record(core, parent(by), 'saw-flag', childId, flagId);
  });
}
const see = (core: ControlCore, by: string, id: string): boolean => run(core.db, 'UPDATE flags SET seen_by = ?, seen_at = ? WHERE id = ? AND seen_at IS NULL', by, core.now(), id) > 0;
function add(core: ControlCore, f: { id: string; deviceId: string; childId: string; at: number; aboutAt: number; pictureId: string | null; raised: Flag['raised'] }): void {
  run(core.db, 'INSERT INTO flags (id, laptop_id, child_id, at, about_at, picture_id, sealed) VALUES (?, ?, ?, ?, ?, ?, ?)',
    f.id, f.deviceId, f.childId, f.at, f.aboutAt, f.pictureId, close(core, f.raised, aboutFlag(f.id)));
}
/** On the day of the picture it is about. */
export const flagsBetween = (core: ControlCore, childId: string, from: number, to: number): Flag[] =>
  all<Row>(core.db, 'SELECT * FROM flags WHERE child_id = ? AND about_at >= ? AND about_at < ? AND about_at > ? ORDER BY at, id', childId, from, to, keptSince(core)).map((r) => asFlag(core, r));
/** However old: a child who asked for help is never cleaned away unseen. */
export const unseenFlags = (core: ControlCore, childId: string): Flag[] =>
  all<Row>(core.db, 'SELECT * FROM flags WHERE child_id = ? AND seen_at IS NULL ORDER BY at, id', childId).map((r) => asFlag(core, r));

// ---------- The family's own words ----------

export function saveWords(core: ControlCore, by: string, { basedOn, ...words }: Input<'saveWords'>): void {
  transaction(core.db, () => {
    const now = familyWords(core);
    if (basedOn && isSame(now, words)) return; // tried again after a lost reply
    if (basedOn && !isSame(now, basedOn)) throw new ApiError('conflict', 'Somebody has changed the words since you opened them');
    run(core.db, 'INSERT OR REPLACE INTO family_words (one, sealed) VALUES (1, ?)', close(core, words, 'family-words'));
    record(core, parent(by), 'saved-words', null, `${words.marked.length} marked, ${words.topics.length} topics`);
  });
}
export function familyWords(core: ControlCore): FamilyWords {
  const row = get<{ sealed: Uint8Array }>(core.db, 'SELECT sealed FROM family_words');
  return row ? open<FamilyWords>(core, row.sealed, 'family-words') : { marked: [], topics: [] };
}
