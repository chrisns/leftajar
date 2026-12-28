import { randomUUID } from 'node:crypto';
import type { Look } from '#contract';
import { type Caller, type Core, iso } from './core.ts';
import { all, run, transaction } from './db.ts';

export type AuditLine = { at: string; who: string; action: string; childId: string | null; subject: string | null };

/** subject is an id or a day. Never a page, a title or words, and never why a picture was refused. */
export function writeAudit(core: Core, who: string, action: string, childId: string | null, subject: string | null): void {
  run(core.db, 'INSERT INTO audit (at, who, action, child_id, subject) VALUES (?, ?, ?, ?, ?)', core.now(), who, action, childId, subject);
}
export const nameOf = (caller: Caller): string => (caller.kind === 'parent' ? caller.name : 'laptop ' + caller.deviceId);

/**
 * Call after opening something and before sending it. If this cannot be written, it throws and nothing is sent.
 * Every view gets an audit line. A parent also gets one Look for each sitting and day, which is what the child sees.
 */
export function recordView(core: Core, caller: Caller, view: { action: string; childId: string; subject: string; day: string; what: Look['what'] }): void {
  transaction(core.db, () => {
    writeAudit(core, nameOf(caller), view.action, view.childId, view.subject);
    if (caller.kind !== 'parent') return;
    run(core.db, `INSERT INTO looks (child_id, id, by_name, at, day, what, sitting) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (sitting, child_id, day, what) DO NOTHING`,
    view.childId, randomUUID(), caller.name, core.now(), view.day, view.what, caller.sitting);
  });
}

export const looksAt = (core: Core, childId: string, day: string): Look[] =>
  all<{ id: string; by_name: string; at: number; what: Look['what'] }>(core.db,
    'SELECT id, by_name, at, what FROM looks WHERE child_id = ? AND day = ? ORDER BY at, rowid', childId, day)
    .map((r) => ({ id: r.id, childId, by: r.by_name, at: iso(r.at), day, what: r.what }));

export const auditLines = (core: Core, limit: number): AuditLine[] =>
  all<{ at: number; who: string; action: string; child_id: string | null; subject: string | null }>(core.db,
    'SELECT at, who, action, child_id, subject FROM audit ORDER BY seq DESC LIMIT ?', limit)
    .map((r) => ({ at: iso(r.at), who: r.who, action: r.action, childId: r.child_id, subject: r.subject }));
