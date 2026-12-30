import { callName, CallRules, type CallSeen, type CallView, type Input, type Laptop, type Parent, type Tell, type TellView } from '@leftajar/contract';
import { iso, keptSince, minuteMs, record, type Core } from './core.ts';
import type { Span } from './days.ts';
import { all, get, run, transaction } from './db.ts';

/** Which service and when. No address, title or picture ever comes with either of these. */
type CallRow = { laptop_id: string; id: string; from_at: number; to_at: number; service: Uint8Array; seen_by: string | null; seen_at: number | null };
type TellRow = { id: string; at: number; seen_by: string | null; seen_at: number | null };
const clockSlackMs = 10 * minuteMs;
/** Held for one laptop, so that a faulty one cannot fill the page. */
const mostCalls = 2000;
const mostTells = 200;
const about = (laptopId: string, id: string): string => `call:${laptopId}:${id}`;
const seen = (row: { seen_by: string | null; seen_at: number | null }): CallView['seen'] => (row.seen_by !== null && row.seen_at !== null ? { by: row.seen_by, at: iso(row.seen_at) } : null);

/** One odd call must not cost the others, so it is trimmed or passed over, as with gaps. */
export function saveCalls(core: Core, laptop: Laptop, calls: readonly CallSeen[]): void {
  transaction(core.db, () => {
    for (const { id, service, from, to } of calls) {
      const [start, end] = [Date.parse(from), Math.min(Date.parse(to), core.now() + clockSlackMs)];
      if (end < start || end <= keptSince(core)) continue;
      if (run(core.db, 'UPDATE calls SET to_at = MAX(to_at, ?) WHERE laptop_id = ? AND id = ?', end, laptop.deviceId, id) > 0) continue;
      if (get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM calls WHERE laptop_id = ?', laptop.deviceId)!.n >= mostCalls) continue;
      run(core.db, 'INSERT INTO calls (laptop_id, id, child_id, from_at, to_at, service) VALUES (?, ?, ?, ?, ?, ?)',
        laptop.deviceId, id, laptop.childId, start, end, core.seal.close(Buffer.from(service), about(laptop.deviceId, id)));
    }
  });
}
/** However late it comes: a laptop can be away for weeks. A time that has not come yet is taken to be now. */
export function saveTell(core: Core, laptop: Laptop, { id, at }: Tell): void {
  transaction(core.db, () => {
    if (get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM tells WHERE laptop_id = ? AND seen_at IS NULL', laptop.deviceId)!.n >= mostTells) return;
    run(core.db, 'INSERT INTO tells (laptop_id, id, child_id, at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', laptop.deviceId, id, laptop.childId, Math.min(Date.parse(at), core.now()));
  });
}

const viewCall = (core: Core) => (row: CallRow): CallView =>
  ({ callId: row.id, service: callName(core.seal.open(row.service, about(row.laptop_id, row.id)).toString()), from: iso(row.from_at), to: iso(row.to_at), seen: seen(row) });
const viewTell = (row: TellRow): TellView => ({ tellId: row.id, at: iso(row.at), seen: seen(row) });

export const callsBetween = (core: Core, childId: string, { from, to }: Span): CallView[] =>
  all<CallRow>(core.db, 'SELECT * FROM calls WHERE child_id = ? AND to_at >= ? AND from_at < ? AND to_at > ? ORDER BY from_at, id', childId, from, to, keptSince(core)).map(viewCall(core));
export const callsUnseen = (core: Core, childId: string): CallView[] =>
  all<CallRow>(core.db, 'SELECT * FROM calls WHERE child_id = ? AND seen_at IS NULL AND to_at > ? ORDER BY from_at DESC, id LIMIT 100', childId, keptSince(core)).map(viewCall(core));
export const tellsBetween = (core: Core, childId: string, { from, to }: Span): TellView[] =>
  all<TellRow>(core.db, 'SELECT * FROM tells WHERE child_id = ? AND at >= ? AND at < ? AND (seen_at IS NULL OR at > ?) ORDER BY at, id', childId, from, to, keptSince(core)).map(viewTell);
export const tellsUnseen = (core: Core, childId: string): TellView[] =>
  all<TellRow>(core.db, 'SELECT * FROM tells WHERE child_id = ? AND seen_at IS NULL ORDER BY at DESC, id', childId).map(viewTell);

/** The first parent to say so is the one the child sees. */
export function sawCalls(core: Core, { name }: Parent, { childId, ids }: Input<'sawCalls'>): void {
  transaction(core.db, () => {
    for (const id of ids) for (const table of ['calls', 'tells']) {
      run(core.db, `UPDATE ${table} SET seen_by = ?, seen_at = ? WHERE child_id = ? AND id = ? AND seen_at IS NULL`, name, core.now(), childId, id);
    }
  });
}

export function callRulesOf(core: Core, childId: string): CallRules | null {
  const row = get<{ rules: string }>(core.db, 'SELECT rules FROM call_rules WHERE child_id = ?', childId);
  return row ? CallRules.parse(JSON.parse(row.rules)) : null;
}
export function saveCallRules(core: Core, { name }: Parent, { childId, rules }: Input<'saveCallRules'>): void {
  transaction(core.db, () => {
    if (rules === null) run(core.db, 'DELETE FROM call_rules WHERE child_id = ?', childId);
    else run(core.db, 'INSERT OR REPLACE INTO call_rules (child_id, rules, saved_by, saved_at) VALUES (?, ?, ?, ?)', childId, JSON.stringify(rules), name, core.now());
    record(core, { kind: 'parent', name }, 'set-calls', childId, null);
  });
}

/** Never a tell that no parent has seen. */
export function dropOldCalls(core: Core, oldest: number): void {
  run(core.db, 'DELETE FROM calls WHERE to_at <= ?', oldest);
  run(core.db, 'DELETE FROM tells WHERE at <= ? AND seen_at IS NOT NULL', oldest);
}
