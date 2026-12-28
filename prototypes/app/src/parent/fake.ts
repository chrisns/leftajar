import {
  ApiError, createFetchHandler, exampleHousehold, localNow, planFor, Policy, reportableUrl, siteMatches, withLastingRule,
  type ActivitySpan, type BlockedVisit, type ChildRequest, type Command, type DayView, type Decision, type DeviceView, type FetchHandler,
  type Grant, type Handlers, type Overview, type PolicyDraft, type RouteName,
} from '@prototype/contract';
import { leisureHours } from './model.ts';
import { draftOf } from './plan.ts';
import { categoryOf } from './sites.ts';
import { iso, onToday } from './time.ts';

/** A pretend household held in memory. It stands in for the server AND the laptops. Nothing here reaches a real one. */
export type Fake = {
  fetch: FetchHandler;
  /** Belongs to pretend Alex, made afresh each time. */
  token: string;
  now: () => string;
  /** The next call of this name fails, as if the server had. */
  failNext: (name: RouteName) => void;
  /** The next call of this name works, but its answer is lost on the way back. */
  loseReply: (name: RouteName) => void;
  offline: (off: boolean) => void;
  silence: (childId: string, silent: boolean) => void;
  ask: (childId: string, request: ChildRequest) => void;
  /** Another parent changes something between our read and our save. */
  otherParentSaves: (childId: string, edit: (draft: PolicyDraft) => PolicyDraft) => void;
};

type Child = {
  policy: Policy; deviceId: string; deviceName: string; page: { url: string; title: string };
  spans: ActivitySpan[]; blocked: BlockedVisit[]; live: ActivitySpan | null;
  seenAt: number; hasPolicy: number; lock: { until: number | null } | null; silent: boolean;
  /** The newest lock or unlock, as the real server remembers it. */
  pause: { until: string | null | 'ended'; arrived: boolean; expiresAt: string } | null;
  inbox: { command: Command; readyAt: number }[];
  /** The command each press led to. */
  pressed: Map<string, string>;
};
/** So "sent" and "arrived" look different, as they will for real. */
const deliveryMs = 2500;

export function createFake(options: { startAt: string; realNow: () => number }): Fake {
  const zone = exampleHousehold.policies[0]!.timeZone;
  const startedReal = options.realNow();
  const startedAt = Date.parse(options.startAt);
  const nowMs = (): number => startedAt + options.realNow() - startedReal;
  const token = crypto.randomUUID();
  const failing = new Set<RouteName>();
  const losing = new Set<RouteName>();
  let isOffline = false;
  let clockedTo = startedAt;
  const requests: Overview['openRequests'] = [];
  const children = new Map(exampleHousehold.policies.map((policy) => [policy.childId, seed(policy, startedAt)]));

  const find = (childId: string): Child => {
    const child = children.get(childId);
    if (!child) throw new ApiError('not-found', 'No such child');
    return child;
  };
  const save = (child: Child, draft: PolicyDraft): Policy => {
    const { childId, childName, version } = child.policy;
    child.policy = Policy.parse({ ...draft, childId, childName, version: version + 1, issuedAt: iso(nowMs()) });
    return child.policy;
  };
  const today = (): string => localNow(iso(nowMs()), zone).localDate;
  const leisureUsed = (child: Child): number =>
    child.spans.filter((s) => s.category === 'leisure' && s.localDate === today()).reduce((sum, s) => sum + s.activeSeconds, 0);
  const allowance = (child: Child): number => 60 * (planFor(child.policy, localNow(iso(nowMs()), zone)).leisureMinutes
    + child.policy.grants.reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === today() ? g.minutes : 0), 0));

  /** Moves the pretend laptops on to the present. */
  function catchUp(): void {
    const now = nowMs();
    for (const child of children.values()) {
      if (child.silent) { child.live = null; continue; }
      child.seenAt = now;
      if (child.lock?.until && child.lock.until <= now) child.lock = null;
      for (const { command } of child.inbox.filter((i) => i.readyAt <= now)) {
        child.hasPolicy = child.policy.version;
        if (child.pause && (command.body.type === 'lock' || command.body.type === 'unlock')) child.pause.arrived = true;
        if (Date.parse(command.expiresAt) <= now) continue;
        if (command.body.type === 'lock') {
          const until = command.body.until ? Date.parse(command.body.until) : null;
          child.lock = until !== null && until <= now ? null : { until }; // heard after its end, it still replaces an older one
        }
        if (command.body.type === 'unlock') child.lock = null;
      }
      child.inbox = child.inbox.filter((i) => i.readyAt > now);
      if (now - Date.parse(child.policy.issuedAt) > deliveryMs) child.hasPolicy = child.policy.version;
      browse(child, now);
    }
    clockedTo = now;
  }
  function browse(child: Child, now: number): void {
    const category = categoryOf(child.policy, child.page.url, iso(now));
    const open = category === 'homework' || category === 'always'
      || (category === 'leisure' && leisureHours(child.policy, iso(now)).open && leisureUsed(child) < allowance(child));
    if (child.lock || !open) { child.live = null; return; }
    if (!child.live || child.live.category !== category || child.live.localDate !== today()) {
      child.live = makeSpan(child.page, category as ActivitySpan['category'], clockedTo, clockedTo);
      child.spans.push(child.live);
    }
    child.live.endedAt = iso(now);
    child.live.activeSeconds = Math.floor((now - Date.parse(child.live.startedAt)) / 1000);
  }

  function pauseView({ pause }: Child): Pick<DeviceView, 'pause'> {
    if (!pause || (pause.arrived ? pause.until === 'ended' : Date.parse(pause.expiresAt) <= nowMs())) return {};
    if (pause.until && pause.until !== 'ended' && Date.parse(pause.until) <= nowMs()) return {};
    return { pause: { until: pause.until, arrived: pause.arrived } };
  }

  const notFaked = async (): Promise<never> => { throw new Error('The in-memory fake does not do this'); };
  const handlers: Handlers = {
    overview: async () => {
      catchUp();
      return {
        serverTime: iso(nowMs()),
        children: [...children.values()].map((c) => ({
          childId: c.policy.childId, name: c.policy.childName, policyVersion: c.policy.version,
          leisureToday: { localDate: today(), seconds: leisureUsed(c) }, leisureAllowanceSeconds: allowance(c),
          devices: [{
            deviceId: c.deviceId, name: c.deviceName, extensionVersion: 'pretend', lastSeenAt: iso(c.seenAt),
            policyVersion: c.hasPolicy, locked: c.lock !== null, tab: c.live ? c.live.tab : null, ...pauseView(c),
          }],
        })),
        openRequests: requests,
      };
    },
    getPolicy: async ({ childId }) => find(childId).policy,
    savePolicy: async ({ childId, baseVersion, draft }) => {
      const child = find(childId);
      if (child.policy.version !== baseVersion) throw new ApiError('conflict', 'Someone else saved a change first');
      return save(child, draft);
    },
    day: async ({ childId, localDate }): Promise<DayView> => {
      catchUp();
      const child = find(childId);
      const spans = child.spans.filter((s) => s.localDate === localDate);
      const sum = (category: string): number => spans.filter((s) => s.category === category).reduce((n, s) => n + s.activeSeconds, 0);
      return {
        childId, localDate, spans, blocked: child.blocked.filter((b) => b.localDate === localDate), screenshots: [],
        seconds: { homework: sum('homework'), always: sum('always'), leisure: sum('leisure') },
      };
    },
    sendCommand: async ({ childId, expiresAt, body, onceId }) => {
      if (body.type === 'capture-now' || body.type === 'close-tab' || body.type === 'message') return notFaked();
      const child = find(childId);
      const before = onceId && child.pressed.get(onceId);
      if (before) return { commandIds: [before] };
      if (body.type === 'grant') addGrants(child, [body.grant]);
      const command: Command = { id: crypto.randomUUID(), issuedAt: iso(nowMs()), expiresAt, body };
      if (body.type === 'lock' || body.type === 'unlock') child.pause = { until: body.type === 'lock' ? body.until : 'ended', arrived: false, expiresAt };
      if (onceId) child.pressed.set(onceId, command.id);
      child.inbox.push({ command, readyAt: nowMs() + deliveryMs });
      return { commandIds: [command.id] };
    },
    decide: async (input, { caller }): Promise<Decision> => {
      const index = requests.findIndex((r) => r.request.id === input.requestId);
      const asked = requests[index];
      if (!asked) throw new ApiError('conflict', 'This request has already been answered');
      const child = find(asked.childId);
      if (input.outcome === 'approved') {
        const draft = input.addRule ? withLastingRule(draftOf(child.policy), input.addRule, iso(nowMs()), () => crypto.randomUUID()) : draftOf(child.policy);
        save(child, { ...draft, grants: [...draft.grants, ...input.grants] });
      }
      requests.splice(index, 1);
      return { ...input, decidedAt: iso(nowMs()), decidedBy: caller.name };
    },
    enrol: notFaked, sync: notFaked, reportActivity: notFaked, uploadScreenshot: notFaked, askParent: notFaked,
    myDay: notFaked, createEnrolmentCode: notFaked, screenshot: notFaked,
  };
  const addGrants = (child: Child, grants: Grant[]): void => {
    const draft = draftOf(child.policy);
    const fresh = grants.filter((g) => !draft.grants.some((old) => old.id === g.id));
    if (fresh.length) save(child, { ...draft, grants: [...draft.grants, ...fresh] });
  };

  const serve = createFetchHandler({
    handlers,
    identify: async (given) => (given === token ? { kind: 'parent', name: 'Alex' } : null),
    onInternalError: (error) => console.error('Fake server:', error),
  });
  const ask = (childId: string, request: ChildRequest): void => {
    requests.push({ childId, deviceId: find(childId).deviceId, request });
  };
  ask('child-rowan', {
    id: 'ask-museum', kind: 'site', createdAt: iso(startedAt - 4 * 60_000),
    url: 'https://museum.example/volcanoes/inside', reason: 'I need it for my volcano poster',
  });

  return {
    token, ask, now: () => iso(nowMs()),
    fetch: async (request) => {
      if (isOffline) throw new TypeError('Failed to fetch');
      const name = new URL(request.url).pathname.replace('/api/', '') as RouteName;
      if (failing.delete(name)) return Response.json({ error: { code: 'internal', message: 'Something went wrong' } }, { status: 500 });
      const answer = await serve(request);
      if (losing.delete(name)) throw new TypeError('Failed to fetch');
      return answer;
    },
    failNext: (name) => { failing.add(name); },
    loseReply: (name) => { losing.add(name); },
    offline: (off) => { isOffline = off; },
    silence: (childId, silent) => { catchUp(); find(childId).silent = silent; },
    otherParentSaves: (childId, edit) => { const child = find(childId); save(child, edit(draftOf(child.policy))); },
  };

  function makeSpan(page: { url: string; title: string }, category: ActivitySpan['category'], from: number, to: number): ActivitySpan {
    if (reportableUrl(page.url) !== page.url) throw new Error('Not a reportable address: ' + page.url);
    if (exampleHousehold.policies[0]!.confidential.some((m) => siteMatches(m, page.url))) throw new Error('A help site must never be recorded');
    return {
      id: crypto.randomUUID(), tab: { tabId: 1, ...page }, category, localDate: localNow(iso(from), zone).localDate,
      startedAt: iso(from), endedAt: iso(to), activeSeconds: Math.floor((to - from) / 1000),
    };
  }
  function seed(policy: Policy, start: number): Child {
    const at = (clock: string): number => onToday(iso(start), clock, zone);
    const story = stories[policy.childId];
    if (!story) throw new Error('No pretend day for ' + policy.childId);
    const child: Child = {
      policy, deviceId: 'laptop-' + policy.childId, deviceName: policy.childName + "'s Chromebook", page: story.now,
      spans: story.day.filter(([, to]) => at(to) <= start).map(([from, to, category, url, title]) => makeSpan({ url, title }, category, at(from), at(to))),
      blocked: story.blocked.filter(([time]) => at(time) <= start).map(([time, reason, url, title]) => ({
        id: crypto.randomUUID(), at: iso(at(time)), localDate: localNow(iso(start), zone).localDate, reason, tab: { tabId: 1, url, title },
      })),
      live: null, seenAt: start, hasPolicy: policy.version, lock: null, pause: null, silent: false, inbox: [], pressed: new Map(),
    };
    const lastEnd = Math.max(at('00:00'), ...child.spans.map((s) => Date.parse(s.endedAt)));
    child.live = makeSpan(story.now, story.nowCategory, Math.max(lastEnd, start - story.nowMinutes * 60_000), start);
    child.spans.push(child.live);
    return child;
  }
}

type Story = {
  day: [from: string, to: string, category: ActivitySpan['category'], url: string, title: string][];
  blocked: [time: string, reason: BlockedVisit['reason'], url: string, title: string][];
  now: { url: string; title: string }; nowCategory: ActivitySpan['category']; nowMinutes: number;
};
const stories: Record<string, Story> = {
  'child-juniper': {
    now: { url: 'https://docs.google.com/document/d/pretend-1/edit', title: 'Rivers fact file - Google Docs' }, nowCategory: 'homework', nowMinutes: 47,
    day: [
      ['09:12', '09:18', 'always', 'https://www.google.com/search', 'how do rivers start - Google Search'],
      ['09:18', '10:04', 'homework', 'https://www.bbc.co.uk/bitesize/topics/rivers', 'Rivers - BBC Bitesize'],
      ['10:10', '10:45', 'leisure', 'https://scratch.mit.edu/projects/editor', 'Dragon Maze on Scratch'],
      ['13:20', '13:48', 'leisure', 'https://www.youtube.com/watch', 'How to draw a dragon - YouTube'],
      ['13:52', '14:19', 'leisure', 'https://www.youtube.com/watch', 'Marble run, world record - YouTube'],
      ['14:40', '15:05', 'homework', 'https://classroom.google.com/c/pretend', 'Geography - Classroom'],
      ['15:30', '15:44', 'always', 'https://library.example/renewals', 'Your books - Library'],
    ],
    blocked: [
      ['13:18', 'blocked', 'https://www.youtube.com/shorts/pretend', 'YouTube Shorts'],
      ['15:47', 'blocked', 'https://chat.example/room/7', 'Chat'],
    ],
  },
  'child-rowan': {
    now: { url: 'https://scratch.mit.edu/projects/2048', title: 'Cat Racer on Scratch' }, nowCategory: 'leisure', nowMinutes: 22,
    day: [
      ['09:40', '10:20', 'leisure', 'https://scratch.mit.edu/projects/2048', 'Cat Racer on Scratch'],
      ['11:00', '11:25', 'homework', 'https://www.bbc.co.uk/bitesize/topics/volcanoes', 'Volcanoes - BBC Bitesize'],
      ['13:30', '13:50', 'always', 'https://library.example/stories', 'Listen to a story - Library'],
      ['15:50', '16:02', 'leisure', 'https://scratch.mit.edu/explore', 'Explore - Scratch'],
      ['16:04', '16:12', 'homework', 'https://www.bbc.co.uk/bitesize/topics/volcanoes', 'Volcanoes - BBC Bitesize'],
    ],
    blocked: [
      ['16:14', 'ask', 'https://museum.example/volcanoes/inside', 'Inside a volcano'],
      ['16:16', 'ask', 'https://museum.example/volcanoes/inside', 'Inside a volcano'],
      ['16:18', 'ask', 'https://www.youtube.com/', 'YouTube'],
    ],
  },
};
