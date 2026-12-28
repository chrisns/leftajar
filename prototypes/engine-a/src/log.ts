import type { Grant, LeisureUsed, OpenCategory, Policy } from '@prototype/contract';
import { dayAt, parseInstant, type Day } from './clock.ts';

/**
 * What a laptop writes down. Plain JSON, and it stays on the laptop.
 * Order and repeats never matter, so a crash, a retry or a late delivery cannot change the answer.
 * It holds no addresses, so there is nothing here to leak about a help site.
 */
export type LogEvent =
  /** Already checked with Policy.parse. The highest version wins. */
  | { type: 'policy'; policy: Policy }
  | { type: 'grant'; grant: Grant }
  /** Record a lock only if the command had not expired. The latest issuedAt wins. */
  | { type: 'lock'; commandId: string; issuedAt: string; until: string | null }
  | { type: 'unlock'; commandId: string; issuedAt: string }
  /** ms of use ending at endedAt. The same id may be written again as the span grows: the longest wins. */
  | { type: 'used'; id: string; deviceId: string; category: OpenCategory; endedAt: string; ms: number }
  /** leisureElsewhere from the server. The highest figure for a day wins, since use only grows. */
  | { type: 'elsewhere'; used: LeisureUsed }
  /** A warning the child has seen, so it is not shown again after a restart. */
  | { type: 'warned'; at: string; ending: string; minutes: number };

export type UsedEvent = Extract<LogEvent, { type: 'used' }>;
type LockEvent = Extract<LogEvent, { type: 'lock' | 'unlock' }>;

export type State = {
  policy: Policy | null;
  grants: Map<string, Grant>;
  lock: LockEvent | null;
  used: Map<string, UsedEvent>;
  elsewhere: Map<string, number>;
  /** The smallest warning already shown for each ending. */
  warned: Map<string, number>;
};

export const emptyState = (): State =>
  ({ policy: null, grants: new Map(), lock: null, used: new Map(), elsewhere: new Map(), warned: new Map() });

const newerPolicy = (a: Policy, b: Policy): boolean =>
  a.version !== b.version ? a.version > b.version : parseInstant(a.issuedAt) > parseInstant(b.issuedAt);

/** At the same moment a lock beats an unlock, then the higher id, so every laptop agrees. */
function newerLock(a: LockEvent, b: LockEvent): boolean {
  const difference = parseInstant(a.issuedAt) - parseInstant(b.issuedAt);
  if (difference !== 0) return difference > 0;
  return a.type !== b.type ? a.type === 'lock' : a.commandId > b.commandId;
}

const longerUse = (a: UsedEvent, b: UsedEvent): boolean =>
  a.ms !== b.ms ? a.ms > b.ms : parseInstant(a.endedAt) > parseInstant(b.endedAt);

/** Changes the state it is given. */
export function apply(state: State, event: LogEvent): void {
  switch (event.type) {
    case 'policy':
      if (!state.policy || newerPolicy(event.policy, state.policy)) state.policy = event.policy;
      return;
    case 'grant':
      state.grants.set(event.grant.id, event.grant);
      return;
    case 'lock': case 'unlock':
      if (!state.lock || newerLock(event, state.lock)) state.lock = event;
      return;
    case 'used': {
      if (!Number.isInteger(event.ms) || event.ms < 0) throw new Error('Use must be whole milliseconds, 0 or more');
      parseInstant(event.endedAt);
      const known = state.used.get(event.id);
      if (!known || longerUse(event, known)) state.used.set(event.id, event);
      return;
    }
    case 'elsewhere': {
      const { localDate, seconds } = event.used;
      state.elsewhere.set(localDate, Math.max(seconds, state.elsewhere.get(localDate) ?? 0));
      return;
    }
    case 'warned':
      state.warned.set(event.ending, Math.min(event.minutes, state.warned.get(event.ending) ?? Infinity));
  }
}

export function fold(events: readonly LogEvent[]): State {
  const state = emptyState();
  for (const event of events) apply(state, event);
  return state;
}

export function requirePolicy(state: State): Policy {
  if (!state.policy) throw new Error('No policy yet: enrol this laptop first');
  return state.policy;
}

/**
 * Grants from commands that the policy does not have yet. A policy issued later than a grant should list it,
 * so if it does not, a parent took the grant back. Sorted, so arrival order cannot settle a tie.
 */
export function pendingGrants(state: State): Grant[] {
  const policy = requirePolicy(state);
  return [...state.grants.values()]
    .filter((g) => parseInstant(g.issuedAt) >= parseInstant(policy.issuedAt))
    .sort((a, b) => parseInstant(a.issuedAt) - parseInstant(b.issuedAt) || (a.id < b.id ? -1 : 1));
}

/** Leisure on this day only: a span over midnight is shared between its two days. */
function leisureMs(events: Iterable<UsedEvent>, day: Day): number {
  let total = 0;
  for (const { category, endedAt, ms } of events) {
    if (category !== 'leisure') continue;
    const end = parseInstant(endedAt);
    total += Math.max(0, Math.min(end, day.end) - Math.max(end - ms, day.start));
  }
  return total;
}

/** Rounds up, so that a laptop asks again a moment early and never late. */
const asLeisureUsed = (localDate: string, ms: number): LeisureUsed => ({ localDate, seconds: Math.min(86_400, Math.ceil(ms / 1000)) });

export function leisureHere(state: State, deviceId: string, now: string): LeisureUsed {
  const day = dayAt(parseInstant(now), requirePolicy(state).timeZone);
  return asLeisureUsed(day.date, leisureMs([...state.used.values()].filter((e) => e.deviceId === deviceId), day));
}

/**
 * All laptops together. Another laptop's use may be known twice, from its own events and from the server's total.
 * Either can lag behind but neither can overstate, so take the larger and do not add them.
 */
export function leisureEverywhere(state: State, deviceId: string, now: string): LeisureUsed {
  const day = dayAt(parseInstant(now), requirePolicy(state).timeZone);
  const all = [...state.used.values()];
  const here = leisureMs(all.filter((e) => e.deviceId === deviceId), day);
  const others = leisureMs(all.filter((e) => e.deviceId !== deviceId), day);
  return asLeisureUsed(day.date, here + Math.max(others, (state.elsewhere.get(day.date) ?? 0) * 1000));
}

const KEEP_MS = 48 * 3_600_000;

/** A shorter log that gives the same answers from now on. Keeps two extra days in case the clock is put back. */
export function compact(events: readonly LogEvent[], now: string): LogEvent[] {
  const state = fold(events);
  const { timeZone } = requirePolicy(state);
  const cutoff = dayAt(parseInstant(now), timeZone).start - KEEP_MS;
  const oldestDate = dayAt(cutoff, timeZone).date;
  const lastWarned = new Map<string, number>();
  for (const e of events) {
    if (e.type === 'warned') lastWarned.set(e.ending, Math.max(parseInstant(e.at), lastWarned.get(e.ending) ?? -Infinity));
  }

  const kept: LogEvent[] = [{ type: 'policy', policy: requirePolicy(state) }];
  if (state.lock) kept.push(state.lock);
  for (const grant of state.grants.values()) {
    const stillMatters = grant.kind === 'time' ? grant.localDate >= oldestDate : parseInstant(grant.until) > cutoff;
    if (stillMatters) kept.push({ type: 'grant', grant });
  }
  for (const event of state.used.values()) if (parseInstant(event.endedAt) > cutoff) kept.push(event);
  for (const [localDate, seconds] of state.elsewhere) {
    if (localDate >= oldestDate) kept.push({ type: 'elsewhere', used: { localDate, seconds } });
  }
  for (const [ending, minutes] of state.warned) {
    const at = lastWarned.get(ending)!;
    if (at > cutoff) kept.push({ type: 'warned', at: new Date(at).toISOString(), ending, minutes });
  }
  return kept;
}
