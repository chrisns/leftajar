import { Rules, type Claim, type Order, type Question } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';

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
export type Random = ReturnType<typeof randomFrom>;

export const urls = {
  school: 'https://docs.google.com/document/d/1/edit', bitesize: 'https://www.bbc.co.uk/bitesize/a', neutral: 'https://library.example/', search: 'https://www.google.com/search?q=lava',
  unlisted: 'https://vikings.example/ships', video: 'https://www.youtube.com/watch?v=1', shorts: 'https://www.youtube.com/shorts/a', game: 'https://games.example/play',
  bank: 'https://www.monzo.com/', odd: 'data:text/html,hello', help: 'https://www.childline.org.uk/', ours: 'chrome://settings/',
};
const zones = ['Europe/London', 'Europe/London', 'Europe/London', 'Europe/Athens' /* changes AT 04:00 */, 'Africa/Cairo' /* 23:00 comes twice */, 'Asia/Kolkata', 'Australia/Lord_Howe', 'America/New_York', 'Pacific/Apia'];
/** Around the clock changes, a year end, a term's end and an ordinary week. */
const anchors = ['2027-03-28T01:00:00Z', '2027-10-31T01:00:00Z', '2027-10-28T20:00:00Z', '2027-03-14T07:00:00Z', '2026-12-31T23:59:00Z', '2026-12-18T19:00:00Z', '2027-06-09T16:00:00Z'];

export const HOUR = 3_600_000;
export const plus = (instant: string, milliseconds: number): string => new Date(Date.parse(instant) + milliseconds).toISOString();
const clock = (minute: number): string => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

export function randomOrder(r: Random, now: string, id: string, day: string): Order {
  const from = plus(now, r.int(-180, 60) * 60_000 + r.int(0, 59) * 1000);
  const span = { from, to: plus(from, r.int(1, 480) * 60_000) };
  const what = (): Order['what'] => {
    switch (r.pick(['give', 'correct', 'stop-fun', 'fun-until', 'open-site'] as const)) {
      case 'give': return { kind: 'give', day, minutes: r.int(1, 90) };
      case 'correct': return { kind: 'correct', day, minutes: r.pick([-30, -9, 9, 30]), correctionId: 'c' + id };
      case 'stop-fun': return { kind: 'stop-fun', ...span };
      case 'fun-until': return { kind: 'fun-until', ...span };
      case 'open-site': return { kind: 'open-site', ...span, as: r.pick(['school', 'neutral', 'either', 'play', 'just-play']),
        site: { domain: r.pick(['vikings.example', 'youtube.com', 'games.example', 'google.com', 'docs.google.com', 'example.com', 'bbc.co.uk']), path: r.pick([null, null, '/shorts', '/document', '/bitesize']) } };
    }
  };
  return { id, by: 'Alex', at: plus(now, r.int(-240, 0) * 60_000), what: what() };
}

export function randomClaim(r: Random, now: string): Claim {
  const button = r.pick(['for-school', 'finding-out'] as const);
  return { id: 'k', button, from: plus(now, -600_000), to: now, pressedAt: plus(now, -300_000), finishedAt: null, words: null,
    page: r.chance(0.4) ? { url: 'https://www.youtube.com/watch', title: 'Volcanoes' } : null };
}

export function randomRules(r: Random, now: string): Rules {
  const plan = () => ({ funMinutes: r.pick([0, 1, 60, r.int(0, 240)]), funOpens: clock(r.int(240, 1000)), laptopOpens: r.pick([null, null, clock(r.int(240, 700))]) });
  const night = () => {
    const funCloses = r.int(1001, 1439);
    return { funCloses: clock(funCloses), laptopCloses: r.pick([null, null, clock(funCloses), clock(r.int(funCloses, 1439))]) };
  };
  const day = now.slice(0, 10);
  return Rules.parse({
    ...r.pick([exampleRules.juniper, exampleRules.rowan]), timeZone: r.pick(zones), trustMinutes: r.pick([0, 1, 30, r.int(0, 60)]), schoolPastTrust: r.pick(['stays-free', 'uses-fun']),
    unlisted: r.pick(['either', 'either', 'just-play', 'ask']), mayTakeMinutes: r.chance(0.5), days: { school: plan(), weekend: plan(), holiday: plan() }, nights: { beforeSchool: night(), other: night() },
    calendar: { ...exampleRules.juniper.calendar, chosen: r.chance(0.3) ? [{ date: day, type: r.pick(['school', 'holiday']) }] : [] },
  });
}

export function randomQuestion(r: Random): Question & { rules: Rules } {
  const now = plus(r.pick(anchors), r.int(-36 * 3600, 36 * 3600) * 1000);
  const day = () => plus(now, r.pick([0, 0, 0, -12, 12]) * HOUR).slice(0, 10);
  return {
    rules: randomRules(r, now), now, url: r.pick(Object.values(urls)), claim: r.chance(0.5) ? randomClaim(r, now) : null,
    orders: Array.from({ length: r.int(0, 4) }, (_, i) => randomOrder(r, now, 'o' + i, day())),
    used: r.chance(0.1) ? null : { day: day(), funSeconds: r.pick([0, r.int(0, 7200)]), trustSeconds: r.pick([0, r.int(0, 3600)]) },
  };
}
