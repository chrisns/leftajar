import {
  ApiError, createFetchHandler, isConfidential, localNow, planFor, Policy,
  type ActivitySpan, type BlockedVisit, type Caller, type ChildRequest, type Command, type Decision, type DeviceView,
  type FetchHandler, type Grant, type Handlers, type LeisureUsed,
} from '@prototype/contract';

/** A server to run against. Everything but signing in goes through the contract, so the real one fits too. */
export type Home = { fetch: FetchHandler; parentToken: (name: string) => Promise<string>; close: () => Promise<void> };
export type HomeOptions = { parents: readonly string[]; policies: readonly Policy[]; now: () => number };
export type CreateHome = (options: HomeOptions) => Promise<Home>;

type Device = {
  id: string; childId: string; name: string; seen: { at: string; version: number; locked: boolean; tab: DeviceView['tab'] } | null;
  leisure: Map<string, number>; commands: Command[]; lastIssued: number;
};
type Asked = { childId: string; deviceId: string; request: ChildRequest; decision: Decision | null };

/** The README's server duties held in memory. A model for the simulator, not a server: no storage, hashing or rate limits. */
export const createModelHome: CreateHome = async ({ parents, policies: initial, now }) => {
  const policies = new Map(initial.map((p) => [p.childId, p]));
  const devices = new Map<string, Device>();
  const callers = new Map<string, Caller>();
  const codes = new Map<string, { childId: string; until: number }>();
  const requests = new Map<string, Asked>();
  const spans = new Map<string, ActivitySpan & { childId: string }>();
  const stops = new Map<string, BlockedVisit & { childId: string }>();
  let count = 0;
  const next = (kind: string): string => `${kind}-${++count}`;
  const iso = (at = now()): string => new Date(at).toISOString();
  // Only ever valid for this object, in this process.
  const token = (caller: Caller): string => { const made = next('in-memory-token').padEnd(40, '-'); callers.set(made, caller); return made; };

  const policyOf = (childId: string): Policy => policies.get(childId) ?? missing('No such child');
  const devicesOf = (childId: string): Device[] => [...devices.values()].filter((d) => d.childId === childId);
  function change(childId: string, edit: (p: Policy) => object): Policy {
    const old = policyOf(childId);
    const draft = { ...old, ...edit(old), childId, childName: old.childName, version: old.version + 1, issuedAt: iso() } as Policy;
    const today = localNow(iso(), old.timeZone).localDate;
    const grants = draft.grants.filter((g) => (g.kind === 'time' ? g.localDate >= today : Date.parse(g.until) > now()));
    const parsed = Policy.safeParse({ ...draft, grants });
    if (!parsed.success) throw new ApiError('bad-request', parsed.error.message);
    policies.set(childId, parsed.data);
    return parsed.data;
  }
  const adding = (grants: readonly Grant[]) => (p: Policy) => ({ grants: [...p.grants.filter((g) => !grants.some((n) => n.id === g.id)), ...grants] });
  function queue(device: Device, body: Command['body'], expiresAt: string): string {
    device.lastIssued = Math.max(now(), device.lastIssued + 1);
    const command = { id: next('command'), issuedAt: iso(device.lastIssued), expiresAt, body };
    device.commands.push(command);
    return command.id;
  }
  const used = (list: Device[], localDate: string): LeisureUsed =>
    ({ localDate, seconds: Math.min(86_400, list.reduce((sum, d) => sum + (d.leisure.get(localDate) ?? 0), 0)) });
  function day(childId: string, localDate: string) {
    const mine = <T extends { childId: string; localDate: string }>(all: Map<string, T>) =>
      [...all.values()].filter((x) => x.childId === childId && x.localDate === localDate).map(({ childId: _, ...rest }) => rest);
    const list = mine(spans);
    const total = (category: string): number => Math.min(86_400, list.reduce((sum, s) => sum + (s.category === category ? s.activeSeconds : 0), 0));
    return {
      childId, localDate, spans: list, blocked: mine(stops), screenshots: [],
      seconds: { homework: total('homework'), always: total('always'), leisure: total('leisure') },
    };
  }

  const handlers: Handlers = {
    async createEnrolmentCode({ childId }) {
      policyOf(childId);
      const code = 'SEM' + (++count).toString(8).padStart(5, '0').replace(/[01]/g, (d) => (d === '0' ? 'X' : 'Y'));
      codes.set(code, { childId, until: now() + 600_000 });
      return { code, expiresAt: iso(now() + 600_000) };
    },
    async enrol({ code, deviceName }) {
      const found = codes.get(code);
      codes.delete(code);
      if (!found || found.until <= now()) throw new ApiError('unauthorised', 'That code is wrong, used or too old');
      const id = next('device');
      devices.set(id, { id, childId: found.childId, name: deviceName, seen: null, leisure: new Map(), commands: [], lastIssued: 0 });
      return { deviceId: id, token: token({ kind: 'device', deviceId: id, childId: found.childId }), policy: policyOf(found.childId) };
    },
    async sync(input, { caller }) {
      const device = devices.get(caller.deviceId) ?? missing('No such laptop');
      const policy = policyOf(caller.childId);
      device.seen = { at: iso(), version: input.policyVersion, locked: input.locked, tab: input.tab };
      device.leisure.set(input.leisureHere.localDate, input.leisureHere.seconds);
      device.commands = device.commands.filter((c) => !input.acks.some((a) => a.commandId === c.id));
      return {
        serverTime: iso(), policy: policy.version === input.policyVersion ? null : policy, commands: [...device.commands],
        leisureElsewhere: used(devicesOf(caller.childId).filter((d) => d !== device), input.leisureHere.localDate),
      };
    },
    async reportActivity(input, { caller: { childId } }) {
      const policy = policyOf(childId);
      for (const s of input.spans) if (!isConfidential(policy, s.tab.url)) spans.set(s.id, { ...s, childId });
      for (const b of input.blocked) if (!isConfidential(policy, b.tab.url)) stops.set(b.id, { ...b, childId });
      return {};
    },
    async askParent(request, { caller: { childId, deviceId } }) {
      if (!requests.has(request.id)) requests.set(request.id, { childId, deviceId, request, decision: null });
      return {};
    },
    myDay: async ({ localDate }, { caller }) => day(caller.childId, localDate),
    day: async ({ childId, localDate }) => day(childId, localDate),
    getPolicy: async ({ childId }) => policyOf(childId),
    async savePolicy({ childId, baseVersion, draft }) {
      if (policyOf(childId).version !== baseVersion) throw new ApiError('conflict', 'Someone saved since');
      return change(childId, () => draft);
    },
    async overview() {
      return {
        serverTime: iso(),
        openRequests: [...requests.values()].filter((r) => !r.decision).map(({ childId, deviceId, request }) => ({ childId, deviceId, request })),
        children: [...policies.values()].map((p) => {
          const today = localNow(iso(), p.timeZone);
          const extra = p.grants.reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === today.localDate ? g.minutes : 0), 0);
          return {
            childId: p.childId, name: p.childName, policyVersion: p.version, leisureToday: used(devicesOf(p.childId), today.localDate),
            leisureAllowanceSeconds: Math.min(86_400, (planFor(p, today).leisureMinutes + extra) * 60),
            devices: devicesOf(p.childId).map((d) => ({
              deviceId: d.id, name: d.name, extensionVersion: 'sim', lastSeenAt: d.seen?.at ?? null,
              policyVersion: d.seen?.version ?? 0, locked: d.seen?.locked ?? false, tab: d.seen?.tab ?? null,
            })),
          };
        }),
      };
    },
    async sendCommand({ childId, deviceId, expiresAt, body }) {
      if (body.type === 'grant') change(childId, adding([body.grant]));
      const targets = devicesOf(childId).filter((d) => deviceId === null || d.id === deviceId);
      return { commandIds: targets.map((d) => queue(d, body, expiresAt)) };
    },
    async decide(input, { caller }) {
      const asked = requests.get(input.requestId) ?? missing('No such request');
      if (asked.decision) throw new ApiError('conflict', 'That request has already been answered');
      const { addRule } = input;
      if (input.outcome === 'approved') {
        change(asked.childId, (p) => ({
          ...adding(input.grants)(p),
          rules: addRule ? [...p.rules.filter((r) => r.match.domain !== addRule.match.domain || r.match.path !== addRule.match.path), addRule] : p.rules,
        }));
      }
      const decision: Decision = { ...input, decidedAt: iso(), decidedBy: caller.name };
      asked.decision = decision;
      queue(devices.get(asked.deviceId)!, { type: 'decision', decision }, iso(now() + 7 * 86_400_000));
      return decision;
    },
    uploadScreenshot: () => { throw new Error('The model server has no pictures'); },
    screenshot: () => { throw new Error('The model server has no pictures'); },
  };

  return {
    fetch: createFetchHandler({ handlers, identify: async (t) => callers.get(t) ?? null, onInternalError: (error) => { throw error; } }),
    parentToken: async (name) => (parents.includes(name) ? token({ kind: 'parent', name }) : missing('No such parent')),
    close: async () => {},
  };
};

function missing(message: string): never { throw new ApiError('not-found', message); }
