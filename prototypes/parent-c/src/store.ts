import {
  ApiError, localNow, type Call, type DayPlan, type DayView, type DecisionInput, type LocalNow, type Overview, type ParentCommand, type Policy, type PolicyDraft, type Weekday,
} from '@prototype/contract';
import { applyPlan, draftOf, samePlan, sayDays, sourceFor, type DaySource, type Scope } from './plan.ts';
import { addDays, DAY, instantAt, minutesInto, toInstant, weekdayOf } from './time.ts';

export type Child = Overview['children'][number];
export type Request = Overview['openRequests'][number];
/** An edit not yet saved. It remembers the hours it began from, so a rival change to them is noticed. */
export type Edit = { source: DaySource; plan: DayPlan };
export type View = 'today' | 'week';
/** What the hours view shows: a weekday, or a holiday by its last date. */
export type Pick = { kind: 'weekday'; day: Weekday } | { kind: 'date'; localDate: string };
export type SaveOption = { label: string; scope: (childId: string) => Scope };
export type Notice = { text: string; bad: boolean };

/** A laptop checks in at least every 25 seconds, so three missed turns is silence. */
const SILENT_AFTER = 90_000;

export type Store = ReturnType<typeof createStore>;
export function createStore(call: Call, clock: () => number, changed: () => void) {
  let overview: Overview | null = null;
  let skew = 0;
  const policies = new Map<string, Policy>();
  const days = new Map<string, DayView>();
  const edits = new Map<string, Edit>();
  /** Pause or resume sent, laptop not yet seen to obey. */
  const waiting = new Map<string, boolean>();
  let notice: Notice | null = null;
  let loadProblem: string | null = null;

  const now = (): string => toInstant(clock() + skew);
  const policyOf = (childId: string): Policy => {
    const policy = policies.get(childId);
    if (!policy) throw new Error('No policy loaded for ' + childId);
    return policy;
  };
  const store = {
    view: 'today' as View,
    weekPick: { kind: 'weekday', day: 'mon' } as Pick,
    now,
    get children(): Child[] { return overview?.children ?? []; },
    get requests(): Request[] { return overview?.openRequests ?? []; },
    get notice(): Notice | null { return notice; },
    get loadProblem(): string | null { return loadProblem; },
    policyOf, edits, waiting,
    childOf: (childId: string): Child => {
      const child = store.children.find((c) => c.childId === childId);
      if (!child) throw new Error('No child ' + childId);
      return child;
    },
    today: (childId: string): LocalNow => localNow(now(), policyOf(childId).timeZone),
    minute: (childId: string): number => minutesInto(now(), policyOf(childId).timeZone),
    dayOf: (childId: string): DayView | null => {
      const day = days.get(childId);
      return day?.localDate === store.today(childId).localDate ? day : null;
    },
    leftSeconds: (childId: string): number => {
      const child = store.childOf(childId);
      const used = child.leisureToday.localDate === store.today(childId).localDate ? child.leisureToday.seconds : 0;
      return Math.max(0, child.leisureAllowanceSeconds - used);
    },
    isSilent: (device: Child['devices'][number]): boolean =>
      device.lastSeenAt === null || Date.parse(now()) - Date.parse(device.lastSeenAt) > SILENT_AFTER,

    // ---------- Editing hours ----------

    /** The date whose plan is on screen. A weekday uses its next ordinary date, so a holiday does not hide the school plan. */
    sourceOnScreen: (childId: string): DaySource => {
      const policy = policyOf(childId);
      if (store.view === 'today') return sourceFor(policy, store.today(childId).localDate);
      if (store.weekPick.kind === 'date') return sourceFor(policy, store.weekPick.localDate);
      const name = policy.week[store.weekPick.day];
      return { plan: policy.plans[name]!, name, calendarLabel: null, oneDay: false };
    },
    planOnScreen: (childId: string): DayPlan => edits.get(childId)?.plan ?? store.sourceOnScreen(childId).plan,
    editPlan: (childId: string, plan: DayPlan): void => {
      const source = edits.get(childId)?.source ?? store.sourceOnScreen(childId);
      if (samePlan(plan, source.plan)) edits.delete(childId);
      else edits.set(childId, { source, plan });
      changed();
    },
    dropEdits: (): void => { edits.clear(); changed(); },
    show: (view: View): void => { edits.clear(); store.view = view; notice = null; changed(); },
    pick: (pick: Pick): void => { edits.clear(); store.weekPick = pick; changed(); },

    /** The ways the edits on screen could be saved, first one first. */
    scopes: (): SaveOption[] => {
      const ids = [...edits.keys()];
      const every = { label: '', scope: (id: string): Scope => ({ kind: 'plan', name: edits.get(id)!.source.name }) };
      const names = new Set(ids.map((id) => sayDays(policyOf(id), edits.get(id)!.source.name)));
      every.label = names.size === 1 ? capital([...names][0]!) : 'Every day like this';
      const once = { label: 'Just today', scope: (id: string): Scope => ({ kind: 'date', localDate: store.today(id).localDate }) };
      if (store.view === 'today') return ids.some((id) => edits.get(id)!.source.oneDay) ? [once] : [once, every];
      if (store.weekPick.kind === 'date') return [every];
      const { day } = store.weekPick;
      const alone = ids.every((id) => Object.values(policyOf(id).week).filter((n) => n === edits.get(id)!.source.name).length === 1);
      return alone ? [every] : [every, { label: `Only ${longDay[day]}s`, scope: () => ({ kind: 'weekday', day }) }];
    },
    saveEdits: (scope: (childId: string) => Scope, label: string): Promise<boolean> => attempt(async () => {
      const names: string[] = [];
      for (const [childId, edit] of [...edits]) {
        // Any grant raises the version, even our own. Only a change to these hours since the edit began is a clash.
        const policy = await call('getPolicy', { childId });
        policies.set(childId, policy);
        const source = store.sourceOnScreen(childId);
        if (source.name !== edit.source.name || !samePlan(source.plan, edit.source.plan)) throw new ApiError('conflict', '');
        await save(childId, applyPlan(policy, scope(childId), edit.plan));
        edits.delete(childId);
        names.push(policy.childName);
      }
      return `Saved for ${names.join(' and ')}: ${label.toLowerCase() === 'just today' ? 'just today' : label}`;
    }),

    // ---------- Actions ----------

    changePolicy: (childIds: string[], edit: (draft: PolicyDraft) => PolicyDraft, done: string): Promise<boolean> => attempt(async () => {
      for (const childId of childIds) {
        const fresh = await call('getPolicy', { childId });
        policies.set(childId, fresh);
        await save(childId, edit(draftOf(fresh)));
      }
      return done;
    }),
    decide: (input: DecisionInput, done: string): Promise<boolean> => attempt(async () => { await call('decide', input); return done; }),
    /** Grants and unlocks are worth delivering until the end of the day; a lock until it would have ended. */
    command: (childIds: string[], bodies: ParentCommand[], done: string): Promise<boolean> => attempt(async () => {
      for (const childId of childIds) {
        const { localDate } = store.today(childId);
        const zone = policyOf(childId).timeZone;
        for (const body of bodies) {
          const lasting = body.type === 'unlock' || (body.type === 'lock' && body.until === null);
          const expiresAt = body.type === 'lock' && body.until !== null ? body.until
            : instantAt(lasting ? addDays(localDate, 7) : localDate, DAY, zone);
          await call('sendCommand', { childId, deviceId: null, expiresAt, body });
          if (body.type === 'lock' || body.type === 'unlock') waiting.set(childId, body.type === 'lock');
        }
      }
      return done;
    }),
    say: (text: string, bad = false): void => { notice = { text, bad }; changed(); },
    clearNotice: (): void => { notice = null; changed(); },

    async load(): Promise<void> {
      try {
        const next = await call('overview', {});
        skew = Date.parse(next.serverTime) - clock();
        await Promise.all(next.children.map(async (child) => {
          if (policies.get(child.childId)?.version !== child.policyVersion) {
            policies.set(child.childId, await call('getPolicy', { childId: child.childId }));
          }
          days.set(child.childId, await call('day', { childId: child.childId, localDate: store.today(child.childId).localDate }));
          const want = waiting.get(child.childId);
          if (want !== undefined && child.devices.length > 0 && child.devices.every((d) => d.locked === want)) waiting.delete(child.childId);
        }));
        if (!overview && next.children[0]) {
          const { localDate } = store.today(next.children[0].childId);
          store.weekPick = { kind: 'weekday', day: weekdayOf(localDate) };
        }
        overview = next;
        loadProblem = null;
      } catch (error) {
        loadProblem = explain(error);
      }
      changed();
    },
  };

  async function save(childId: string, draft: PolicyDraft): Promise<void> {
    policies.set(childId, await call('savePolicy', { childId, baseVersion: policyOf(childId).version, draft }));
  }
  /** Runs a change, says what happened, and reloads. True only if every step worked. */
  async function attempt(action: () => Promise<string>): Promise<boolean> {
    let good = false;
    try {
      notice = { text: await action(), bad: false };
      good = true;
    } catch (error) {
      notice = { text: explain(error), bad: true };
      if (error instanceof ApiError && error.code === 'conflict') {
        // Keep the parent's edit, but make them look at it against the newer rules before it can be saved.
        await store.load();
        for (const [childId, edit] of edits) edits.set(childId, { ...edit, source: store.sourceOnScreen(childId) });
      }
    }
    await store.load();
    return good;
  }
  return store;
}

function explain(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'conflict') return 'Not saved. The other parent changed something first. Check what is here now, then try again.';
    return 'Not saved. ' + error.message;
  }
  if (error instanceof TypeError) return 'Cannot reach the home server. If you were changing something, check it before trying again.';
  throw error;
}
const capital = (text: string): string => text[0]!.toUpperCase() + text.slice(1);
export const longDay: Record<Weekday, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};
