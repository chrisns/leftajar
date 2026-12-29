import { ApiError } from '@leftajar/contract';
import type { ControlCore } from './shared.ts';
import { all, get, run } from '../db.ts';
import { keptSince } from '../core.ts';

/** Not in the record, which must never say which picture and outlives them all. */
export function openedPicture(core: ControlCore, pictureId: string): void {
  if (!get(core.db, 'SELECT 1 FROM pictures WHERE id = ? AND at > ?', pictureId, keptSince(core))) throw new ApiError('not-found', 'No such picture');
  run(core.db, 'INSERT INTO opened (picture_id) VALUES (?) ON CONFLICT DO NOTHING', pictureId);
}
export const openedBetween = (core: ControlCore, childId: string, from: number, to: number): string[] => all<{ id: string }>(core.db,
  'SELECT p.id FROM opened o JOIN pictures p ON p.id = o.picture_id WHERE p.child_id = ? AND p.at >= ? AND p.at < ? AND p.at > ? ORDER BY p.at, p.id', childId, from, to, keptSince(core)).map((r) => r.id);
