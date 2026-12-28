import { exampleHousehold, Policy, type EngineInput, type Grant } from '@prototype/contract';

/** A small seeded generator (mulberry32), so a failure can be repeated from its seed. */
export function randomFrom(seed: number) {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const int = (min: number, max: number): number => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(items: readonly T[]): T => items[int(0, items.length - 1)]!;
  return { int, pick, chance: (p: number): boolean => next() < p };
}
type Random = ReturnType<typeof randomFrom>;

export const urls = {
  homework: 'https://docs.google.com/document/d/1', always: 'https://library.example/', leisure: 'https://scratch.mit.edu/projects/1',
  blocked: 'https://chat.example/', ask: 'https://unlisted.example/a', help: 'https://www.childline.org.uk/', system: 'chrome://settings/',
};
const zones = ['Europe/London', 'Europe/London', 'Europe/London', 'Asia/Kolkata', 'Australia/Lord_Howe', 'America/New_York', 'Pacific/Apia'];
/** Around both London clock changes, New York's, a year end and an ordinary week. */
const anchors = ['2027-03-28T01:00:00Z', '2027-10-31T01:00:00Z', '2027-03-14T07:00:00Z', '2026-12-31T23:59:00Z', '2027-06-09T12:00:00Z'];

const HOUR = 3_600_000;
export const plus = (instant: string, milliseconds: number): string => new Date(Date.parse(instant) + milliseconds).toISOString();
const clock = (minute: number): string => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

function windows(r: Random) {
  return Array.from({ length: r.int(0, 3) }, () => {
    const from = r.pick([0, 60, 90, r.int(0, 1438)]);
    return { from: clock(from), to: clock(r.pick([1440, r.int(from + 1, 1440)])) };
  });
}

export function randomGrant(r: Random, now: string, id: string): Grant {
  const base = { id, issuedAt: now };
  const from = plus(now, r.int(-3 * HOUR, HOUR));
  const span = { from, until: plus(from, r.int(1, 4 * HOUR)) };
  const kind = r.pick(['time', 'hours', 'site'] as const);
  if (kind === 'time') return { ...base, kind, localDate: plus(now, r.int(-24, 24) * HOUR).slice(0, 10), minutes: r.int(1, 90) };
  if (kind === 'hours') return { ...base, kind, ...span };
  return { ...base, kind, ...span, category: r.pick(['homework', 'always', 'leisure']), match: { domain: r.pick(['unlisted.example', 'chat.example', 'scratch.mit.edu', 'google.com', 'childline.org.uk']), path: null } };
}

export function randomInput(r: Random): EngineInput {
  const now = plus(r.pick(anchors), r.int(-36 * HOUR, 36 * HOUR));
  const dayPlan = () => ({ leisureMinutes: r.pick([0, 1, 60, r.int(0, 240)]), leisureWindows: windows(r), homeworkWindows: windows(r) });
  const name = () => r.pick(['a', 'b', 'c']);
  const policy = Policy.parse({
    ...exampleHousehold.policies[0]!, timeZone: r.pick(zones), plans: { a: dayPlan(), b: dayPlan(), c: dayPlan() },
    week: { mon: name(), tue: name(), wed: name(), thu: name(), fri: name(), sat: name(), sun: name() },
    calendar: r.chance(0.5) ? [{ label: 'Holiday', from: now.slice(0, 10), to: plus(now, 24 * HOUR).slice(0, 10), plan: name() }] : [],
    grants: Array.from({ length: r.int(0, 2) }, (_, i) => randomGrant(r, now, 'p' + i)),
  });
  return {
    policy, now, url: r.pick(Object.values(urls)),
    leisureUsed: { localDate: plus(now, r.int(-12, 12) * HOUR).slice(0, 10), seconds: r.int(0, 7200) },
    extraGrants: Array.from({ length: r.int(0, 2) }, (_, i) => randomGrant(r, now, 'c' + i)),
    lock: r.chance(0.2) ? { until: r.pick([null, plus(now, r.int(-HOUR, HOUR))]) } : null,
  };
}
