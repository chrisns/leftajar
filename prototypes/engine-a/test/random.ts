import { helpSites, Policy, type Category, type EngineInput, type Grant, type Window } from '@prototype/contract';

/** Seeded, so a failure can be run again: every check names its seed. */
export type Random = { below: (n: number) => number; pick: <T>(items: readonly T[]) => T; chance: (p: number) => boolean };
export function random(seed: number): Random {
  let state = seed;
  const next = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  const below = (n: number): number => Math.floor(next() * n);
  return { below, pick: (items) => items[below(items.length)]!, chance: (p) => next() < p };
}

export function forSeeds(count: number, check: (r: Random, seed: number) => void): void {
  for (let seed = 1; seed <= count; seed++) {
    try { check(random(seed), seed); } catch (cause) { throw new Error('Failed with seed ' + seed + ': ' + String(cause), { cause }); }
  }
}

export function shuffled<T>(r: Random, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = r.below(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const iso = (ms: number): string => new Date(ms).toISOString();

/** Zones with each awkward habit, and a moment close to one of their clock changes. */
const zones = [
  ['Europe/London', '2027-03-28T01:00:00Z'], ['Europe/London', '2027-10-31T01:00:00Z'], ['Europe/London', '2026-12-08T12:00:00Z'],
  ['America/New_York', '2027-03-14T07:00:00Z'], ['America/New_York', '2027-11-07T06:00:00Z'],
  ['Australia/Lord_Howe', '2027-04-03T15:00:00Z'], ['Australia/Lord_Howe', '2027-10-02T15:30:00Z'],
  ['America/Havana', '2027-03-14T05:00:00Z'], ['America/Havana', '2027-11-07T05:00:00Z'],
  ['Asia/Kathmandu', '2027-01-01T00:00:00Z'], ['Pacific/Kiritimati', '2027-01-01T00:00:00Z'],
] as const;

const urls = [
  'https://leisure.example/', 'https://leisure.example/play/now', 'https://homework.example/a', 'https://always.example/',
  'https://ask.example/', 'https://blocked.example/x', 'https://other.example/', 'https://www.childline.org.uk/a', 'chrome://newtab/',
];
const categories: Category[] = ['homework', 'always', 'leisure', 'ask', 'blocked'];
const twoDigits = (n: number): string => String(n).padStart(2, '0');

function windows(r: Random): Window[] {
  return Array.from({ length: r.below(4) }, () => {
    const from = r.below(1439);
    // Half of them end or start in the small hours, where clocks change.
    const start = r.chance(0.5) ? from % 240 : from;
    const end = Math.min(1440, start + 1 + r.below(r.chance(0.5) ? 90 : 900));
    const text = (m: number): string => twoDigits(Math.floor(m / 60)) + ':' + twoDigits(m % 60);
    return { from: text(start), to: text(end) };
  });
}

function grant(r: Random, id: string, near: number): Grant {
  const issuedAt = iso(near - 48 * HOUR);
  const from = near + (r.below(48 * 60) - 24 * 60) * MINUTE;
  const until = iso(from + (1 + r.below(300)) * MINUTE);
  const kind = r.pick(['time', 'hours', 'site'] as const);
  if (kind === 'time') return { id, issuedAt, kind, localDate: iso(from).slice(0, 10), minutes: 1 + r.below(60) };
  if (kind === 'hours') return { id, issuedAt, kind, from: iso(from), until };
  const domain = r.pick(['leisure.example', 'homework.example', 'ask.example', 'blocked.example', 'other.example']);
  return { id, issuedAt, kind, match: { domain, path: null }, category: r.pick(['homework', 'always', 'leisure'] as const), from: iso(from), until };
}

export function randomInput(r: Random): EngineInput {
  const [timeZone, change] = r.pick(zones);
  const near = Date.parse(change);
  const now = near + r.below(2 * 36 * 3600) * 1000 - 36 * HOUR;
  const plan = () => ({ leisureMinutes: r.pick([0, 1, 30, 60, 600, 1440]), leisureWindows: windows(r), homeworkWindows: windows(r) });
  const name = () => r.pick(['one', 'two', 'three']);
  const policy = Policy.parse({
    childId: 'child-test', childName: 'Test', version: 1, issuedAt: iso(near - 72 * HOUR), timeZone,
    rules: [
      ...categories.map((category) => ({ id: category, match: { domain: category + '.example', path: null }, category })),
      { id: 'play', match: { domain: 'leisure.example', path: '/play' }, category: r.pick(categories) },
    ],
    defaultCategory: r.pick(categories),
    plans: { one: plan(), two: plan(), three: plan() },
    week: { mon: name(), tue: name(), wed: name(), thu: name(), fri: name(), sat: name(), sun: name() },
    calendar: [], grants: Array.from({ length: r.below(3) }, (_, i) => grant(r, 'p' + i, near)),
    warnAtMinutes: [10, 5, 1], confidential: helpSites,
    screenshots: { mode: 'off', everyMinutes: null, neverCapture: [] }, retentionDays: 7,
  });
  return {
    policy, now: iso(now), url: r.pick(urls),
    leisureUsed: { localDate: iso(now + (r.below(3) - 1) * 12 * HOUR).slice(0, 10), seconds: r.below(5400) },
    extraGrants: Array.from({ length: r.below(3) }, (_, i) => grant(r, 'x' + i, near)),
    lock: r.chance(0.2) ? { until: r.chance(0.3) ? null : iso(now + (r.below(300) - 60) * MINUTE) } : null,
  };
}
