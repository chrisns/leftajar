import { ApiError } from '@leftajar/contract';
import type { ControlCore } from './shared.ts';
import { all, get, run } from '../db.ts';
import { heldNow, isHeld } from '../keeps.ts';

/** What a parent keeps is shown past its days, so it can be opened then too. Not in the record, which must never say which picture and outlives them all. */
export function openedPicture(core: ControlCore, pictureId: string): void {
  if (!get(core.db, `SELECT 1 FROM pictures WHERE id = ? AND ${isHeld('pictures')}`, pictureId, ...heldNow(core))) throw new ApiError('not-found', 'No such picture');
  run(core.db, 'INSERT INTO opened (picture_id) VALUES (?) ON CONFLICT DO NOTHING', pictureId);
}
export const openedBetween = (core: ControlCore, childId: string, from: number, to: number): string[] => all<{ id: string }>(core.db,
  `SELECT id FROM pictures JOIN opened ON picture_id = id WHERE child_id = ? AND at >= ? AND at < ? AND ${isHeld('pictures')} ORDER BY at, id`, childId, from, to, ...heldNow(core)).map((r) => r.id);
