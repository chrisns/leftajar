import { ApiError, localNow, Policy, type Grant, type PolicyDraft } from '@prototype/contract';
import * as z from 'zod';
import { iso, type Core } from './core.ts';
import { all, get, run, transaction } from './db.ts';

/** Who exists. There is no call to add a child, so a file the parents write is the only way in. */
export const Household = z.strictObject({
  parents: z.array(z.strictObject({ name: z.string().trim().min(1).max(100) })).min(1),
  policies: z.array(Policy).min(1),
});
export type Household = z.infer<typeof Household>;

/** Adds children the database has not met. Never touches one it has: the parents' page owns the policy after that. */
export function seedChildren(core: Core, policies: readonly Policy[]): void {
  transaction(core.db, () => {
    for (const policy of policies) {
      if (get(core.db, 'SELECT 1 FROM policies WHERE child_id = ?', policy.childId)) continue;
      store(core, Policy.parse(policy), 'household file');
    }
  });
}

const store = (core: Core, policy: Policy, by: string): void => {
  run(core.db, 'INSERT INTO policies (child_id, version, saved_at, saved_by, json) VALUES (?, ?, ?, ?, ?)',
    policy.childId, policy.version, core.now(), by, JSON.stringify(policy));
};

export function currentPolicy(core: Core, childId: string): Policy {
  const row = get<{ json: string }>(core.db, 'SELECT json FROM policies WHERE child_id = ? ORDER BY version DESC LIMIT 1', childId);
  if (!row) throw new ApiError('not-found', 'No such child');
  return JSON.parse(row.json) as Policy;
}

export const issuedAt = (core: Core, childId: string, version: number): string | undefined =>
  get<{ at: string }>(core.db, "SELECT json_extract(json, '$.issuedAt') AS at FROM policies WHERE child_id = ? AND version = ?", childId, version)?.at;

export const childIds = (core: Core): string[] =>
  all<{ child_id: string }>(core.db, 'SELECT DISTINCT child_id FROM policies ORDER BY child_id').map((r) => r.child_id);

export const today = (core: Core, policy: Policy): string => localNow(iso(core.now()), policy.timeZone).localDate;

/**
 * The only way a policy changes. Call it inside a transaction, and wake the child afterwards.
 * Every change is a new version, and grants that have run out are left behind.
 */
export function changePolicy(core: Core, childId: string, by: string, change: (current: Policy) => PolicyDraft): Policy {
  const current = currentPolicy(core, childId);
  const next = { ...current, ...change(current) };
  const parsed = Policy.safeParse({
    ...next,
    childId, childName: current.childName, version: current.version + 1, issuedAt: iso(core.now()),
    grants: next.grants.filter((grant) => !isOver(core, next as Policy, grant)),
  });
  if (!parsed.success) throw new ApiError('bad-request', z.prettifyError(parsed.error));
  store(core, parsed.data, by);
  return parsed.data;
}

const isOver = (core: Core, policy: Policy, grant: Grant): boolean =>
  grant.kind === 'time' ? grant.localDate < today(core, policy) : Date.parse(grant.until) <= core.now();

/** Re-adding the same grant changes nothing. */
export function withGrants(core: Core, policy: Policy, added: readonly Grant[]): Grant[] {
  const grants = [...policy.grants];
  for (const grant of added) {
    if (isOver(core, policy, grant)) throw new ApiError('bad-request', 'That grant is already over');
    const existing = grants.find((g) => g.id === grant.id);
    if (!existing) grants.push(grant);
    else if (JSON.stringify(existing) !== JSON.stringify(grant)) throw new ApiError('bad-request', 'That grant id is already used');
  }
  return grants;
}
