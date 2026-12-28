import {
  ApiError, createClient, createFetchHandler, Decision, isConfidential, localNow, planFor, Policy,
  type ActivitySpan, type BlockedVisit, type Call, type Command, type DayView, type DeviceView, type Grant,
  type Handlers, type Overview,
} from '@prototype/contract';
import { newId } from '../edits.ts';
import { sameSite } from '../site.ts';
import { iso, minute } from '../time.ts';

/** The state a scenario starts from. Everything here is invented. */
export type World = {
  startsAt: string;
  policies: Policy[];
  devices: (DeviceView & { childId: string; online: boolean })[];
  usedSeconds: Record<string, number>;
  requests: Overview['openRequests'];
  spans: Record<string, ActivitySpan[]>;
  blocked: Record<string, BlockedVisit[]>;
};
export type Fake = {
  call: Call; now: () => number; world: World;
  setOffline: (offline: boolean) => void;
  /** Someone else saves, to try out clashes. */
  saveAsSam: (childId: string, change: (p: Policy) => Policy) => void;
};

/** Memory only: a reload starts again. It answers through the real contract, so a bad message is refused as it would be at home. */
export function createFake(world: World, clock: () => number = Date.now): Fake {
  const began = clock();
  const now = (): number => Date.parse(world.startsAt) + clock() - began;
  let pending: { command: Command; deviceId: string }[] = [];
  const lockEnds = new Map<string, number>();
  const answered = new Set<string>();
  let offline = false;

  const policyOf = (childId: string): Policy => {
    const policy = world.policies.find((p) => p.childId === childId);
    if (!policy) throw new ApiError('not-found', 'No such child');
    return policy;
  };
  const store = (childId: string, change: (p: Policy) => object): Policy => {
    const old = policyOf(childId);
    const next = Policy.parse({ ...change(old), childId, childName: old.childName, version: old.version + 1, issuedAt: iso(now()) });
    world.policies = world.policies.map((p) => (p.childId === childId ? next : p));
    return next;
  };
  const withGrants = (policy: Policy, grants: readonly Grant[]): Grant[] =>
    [...policy.grants, ...grants.filter((g) => !policy.grants.some((old) => old.id === g.id))];

  function send(childId: string, deviceId: string | null, expiresAt: string, body: Command['body']): string[] {
    const targets = world.devices.filter((d) => d.childId === childId && (deviceId === null || d.deviceId === deviceId));
    if (targets.length === 0) throw new ApiError('not-found', 'No laptop to send to');
    return targets.map((d) => {
      const command: Command = { id: newId(), issuedAt: iso(now()), expiresAt, body };
      pending.push({ command, deviceId: d.deviceId });
      return command.id;
    });
  }

  /** Stands in for the laptops: those that are on collect commands about two seconds after they are sent. */
  function runLaptops(): void {
    for (const device of world.devices.filter((d) => d.online)) {
      device.lastSeenAt = iso(now());
      const due = pending.filter((p) => p.deviceId === device.deviceId && Date.parse(p.command.issuedAt) + 2000 <= now());
      pending = pending.filter((p) => !due.includes(p));
      for (const { body, expiresAt } of due.map((p) => p.command)) {
        if (Date.parse(expiresAt) <= now()) continue;
        if (body.type === 'lock' || body.type === 'unlock') lockEnds.delete(device.deviceId);
        if (body.type === 'lock' && body.until) lockEnds.set(device.deviceId, Date.parse(body.until));
        if (body.type === 'lock') device.locked = true;
        if (body.type === 'unlock') device.locked = false;
      }
      if ((lockEnds.get(device.deviceId) ?? Infinity) <= now()) { device.locked = false; lockEnds.delete(device.deviceId); }
      device.policyVersion = policyOf(device.childId).version;
    }
  }

  const written: Pick<Handlers, 'overview' | 'getPolicy' | 'savePolicy' | 'day' | 'sendCommand' | 'decide'> = {
    async overview() {
      runLaptops();
      return {
        serverTime: iso(now()),
        children: world.policies.map((policy) => {
          const day = localNow(iso(now()), policy.timeZone);
          const extra = policy.grants.reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === day.localDate ? g.minutes : 0), 0);
          return {
            childId: policy.childId, name: policy.childName, policyVersion: policy.version,
            leisureToday: { localDate: day.localDate, seconds: world.usedSeconds[policy.childId] ?? 0 },
            leisureAllowanceSeconds: (planFor(policy, day).leisureMinutes + extra) * 60,
            devices: world.devices.filter((d) => d.childId === policy.childId).map(({ childId: _c, online: _o, ...view }) => view),
          };
        }),
        openRequests: world.requests,
      };
    },
    async getPolicy({ childId }) { return policyOf(childId); },
    async savePolicy({ childId, baseVersion, draft }) {
      if (policyOf(childId).version !== baseVersion) throw new ApiError('conflict', 'Saved by someone else since');
      return store(childId, () => draft);
    },
    async day({ childId, localDate }): Promise<DayView> {
      const policy = policyOf(childId);
      const shown = (item: { localDate: string; tab: { url: string } }): boolean => item.localDate === localDate && !isConfidential(policy, item.tab.url);
      const spans = (world.spans[childId] ?? []).filter(shown);
      const total = (category: ActivitySpan['category']): number =>
        spans.reduce((sum, s) => sum + (s.category === category ? s.activeSeconds : 0), 0);
      return {
        childId, localDate, spans, blocked: (world.blocked[childId] ?? []).filter(shown), screenshots: [],
        seconds: { homework: total('homework'), always: total('always'), leisure: total('leisure') },
      };
    },
    async sendCommand({ childId, deviceId, expiresAt, body }) {
      if (body.type !== 'grant' && body.type !== 'lock' && body.type !== 'unlock') throw new Error('The demo laptops cannot do ' + body.type);
      const commandIds = send(childId, deviceId, expiresAt, body);
      if (body.type === 'grant') store(childId, (p) => ({ ...p, grants: withGrants(p, [body.grant]) }));
      return { commandIds };
    },
    async decide(input, { caller }) {
      const open = world.requests.find((r) => r.request.id === input.requestId);
      if (!open) throw answered.has(input.requestId) ? new ApiError('conflict', 'Already answered') : new ApiError('not-found', 'No such request');
      const decision = Decision.parse({ ...input, decidedAt: iso(now()), decidedBy: caller.name });
      const rule = input.addRule;
      if (input.outcome === 'approved') {
        store(open.childId, (p) => ({
          ...p, grants: withGrants(p, input.grants),
          rules: rule ? [...p.rules.filter((r) => !sameSite(r.match, rule.match)), rule] : p.rules,
        }));
      }
      answered.add(input.requestId);
      world.requests = world.requests.filter((r) => r !== open);
      send(open.childId, null, iso(now() + 1440 * minute), { type: 'decision', decision });
      return decision;
    },
  };
  const handlers = new Proxy(written, {
    get: (target, name) => target[name as keyof typeof written]
      ?? (async () => { throw new Error('The demo server has no "' + String(name) + '"'); }),
  }) as Handlers;

  const token = newId();
  const server = createFetchHandler({
    handlers, onInternalError: (error) => console.error(error),
    identify: async (given) => (given === token ? { kind: 'parent', name: 'Alex' } : null),
  });
  const call = createClient({
    origin: 'http://demo.invalid', token,
    fetch: async (request) => { if (offline) throw new TypeError('Demo: home is unreachable'); return server(request); },
  });
  return { call, now, world, setOffline: (value) => { offline = value; }, saveAsSam: (childId, change) => { store(childId, change); } };
}
