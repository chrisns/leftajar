// The pretend household, with a made-up side for time, asking and saying. The sums are the contract's own. Not the real server.
import {
  added, addDays, ApiError, arrival, builtInSites, canObey, closest, createFetchHandler, dayTurnsAt, dayUsed, firstToObey, playDay, pot, RulesDraft, Rules,
  whatIsWrongWith, whatIsWrongWithCorrection,
  type AddedHandlers, type Answer, type Ask, type AskAnswer, type Caller, type ChildControl, type Claim, type CodeView, type Correction, type Counted, type DayNotes, type DayView,
  type Handlers, type LaptopAppsSeen, type Order, type Used,
} from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { gap, laptopToken, minutes, now, pretendHousehold as older, today, type Pretend as Older } from './household.ts';
import { momentOf } from '../src/fun.ts';
import type { ChildNow } from '../src/index.ts';

export { gap, laptopToken, minutes, now, today };
export const timeZone = 'Europe/London';
type Child = {
  rules: Rules[]; orders: Order[]; asks: { ask: Ask; deviceId: string; answer: AskAnswer | null }[];
  claims: DayNotes['claims']; answers: Answer[]; corrections: Correction[]; suggestions: DayNotes['suggestions'];
  /** What find/ would say. */ found: Partial<DayNotes>;
};
export type Pretend = Older & {
  kids: Record<string, Child>;
  /** Do the laptops answer? */ hears: boolean; /** What they have done stays done. */ done: Set<string>;
  /** What each laptop says of its Android apps. */ apps: Record<string, LaptopAppsSeen>;
  maySearch: boolean; codes: Record<string, CodeView>;
  /** Does it, and then the reply is lost, once for each name here. */ loses: string[];
  /** Each of 0.2's calls and what it said. */ said: { name: string; input: never }[];
  counted: (childId: string) => DayNotes['counted']; control: (childId: string) => ChildControl; childNow: () => ChildNow;
};

export function pretendHousehold(): Pretend {
  const base = older();
  const kid = (rules: Rules, childId: string): Child => ({ rules: [{ ...structuredClone(rules), childId }], orders: [], asks: [], claims: [], answers: [], corrections: [], suggestions: [], found: {} });
  for (const child of base.overview.children) for (const laptop of child.laptops) laptop.version = '0.2.0';
  base.overview.newestVersion = '0.2.0';
  const at = (time: string): string => `${today}T${time}:00Z`;
  const kids: Pretend['kids'] = { juniper: kid(exampleRules.juniper, 'juniper'), rowan: kid(exampleRules.rowan, 'rowan') };
  // Everything Juniper opened on the volcano, for a poster.
  kids['juniper']!.claims.push({ id: 'claim-1', deviceId: 'juniper-laptop', button: 'for-school', from: at('16:08'), to: at('16:16'), pressedAt: at('16:09'), finishedAt: at('16:16'), words: 'volcano poster', page: null });
  kids['juniper']!.suggestions.push({ deviceId: 'juniper-laptop', from: at('16:08'), to: at('16:16'), says: 'school', changedAt: null, pictures: 8, because: 'Two kinds of reason agree.', reasons: [
    { kind: 'pages-match-topic', text: '3 different pages match "volcano"', pictureIds: ['p1'] }, { kind: 'returned-to-schoolwork', text: 'The poster was on show beside it in 3 pictures', pictureIds: ['p1'] }] });
  kids['rowan']!.asks.push(
    { ask: { id: 'ask-time', at: at('16:38'), kind: 'time', minutes: 15, words: 'I am nearly at the end' }, deviceId: 'rowan-laptop', answer: null },
    { ask: { id: 'ask-site', at: at('16:40'), kind: 'site', title: 'Volcanoes for children', url: 'https://museum.example/learn/volcanoes', words: 'It is for my poster' }, deviceId: 'rowan-laptop', answer: null });

  const day = playDay(now, timeZone);
  const counted = (childId: string): DayNotes['counted'] => {
    const child = kids[childId]!;
    return Object.values(base.days[childId] ?? {}).flat().flatMap(({ deviceId, minutes: all }) => all.flatMap((m): DayNotes['counted'] => {
      const page = m.windows.find((w) => w.pictured && w.source.front) ?? m.windows.find((w) => w.pictured);
      if (!page?.pictured) return [];
      const start = new Date(Math.floor(Date.parse(m.at) / 60_000) * 60_000).toISOString().replace('.000', '');
      const kind = closest([...builtInSites, ...(child.rules[0]?.sites ?? [])], page.page.url)?.kind ?? 'either';
      const claim = child.claims.find((c) => c.deviceId === deviceId && Date.parse(c.pressedAt) <= Date.parse(c.to) && Date.parse(c.from) <= Date.parse(start) && Date.parse(start) < Date.parse(c.to));
      const as: Counted['as'] = kind === 'school' ? 'school' : claim && kind === 'either' ? 'trust' : 'fun';
      return [{ deviceId, at: start, as, seconds: 60, claimId: kind === 'school' ? null : claim?.id ?? null }];
    }));
  };
  const usedBy = (childId: string): Used => {
    const child = kids[childId]!;
    return dayUsed(day, counted(childId), child.rules[0] ?? { timeZone, trustMinutes: 0 }, child);
  };
  const find = (childId: string): Child => { const child = kids[childId]; if (!child) throw new ApiError('not-found', 'No such child'); return child; };
  const control = (childId: string): ChildControl => {
    const child = find(childId);
    const laptops = base.overview.children.find((c) => c.childId === childId)!.laptops;
    return {
      childId, day, rules: child.rules, used: usedBy(childId), asks: child.asks, unseenFlags: [],
      orders: child.orders.map((order) => ({ order, laptops: laptops.map((l) => ({ deviceId: l.deviceId, arrival: arrival(l.version, canObey(l.version) && (home.done.has(order.id) || (home.hears && home.done.add(order.id))) ? { id: order.id, at: now, result: 'done' as const } : null, order.what.kind !== 'give' && order.what.kind !== 'correct' && Date.parse(order.what.to) <= Date.parse(now)) })) })),
      laptops: laptops.map((l) => ({ deviceId: l.deviceId, canObey: canObey(l.version), rulesVersion: canObey(l.version) ? child.rules.at(-1)?.version ?? 0 : 0, rulesRefused: null, lastCheckIn: canObey(l.version) ? l.lastHeardAt : null, codes: home.codes[l.deviceId] ?? { setting: null, onLaptop: true, used: [] }, ...(home.apps[l.deviceId] && { apps: home.apps[l.deviceId]! }) })),
    };
  };
  const notes = (childId: string, wanted: string | null): DayNotes => {
    const { claims, answers, corrections, suggestions } = find(childId);
    const localDate = wanted ?? today;
    const on = <T extends { from: string }>(all: T[]): T[] => all.filter((x) => x.from.startsWith(localDate));
    return { localDate, claims: on(claims), answers: on(answers), corrections: on(corrections), suggestions: on(suggestions), counted: counted(childId).filter((m) => m.at.startsWith(localDate)),
      messages: [], marks: [], flags: [], toLookAt: [], notShown: [], reading: { on: false, notReadYet: 0, couldNotRead: 0 }, words, opened: [...opened], searches: [], ...(localDate === today ? find(childId).found : {}) };
  };
  const opened = new Set<string>();
  let words: DayNotes['words'] = { marked: [], topics: [] };
  const push = (child: Child, order: Order): void => { if (!child.orders.some((o) => o.id === order.id)) child.orders.push(order); };
  const endOfToday = momentOf(addDays(day, 1), dayTurnsAt, timeZone);
  const after = (from: number, length: number): string => new Date(from + length * 60_000).toISOString();
  const notMade = async (): Promise<never> => { throw new Error('The pages never make this call'); };
  const handlers: AddedHandlers = {
    sendCodes: notMade, sendApps: notMade,
    setCodes: async ({ deviceId, change }, { caller }) => {
      home.codes = { ...home.codes, [deviceId]: { setting: change.what === 'stop' ? null : { minutes: change.minutes, by: caller.name, at: now }, onLaptop: false, used: [] } };
      return { secret: change.what === 'make' ? 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ' : null };
    },
    checkIn: notMade, myRules: notMade, sendCounted: notMade, sendPageWords: notMade, raiseFlag: notMade, saveWords: async (next) => { words = next; return {}; },
    search: async ({ childId, words: asked }, { caller }) => { const { found } = find(childId); found.searches = [...found.searches ?? [], { by: caller.name, at: now, words: asked }]; return { found: [{ pictureId: 'p1', localDate: today, foundIn: 'message', line: 'Linden Example: ' + asked }], more: false, notRead: 3 }; },
    openedPicture: async ({ pictureId }) => { opened.add(pictureId); return {}; }, flagPicture: notMade, sawFlag: notMade,
    control: async () => ({ serverTime: now, children: Object.keys(kids).map(control), maySearch: home.maySearch }),
    notes: async ({ childId, localDate }) => notes(childId, localDate),
    myNotes: async ({ localDate }, { caller }) => notes(caller.childId, localDate),
    ask: async (ask, { caller }) => { const { asks } = find(caller.childId); if (!asks.some((a) => a.ask.id === ask.id)) asks.push({ ask, deviceId: caller.deviceId, answer: null }); return {}; },
    sendClaims: async ({ claims }, { caller }) => { const child = find(caller.childId); for (const c of claims) child.claims = [...child.claims.filter((k) => k.id !== c.id), { ...c, deviceId: caller.deviceId }]; return {}; },
    press: async ({ childId, id, press: p }, { caller }) => {
      const by = { id, by: caller.name, at: now };
      const start = Date.parse(now);
      const what: Order['what'] = p.kind === 'give' ? { kind: 'give', day, minutes: p.minutes }
        : p.kind === 'stop-fun' ? { kind: 'stop-fun', from: after(start, p.inMinutes), to: p.forMinutes === null ? endOfToday : after(start, p.inMinutes + p.forMinutes) }
          : p.kind === 'fun-until' ? { kind: 'fun-until', from: now, to: p.to } : { kind: 'open-site', site: p.site, as: p.as, from: now, to: p.to };
      push(find(childId), { ...by, what });
      return {};
    },
    takeBack: async ({ childId, orderId }) => { const child = find(childId); child.orders = child.orders.filter((o) => o.id !== orderId); return {}; },
    answerAsk: async ({ askId, says, note, minutes: given, open }, { caller }) => {
      const child = Object.values(kids).find((k) => k.asks.some((a) => a.ask.id === askId));
      const asked = child?.asks.find((a) => a.ask.id === askId);
      if (!child || !asked) throw new ApiError('not-found', 'No such ask');
      if (asked.answer) throw new ApiError('conflict', `${asked.answer.by} has already said ${asked.answer.says}`);
      const by = { by: caller.name, at: now };
      if (given) push(child, { id: 'for-' + askId, ...by, what: { kind: 'give', day, minutes: given } });
      if (open?.until) push(child, { id: 'for-' + askId, ...by, what: { kind: 'open-site', site: open.site, as: open.as, from: now, to: open.until } });
      if (open && !open.until) child.rules = [{ ...child.rules.at(-1)!, version: child.rules.at(-1)!.version + 1, sites: [...child.rules.at(-1)!.sites, { ...open.site, kind: open.as }] }];
      return asked.answer = { askId, says, note, ...by };
    },
    saveRules: async ({ childId, basedOn, from, draft, tomorrow }, { caller }) => {
      const child = find(childId);
      const newest = Math.max(0, ...child.rules.map((r) => r.version));
      if (basedOn !== newest) throw new ApiError('conflict', 'Saved by somebody else');
      const wrong = whatIsWrongWith(draft) ?? (tomorrow ? whatIsWrongWith(tomorrow) : null);
      if (wrong) throw new ApiError('bad-request', wrong);
      const next = Rules.parse({ ...RulesDraft.parse(draft), childId, version: newest + 1, startsOn: from === 'today' ? day : addDays(day, 1), savedBy: caller.name, savedAt: now });
      const inForce = child.rules.filter((r) => r.startsOn <= day).at(-1);
      child.rules = from === 'today' || !inForce ? [next] : [inForce, next];
      if (tomorrow) child.rules.push(Rules.parse({ ...next, ...RulesDraft.parse(tomorrow), version: next.version + 1, startsOn: addDays(day, 1) }));
      return child.rules.at(-1)!;
    },
    answer: async (input, { caller }) => {
      const child = find(input.childId);
      const old = child.answers.find((a) => a.id === input.id);
      if (old) return old;
      const made = { ...input, by: caller.name, at: now };
      child.answers.push(made);
      return made;
    },
    correct: async (input, { caller }) => {
      const child = find(input.childId);
      const old = child.corrections.find((c) => c.id === input.id);
      if (old) return old;
      const wrong = whatIsWrongWithCorrection(input, caller.name, { answers: child.answers, claims: child.claims, counted: counted(input.childId), earlier: child.corrections, rules: child.rules[0]!, today: day });
      if (wrong) throw new ApiError('bad-request', wrong);
      const made = { ...input, by: caller.name, at: now };
      child.corrections.push(made);
      push(child, { id: 'order-' + input.id, by: caller.name, at: now, what: { kind: 'correct', day: input.day, minutes: input.way === 'take' ? -input.minutes : input.minutes, correctionId: input.id } });
      return made;
    },
  };
  const joined = createFetchHandler({
    handlers: handlers as Handlers, picture: notMade, onInternalError: (error) => { console.error('PRETEND SERVER', error); },
    identify: async ({ headers }): Promise<Caller | null> => (headers.get('authorization') === 'Bearer ' + laptopToken ? { kind: 'laptop', deviceId: 'juniper-laptop', childId: 'juniper' }
      : base.aParent ? { kind: 'parent', name: 'Alex' } : null),
  });
  const olderFetch = base.fetch;
  const home: Pretend = Object.assign(base, {
    kids, hears: true, done: new Set<string>(), maySearch: false, apps: {}, codes: {} as Record<string, CodeView>, loses: [] as string[], said: [] as Pretend['said'], counted, control,
    childNow: (): ChildNow => ({ codes: Boolean(home.codes['juniper-laptop']?.setting), at: now, day, rules: kids['juniper']!.rules, orders: kids['juniper']!.orders, used: usedBy('juniper'), asks: kids['juniper']!.asks.map(({ ask, answer }) => ({ ask, answer, sent: true })) }),
    fetch: async (request: Request): Promise<Response> => {
      const name = new URL(request.url).pathname.replace('/api/', '');
      if (!Object.hasOwn(added, name) || home.down) return olderFetch(request);
      home.said.push({ name, input: await request.clone().json() as never });
      const reply = await joined(request);
      const lost = home.loses.indexOf(name);
      if (lost < 0) return reply;
      home.loses.splice(lost, 1);
      return new Response('<h1>Bad gateway</h1>', { status: 502 });
    },
  });
  return home;
}
/** What is left of fun, in minutes, as the server has it. */
export const funLeft = (home: Pretend, childId: string): number => { const c = home.control(childId); return pot(c.rules[0]!, c.day, home.kids[childId]!.orders, c.used).funLeft / 60; };
export { firstToObey };
export type { DayView, Claim };
