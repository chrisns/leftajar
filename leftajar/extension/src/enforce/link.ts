import { ApiError, limitsKnown, playDay, whatIsWrongWith, withCodesCut, type Call, type Order, type Output } from '@leftajar/contract';
import { heard, notAfter, timeOf, type Reading } from '@leftajar/rules';
import { appsForHome } from './guard.ts';
import { plain } from './small.ts';
import type { Data, State } from './state.ts';
import { answered as answerWords, asked as askedFor, gaveBackWords, news } from './words.ts';

export type Line = { call: Call; deviceId: string };
type Tools = {
  /** null when the laptop has not joined. */
  line: () => Promise<Line | null>;
  /** Runs between looks, never during one, and is saved before it resolves. */
  change: <T>(edit: (state: State) => T) => Promise<T>;
  read: () => Reading;
  /** Has home told us the time since the clock was last in doubt? Nothing dated goes home before that. */
  sure: { now: boolean };
  /** Something new came from home: look at once. */
  look: () => void;
  /** Another child's laptop now. */
  becomes: (deviceId: string) => Promise<void>;
  /** What home has of the apps. In memory: after a restart it is sent once more, which does no harm. */
  appsSent: { to: string; what: string; seconds: number };
};
const ourVersion = (): string => chrome.runtime.getManifest().version;
const iso = (at: number): string => new Date(at).toISOString();

/**
 * Everything goes in this order, one call at a time: a check-in that was held up must never bring back an older count after
 * the minutes in it were dropped. Only asks may overtake. Ends when there is nothing more to say, or when home cannot be reached.
 */
export async function talk(tools: Tools, waitSeconds: number): Promise<'told' | 'old-server' | 'away'> {
  try {
    const line = await tools.line();
    if (!line) return 'away';
    if (await tools.change((s) => s.data.deviceId) !== line.deviceId) await tools.becomes(line.deviceId);
    // A minute dated in the future is refused or lands on another day, and what is sent is dropped here. So first the time.
    // What comes with it is acted on now: the last check-in below may be held open for half a minute.
    if (!tools.sure.now) { await checkIn(tools, line, 0); tools.look(); }
    await sendCounted(tools, line);
    await sendCodes(tools, line);
    const refused = await sendClaims(tools, line);
    const unsent = await sendAsks(tools, line);
    await sendApps(tools, line);
    await checkIn(tools, line, waitSeconds, unsent ?? refused);
    return 'told';
  } catch (error) {
    tools.sure.now = false;
    // A server from before 0.2. Pictures and updates carry on, and we keep what we hold.
    if (error instanceof ApiError && error.code === 'not-found') return 'old-server';
    if (!(error instanceof TypeError)) await tools.change((s) => { s.data.trouble = 'Talking to home: ' + plain(error); }); // being away is no trouble
    return 'away';
  }
}
/** For a clock that has just jumped: home settles it, beside a check-in that is being held open. Nothing is sent meanwhile, so neither can bring back an older count. */
export async function askTheTime(tools: Tools): Promise<void> {
  const line = await tools.line();
  if (line && await tools.change((s) => s.data.deviceId) === line.deviceId) await checkIn(tools, line, 0);
}
/** What the contract itself will not let out. It never will, so it is let go, or it would keep every later order away. */
const malformed = (error: unknown): boolean => error instanceof Error && /ZodError$/.test(error.name);
/** Is what we hold this line's? The laptop may have become somebody else's meanwhile. Asked before sending, and again of every answer. */
const still = (state: State, line: Line): boolean => state.data.deviceId === line.deviceId;

async function sendCounted(tools: Tools, line: Line): Promise<void> {
  for (;;) {
    const minutes = await tools.change((s) => s.data.unsent.slice(0, 500));
    if (minutes.length === 0) return;
    const { used } = await line.call('sendCounted', { minutes }, AbortSignal.timeout(20_000));
    const gone = new Set(minutes.map((m) => JSON.stringify(m)));
    await tools.change((s) => {
      if (!still(s, line)) return;
      s.data.unsent = s.data.unsent.filter((m) => !gone.has(JSON.stringify(m)));
      take(s.data, used, s.data.clock ? timeOf(s.data.clock) : Infinity);
    });
  }
}
function take(data: Data, used: Data['used'], now: number): void {
  const days = new Set(used.map((u) => u.day));
  // Days still to come are from a clock that was wrong, and would push today out.
  const today = Number.isFinite(now) ? playDay(iso(now), data.rules[0]?.timeZone ?? 'Europe/London') : '9999-12-31';
  data.used = [...data.used.filter((u) => !days.has(u.day)), ...used].filter((u) => u.day <= today).sort((a, b) => (a.day < b.day ? -1 : 1)).slice(-4);
}

/** Codes used here. Kept until home has told them back as orders, so that no moment is without what they gave. */
export async function sendCodes(tools: Tools, given?: Line): Promise<void> {
  const line = given ?? await tools.line();
  if (!line) return;
  const codes = await tools.change((s) => (still(s, line) ? s.data.given.filter((g) => !g.sent).slice(0, 100)
    .flatMap(({ order: { id, at, what } }) => (what.kind === 'code' ? [structuredClone({ id, at, what })] : [])) : []));
  if (codes.length === 0) return;
  try { await line.call('sendCodes', { codes }, AbortSignal.timeout(20_000)); } catch (error) {
    if (!malformed(error) && !(error instanceof ApiError && error.code === 'bad-request')) throw error;
    await tools.change((s) => { s.data.trouble = 'The server would not take a code that was used.'; }); // it never will, so it is let go
  }
  const sent = new Set(codes.map((c) => c.id));
  await tools.change((s) => { if (still(s, line)) s.data.given = s.data.given.map((g) => (sent.has(g.order.id) ? { ...g, sent: true } : g)); });
}

/** Gives back what a grown-up should know, or null. */
export async function sendClaims(tools: Tools, given?: Line): Promise<string | null> {
  const line = given ?? await tools.line();
  if (!line) return null;
  const claims = await tools.change((s) => (still(s, line) ? s.data.claims.filter((c) => c.unsent).slice(0, 100).map((c) => structuredClone(c.claim)) : []));
  if (claims.length === 0) return null;
  let trouble: string | null = null;
  try {
    try { await line.call('sendClaims', { claims }, AbortSignal.timeout(20_000)); } catch (error) {
      if (claims.length === 1 || !(malformed(error) || (error instanceof ApiError && error.code === 'bad-request'))) throw error;
      // One bad one costs only itself.
      let bad: unknown = null;
      for (const claim of claims) await line.call('sendClaims', { claims: [claim] }, AbortSignal.timeout(20_000)).catch((e: unknown) => { if (!malformed(e) && !(e instanceof ApiError && e.code === 'bad-request')) throw e; bad = e; });
      if (bad) throw bad;
    }
  } catch (error) {
    // It will never be taken. Said to a grown-up, and let go, or it would block the queue for ever.
    if (!malformed(error) && !(error instanceof ApiError && error.code === 'bad-request')) throw error;
    trouble = 'The server would not take what was said about homework.';
    await tools.change((s) => { s.data.trouble = trouble; });
  }
  const sent = new Set(claims.map((c) => JSON.stringify(c)));
  await tools.change((s) => { if (still(s, line)) for (const c of s.data.claims) if (sent.has(JSON.stringify(c.claim))) c.unsent = false; });
  return trouble;
}

/** As above. */
export async function sendAsks(tools: Tools, given?: Line): Promise<string | null> {
  const line = given ?? await tools.line();
  if (!line) return null;
  let trouble: string | null = null;
  for (const { ask } of await tools.change((s) => (still(s, line) ? s.data.asks.filter((a) => a.unsent) : []))) {
    try { await line.call('ask', ask, AbortSignal.timeout(20_000)); } catch (error) {
      if (!malformed(error) && !(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'conflict'))) throw error;
      if (malformed(error)) { trouble = 'A question could not be sent: ' + plain(error); await tools.change((s) => { s.data.trouble = trouble; }); }
    }
    await tools.change((s) => { const mine = still(s, line) && s.data.asks.find((a) => a.ask.id === ask.id); if (mine) mine.unsent = false; });
  }
  return trouble;
}

/** At once when the guard or the list of apps changes, and otherwise when five more minutes have been used. Never stops the rest. */
async function sendApps(tools: Tools, line: Line): Promise<void> {
  const apps = await tools.change((s) => (still(s, line) ? appsForHome(s.data) : null));
  if (!apps) return;
  const sent = tools.appsSent;
  const next = { to: line.deviceId, what: JSON.stringify([apps.guard, apps.version, apps.apps, apps.used.map((u) => u.day)]), seconds: apps.used.reduce((sum, u) => sum + u.seconds, 0) };
  if (next.to === sent.to && next.what === sent.what && Math.abs(next.seconds - sent.seconds) < 300) return;
  try { await line.call('sendApps', apps, AbortSignal.timeout(20_000)); } catch (error) {
    if (!malformed(error) && !(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'not-found'))) throw error; // an older server
  }
  Object.assign(sent, next);
}

async function checkIn(tools: Tools, line: Line, waitSeconds: number, trouble: string | null = null): Promise<void> {
  const said = await tools.change(({ data, broken }) => ({
    waitSeconds, rulesVersion: broken ? 0 : Math.max(0, ...data.rules.map((r) => r.version)), rulesRefused: data.rulesRefused, done: data.toAnswer.slice(0, 200), codes: data.codes?.version ?? 0, knows: limitsKnown(),
  }));
  // Those home had before we asked are in its answer, or a parent has taken them back.
  const toldHome = await tools.change((s) => s.data.given.filter((g) => g.sent).map((g) => g.order.id));
  const reply = await line.call('checkIn', said, AbortSignal.timeout((waitSeconds + 20) * 1000));
  const wanted = await tools.change((s) => {
    if (!still(s, line)) return false;
    const { data } = s;
    const reading = tools.read();
    const serverNow = Date.parse(reply.serverTime);
    // Small differences are the network. Following them would make time jump about.
    if (!data.clock || Math.abs(timeOf({ ...reading, offsetMs: data.clock.offsetMs }) - serverNow) > 2000) {
      const ahead = data.clock ? timeOf({ ...reading, offsetMs: data.clock.offsetMs }) - serverNow : 0;
      data.clock = heard(reading, serverNow);
      if (ahead > 0) claimsBack(data, ahead, serverNow);
      // Together: laid back apart, a note and an unsent minute land on the same one, and home counts it once.
      const laid = notAfter([...data.notes, ...data.unsent], serverNow);
      data.notes = laid.filter((m) => 'ms' in m);
      data.unsent = laid.filter((m) => 'seconds' in m);
    }
    const answered = new Set(said.done.map((d) => d.id));
    data.trouble = trouble; // what this talk itself had to say. The next look says its own again if it is still so
    data.toAnswer = data.toAnswer.filter((d) => !answered.has(d.id));
    takeOrders(s, reply.orders, iso(serverNow));
    data.given = data.given.filter((g) => !toldHome.includes(g.order.id));
    if (reply.codes) data.codes = reply.codes;
    take(data, reply.used, serverNow);
    for (const { id, by, minutes } of reply.gaveBack ?? []) if (!data.gaveBack.includes(id)) addNews(data, 'gave-' + id, serverNow, gaveBackWords(by, minutes));
    data.gaveBack = (reply.gaveBack ?? []).map((g) => g.id);
    tools.sure.now = true;
    for (const answer of reply.askAnswers) {
      const asked = data.asks.find((a) => a.ask.id === answer.askId);
      if (!asked || asked.answer) continue;
      asked.answer = answer;
      const zone = data.rules[0]?.timeZone ?? 'Europe/London';
      const isTime = asked.ask.kind === 'time';
      // Yesterday's answer about time changes nothing today.
      if (isTime && playDay(answer.at, zone) !== playDay(iso(serverNow), zone)) continue;
      // The minutes or the site came in the same moment, and that line has the name in it. A site opened for good has no such line.
      if (answer.says === 'yes' && !answer.note && (isTime || reply.orders.some((o) => o.what?.kind === 'open-site' && o.by === answer.by && Math.abs(Date.parse(o.at ?? '') - Date.parse(answer.at)) < 2000))) continue;
      addNews(data, 'ask-' + answer.askId, serverNow, `${askedFor(asked.ask)}: ${answerWords(answer)}`);
    }
    return reply.rulesVersion > said.rulesVersion && !(reply.rulesVersion === data.refusedVersion && data.refusedBy === ourVersion());
  });
  if (wanted) await fetchRules(tools, line, reply.rulesVersion);
}
/** As notAfter() does for minutes: what was said by a clock that ran ahead is moved back with it, and told to home again. */
function claimsBack(data: Data, ahead: number, now: number): void {
  for (const c of data.claims) {
    const back = (at: number): number => (at > now ? Math.min(now, at - ahead) : at);
    c.lastUsed = back(c.lastUsed);
    const { from, to, pressedAt, finishedAt } = c.claim;
    if (![from, to, pressedAt, finishedAt].some((at) => at !== null && Date.parse(at) > now)) continue;
    const start = Math.min(back(Date.parse(from)), now - 1000);
    const end = Math.max(back(Date.parse(to)), start + 1000);
    c.claim = { ...c.claim, from: iso(start), to: iso(end), pressedAt: iso(back(Date.parse(pressedAt))), finishedAt: finishedAt && iso(end) };
    c.unsent = true;
  }
}
export function addNews(data: Data, id: string, at: number, text: string): void {
  if (!data.news.some((n) => n.id === id)) data.news = [...data.news, { id, at, text, said: false }].slice(-30);
}
function takeOrders({ data }: State, orders: Output<'checkIn'>['orders'], at: string): void {
  const zone = data.rules[0]?.timeZone ?? 'Europe/London';
  for (const order of orders) {
    if (data.answered.includes(order.id)) continue;
    data.answered.push(order.id);
    data.toAnswer.push({ id: order.id, at, result: order.what ? 'done' : 'cannot' });
    if (order.what) addNews(data, 'order-' + order.id, Date.parse(at), news(order as Order, at, zone, data));
  }
  // A promise must not disappear without a word. The laptop is not told who took it back.
  const sent = new Set(orders.map((o) => o.id));
  for (const { id, what } of withCodesCut(data.orders)) {
    const lost = what.kind === 'give' ? [what] : what.kind === 'code' ? what.gives : [];
    const today = lost.find((g) => g.day === playDay(at, zone));
    if (today && !sent.has(id)) addNews(data, 'back-' + id, Date.parse(at), `${today.minutes} minutes of fun you were given have been taken back. Go and ask why.`);
  }
  data.orders = orders.filter((o) => o.what) as Order[];
  const now = new Set([...orders, ...data.given.map((g) => g.order)].map((o) => o.id));
  data.answered = data.answered.filter((id) => now.has(id));
  // Taken back or over: no longer true, so no longer shown.
  data.news = data.news.filter((n) => (n.id.startsWith('back-') ? playDay(iso(n.at), zone) === playDay(at, zone) : !n.id.startsWith('order-') || now.has(n.id.slice(6))));
}

async function fetchRules(tools: Tools, line: Line, version: number): Promise<void> {
  let wrong: string | null = null;
  const reply = await line.call('myRules', { knows: limitsKnown() }, AbortSignal.timeout(20_000)).catch((error: unknown) => {
    if (error instanceof ApiError || error instanceof TypeError || (error instanceof Error && /abort|timeout/i.test(error.name))) throw error;
    wrong = 'This laptop could not read them';
    return null;
  });
  if (reply?.rules.length === 0) return;
  wrong ??= reply?.rules.map(whatIsWrongWith).find((w) => w !== null) ?? null;
  await tools.change((s) => {
    if (!still(s, line)) return;
    s.data.rulesRefused = wrong?.slice(0, 300) ?? null;
    s.data.refusedVersion = wrong === null ? 0 : version;
    s.data.refusedBy = wrong === null ? '' : ourVersion();
    if (wrong === null && reply) s.believe(reply.rules);
  });
}
