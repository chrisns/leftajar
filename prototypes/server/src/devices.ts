import { randomUUID } from 'node:crypto';
import { ApiError, isConfidential, type Caller, type Command, type DeviceView, type Input, type LeisureUsed, type Policy } from '@prototype/contract';
import { daySeconds, iso, type Core } from './core.ts';
import { all, get, run } from './db.ts';
import { issuedAt } from './policies.ts';
import { hash, newCode, newToken } from './secrets.ts';

const codeLifeMs = 10 * 60_000;
const allowedFailures = 30;

/** A new code replaces the child's last one. */
export function createCode(core: Core, childId: string): { code: string; expiresAt: string } {
  const code = newCode();
  const expiresAt = core.now() + codeLifeMs;
  run(core.db, 'INSERT OR REPLACE INTO enrolment_codes (child_id, code_hash, expires_at) VALUES (?, ?, ?)', childId, hash(code), expiresAt);
  return { code, expiresAt: iso(expiresAt) };
}

/** One limit for the whole server, because the contract does not tell a handler who is calling. */
export class GuessLimit {
  #failures: number[] = [];
  readonly #core: Core;
  constructor(core: Core) { this.#core = core; }

  check(): void {
    this.#failures = this.#failures.filter((at) => at > this.#core.now() - codeLifeMs);
    if (this.#failures.length >= allowedFailures) throw new ApiError('too-many', 'Too many wrong codes. Try again in ten minutes');
  }
  fail(): void {
    this.#failures.push(this.#core.now());
    if (this.#failures.length === allowedFailures) this.#core.notify({ kind: 'enrolment-guessing' });
  }
}

/** Call inside a transaction. Uses the code up; null if it was wrong, used or too old. */
export function enrolDevice(core: Core, input: Input<'enrol'>): { deviceId: string; childId: string; token: string } | null {
  const row = get<{ child_id: string }>(core.db,
    'DELETE FROM enrolment_codes WHERE code_hash = ? AND expires_at > ? RETURNING child_id', hash(input.code), core.now());
  if (!row) return null;
  const deviceId = randomUUID();
  const token = newToken();
  run(core.db, 'INSERT INTO devices (id, child_id, token_hash, name, enrolled_at, extension_version) VALUES (?, ?, ?, ?, ?, ?)',
    deviceId, row.child_id, hash(token), input.deviceName, core.now(), input.extensionVersion);
  return { deviceId, childId: row.child_id, token };
}

export function identifyDevice(core: Core, token: string): Caller | null {
  const row = get<{ id: string; child_id: string }>(core.db, 'SELECT id, child_id FROM devices WHERE token_hash = ?', hash(token));
  return row ? { kind: 'device', deviceId: row.id, childId: row.child_id } : null;
}

/** Call inside a transaction. */
export function recordHeartbeat(core: Core, deviceId: string, policy: Policy, input: Input<'sync'>): void {
  const { policyVersion, policyIssuedAt } = input;
  // A policy this server never made: it was put back from a backup. 0 is behind every version, which is what a parent should see.
  const held = policyIssuedAt === undefined || issuedAt(core, policy.childId, policyVersion) === policyIssuedAt ? policyVersion : 0;
  const tab = input.tab && !isConfidential(policy, input.tab.url) ? JSON.stringify(input.tab) : null;
  run(core.db, 'UPDATE devices SET last_seen_at = ?, extension_version = ?, policy_version = ?, locked = ?, tab_json = ? WHERE id = ?',
    core.now(), input.extensionVersion, held, input.locked ? 1 : 0, tab, deviceId);
  // A late or repeated heartbeat must not hand time back, so the day's total only rises.
  run(core.db, `INSERT INTO leisure (device_id, local_date, seconds) VALUES (?, ?, ?)
    ON CONFLICT DO UPDATE SET seconds = MAX(seconds, excluded.seconds)`,
    deviceId, input.leisureHere.localDate, input.leisureHere.seconds);
}

/** From the totals laptops report, never from activity: uploads arrive late and are deleted. */
export function leisureUsed(core: Core, childId: string, localDate: string, exceptDevice: string | null): LeisureUsed {
  const row = get<{ total: number }>(core.db, `SELECT COALESCE(SUM(seconds), 0) AS total FROM leisure
    JOIN devices ON devices.id = device_id WHERE child_id = ? AND local_date = ? AND device_id IS NOT ?`, childId, localDate, exceptDevice);
  return { localDate, seconds: daySeconds(row!.total) };
}

export const deviceIds = (core: Core, childId: string): string[] =>
  all<{ id: string }>(core.db, 'SELECT id FROM devices WHERE child_id = ? ORDER BY enrolled_at, id', childId).map((r) => r.id);

/** So a parent's page still knows what it sent after a reload, and the other parent's page knows too. */
function latestPause(core: Core, deviceId: string): Pick<DeviceView, 'pause'> {
  const row = get<{ json: string; ack_json: string | null }>(core.db, `SELECT json, ack_json FROM commands
    WHERE device_id = ? AND json_extract(json, '$.body.type') IN ('lock', 'unlock') ORDER BY issued_at DESC LIMIT 1`, deviceId);
  if (!row) return {};
  const { body, expiresAt } = JSON.parse(row.json) as Command;
  const arrived = row.ack_json !== null;
  const until = body.type === 'lock' ? body.until : 'ended';
  const over = arrived ? until === 'ended' : Date.parse(expiresAt) <= core.now();
  if (over || (until !== null && until !== 'ended' && Date.parse(until) <= core.now())) return {};
  return { pause: { until, arrived } };
}

type DeviceRow = {
  id: string; name: string; extension_version: string; last_seen_at: number | null; policy_version: number; locked: number; tab_json: string | null;
};
export const deviceViews = (core: Core, childId: string): DeviceView[] =>
  all<DeviceRow>(core.db, 'SELECT * FROM devices WHERE child_id = ? ORDER BY enrolled_at, id', childId).map((row) => ({
    ...latestPause(core, row.id),
    deviceId: row.id, name: row.name, extensionVersion: row.extension_version,
    lastSeenAt: row.last_seen_at === null ? null : iso(row.last_seen_at),
    policyVersion: row.policy_version, locked: row.locked === 1,
    tab: row.tab_json === null ? null : JSON.parse(row.tab_json) as DeviceView['tab'],
  }));
