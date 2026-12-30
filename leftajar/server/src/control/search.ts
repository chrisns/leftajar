import type { Searched } from '@leftajar/contract';
import { open, type ControlCore } from './shared.ts';
import { iso, keptSince } from '../core.ts';
import { all } from '../db.ts';

const about = (id: string): string => `search:${id}`;

/** Nobody can search yet, so there are none. The child's page is ready to show them when there are. */
export const searchesBetween = (core: ControlCore, childId: string, from: number, to: number): Searched[] =>
  all<{ id: string; by_parent: string; at: number; sealed: Uint8Array }>(core.db,
    'SELECT id, by_parent, at, sealed FROM searches WHERE child_id = ? AND at >= ? AND at < ? AND at > ? ORDER BY at, id', childId, from, to, keptSince(core))
    .map((r) => ({ by: r.by_parent, at: iso(r.at), words: open<string>(core, r.sealed, about(r.id)) }));
