import { createHash, randomUUID } from 'node:crypto';
import type { Ack, Command, Policy } from '@prototype/contract';
import { isConfidential } from '@prototype/contract';
import { iso, type Core } from './core.ts';
import { all, get, run } from './db.ts';

/** Call inside a transaction, and wake the child afterwards. */
export function queueCommand(core: Core, deviceId: string, body: Command['body'], expiresAt: number, id: string = randomUUID()): string {
  // The laptop lets the latest lock or unlock win, so no two may share a moment, even if this clock steps back.
  const last = get<{ at: number | null }>(core.db, 'SELECT MAX(issued_at) AS at FROM commands WHERE device_id = ?', deviceId)?.at ?? 0;
  const issuedAt = Math.max(core.now(), last + 1);
  const command: Command = { id, issuedAt: iso(issuedAt), expiresAt: iso(expiresAt), body };
  run(core.db, 'INSERT INTO commands (id, device_id, issued_at, expires_at, json) VALUES (?, ?, ?, ?, ?)',
    command.id, deviceId, issuedAt, expiresAt, JSON.stringify(command));
  return command.id;
}

/** One press for one laptop always gives the same id, so the commands table itself remembers what has been sent. */
export const idFor = (onceId: string, deviceId: string): string => createHash('sha256').update(JSON.stringify([onceId, deviceId])).digest('base64url');
export const isKnown = (core: Core, id: string): boolean => get(core.db, 'SELECT 1 FROM commands WHERE id = ?', id) !== undefined;

/** Everything unacknowledged, expired ones included: the laptop answers those with "expired". */
export const waitingCommands = (core: Core, deviceId: string): Command[] =>
  all<{ json: string }>(core.db, 'SELECT json FROM commands WHERE device_id = ? AND ack_json IS NULL ORDER BY seq', deviceId)
    .map((row) => JSON.parse(row.json) as Command);

/** An unknown, repeated or another laptop's id is ignored: refusing it would stop this laptop syncing at all. */
export function acknowledge(core: Core, deviceId: string, policy: Policy, acks: readonly Ack[]): void {
  for (const ack of acks) {
    const names = ack.detail !== null && namesConfidential(policy, ack.detail);
    run(core.db, 'UPDATE commands SET ack_json = ? WHERE id = ? AND device_id = ? AND ack_json IS NULL',
      JSON.stringify(names ? { ...ack, detail: null } : ack), ack.commandId, deviceId);
  }
}

const namesConfidential = (policy: Policy, text: string): boolean =>
  policy.confidential.some(({ domain }) => text.toLowerCase().includes(domain)) ||
  text.split(/\s+/).some((word) => isConfidential(policy, word));
