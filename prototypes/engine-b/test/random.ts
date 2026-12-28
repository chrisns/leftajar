import { helpSites, Policy, weekdays, type EngineInput, type Grant, type Window } from '@prototype/contract';

/** Seeded, so a failure can be replayed from its number alone. A linear congruential generator, high bits only. */
export function createRandom(seed: number) {
  let state = BigInt(seed);
  const next = (): number => {
    state = BigInt.asUintN(64, state * 6364136223846793005n + 1442695040888963407n);
    return Number(state >> 32n) / 2 ** 32;
  };
  for (let i = 0; i < 4; i++) next();
  const int = (min: number, max: number): number => min + Math.floor(next() * (max - min + 1));
  const chance = (p: number): boolean => next() < p;
  const pick = <T>(items: readonly T[]): T => items[int(0, items.length - 1)]!;
  const list = <T>(max: number, make: (i: number) => T): T[] => Array.from({ length: int(0, max) }, (_, i) => make(i));
  return { int, chance, pick, list };
}
export type Random = ReturnType<typeof createRandom>;

export const iso = (at: number): string => new Date(at).toISOString();
const minute = 60_000;

/** Zones chosen for trouble: a half-hour change, one at midnight, none at all, and :45 offsets. */
const zones = ['Europe/London', 'Europe/London', 'Europe/London', 'America/New_York', 'Australia/Lord_Howe', 'America/Havana', 'Asia/Kathmandu', 'Pacific/Chatham'];
/** Ordinary days, year end, leap day, and clock-change weekends in both hemispheres. */
const days = ['2026-12-08', '2026-12-31', '2027-03-14', '2027-03-28', '2027-04-04', '2027-06-08', '2027-10-03', '2027-10-31', '2027-11-07', '2028-02-29'];
const categories = ['homework', 'always', 'leisure', 'ask', 'blocked'] as const;
const domains = ['a.example', 'x.a.example', 'b.example', 'c.example'];
const paths = [null, '/p', '/p/q'];
const urls = [
  'https://a.example/', 'https://x.a.example/p/q/r', 'https://a.example/p', 'https://b.example/p?q=1', 'https://b.example/pq',
  'https://c.example/', 'https://other.example/', 'https://www.childline.org.uk/x', 'chrome://settings/', 'data:text/html,x',
];
export const randomUrl = (r: Random): string => r.pick(urls);

const clock = (minutes: number): string =>
  String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');

function randomWindows(r: Random): Window[] {
  if (r.chance(0.2)) return [{ from: '00:00', to: '24:00' }];
  return r.list(3, () => {
    const from = r.int(0, 1439);
    return { from: clock(from), to: clock(r.int(from + 1, 1440)) };
  });
}

export function randomGrant(r: Random, id: string, near: number): Grant {
  const base = { id, issuedAt: iso(near) };
  const from = near + r.int(-600, 300) * minute;
  const until = from + r.int(1, 900) * minute;
  switch (r.int(0, 2)) {
    case 0: return { ...base, kind: 'time', localDate: iso(near + r.int(-1, 1) * 1440 * minute).slice(0, 10), minutes: r.int(1, 60) };
    case 1: return { ...base, kind: 'hours', from: iso(from), until: iso(until) };
    default: return {
      ...base, kind: 'site', from: iso(from), until: iso(until),
      match: { domain: r.pick(domains), path: r.pick(paths) }, category: r.pick(['homework', 'always', 'leisure'] as const),
    };
  }
}

/** Whole seconds, unless asked for the odd fraction of one. */
export function randomInput(r: Random, fractions = false): EngineInput {
  const now = Date.parse(r.pick(days)) + r.int(-14 * 3600, 38 * 3600) * 1000 + (fractions && r.chance(0.3) ? r.int(0, 999) : 0);
  const plan = () => ({ leisureMinutes: r.pick([0, 1, 30, 60, 120, 1440]), leisureWindows: randomWindows(r), homeworkWindows: randomWindows(r) });
  const matches = domains.flatMap((domain) => paths.map((path) => ({ domain, path }))).filter(() => r.chance(0.6));
  const policy = Policy.parse({
    timeZone: r.pick(zones), defaultCategory: r.pick(categories),
    rules: matches.map((match, i) => ({ id: 'r' + i, match, category: r.pick(categories) })),
    plans: { one: plan(), two: plan() },
    week: Object.fromEntries(weekdays.map((d) => [d, r.pick(['one', 'two'])])),
    calendar: r.chance(0.3) ? [{ label: 'Special', from: iso(now).slice(0, 10), to: iso(now).slice(0, 10), plan: 'two' }] : [],
    grants: r.list(3, (i) => randomGrant(r, 'g' + i, now)),
    warnAtMinutes: [10, 5, 1], confidential: helpSites, retentionDays: 7,
    screenshots: { mode: 'off', everyMinutes: null, neverCapture: [] },
    childId: 'child', childName: 'Child', version: 1, issuedAt: iso(now),
  });
  return {
    policy, now: iso(now), url: randomUrl(r),
    leisureUsed: { localDate: iso(now + r.pick([0, 0, 0, -1, 1]) * 720 * minute).slice(0, 10), seconds: r.pick([0, 0, 59, 1800, 3599, 3600, r.int(0, 86_400)]) },
    extraGrants: r.list(2, (i) => (r.chance(0.3) && policy.grants[i]) || randomGrant(r, 'x' + i, now)),
    lock: r.chance(0.8) ? null : { until: r.chance(0.3) ? null : iso(now + r.int(-60, 300) * minute) },
  };
}
