import { addDays, ApiError, type ChildControl, type Input, type Laptop, type Output } from '@leftajar/contract';
import { gaveBackToday } from './answers.ts';
import { recentAnswers } from './asks.ts';
import type { News } from './news.ts';
import { allConfirmed, heardBack, ordersNow } from './orders.ts';
import { codesToTell, heardCodes } from './plane-codes.ts';
import { versionToTell } from './rules.ts';
import { close, dayNow, open, type ControlCore } from './shared.ts';
import { usedOn } from './used.ts';
import { get, run, transaction } from '../db.ts';
import { iso } from '../core.ts';

/**
 * While a laptop has not confirmed something, it is not kept waiting long: our last reply may have been lost. Not zero, or
 * one that never confirms would ask again without a pause.
 */
const shortWaitMs = 2000;
const about = (laptopId: string): string => `rules-refused:${laptopId}`;

/** What it says is saved first, so "done" stands even if the reply never arrives. No fault in the stored rules can stop an order: they are not opened here. */
export async function checkIn(core: ControlCore, news: News, laptop: Laptop, said: Input<'checkIn'>, gone: AbortSignal): Promise<Output<'checkIn'>> {
  const token = tokenOf(core, laptop);
  transaction(core.db, () => {
    heardBack(core, laptop, said.done);
    heardCodes(core, laptop, said.codes);
    run(core.db, `INSERT INTO check_ins (laptop_id, at, rules_version, refused, knows_codes) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT DO UPDATE SET at = excluded.at, rules_version = excluded.rules_version, refused = excluded.refused, knows_codes = excluded.knows_codes`,
    laptop.deviceId, core.now(), said.rulesVersion, said.rulesRefused === null ? null : close(core, said.rulesRefused, about(laptop.deviceId)), Number(said.codes !== undefined));
  });
  if (said.toldOfReading === undefined) core.toldOfReading.delete(laptop.deviceId);
  else core.toldOfReading.set(laptop.deviceId, { childId: laptop.childId, at: Date.parse(said.toldOfReading) });
  const settled = allConfirmed(core, laptop) && codesToTell(core, laptop, said.codes) === undefined && (said.rulesRefused !== null || versionToTell(core, laptop.childId, said.rulesVersion) <= said.rulesVersion);
  await news.wait(laptop, settled ? said.waitSeconds * 1000 : Math.min(said.waitSeconds * 1000, shortWaitMs), gone);
  // Removed, or handed to another child, while it waited.
  if (tokenOf(core, laptop) !== token) throw new ApiError('unauthorised', 'Unknown or missing sign-in');
  const today = dayNow(core);
  const gaveBack = toldOfGiveBack(core, laptop.childId);
  const codes = codesToTell(core, laptop, said.codes);
  const reply = {
    serverTime: iso(core.now()), rulesVersion: versionToTell(core, laptop.childId, said.rulesVersion), orders: ordersNow(core, laptop.childId),
    used: [addDays(today, -1), today].map((day) => usedOn(core, laptop.childId, day)), askAnswers: recentAnswers(core, laptop.childId), ...(codes && { codes }), ...(gaveBack.length > 0 && { gaveBack }),
  };
  news.told(laptop, gone);
  return reply;
}

/** A courtesy to the child, reckoned from rules that may be unreadable. It must never cost them an order. The laptop's own myRules says what is wrong. */
function toldOfGiveBack(core: ControlCore, childId: string): ReturnType<typeof gaveBackToday> {
  try { return gaveBackToday(core, childId); } catch { return []; }
}

const tokenOf = (core: ControlCore, { deviceId }: Laptop): string | null =>
  get<{ token_hash: string | null }>(core.db, 'SELECT token_hash FROM laptops WHERE id = ?', deviceId)?.token_hash ?? null;

export function lastCheckIn(core: ControlCore, laptopId: string): Pick<ChildControl['laptops'][number], 'rulesVersion' | 'rulesRefused' | 'lastCheckIn'> {
  const row = get<{ at: number; rules_version: number; refused: Uint8Array | null }>(core.db, 'SELECT * FROM check_ins WHERE laptop_id = ?', laptopId);
  return { rulesVersion: row?.rules_version ?? 0, rulesRefused: row?.refused ? open<string>(core, row.refused, about(laptopId)) : null, lastCheckIn: row ? iso(row.at) : null };
}
