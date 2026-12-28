import { isConfidential, type ActivityReport, type ActivitySpan, type BlockedVisit, type DayView } from '@prototype/contract';
import { daySeconds, type Core } from './core.ts';
import { all, run, transaction } from './db.ts';
import { currentPolicy } from './policies.ts';
import { pictureList } from './screenshots.ts';

/**
 * Sending the same report twice is harmless. Confidential pages are dropped without an error: an error would make the
 * laptop send them again for ever.
 */
export function saveActivity(core: Core, device: { deviceId: string; childId: string }, report: ActivityReport): void {
  transaction(core.db, () => {
    const policy = currentPolicy(core, device.childId);
    const save = (kind: 'span' | 'blocked', item: ActivitySpan | BlockedVisit): void => {
      if (isConfidential(policy, item.tab.url)) return;
      run(core.db, `INSERT INTO activity (device_id, kind, id, child_id, local_date, received_at, json) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT DO NOTHING`, device.deviceId, kind, item.id, device.childId, item.localDate, core.now(), JSON.stringify(item));
    };
    report.spans.forEach((span) => save('span', span));
    report.blocked.forEach((visit) => save('blocked', visit));
  });
}

/** The parent and the child both get exactly this. */
export function dayView(core: Core, childId: string, localDate: string): DayView {
  currentPolicy(core, childId);
  const load = <T>(kind: 'span' | 'blocked'): T[] => all<{ json: string }>(core.db,
    'SELECT json FROM activity WHERE child_id = ? AND local_date = ? AND kind = ?', childId, localDate, kind)
    .map((row) => JSON.parse(row.json) as T);
  const spans = load<ActivitySpan>('span').sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
  const blocked = load<BlockedVisit>('blocked').sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const seconds = (category: ActivitySpan['category']): number =>
    daySeconds(spans.filter((s) => s.category === category).reduce((sum, s) => sum + s.activeSeconds, 0));
  return {
    childId, localDate, spans, blocked,
    seconds: { homework: seconds('homework'), always: seconds('always'), leisure: seconds('leisure') },
    screenshots: pictureList(core, childId, localDate),
  };
}
