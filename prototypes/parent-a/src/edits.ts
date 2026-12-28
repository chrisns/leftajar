import {
  ApiError, PolicyDraft, type Call, type Category, type Grant, type ParentCommand, type Policy, type SiteMatch,
} from '@prototype/contract';
import { sameSite } from './site.ts';
import { endOfDay, type SiteAnswer } from './state.ts';
import { iso, minute } from './time.ts';

/** Not crypto.randomUUID: that is missing when a page is served over plain http at home. */
export const newId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

export class ChangedElsewhere extends Error {}

export function draftOf(policy: Policy): PolicyDraft {
  const { childId: _id, childName: _name, version: _version, issuedAt: _issued, ...draft } = policy;
  return draft;
}

/** Applies a change to the newest policy. If the other parent saves in between, it is applied again to theirs. */
export async function editPolicy(call: Call, childId: string, change: (latest: Policy) => PolicyDraft): Promise<Policy> {
  for (let attempt = 1; ; attempt++) {
    const latest = await call('getPolicy', { childId });
    try {
      return await call('savePolicy', { childId, baseVersion: latest.version, draft: change(latest) });
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'conflict') || attempt === 3) throw error;
    }
  }
}

export const setSite = (policy: Policy, match: SiteMatch, category: Category): PolicyDraft => ({
  ...draftOf(policy),
  rules: [...policy.rules.filter((r) => !sameSite(r.match, match)), { id: newId(), match, category }],
});
export const removeHomeworkSite = (policy: Policy, match: SiteMatch): PolicyDraft => ({
  ...draftOf(policy),
  rules: policy.rules.filter((r) => !(r.category === 'homework' && sameSite(r.match, match))),
});

type Week = Pick<PolicyDraft, 'plans' | 'week'>;
/** Refuses to overwrite a week that someone else changed while this one was on screen. */
export const setWeek = (seen: Policy, next: Week) => (latest: Policy): PolicyDraft => {
  const key = (w: Week): string => JSON.stringify([w.plans, w.week]);
  if (key(latest) !== key(seen)) throw new ChangedElsewhere('The other parent changed this week while you were editing.');
  return { ...draftOf(latest), ...next };
};

export async function sendGrants(call: Call, childId: string, grants: readonly Grant[]): Promise<void> {
  // Hours come first in the list: minutes without open hours are no use, hours without minutes do no harm.
  for (const grant of grants) {
    const expiresAt = grant.kind === 'time' ? iso(Date.parse(grant.issuedAt) + 1440 * minute) : grant.until;
    await call('sendCommand', { childId, deviceId: null, expiresAt, body: { type: 'grant', grant } });
  }
}

/** until null means until a parent ends it. A laptop that stays off for a day never starts it. */
export async function sendPause(call: Call, childId: string, now: number, until: number | null, note: string | null): Promise<void> {
  const body: ParentCommand = { type: 'lock', until: until === null ? null : iso(until), note };
  await call('sendCommand', { childId, deviceId: null, expiresAt: iso(until ?? now + 1440 * minute), body });
}
export async function sendUnpause(call: Call, childId: string, now: number): Promise<void> {
  await call('sendCommand', { childId, deviceId: null, expiresAt: iso(now + 1440 * minute), body: { type: 'unlock' } });
}

export const siteGrant = (match: SiteMatch, category: SiteAnswer['as'], until: number, id: string, now: number): Grant =>
  ({ id, issuedAt: iso(now), kind: 'site', match, category, from: iso(now), until: iso(until) });

export async function approveSite(call: Call, requestId: string, answer: SiteAnswer, id: string, now: number): Promise<void> {
  const { match, as: category, until } = answer;
  await call('decide', {
    requestId, outcome: 'approved', note: null,
    grants: until === 'always' ? [] : [siteGrant(match, category, until, id, now)],
    addRule: until === 'always' ? { id, match, category } : null,
  });
}
export const siteUntil = (policy: Policy, now: number, choice: 'hour' | 'today' | 'always'): number | 'always' =>
  choice === 'always' ? 'always' : choice === 'hour' ? now + 60 * minute : endOfDay(policy, now);
