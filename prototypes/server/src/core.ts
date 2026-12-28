import type { Db } from './db.ts';
import { run } from './db.ts';
import type { Hub } from './hub.ts';
import type { Notice } from './notify.ts';

/** What every part of the server shares. */
export type Core = {
  db: Db;
  hub: Hub;
  /** Epoch milliseconds. */
  now: () => number;
  screenshotDir: string;
  databaseFile: string;
  /** Room left on the disk that holds the data. */
  freeBytes: () => Promise<number>;
  /** For a fault that the caller works around, so that somebody still hears of it. */
  report: (error: unknown) => void;
  /** Never waits and never throws: a broken notifier must not break a request. */
  notify: (notice: Notice) => void;
};

export const iso = (milliseconds: number): string => new Date(milliseconds).toISOString();
/** The contract caps a day's seconds; sums over several laptops could pass it. */
export const daySeconds = (seconds: number): number => Math.min(86_400, seconds);

export type AuditAction =
  | 'signed-in' | 'policy-saved' | 'command-sent' | 'request-decided' | 'enrolment-code-created' | 'picture-viewed';

/** Say what was done, never which page it was about. */
export function audit(core: Core, parent: string, action: AuditAction, childId: string | null, detail: string | null): void {
  run(core.db, 'INSERT INTO audit (at, parent, action, child_id, detail) VALUES (?, ?, ?, ?, ?)',
    core.now(), parent, action, childId, detail);
}
