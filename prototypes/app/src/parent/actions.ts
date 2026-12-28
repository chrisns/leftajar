import { ApiError, PolicyDraft, withLastingRule, type Call, type DayPlan, type Grant, type OpenCategory, type Policy, type Rule, type SiteMatch } from '@prototype/contract';
import { newId } from './ids.ts';
import { timeGrants, whyClosed } from './model.ts';
import { applyPlan, draftOf, planInScope, sortWindows, windowProblem, type Scope } from './plan.ts';
import { inWords, isHelpSite, isSettled, readTypedSite, saidAbout, siteName, withoutHomework } from './sites.ts';
import type { Weekday } from './state.ts';
import { endOfDay, iso } from './time.ts';

// Everything a parent can do, without the page. The tests drive these against the real server.

/** Words written for the parent, as opposed to a fault. */
export class Problem extends Error {}
/** The other parent got there first. fresh is theirs. */
export class Clash extends Problem {
  readonly fresh: Policy;
  constructor(message: string, fresh: Policy) { super(message); this.fresh = fresh; }
}

export type SiteAnswer = { url: string; part: boolean; category: OpenCategory; lasting: 'hour' | 'today' | 'always' };
export type House = {
  call: Call;
  /** The server's idea of the time. */
  now: () => string;
  policy: (childId: string) => Policy;
  /** Below nothing if more than the allowance has been used. */
  leftSeconds: (childId: string) => number;
  /** When the pause ends by itself. null if there is none, or it has no end. */
  pausedUntil: (childId: string) => number | null;
};
/**
 * Every pause and unpause has to outlast a laptop left in a bag for a week, or it wakes as it was. A pause with an end is no
 * different: it may be replacing one without.
 */
export const pauseWaitsDays = 7;
const and = (names: string[]): string => names.join(' and ');

export type Actions = ReturnType<typeof createActions>;
export function createActions({ call, now, policy, leftSeconds, pausedUntil }: House) {
  const at = (): number => Date.parse(now());
  const nameOf = (childId: string): string => policy(childId).childName;

  /** What was already sent on behalf of owner (an open sheet, or a request), by what was chosen. */
  const sent = new WeakMap<object, Map<string, unknown>>();
  const sentFor = (owner: object): Map<string, unknown> => {
    const held = sent.get(owner) ?? new Map<string, unknown>();
    sent.set(owner, held);
    return held;
  };
  /**
   * The grants for one choice. After a lost reply, what the server has decides: if they arrived they are the same ones
   * again, so they cannot count twice. If not they are worked out afresh, or the child would get what is left of a quarter
   * of an hour that began at the first press. The last grant is the one that counts: any before it only open the hours.
   */
  async function grantsFor(owner: object, choice: string, childId: string, make: (rules: Policy) => Grant[]): Promise<{ grants: Grant[]; arrived: boolean }> {
    const held = sentFor(owner).get(choice) as Grant[] | undefined;
    const keep = (grants: Grant[]) => { sentFor(owner).set(choice, grants); return { grants, arrived: false }; };
    if (!held) return keep(make(policy(childId)));
    const fresh = await call('getPolicy', { childId });
    const arrived = (grant: Grant): boolean => fresh.grants.some((g) => g.id === grant.id);
    if (held.length > 0 && arrived(held.at(-1)!)) return { grants: held, arrived: true };
    // The same ids where they are still free, in case the first press is only slow.
    const free = held.filter((g) => !arrived(g));
    const there = held.filter(arrived);
    // Hours that did arrive are ours, not time the child already had. They need sending again only if they are now too short.
    const again = make({ ...fresh, grants: fresh.grants.filter((g) => !there.some((ours) => ours.id === g.id)) })
      .filter((g) => g.kind !== 'hours' || !there.some((ours) => ours.kind === 'hours' && Date.parse(ours.until) >= Date.parse(g.until)));
    return keep(again.map((g) => ({ ...g, id: free.find((old) => old.kind === g.kind)?.id ?? g.id })));
  }

  /** Edits the newest policy. If someone saved in between, tries again on theirs, unless it is already done or done objects. */
  async function editPolicy(childId: string, edit: (draft: PolicyDraft) => PolicyDraft, done: (fresh: Policy) => boolean = () => false): Promise<void> {
    for (let attempt = 1; ; attempt++) {
      const fresh = await call('getPolicy', { childId });
      if (done(fresh)) return;
      try {
        await call('savePolicy', { childId, baseVersion: fresh.version, draft: PolicyDraft.parse(edit(draftOf(fresh))) });
        return;
      } catch (error) {
        if (!(error instanceof ApiError && error.code === 'conflict') || attempt === 3) throw error;
      }
    }
  }
  /** One child at a time, saying plainly if it stops half way. All of these are safe to repeat. */
  async function eachChild(childIds: readonly string[], done: string, work: (childId: string) => Promise<unknown>): Promise<string> {
    const names: string[] = [];
    for (const childId of childIds) {
      try { await work(childId); } catch (error) {
        if (names.length === 0) throw error;
        throw new Problem(`${done} for ${and(names)}, but not for ${nameOf(childId)}. ${error instanceof Problem ? error.message : 'Try again.'}`);
      }
      names.push(nameOf(childId));
    }
    return and(names);
  }

  const moreTime = (owner: object, childId: string, minutes: number, alsoUnpause: boolean) =>
    grantsFor(owner, 'time ' + minutes, childId, (rules) => timeGrants(rules, now(), leftSeconds(childId), minutes, alsoUnpause ? null : pausedUntil(childId)));

  /**
   * Stops if the other parent has said something else about this place since the page showed it, or their answer would vanish
   * without either of them knowing. The page then shows theirs, and a second press replaces it.
   */
  function checkUnchanged(shown: Policy, fresh: Policy, match: SiteMatch): void {
    if (saidAbout(shown, match, now()) === saidAbout(fresh, match, now())) return;
    throw new Clash(`Someone else has just changed ${siteName(match)} for ${fresh.childName}. It is now: ${inWords(fresh, match, now())}. Press again to replace that.`, fresh);
  }
  const saveRule = (shown: Policy, rule: Rule & { category: OpenCategory }): Promise<void> =>
    editPolicy(shown.childId, (draft) => withLastingRule(draft, rule, now(), newId), (fresh) => {
      if (isSettled(fresh, rule.match, rule.category, now())) return true; // most likely our own save, whose reply was lost
      checkUnchanged(shown, fresh, rule.match);
      return false;
    });
  const waits = (): string => iso(at() + pauseWaitsDays * 86_400_000);
  /** One id for each press on behalf of owner, so the server can tell a retry from a second wish, newer than the other parent's. */
  const onceFor = (owner: object, choice: string): string => {
    const id = (sentFor(owner).get('once ' + choice) as string | undefined) ?? newId();
    sentFor(owner).set('once ' + choice, id);
    return id;
  };
  const unpause = async (childId: string, onceId = newId()): Promise<string> => {
    await call('sendCommand', { childId, deviceId: null, expiresAt: waits(), body: { type: 'unlock' }, onceId });
    return `Unpause sent to ${nameOf(childId)}.`;
  };

  /** Which site, and the grants or lasting rule for it. */
  async function siteChange(owner: object, childId: string, answer: SiteAnswer) {
    const site = readTypedSite(answer.url);
    if (!site.ok) throw new Problem(site.problem);
    const match = answer.part && site.part ? site.part : site.whole;
    const { category, lasting } = answer;
    const choice = [siteName(match), category, lasting].join(' ');
    const { grants, arrived } = await grantsFor(owner, choice, childId, (rules) => {
      if (lasting === 'always') return []; // the rule brings what it needs with it
      const until = iso(lasting === 'hour' ? at() + 3_600_000 : endOfDay(now(), rules.timeZone));
      return [{ id: newId(), issuedAt: now(), kind: 'site', match, category, from: now(), until }];
    });
    const id = (sentFor(owner).get('rule ' + choice) as string | undefined) ?? newId();
    sentFor(owner).set('rule ' + choice, id);
    const rule = lasting === 'always' ? { id, match, category } : null;
    const length = { hour: ' for an hour', today: ' today', always: ' from now on' }[lasting];
    return { grants, arrived, rule, match, said: `${siteName(match)} is allowed for ${nameOf(childId)}${length}.${whyClosed(policy(childId), now(), leftSeconds(childId), category, grants[0]?.kind === 'site' ? grants[0].until : null)}` };
  }

  return {
    async giveTime(owner: object, childId: string, minutes: number, alsoUnpause = false): Promise<string> {
      const expiresAt = iso(endOfDay(now(), policy(childId).timeZone));
      const { grants, arrived } = await moreTime(owner, childId, minutes, alsoUnpause);
      if (!arrived) for (const grant of grants) await call('sendCommand', { childId, deviceId: null, expiresAt, body: { type: 'grant', grant } });
      if (alsoUnpause) await unpause(childId, onceFor(owner, 'unpause'));
      return `${nameOf(childId)} has ${minutes} more minutes.`;
    },
    unpause: (childId: string): Promise<string> => unpause(childId),
    /** Pressed again for the same owner after a lost reply, one that did arrive is left alone until it would have ended: a second would last longer. */
    async pause(childIds: readonly string[], minutes: number | null, note: string | null, owner: object = {}): Promise<string> {
      if (childIds.length === 0) throw new Problem('Choose at least one child.');
      const names = await eachChild(childIds, 'Pause sent', async (childId) => {
        const choice = JSON.stringify(['pause', childId, minutes, note]);
        const until = minutes === null ? null : iso(at() + minutes * 60_000);
        const before = sentFor(owner).get(choice) as { until: string | null; onceId: string } | undefined;
        const running = before && (before.until === null || Date.parse(before.until) > at());
        const mine = running ? before : { until, onceId: newId() };
        sentFor(owner).set(choice, mine);
        await call('sendCommand', { childId, deviceId: null, expiresAt: waits(), body: { type: 'lock', until, note }, onceId: mine.onceId });
      });
      return `Pause sent to ${names}.`;
    },

    async refuse(childId: string, requestId: string, note: string | null): Promise<string> {
      await call('decide', { requestId, outcome: 'declined', note, grants: [], addRule: null });
      return `Told ${nameOf(childId)} not this time.`;
    },
    async approveTime(owner: object, childId: string, requestId: string, minutes: number, note: string | null, alsoUnpause = false): Promise<string> {
      const { grants } = await moreTime(owner, childId, minutes, alsoUnpause);
      await call('decide', { requestId, outcome: 'approved', note, grants, addRule: null });
      if (alsoUnpause) await unpause(childId, onceFor(owner, 'unpause'));
      return `${nameOf(childId)} has ${minutes} more minutes.`;
    },
    async approveSite(owner: object, childId: string, requestId: string, answer: SiteAnswer, note: string | null): Promise<string> {
      const shown = policy(childId);
      const { grants, rule, match, said } = await siteChange(owner, childId, answer);
      if (rule) {
        const fresh = await call('getPolicy', { childId });
        if (!isSettled(fresh, match, rule.category, now())) checkUnchanged(shown, fresh, match);
      }
      await call('decide', { requestId, outcome: 'approved', note, grants, addRule: rule });
      return said;
    },
    /** Without waiting to be asked. */
    async allowSite(owner: object, childId: string, answer: SiteAnswer): Promise<string> {
      const shown = policy(childId);
      const { grants, arrived, rule, said } = await siteChange(owner, childId, answer);
      if (rule) await saveRule(shown, rule);
      else if (!arrived) {
        for (const grant of grants) if (grant.kind === 'site') await call('sendCommand', { childId, deviceId: null, expiresAt: grant.until, body: { type: 'grant', grant } });
      }
      return said;
    },

    /** base is the policy these edits started from. */
    async setHours(childId: string, base: Policy, scope: Scope, typed: DayPlan, movedDays: readonly Weekday[] = []): Promise<string> {
      const problem = windowProblem(typed.leisureWindows) ?? windowProblem(typed.homeworkWindows);
      if (problem) throw new Problem(problem);
      const plan = { ...typed, leisureWindows: sortWindows(typed.leisureWindows), homeworkWindows: sortWindows(typed.homeworkWindows) };
      // Written out, so that the order the fields were typed or stored in makes no difference.
      const asText = (p: DayPlan | undefined): string => JSON.stringify(p && [p.leisureMinutes, ...[p.leisureWindows, p.homeworkWindows].map((ws) => sortWindows(ws).map((w) => [w.from, w.to]))]);
      const relevant = (p: Policy): string => JSON.stringify([planInScope(p, scope), movedDays.map((d) => p.week[d])]);
      await editPolicy(childId, (draft) => {
        const next = applyPlan(draft, scope, plan);
        if (scope.kind !== 'plan') return next;
        return { ...next, week: { ...next.week, ...Object.fromEntries(movedDays.map((d) => [d, scope.name])) } };
      }, (fresh) => {
        const theirs = planInScope(fresh, scope);
        // Already as wanted: most likely our own save, whose reply was lost.
        if (asText(theirs) === asText(plan) && (scope.kind !== 'plan' || movedDays.every((d) => fresh.week[d] === scope.name))) return true;
        if (relevant(fresh) === relevant(base)) return false;
        throw new Clash(`Someone else changed this while you were editing${theirs ? `, to ${theirs.leisureMinutes} min of free time` : ''}. Save again to replace theirs with yours.`, fresh);
      });
      return `${nameOf(childId)}'s hours are saved.`;
    },

    async addHomeworkSite(childIds: readonly string[], match: SiteMatch): Promise<string> {
      if (childIds.length === 0) throw new Problem('Choose at least one child.');
      if (childIds.some((id) => isHelpSite(policy(id), match))) throw new Problem('Help sites are always open and never recorded. There is nothing to add.');
      const shown = new Map(childIds.map((id) => [id, policy(id)])); // now, as the page may look again half way
      const names = await eachChild(childIds, 'Added', (childId) => saveRule(shown.get(childId)!, { id: newId(), match, category: 'homework' }));
      return `${siteName(match)} now counts as homework for ${names}.`;
    },
    async removeHomeworkSite(childIds: readonly string[], match: SiteMatch): Promise<string> {
      const names = await eachChild(childIds, 'Removed', (childId) => editPolicy(childId, (draft) => withoutHomework(draft, match),
        (fresh) => { const left = withoutHomework(fresh, match); return left.rules.length === fresh.rules.length && left.grants.length === fresh.grants.length; }));
      return `${siteName(match)} no longer counts as homework for ${names}.`;
    },
  };
}
