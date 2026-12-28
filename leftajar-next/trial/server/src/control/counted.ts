import type { Counted, Laptop } from '@leftajar/contract';
import type { ControlCore } from './shared.ts';
import { all, run, transaction } from '../db.ts';
import { iso, keptSince, minuteMs } from '../core.ts';

const clockSlackMs = 10 * minuteMs;
export type CountedHere = Counted & { deviceId: string };

/**
 * One odd minute must not cost the laptop the other 499, so one from the future or past its days is left out and nothing
 * is said. The laptop still drops it: the day it falls on is in the reply.
 */
export function saveCounted(core: ControlCore, laptop: Laptop, minutes: readonly Counted[]): void {
  transaction(core.db, () => {
    for (const { at, as, seconds, claimId } of minutes) {
      const moment = Date.parse(at);
      if (moment > core.now() + clockSlackMs || moment <= keptSince(core)) continue;
      run(core.db, `INSERT INTO counted (laptop_id, at, counted_as, child_id, seconds, claim_id) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT DO UPDATE SET seconds = excluded.seconds, claim_id = excluded.claim_id WHERE excluded.seconds > counted.seconds`,
      laptop.deviceId, moment, as, laptop.childId, seconds, claimId);
    }
  });
}

export function countedBetween(core: ControlCore, childId: string, from: number, to: number): CountedHere[] {
  return all<{ laptop_id: string; at: number; counted_as: Counted['as']; seconds: number; claim_id: string | null }>(core.db,
    'SELECT * FROM counted WHERE child_id = ? AND at >= ? AND at < ? AND at > ? ORDER BY at, laptop_id, counted_as', childId, from, to, keptSince(core))
    .map((r) => ({ deviceId: r.laptop_id, at: iso(r.at), as: r.counted_as, seconds: r.seconds, claimId: r.claim_id }));
}
