import { playDay, standing, type Answer, type Claim, type Counted, type Used } from '@leftajar-next/contract';
import { iso, MINUTE, ms, startOfMinute } from './moments.ts';

/** Time noted on this laptop and not yet sent. Like Counted, in milliseconds, so that many short looks lose nothing. */
export type Note = { at: string; as: Counted['as']; ms: number; claimId: string | null };

/** One gap between looks costs no more than this, and it is charged to the time before the gap. So a night with the lid shut costs a minute. */
export const longestGapMs = MINUTE;

/**
 * Adds the time since the last look to what was in use THEN. Plain data in and out: save it at every look, in one step with the
 * clock, and a worker killed between looks loses and doubles nothing.
 */
export function note(notes: readonly Note[], from: number, to: number, what: { as: Counted['as'] | null; claimId: string | null }): Note[] {
  const { as, claimId } = what;
  if (as === null) return [...notes];
  const made = new Map(notes.map((n) => [n.at + n.as, n]));
  const end = Math.min(to, from + longestGapMs);
  for (let start = from; start < end;) {
    const minute = startOfMinute(start);
    const stop = Math.min(end, minute + MINUTE);
    const at = iso(minute);
    const before = made.get(at + as);
    made.set(at + as, { at, as, ms: Math.min(MINUTE, (before?.ms ?? 0) + stop - start), claimId: claimId ?? before?.claimId ?? null });
    start = stop;
  }
  return [...made.values()];
}

/** Only minutes that are over may be sent. The rest stay notes. Less than a second is let go. */
export function finished(notes: readonly Note[], now: number): { send: Counted[]; keep: Note[] } {
  const isOver = (n: Note): boolean => ms(n.at) + MINUTE <= now;
  return { send: notes.filter(isOver).flatMap(counted), keep: notes.filter((n) => !isOver(n)) };
}
const counted = ({ at, as, ms: spent, claimId }: Note): Counted[] => {
  const seconds = Math.floor(spent / 1000);
  return seconds > 0 ? [{ at, as, seconds, claimId }] : [];
};

/**
 * After the server has said the time. A minute dated later than now cannot have happened then: the clock had been put forward.
 * Those are laid on the last free minutes before now, so none is lost and none lands on a day still to come.
 */
export function notAfter<T extends { at: string }>(minutes: readonly T[], now: number): T[] {
  const [early, late] = [minutes.filter((m) => ms(m.at) <= now), minutes.filter((m) => ms(m.at) > now)];
  const taken = new Set(early.map((m) => ms(m.at)));
  const moved = new Map<number, string>();
  let free = startOfMinute(now) - MINUTE;
  for (const at of [...new Set(late.map((m) => ms(m.at)))].sort((a, b) => b - a)) {
    while (taken.has(free)) free -= MINUTE;
    moved.set(at, iso(free));
    free -= MINUTE;
  }
  return [...early, ...late.map((m) => ({ ...m, at: moved.get(ms(m.at))! }))];
}

type FromLaptop = { deviceId: string };
/**
 * What the server answers as `Used`, from every laptop's minutes. The same minute heard again counts once. One real minute costs
 * at most 60 seconds, however many laptops and pages, and fun is counted first. Trust time a parent has called school is left out.
 */
export function addUp(
  minutes: readonly (Counted & FromLaptop)[], timeZone: string,
  said: { claims: readonly (Claim & FromLaptop)[]; answers: readonly Answer[] } = { claims: [], answers: [] },
): Used[] {
  const once = new Map<string, Counted & FromLaptop>();
  for (const m of minutes) {
    const key = [m.deviceId, ms(m.at), m.as].join(' ');
    if ((once.get(key)?.seconds ?? 0) < m.seconds) once.set(key, m);
  }
  const byMinute = new Map<number, { fun: number; trust: number }>();
  for (const m of once.values()) {
    if (m.as === 'school') continue;
    if (m.as === 'trust') {
      const word = standing(said.claims, said.answers, m.deviceId, m.at);
      if (word?.says === 'school' && word.by !== null) continue;
    }
    const sum = byMinute.get(ms(m.at)) ?? { fun: 0, trust: 0 };
    sum[m.as] += m.seconds;
    byMinute.set(ms(m.at), sum);
  }
  const days = new Map<string, Used>();
  for (const [at, { fun, trust }] of byMinute) {
    const day = playDay(iso(at), timeZone);
    const used = days.get(day) ?? { day, funSeconds: 0, trustSeconds: 0 };
    const funSeconds = Math.min(60, fun);
    days.set(day, { day, funSeconds: used.funSeconds + funSeconds, trustSeconds: used.trustSeconds + Math.min(60 - funSeconds, trust) });
  }
  return [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}

/**
 * The `used` to ask decide() with: what the server last said of today, plus this laptop's own minutes not yet in it.
 * unsent: both the notes and what is on its way. The day comes from the clock at home, never from what was used last.
 */
export function usedNow(now: number, timeZone: string, known: readonly Used[], notes: readonly Note[], onItsWay: readonly Counted[]): Used {
  const day = playDay(iso(now), timeZone);
  const base = known.findLast((u) => u.day === day) ?? { day, funSeconds: 0, trustSeconds: 0 };
  const here = addUp([...onItsWay, ...notes.flatMap(counted)].map((m) => ({ ...m, deviceId: 'here' })), timeZone).find((u) => u.day === day);
  return { day, funSeconds: base.funSeconds + (here?.funSeconds ?? 0), trustSeconds: base.trustSeconds + (here?.trustSeconds ?? 0) };
}
