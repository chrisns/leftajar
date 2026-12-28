import {
  ApiError, createClient, createFetchHandler, exampleHousehold, Policy,
  type ActivitySpan, type BlockedVisit, type Call, type ChildRequest, type Command, type DayView, type Decision,
  type Grant, type Handlers, type PolicyDraft, type Tab,
} from '@prototype/contract';
import { draftOf, extraMinutes, sourceFor, withRule } from './plan.ts';
import { scenes, type SceneName, type SeedChild } from './scenes.ts';
import { DAY, instantAt, minutesInto, toInstant, toMinutes } from './time.ts';

/** How long the pretend laptop takes to act on a command. */
const LAPTOP_DELAY = 1200;

type FakeChild = { policy: Policy; seed: SeedChild; deviceId: string; commands: Command[]; request: ChildRequest | null };

/**
 * PRACTICE SERVER. In memory, inside the page, gone on reload. No laptop, no storage, no sign-in.
 * It does run the real contract code, so every call is checked as a real server would check it.
 */
export function createFake(options: { scene: SceneName; clock: () => number }) {
  const scene = scenes[options.scene];
  const zone = exampleHousehold.policies[0]!.timeZone;
  const offset = Date.parse(instantAt(scene.localDate, toMinutes(scene.time), zone)) - options.clock();
  const nowMs = (): number => options.clock() + offset;
  const at = (clock: string): string => instantAt(scene.localDate, toMinutes(clock), zone);
  let network = true;

  const children: FakeChild[] = [[scene.juniper, 'laptop-juniper'] as const, [scene.rowan, 'laptop-rowan'] as const]
    .map(([seed, deviceId], i) => ({
      policy: exampleHousehold.policies[i]!, seed, deviceId, commands: [],
      request: seed.request && {
        id: 'request-' + deviceId, createdAt: at(seed.request.at), reason: seed.request.reason, ...seed.request.ask,
      },
    }));
  const find = (childId: string): FakeChild => {
    const child = children.find((c) => c.policy.childId === childId);
    if (!child) throw new ApiError('not-found', 'No such child');
    return child;
  };

  const change = (child: FakeChild, draft: PolicyDraft): Policy => {
    const { childId, childName, version } = child.policy;
    const next = Policy.safeParse({ ...draft, childId, childName, version: version + 1, issuedAt: toInstant(nowMs()) });
    if (!next.success) throw new ApiError('bad-request', next.error.issues[0]?.message ?? 'Policy refused');
    return (child.policy = next.data);
  };
  const addGrants = (draft: PolicyDraft, grants: Grant[]): PolicyDraft =>
    ({ ...draft, grants: [...draft.grants.filter((g) => !grants.some((n) => n.id === g.id)), ...grants] });

  /** The newest lock or unlock the laptop has had time to act on. A silent laptop acts on nothing. */
  const lockOf = (child: FakeChild): { since: number } | null => {
    if (child.seed.silentSince) return null;
    const latest = child.commands.filter((c) =>
      (c.body.type === 'lock' || c.body.type === 'unlock') && Date.parse(c.issuedAt) + LAPTOP_DELAY <= nowMs()).at(-1);
    if (latest?.body.type !== 'lock' || (latest.body.until !== null && Date.parse(latest.body.until) <= nowMs())) return null;
    return { since: Date.parse(latest.issuedAt) };
  };
  const allowance = (child: FakeChild): number =>
    Math.min(86_400, (sourceFor(child.policy, scene.localDate).plan.leisureMinutes + extraMinutes(child.policy, scene.localDate)) * 60);

  const dayOf = (child: FakeChild): DayView => {
    const seconds = { homework: 0, always: 0, leisure: 0 };
    const end = Math.min(nowMs(), lockOf(child)?.since ?? Infinity);
    const spans = child.seed.spans.map((s, i): ActivitySpan => {
      const start = Date.parse(at(s.from));
      let active = Math.max(0, Math.floor(((s.to ? Date.parse(at(s.to)) : end) - start) / 1000));
      if (s.category === 'leisure') active = Math.min(active, Math.max(0, allowance(child) - seconds.leisure));
      seconds[s.category] += active;
      return {
        id: `${child.deviceId}-span-${i}`, tab: { tabId: i + 1, ...s.page }, category: s.category, localDate: scene.localDate,
        startedAt: toInstant(start), endedAt: toInstant(start + active * 1000), activeSeconds: active,
      };
    });
    const blocked = child.seed.blocked.map((b, i): BlockedVisit => ({
      id: `${child.deviceId}-blocked-${i}`, at: at(b.at), localDate: scene.localDate, tab: { tabId: 90 + i, ...b.page }, reason: b.reason,
    }));
    return { childId: child.policy.childId, localDate: scene.localDate, seconds, spans, blocked, screenshots: [] };
  };
  const tabOf = (child: FakeChild): Tab | null => {
    const i = child.seed.spans.findIndex((s) => s.to === null);
    return i < 0 || child.seed.silentSince ? null : { tabId: i + 1, ...child.seed.spans[i]!.page };
  };

  const send = (child: FakeChild, expiresAt: string, body: Command['body']): string => {
    const id = crypto.randomUUID();
    child.commands.push({ id, issuedAt: toInstant(nowMs()), expiresAt, body });
    return id;
  };
  const missing = (name: string) => async (): Promise<never> => {
    throw new ApiError('internal', `The practice server does not do ${name}`);
  };

  const handlers: Handlers = {
    overview: async () => ({
      serverTime: toInstant(nowMs()),
      children: children.map((child) => ({
        childId: child.policy.childId, name: child.policy.childName, policyVersion: child.policy.version,
        leisureToday: { localDate: scene.localDate, seconds: dayOf(child).seconds.leisure },
        leisureAllowanceSeconds: allowance(child),
        devices: [{
          deviceId: child.deviceId, name: child.policy.childName + "'s Chromebook", extensionVersion: 'practice',
          lastSeenAt: child.seed.silentSince ? at(child.seed.silentSince) : toInstant(nowMs()),
          policyVersion: child.seed.silentSince ? 1 : child.policy.version,
          locked: lockOf(child) !== null, tab: tabOf(child),
        }],
      })),
      openRequests: children.flatMap((c) => (c.request ? [{ childId: c.policy.childId, deviceId: c.deviceId, request: c.request }] : [])),
    }),
    getPolicy: async ({ childId }) => find(childId).policy,
    savePolicy: async ({ childId, baseVersion, draft }) => {
      const child = find(childId);
      if (child.policy.version !== baseVersion) throw new ApiError('conflict', 'Someone else saved first');
      return change(child, draft);
    },
    day: async ({ childId, localDate }) => {
      if (localDate !== scene.localDate) throw new ApiError('not-found', 'The practice server only has one day');
      return dayOf(find(childId));
    },
    sendCommand: async ({ childId, deviceId, expiresAt, body }) => {
      const child = find(childId);
      if (deviceId !== null && deviceId !== child.deviceId) throw new ApiError('not-found', 'No such laptop');
      if (!['lock', 'unlock', 'grant'].includes(body.type)) return missing(`"${body.type}" commands`)();
      if (body.type === 'grant') change(child, addGrants(draftOf(child.policy), [body.grant]));
      return { commandIds: [send(child, expiresAt, body)] };
    },
    decide: async (input) => {
      const child = children.find((c) => c.request?.id === input.requestId);
      if (!child) throw new ApiError('conflict', 'Already answered');
      const decision: Decision = { ...input, decidedAt: toInstant(nowMs()), decidedBy: exampleHousehold.parents[0]!.name };
      if (input.outcome === 'approved') {
        let draft = addGrants(draftOf(child.policy), input.grants);
        if (input.addRule) draft = withRule(draft, input.addRule.match, input.addRule.category, input.addRule.id);
        change(child, draft);
      }
      child.request = null;
      send(child, instantAt(scene.localDate, DAY, zone), { type: 'decision', decision });
      return decision;
    },
    enrol: missing('enrol'), sync: missing('sync'), reportActivity: missing('reportActivity'),
    uploadScreenshot: missing('uploadScreenshot'), askParent: missing('askParent'), myDay: missing('myDay'),
    createEnrolmentCode: missing('createEnrolmentCode'), screenshot: missing('screenshot'),
  };

  // How a parent signs in is not designed. This stands in for "already signed in" and works nowhere else.
  const token = crypto.randomUUID();
  const server = createFetchHandler({
    handlers,
    identify: async (given) => (given === token ? { kind: 'parent', name: exampleHousehold.parents[0]!.name } : null),
    onInternalError: (error) => { throw error; },
  });
  const call: Call = createClient({
    origin: 'http://practice.invalid', token,
    fetch: async (request) => { if (!network) throw new TypeError('Practice network is off'); return server(request); },
  });

  return {
    call, clock: nowMs,
    /** For tests: what the server holds, a rival save by the other parent, and losing the network. */
    inspect: () => children.map((c) => ({
      policy: c.policy, locked: lockOf(c) !== null, request: c.request, commands: c.commands, minute: minutesInto(toInstant(nowMs()), zone),
    })),
    otherParentSaves: (childId: string) => { const child = find(childId); 
      const draft = draftOf(child.policy);
      const { name, plan } = sourceFor(draft, scene.localDate);
      change(child, { ...draft, plans: { ...draft.plans, [name]: { ...plan, leisureMinutes: plan.leisureMinutes + 10 } } });
    },
    setNetwork: (on: boolean) => { network = on; },
  };
}
export type Fake = ReturnType<typeof createFake>;
