import type { ChildControl, Laptop, LaptopApps } from '@leftajar/contract';
import { close, open, type ControlCore } from './shared.ts';
import { get, run } from '../db.ts';
import { iso, keptSince } from '../core.ts';

const about = (laptopId: string): string => `apps:${laptopId}`;
/** The whole of it each time, in the place of what was there. */
export function saveApps(core: ControlCore, laptop: Laptop, apps: LaptopApps): void {
  if (apps.guard === 'off') { run(core.db, 'DELETE FROM laptop_apps WHERE laptop_id = ?', laptop.deviceId); return; }
  run(core.db, `INSERT INTO laptop_apps (laptop_id, child_id, at, sealed) VALUES (?, ?, ?, ?)
    ON CONFLICT DO UPDATE SET child_id = excluded.child_id, at = excluded.at, sealed = excluded.sealed`, laptop.deviceId, laptop.childId, core.now(), close(core, apps, about(laptop.deviceId)));
}
/** Never what it said when it was another child's. */
export function appsOn(core: ControlCore, laptopId: string, childId: string): Pick<ChildControl['laptops'][number], 'apps'> {
  const row = get<{ at: number; sealed: Uint8Array }>(core.db, 'SELECT at, sealed FROM laptop_apps WHERE laptop_id = ? AND child_id = ? AND at > ?', laptopId, childId, keptSince(core));
  return row ? { apps: { ...open<LaptopApps>(core, row.sealed, about(laptopId)), at: iso(row.at) } } : {};
}
