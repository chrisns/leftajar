import { ApiError, whatIsWrongWith, type Call, type Order, type Output } from '@leftajar-next/contract';
import { heard, notAfter, timeOf, type Reading } from '@leftajar-next/rules';
import { plain } from './small.ts';
import type { Data, State } from './state.ts';
import { news } from './words.ts';

export type Line = { call: Call; deviceId: string };
type Tools = {
  /** null when the laptop has not joined. */
  line: () => Promise<Line | null>;
  /** Runs between looks, never during one, and is saved before it resolves. */
  change: <T>(edit: (state: State) => T) => Promise<T>;
  read: () => Reading;
  /** Another child's laptop now. */
  becomes: (deviceId: string) => Promise<void>;
};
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
    await sendCounted(tools, line);
    await sendClaims(tools, line);
    await sendAsks(tools, line);
    await checkIn(tools, line, waitSeconds);
    return 'told';
  } catch (error) {
    // A server from before 0.2. Pictures and updates carry on, and we keep what we hold.
    if (error instanceof ApiError && error.code === 'not-found') return 'old-server';
    if (!(error instanceof TypeError)) await tools.change((s) => { s.data.trouble = 'Talking to home: ' + plain(error); }); // being away is no trouble
    return 'away';
  }
}
/** Was it answered for this laptop as it is now? It may have become somebody else's meanwhile. */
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
      take(s.data, used);
    });
  }
}
function take(data: Data, used: Data['used']): void {
  const days = new Set(used.map((u) => u.day));
  data.used = [...data.used.filter((u) => !days.has(u.day)), ...used].sort((a, b) => (a.day < b.day ? -1 : 1)).slice(-4);
}

async function sendClaims(tools: Tools, line: Line): Promise<void> {
  const claims = await tools.change((s) => s.data.claims.filter((c) => c.unsent).slice(0, 100).map((c) => structuredClone(c.claim)));
  if (claims.length === 0) return;
  try { await line.call('sendClaims', { claims }, AbortSignal.timeout(20_000)); } catch (error) {
    // It will never be taken. Said to a grown-up, and let go, or it would block the queue for ever.
    if (!(error instanceof ApiError && error.code === 'bad-request')) throw error;
    await tools.change((s) => { s.data.trouble = 'The server would not take what was said about homework.'; });
  }
  const sent = new Set(claims.map((c) => JSON.stringify(c)));
  await tools.change((s) => { if (still(s, line)) for (const c of s.data.claims) if (sent.has(JSON.stringify(c.claim))) c.unsent = false; });
}

export async function sendAsks(tools: Tools, given?: Line): Promise<void> {
  const line = given ?? await tools.line();
  if (!line) return;
  for (const { ask } of await tools.change((s) => s.data.asks.filter((a) => a.unsent))) {
    try { await line.call('ask', ask, AbortSignal.timeout(20_000)); } catch (error) {
      if (!(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'conflict'))) throw error;
    }
    await tools.change((s) => { const mine = still(s, line) && s.data.asks.find((a) => a.ask.id === ask.id); if (mine) mine.unsent = false; });
  }
}

async function checkIn(tools: Tools, line: Line, waitSeconds: number): Promise<void> {
  const said = await tools.change(({ data, broken }) => ({
    waitSeconds, rulesVersion: broken ? 0 : Math.max(0, ...data.rules.map((r) => r.version)), rulesRefused: data.rulesRefused, done: data.toAnswer.slice(0, 200),
  }));
  const reply = await line.call('checkIn', said, AbortSignal.timeout((waitSeconds + 20) * 1000));
  const wanted = await tools.change((s) => {
    if (!still(s, line)) return false;
    const { data } = s;
    const reading = tools.read();
    const serverNow = Date.parse(reply.serverTime);
    // Small differences are the network. Following them would make time jump about.
    if (!data.clock || Math.abs(timeOf({ ...reading, offsetMs: data.clock.offsetMs }) - serverNow) > 2000) {
      data.clock = heard(reading, serverNow);
      data.notes = notAfter(data.notes, serverNow);
      data.unsent = notAfter(data.unsent, serverNow);
    }
    const answered = new Set(said.done.map((d) => d.id));
    data.trouble = null; // the next look says it again if it is still so
    data.toAnswer = data.toAnswer.filter((d) => !answered.has(d.id));
    takeOrders(s, reply.orders, iso(serverNow));
    take(data, reply.used);
    for (const answer of reply.askAnswers) {
      const asked = data.asks.find((a) => a.ask.id === answer.askId);
      if (!asked || asked.answer) continue;
      asked.answer = answer;
      addNews(data, 'ask-' + answer.askId, serverNow, `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.` + (answer.note ? ' ' + answer.note : ''));
    }
    return reply.rulesVersion > said.rulesVersion && reply.rulesVersion !== data.refusedVersion;
  });
  if (wanted) await fetchRules(tools, line, reply.rulesVersion);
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
    if (order.what) addNews(data, 'order-' + order.id, Date.parse(at), news(order as Order, at, zone));
  }
  data.orders = orders.filter((o) => o.what) as Order[];
  const now = new Set(orders.map((o) => o.id));
  data.answered = data.answered.filter((id) => now.has(id));
  // Taken back or over: no longer true, so no longer shown.
  data.news = data.news.filter((n) => !n.id.startsWith('order-') || now.has(n.id.slice(6)));
}

async function fetchRules(tools: Tools, line: Line, version: number): Promise<void> {
  let wrong: string | null = null;
  const reply = await line.call('myRules', {}, AbortSignal.timeout(20_000)).catch((error: unknown) => {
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
    if (wrong === null && reply) s.believe(reply.rules);
  });
}
