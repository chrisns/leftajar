import { timingSafeEqual } from 'node:crypto';
import { ApiError, CallKind, callKinds, canObey, costOf, Id, PressInput, RulesDraft, rulesFor, ShortText, statuses, type ChildControl, type Parent, type Rules } from '@leftajar/contract';
import { funNow, heldBy, ofKind, type Fun } from '@leftajar/parent/fun';
import * as z from 'zod';
import { callRulesOf, callsUnseen, saveCallRules, tellsUnseen } from './calls.ts';
import type { Changes } from './changes.ts';
import { isSame } from './control/shared.ts';
import { iso, type Core } from './core.ts';
import { dayView } from './day-view.ts';
import { all } from './db.ts';
import { nearlyFull } from './handlers.ts';
import { CalendarDays, daysOffFrom } from './holidays.ts';
import { heldNow, isHeld } from './keeps.ts';
import { childNamed, laptopViews } from './laptops.ts';

/**
 * The only way in for a parent, and it is Home Assistant that comes through it: it holds a token made afresh at each start, and
 * says which parent it asks for, having signed them in itself. Never lead a request from outside here, and never pass these headers on.
 */
export type Inside = { token: string };
const tokenHeader = 'x-leftajar-inside';
/** In base64url, because a name can hold letters that a header cannot. */
const whoHeader = 'x-leftajar-who';

export const isInside = ({ token }: Inside, request: Request): boolean => {
  const [given, wanted] = [Buffer.from(request.headers.get(tokenHeader) ?? ''), Buffer.from(token)];
  return given.length === wanted.length && timingSafeEqual(given, wanted);
};
/** What Home Assistant sends with everything it asks. For the tests, which stand where it does. */
export const askingFor = (token: string, name: string): Record<string, string> => ({ [tokenHeader]: token, [whoHeader]: Buffer.from(name).toString('base64url') });
/** One of the household's parents, or a name such as "Home Assistant" for a rule that no person pressed. It is shown to the child as it is. */
export function parentInside(request: Request): Parent | null {
  const name = ShortText.safeParse(Buffer.from(request.headers.get(whoHeader) ?? '', 'base64url').toString());
  return name.success ? { kind: 'parent', name: name.data } : null;
}

const dayTypes = ['school', 'weekend', 'holiday'] as const;
const nights = ['beforeSchool', 'other'] as const;
export const Setting = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('funMinutes'), day: z.enum(dayTypes), value: z.number() }),
  z.object({ kind: z.literal('funOpens'), day: z.enum(dayTypes), value: z.string() }),
  z.object({ kind: z.literal('funCloses'), night: z.enum(nights), value: z.string() }),
  z.object({ kind: z.literal('laptopCloses'), night: z.enum(nights), value: z.string().nullable() }),
  z.object({ kind: z.literal('freeMinutes'), value: z.number() }),
  z.object({ kind: z.literal('calls'), service: CallKind, value: z.boolean() }),
]);

/** Shorter than the minute that Home Assistant gives any answer. */
const waitMs = 45_000;

type Call = (name: 'control' | 'press' | 'takeBack' | 'saveRules', input: unknown, who: Parent) => Promise<unknown>;

/** GET /inside/now, GET /inside/wait/<number>, GET /inside/days/<childId>, POST /inside/set/<childId>, POST /inside/fun/<childId>, POST /inside/holidays/<childId>. */
export function createInside(core: Core, changes: Changes, call: Call): (request: Request) => Promise<Response> {
  const control = async (): Promise<ChildControl[]> => (await call('control', {}, { kind: 'parent', name: 'inside' }) as { children: ChildControl[] }).children;

  async function answer(request: Request): Promise<unknown> {
    const [, , what, childId = ''] = new URL(request.url).pathname.split('/');
    if (request.method === 'GET' && what === 'now') {
      // The number first, so that whatever changes while the rest is read still counts as news.
      const { number } = changes;
      const controls = await control();
      return { number, homeNearlyFull: await nearlyFull(core), children: core.household.children.map((child) => summary(core, child, controls.find((c) => c.childId === child.childId)!)) };
    }
    if (request.method === 'GET' && what === 'wait') return { number: await changes.after(Number(childId), waitMs, request.signal) };
    childNamed(core, childId);
    // The list alone shows nothing that was on screen, so it is not written down as a look. Opening a day is.
    if (request.method === 'GET' && what === 'days') return { days: dayView(core, childId, null).days };
    const who = parentInside(request);
    if (request.method !== 'POST' || !who) throw new ApiError('not-found', 'No such call');
    const body: unknown = await request.json().catch(() => null);
    if (what === 'set') return set(who, childId, read(Setting, body));
    if (what === 'fun') return fun(who, childId, read(z.object({ stopped: z.boolean() }), body).stopped);
    if (what === 'holidays') return holidays(who, childId, read(z.object({ days: CalendarDays }), body).days);
    if (what === 'press') return call('press', read(z.object({ id: Id, press: PressInput }).transform((v) => ({ childId, ...v })), body), who);
    throw new ApiError('not-found', 'No such call');
  }

  async function set(who: Parent, childId: string, setting: z.infer<typeof Setting>): Promise<unknown> {
    if (setting.kind === 'calls') {
      const before = callRulesOf(core, childId) ?? { allowed: callKinds, weekdays: 'any' as const, weekend: 'any' as const };
      const allowed = callKinds.filter((k) => (k === setting.service ? setting.value : before.allowed.includes(k)));
      saveCallRules(core, who, { childId, rules: { ...before, allowed } });
      return {};
    }
    const newest = (await control()).find((c) => c.childId === childId)!.rules.at(-1);
    if (!newest) throw new ApiError('conflict', 'Set the first limits on the Leftajar page');
    const draft = RulesDraft.parse(newest);
    switch (setting.kind) {
      case 'funMinutes': draft.days[setting.day].funMinutes = setting.value; break;
      case 'funOpens': draft.days[setting.day].funOpens = setting.value; break;
      case 'funCloses': draft.nights[setting.night].funCloses = setting.value; break;
      case 'laptopCloses': draft.nights[setting.night].laptopCloses = setting.value; break;
      case 'freeMinutes': draft.trustMinutes = setting.value; break;
    }
    // From tomorrow, as on the page unless they say otherwise there: no child finds today's hours changed under them.
    await call('saveRules', { childId, basedOn: newest.version, from: 'tomorrow', draft: read(RulesDraft, draft) }, who);
    return {};
  }

  /** Every day off in the rules comes from here. From today, and in what waits for tomorrow too, because a snow day is for today. */
  async function holidays(who: Parent, childId: string, found: z.infer<typeof CalendarDays>): Promise<unknown> {
    const { day, rules } = (await control()).find((c) => c.childId === childId)!;
    const newest = rules.at(-1);
    if (!newest) return {}; // Home Assistant sends them again once there are limits.
    const daysOff = daysOffFrom(found, day);
    // A day that is over is no news, and each save would come between a parent and the limits they are changing.
    const toCome = (r: Rules) => r.calendar.daysOff.filter((d) => d.dates.to >= day);
    if (rules.every((r) => isSame(toCome(r), daysOff))) return {};
    const withThem = (r: Rules): RulesDraft => { const draft = RulesDraft.parse(r); return { ...draft, calendar: { ...draft.calendar, daysOff } }; };
    const today = rulesFor(rules, day);
    await call('saveRules', {
      childId, basedOn: newest.version, from: today ? 'today' : 'tomorrow', draft: withThem(today ?? newest),
      ...(today && today.version !== newest.version && { tomorrow: withThem(newest) }),
    }, who);
    return {};
  }

  async function fun(who: Parent, childId: string, stopped: boolean): Promise<unknown> {
    const held = heldBy((await control()).find((c) => c.childId === childId)!);
    const running = ofKind(held.orders, 'stop-fun').filter((o) => Date.parse(o.what.to) > core.now());
    if (!stopped) for (const { id } of running) await call('takeBack', { childId, orderId: id }, who);
    else if (!stoppedNow(funNow(held, iso(core.now())), core.now())) {
      await call('press', { childId, id: crypto.randomUUID(), press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } }, who);
    }
    return {};
  }

  return async (request) => {
    const headers = { 'cache-control': 'no-store' };
    try { return Response.json(await answer(request), { headers }); } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      return Response.json({ error: { code: error.code, message: error.message } }, { status: statuses[error.code], headers });
    }
  };
}
function read<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new ApiError('bad-request', parsed.error.issues[0]?.message ?? 'Not allowed');
  return parsed.data;
}

const stoppedNow = (fun: Fun | null, now: number): boolean => !!fun?.stop && Date.parse(fun.stop.from) <= now;

/**
 * All that Home Assistant may turn into entities, which every login there can see and its history keeps. So no address, title,
 * search, message or reason, and nothing about what is on screen. What a child said upset them is only counted in `waiting`,
 * with everything else there is to look at. `tells` is for the parents who chose to be told in so many words.
 */
function summary(core: Core, { childId, name }: { childId: string; name: string }, control: ChildControl) {
  const fun = funNow(heldBy(control), iso(core.now()));
  const newest: Rules | undefined = control.rules.at(-1);
  const calls = callsUnseen(core, childId);
  const tells = tellsUnseen(core, childId);
  const asks = control.asks.filter((a) => a.answer === null).length;
  const callRules = callRulesOf(core, childId);
  return {
    childId, name,
    fun: fun && {
      now: fun.now, leftSeconds: fun.pot.funLeft, usedSeconds: costOf(fun.rules, control.used), freeLeftSeconds: fun.pot.trustLeft,
      opens: fun.opens, shuts: fun.shuts, stopped: stoppedNow(fun, core.now()),
    },
    limits: newest ? {
      startsOn: newest.startsOn, freeMinutes: newest.trustMinutes,
      funMinutes: Object.fromEntries(dayTypes.map((d) => [d, newest.days[d].funMinutes])), funOpens: Object.fromEntries(dayTypes.map((d) => [d, newest.days[d].funOpens])),
      funCloses: Object.fromEntries(nights.map((n) => [n, newest.nights[n].funCloses])), laptopCloses: Object.fromEntries(nights.map((n) => [n, newest.nights[n].laptopCloses])),
    } : null,
    calls: Object.fromEntries(callKinds.map((k) => [k, callRules === null || callRules.allowed.includes(k)])),
    lastCall: calls[0] ? { id: calls[0].callId, service: calls[0].service, from: calls[0].from } : null,
    tells: tells.map((t) => t.tellId), flags: control.unseenFlags.filter((f) => f.raised.who === 'child').map((f) => f.id),
    asks, waiting: asks + calls.length + tells.length + control.unseenFlags.length,
    laptops: laptopViews(core, childId).map((l) => ({
      deviceId: l.deviceId, name: l.name, version: l.version, lastHeardAt: l.lastHeardAt, picturesWaiting: l.waiting, picturesFailing: l.picturesFailing,
      canObey: canObey(l.version), newestPicture: newestPicture(core, l.deviceId, childId),
    })),
  };
}
/** Never a locked one: those are in no list. */
function newestPicture(core: Core, laptopId: string, childId: string): { id: string; at: string } | null {
  const row = all<{ id: string; at: number }>(core.db, `SELECT id, at FROM pictures WHERE laptop_id = ? AND child_id = ? AND ${isHeld('pictures')} ORDER BY at DESC, id LIMIT 1`, laptopId, childId, ...heldNow(core))[0];
  return row ? { id: row.id, at: iso(row.at) } : null;
}
