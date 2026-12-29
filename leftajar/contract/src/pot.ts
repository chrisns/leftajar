import * as z from 'zod';
import type { Order } from './orders.ts';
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
 * laptops or pages. Trust time that a parent has called school is left out, so a yes tops it up.
 * A laptop adds the minutes it has not yet sent. It drops one only when a `Used` that includes it is saved.
 */
export const Used = z.object({ day: LocalDate, funSeconds: z.number().int().min(0), trustSeconds: z.number().int().min(0) });
export type Used = z.infer<typeof Used>;

export type Pot = { day: string; funSeconds: number; funLeft: number; trustSeconds: number; trustLeft: number };
/** The one sum. The laptop, the server and both pages use it, so they cannot tell different stories. */
export function pot(rules: RulesDraft, day: string, orders: readonly Order[], used: Used | null): Pot {
  if (used && !(used.funSeconds >= 0 && used.trustSeconds >= 0)) throw new Error('Time used must be zero or more'); // NaN would be endless time
  const once = new Map(orders.map((o) => [o.id, o.what]));
  const moved = [...once.values()].reduce((sum, what) => ((what.kind === 'give' || what.kind === 'correct') && what.day === day ? sum + what.minutes : sum), 0);
  const funSeconds = Math.max(0, planFor(rules, day).funMinutes + moved) * 60;
  const trustSeconds = rules.trustMinutes * 60;
  const spent = used?.day === day ? used : { funSeconds: 0, trustSeconds: 0 };
  return { day, funSeconds, funLeft: Math.max(0, funSeconds - spent.funSeconds), trustSeconds, trustLeft: Math.max(0, trustSeconds - spent.trustSeconds) };
}
