import * as z from 'zod';
import { withCodesCut, type Order } from './orders.ts';
import { standing, type Answer } from './claims.ts';
import { playDay } from './times.ts';
import { planFor, type RulesDraft } from './rules.ts';
import { Id, Instant, LocalDate } from './primitives.ts';

/**
 * One finished minute on one laptop, and what it was. Two kinds in one minute make two of these. A minute is only sent once
 * it is over. The server keeps the bigger of two with the same laptop, minute and `as`, so sending again does no harm.
 *
 * Not sent, and no message may say so: minutes on 'neutral' sites, Chrome's own pages, and every page 0.1's mayPicture()
 * refuses by its address, help sites and banks alike. If banks were counted, a "Not pictured" minute with no count would
 * give a help site away.
 */
export const Counted = z.object({
  /** On the minute, by the server's clock. */
  at: Instant.refine((at) => Date.parse(at) % 60_000 === 0, 'Must be on the minute'),
  /** 'trust' is a button's free time. 'school' is the homework list, and For school after trust time if that stays free. */
  as: z.enum(['fun', 'trust', 'school']),
  seconds: z.number().int().min(1).max(60),
  /** The button in force, also when the minute went to 'fun'. */
  claimId: Id.nullable(),
});
export type Counted = z.infer<typeof Counted>;

/**
 * What the server has for one day of play, over every laptop: one real minute costs at most 60 seconds, however many
 * laptops or pages. Time that a parent has called school is left out, so a yes gives it back. dayUsed() makes it.
 * A laptop adds the minutes it has not yet sent. It drops one only when a `Used` that includes it is saved.
 */
export const Used = z.object({ day: LocalDate, funSeconds: z.number().int().min(0), trustSeconds: z.number().int().min(0) });
export type Used = z.infer<typeof Used>;

/**
 * The one sum of time used: what the server answers as `Used`, from every laptop's minutes. The server, the parent's preview and a
 * laptop's own unsent minutes all come through here. The same minute heard again counts once. One real minute costs at most
 * 60 seconds, however many laptops and pages, and fun is counted first. Any minute a parent has called school is left out; the
 * child's own word never does that, so only a parent's answers are taken.
 */
export function addUp(minutes: readonly (Counted & { deviceId: string })[], timeZone: string, answers: readonly Answer[] = []): Used[] {
  const once = new Map<string, Counted & { deviceId: string }>();
  for (const m of minutes) {
    const key = [m.deviceId, Date.parse(m.at), m.as].join(' ');
    if ((once.get(key)?.seconds ?? 0) < m.seconds) once.set(key, m);
  }
  const byMinute = new Map<number, { fun: number; trust: number }>();
  for (const m of once.values()) {
    if (m.as === 'school' || standing([], answers, m.deviceId, m.at)?.says === 'school') continue;
    const sum = byMinute.get(Date.parse(m.at)) ?? { fun: 0, trust: 0 };
    sum[m.as] += m.seconds;
    byMinute.set(Date.parse(m.at), sum);
  }
  const days = new Map<string, Used>();
  for (const [at, { fun, trust }] of byMinute) {
    const day = playDay(new Date(at).toISOString(), timeZone);
    const used = days.get(day) ?? { day, funSeconds: 0, trustSeconds: 0 };
    const funSeconds = Math.min(60, fun);
    days.set(day, { day, funSeconds: used.funSeconds + funSeconds, trustSeconds: used.trustSeconds + Math.min(60 - funSeconds, trust) });
  }
  return [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}

type FreeRules = Pick<RulesDraft, 'trustMinutes' | 'unlistedAfter'>;
/** Fun time a day has cost: listed fun, and what went past the free minutes where the parents chose that. */
export const costOf = (rules: FreeRules, used: Pick<Used, 'funSeconds' | 'trustSeconds'>): number =>
  used.funSeconds + (rules.unlistedAfter === 'uses-fun' ? Math.max(0, used.trustSeconds - rules.trustMinutes * 60) : 0);

export type Pot = { day: string; funSeconds: number; funLeft: number; trustSeconds: number; trustLeft: number };
/** The one sum. The laptop, the server and both pages use it, so they cannot tell different stories. */
export function pot(rules: RulesDraft, day: string, orders: readonly Order[], used: Used | null): Pot {
  if (used && !(used.funSeconds >= 0 && used.trustSeconds >= 0)) throw new Error('Time used must be zero or more'); // NaN would be endless time
  const once = new Map(withCodesCut(orders).map((o) => [o.id, o.what]));
  const moved = [...once.values()].flatMap((what) => (what.kind === 'code' ? what.gives : what.kind === 'give' || what.kind === 'correct' ? [what] : []))
    .reduce((sum, { day: of, minutes }) => (of === day ? sum + minutes : sum), 0);
  const funSeconds = Math.max(0, planFor(rules, day).funMinutes + moved) * 60;
  const trustSeconds = rules.trustMinutes * 60;
  const spent = used?.day === day ? used : { funSeconds: 0, trustSeconds: 0 };
  return { day, funSeconds, funLeft: Math.max(0, funSeconds - costOf(rules, spent)), trustSeconds, trustLeft: Math.max(0, trustSeconds - spent.trustSeconds) };
}
