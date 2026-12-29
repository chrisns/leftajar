import { describePage, type Claim, type Laptop } from '@leftajar/contract';
import { close, open, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { iso, keptSince, minuteMs } from '../core.ts';
import { refusedOf } from '../locks.ts';

const clockSlackMs = 10 * minuteMs;
const about = (laptopId: string, id: string): string => `claim:${laptopId}:${id}`;
type Row = { laptop_id: string; id: string; from_at: number; to_at: number; finished_at: number | null; sealed: Uint8Array };
type Words = Omit<Claim, 'id' | 'to' | 'finishedAt'>;
/** A laptop with an older list may name a help site, or a page kept here may have joined the list since. The claim and its time stay. */
const checked = (said: Words): Words => ({ ...said, page: said.page && describePage(said.page.url, said.page.title, []) });

/** The same claim comes again as it grows. What was pressed, and when, stays as it was first said, unless the clock was wrong. */
export function saveClaims(core: ControlCore, laptop: Laptop, claims: readonly Claim[]): void {
  transaction(core.db, () => {
    for (const { id, to: ends, finishedAt, ...said } of claims) {
      const [from, to] = [Date.parse(said.from), Math.min(Date.parse(ends), core.now() + clockSlackMs)];
      if (to <= from || to <= keptSince(core)) continue;
      const before = get<Row>(core.db, 'SELECT * FROM claims WHERE laptop_id = ? AND id = ?', laptop.deviceId, id);
      // A finish that ends sooner is from a clock since put right, so its times are the true ones.
      const putRight = !!before && to < before.to_at && before.finished_at === null && finishedAt !== null;
      // An old copy that arrives late must not shorten it or set it going again.
      if (before && !putRight && (to < before.to_at || (before.finished_at !== null && finishedAt === null))) continue;
      const first = before && open<Words>(core, before.sealed, about(laptop.deviceId, id));
      const kept: Words = first ? { ...first, words: said.words, page: said.page, ...(putRight && { from: said.from, pressedAt: said.pressedAt }) } : said;
      run(core.db, `INSERT INTO claims (laptop_id, id, child_id, from_at, to_at, finished_at, sealed) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT DO UPDATE SET from_at = excluded.from_at, to_at = excluded.to_at, finished_at = excluded.finished_at, sealed = excluded.sealed`,
      laptop.deviceId, id, laptop.childId, Date.parse(kept.from), to, finishedAt === null ? null : Date.parse(finishedAt), close(core, checked(kept), about(laptop.deviceId, id)));
    }
  });
}

/** What was said of a page that a parent has locked away still counts, but neither names it nor quotes what the child wrote of it. Nothing is destroyed. */
const withoutLocked = (core: ControlCore, childId: string, from: number, said: Words): Words =>
  (said.page !== null && refusedOf(core, childId, from, [said.page.url]).size > 0 ? { ...said, page: null, words: null } : said);

export function claimsBetween(core: ControlCore, childId: string, from: number, to: number): (Claim & { deviceId: string })[] {
  return all<Row>(core.db, 'SELECT * FROM claims WHERE child_id = ? AND to_at > ? AND from_at < ? AND to_at > ? ORDER BY from_at, id', childId, from, to, keptSince(core))
    .map((row) => ({
      ...withoutLocked(core, childId, row.from_at, checked(open<Words>(core, row.sealed, about(row.laptop_id, row.id)))), id: row.id, deviceId: row.laptop_id,
      to: iso(row.to_at), finishedAt: row.finished_at === null ? null : iso(row.finished_at),
    }));
}
