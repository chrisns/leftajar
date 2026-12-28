import { readdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { isConfidential, type Command, type SiteMatch } from '@prototype/contract';
import type { Core } from './core.ts';
import { all, run, setSpareAside, transaction } from './db.ts';
import { childIds, currentPolicy, today } from './policies.ts';

const day = 86_400_000;
const auditDays = 365;

/**
 * Deletes what is past its keep-until day, and anything about a site that has since been made confidential.
 * Runs hourly, and straight after a policy is saved. Old policy versions are kept.
 *
 * Files go first: on a full disk even deleting a row needs room, and this is what makes some. One step that fails does not
 * stop the rest. The first fault is thrown at the end.
 */
export async function purge(core: Core): Promise<void> {
  const { db } = core;
  const faults: unknown[] = [];
  const attempt = async (step: () => unknown): Promise<void> => { try { await step(); } catch (error) { faults.push(error); } };

  // If we stop between a file and its row, the row brings us back here next time.
  const deleted: string[] = [];
  for (const childId of childIds(core)) {
    for (const { id, file } of doomedPictures(core, childId)) await attempt(async () => { await rm(join(core.screenshotDir, file), { force: true }); deleted.push(id); });
  }
  await attempt(() => removeStrays(core));
  await attempt(() => { transaction(db, () => { for (const id of deleted) run(db, 'DELETE FROM screenshots WHERE id = ?', id); }); });
  for (const childId of childIds(core)) await attempt(() => { transaction(db, () => { deleteRecords(core, childId); }); });
  await attempt(() => run(db, 'DELETE FROM enrolment_codes WHERE expires_at <= ?', core.now()));
  await attempt(() => run(db, 'DELETE FROM sessions WHERE expires_at <= ?', core.now()));
  await attempt(() => run(db, 'DELETE FROM audit WHERE at < ?', core.now() - auditDays * day));
  // Deleted rows can also sit in the write-ahead log until it is emptied.
  await attempt(() => { db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); });
  setSpareAside(core.databaseFile); // it was spent if the disk was full when we started
  if (faults.length > 0) throw faults[0];
}

/** What this child's policy says must go: received before this moment, or for a day before this date, or about a private site. */
function limits(core: Core, childId: string) {
  const policy = currentPolicy(core, childId);
  return {
    received: core.now() - policy.retentionDays * day,
    date: new Date(Date.parse(today(core, policy)) - policy.retentionDays * day).toISOString().slice(0, 10),
    about: (json: string): boolean => addressesIn(JSON.parse(json) as Kept).some((url) => isConfidential(policy, url)),
  };
}

type Kept = { url?: string; tab?: { url: string }; body?: Command['body'] };
/** Every page a stored record names. A parent's answer names the site too, in what it allowed. */
function addressesIn({ url, tab, body }: Kept): string[] {
  const found = [url, tab?.url];
  const allowed: SiteMatch[] = [];
  if (body?.type === 'close-tab') found.push(body.url);
  if (body?.type === 'grant' && body.grant.kind === 'site') allowed.push(body.grant.match);
  if (body?.type === 'decision') {
    const { grants, addRule } = body.decision;
    allowed.push(...grants.flatMap((g) => (g.kind === 'site' ? [g.match] : [])), ...(addRule ? [addRule.match] : []));
  }
  return [...found.filter((address) => address !== undefined), ...allowed.map((match) => 'https://' + match.domain + (match.path ?? ''))];
}

function doomedPictures(core: Core, childId: string): { id: string; file: string }[] {
  const { received, date, about } = limits(core, childId);
  return all<{ id: string; file: string; local_date: string; received_at: number; json: string }>(core.db,
    'SELECT id, file, local_date, received_at, json FROM screenshots WHERE child_id = ?', childId)
    .filter((row) => row.local_date < date || row.received_at < received || about(row.json));
}

/** Call inside a transaction. */
function deleteRecords(core: Core, childId: string): void {
  const { db } = core;
  const { received, date, about } = limits(core, childId);
  const mine = 'device_id IN (SELECT id FROM devices WHERE child_id = ?)';

  // Both tests: a laptop may report old days late, or claim a day in the future.
  run(db, 'DELETE FROM activity WHERE child_id = ? AND (local_date < ? OR received_at < ?)', childId, date, received);
  run(db, 'DELETE FROM requests WHERE child_id = ? AND received_at < ?', childId, received);
  run(db, `DELETE FROM leisure WHERE ${mine} AND local_date < ?`, childId, date);
  run(db, `DELETE FROM commands WHERE ${mine} AND expires_at < ?`, childId, received);
  run(db, 'UPDATE devices SET tab_json = NULL WHERE child_id = ? AND last_seen_at < ?', childId, received);

  const sweep = (table: string, where: string): void => {
    for (const row of all<{ rowid: number; json: string }>(db, `SELECT rowid AS rowid, json FROM ${table} WHERE ${where}`, childId)) {
      if (about(row.json)) run(db, `DELETE FROM ${table} WHERE rowid = ?`, row.rowid);
    }
  };
  sweep('activity', 'child_id = ?');
  sweep('requests', 'child_id = ?');
  sweep('commands', mine);
  for (const row of all<{ rowid: number; tab_json: string }>(db, 'SELECT rowid, tab_json FROM devices WHERE child_id = ? AND tab_json IS NOT NULL', childId)) {
    if (about(JSON.stringify({ tab: JSON.parse(row.tab_json) }))) run(db, 'UPDATE devices SET tab_json = NULL WHERE rowid = ?', row.rowid);
  }
}

/** Files left by a crash between writing the picture and recording it. The hour spares an upload in progress. */
async function removeStrays(core: Core): Promise<void> {
  const known = new Set(all<{ file: string }>(core.db, 'SELECT file FROM screenshots').map((row) => row.file));
  for (const name of await readdir(core.screenshotDir)) {
    if (known.has(name)) continue;
    const path = join(core.screenshotDir, name);
    const info = await stat(path).catch(() => null);
    if (info?.isFile() && info.mtimeMs < Date.now() - 3_600_000) await rm(path, { force: true });
  }
}
