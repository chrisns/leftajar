import * as z from 'zod';
import type { Counted } from './pot.ts';
import { planFor, type RulesDraft } from './rules.ts';
import { forwards, within } from './times.ts';
import { Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { Page } from './address.ts';

// The child says, a parent answers, and only a parent's correction moves minutes. Software has no way to make any of these.

/** The two buttons. */
export const Button = z.enum(['for-school', 'finding-out']);
export type Button = z.infer<typeof Button>;

/** One press. Sent again under the same id as `to` grows or the words change. */
export const Claim = z.object({
  id: Id, button: Button,
  /** May start up to five minutes before the press. A press after the time it speaks of ("that was for school") changes no count. */
  from: Instant, to: Instant, pressedAt: Instant,
  /** null while it goes on: the laptop moves `to` along. */
  finishedAt: Instant.nullable(),
  /** The child's own: "volcano poster". */
  words: ShortText.nullable(),
  /** For a 'play' site, the one page it covers. null covers every 'either' page. The laptop tells two videos apart itself: the address here has no "?v=". */
  page: Page.nullable(),
}).refine(forwards, 'Must end after it starts');
export type Claim = z.infer<typeof Claim>;

const span = { deviceId: Id, from: Instant, to: Instant };
/** A parent's answer for a stretch of one laptop's time. Never changed: a new answer is a new one. */
export const AnswerInput = z.object({ id: Id, childId: Id, ...span, says: z.enum(['school', 'own-interest', 'not-sure']) }).refine(forwards, 'Must end after it starts');
export type AnswerInput = z.infer<typeof AnswerInput>;
/** The server fills in who and when, from the sign-in. */
export const Answer = AnswerInput.safeExtend({ by: ShortText, at: Instant });
export type Answer = z.infer<typeof Answer>;

export type Standing = { says: 'school' | 'own-interest'; by: string | null };
/**
 * Whose word stands at one moment. A parent's newest over the child's; if parents differ, the kinder; a parent's "not sure"
 * leaves the child's. by is null for the child. null if nobody has said.
 */
export function standing(claims: readonly (Claim & { deviceId: string })[], answers: readonly Answer[], deviceId: string, at: string): Standing | null {
  const here = <T extends { deviceId: string; from: string; to: string }>(all: readonly T[]): T[] => all.filter((x) => x.deviceId === deviceId && within(x, at));
  const newest = new Map<string, Answer>();
  for (const a of here(answers)) {
    const before = newest.get(a.by);
    if (!before || Date.parse(before.at) <= Date.parse(a.at)) newest.set(a.by, a);
  }
  for (const says of ['school', 'own-interest'] as const) {
    const found = [...newest.values()].find((a) => a.says === says);
    if (found) return { says, by: found.by };
  }
  const claim = here(claims).sort((a, b) => Date.parse(a.pressedAt) - Date.parse(b.pressedAt)).at(-1);
  return claim ? { says: claim.button === 'for-school' ? 'school' : 'own-interest', by: null } : null;
}

/** What a parent presses under "Change the minutes". A line of its own: what was first counted is never rewritten. */
export const CorrectionInput = z.object({
  id: Id, childId: Id, ...span,
  /** That parent's own answer, which this follows. */
  answerId: Id,
  way: z.enum(['give-back', 'take']), minutes: z.number().int().min(1).max(1440),
  /** The day of play it changes. */
  day: LocalDate,
}).refine(forwards, 'Must end after it starts');
export type CorrectionInput = z.infer<typeof CorrectionInput>;
export const Correction = CorrectionInput.safeExtend({ by: ShortText, at: Instant });
export type Correction = z.infer<typeof Correction>;

/** null if it may be done, or what to tell the parent. */
export function whatIsWrongWithCorrection(c: CorrectionInput, by: string, known: {
  answers: readonly Answer[]; claims: readonly (Claim & { deviceId: string })[];
  /** On every laptop, and outside this stretch as well: it shows which minutes an earlier gift was for. */
  counted: readonly (Counted & { deviceId: string })[];
  /** In the order they were made. */
  earlier: readonly Correction[]; rules: RulesDraft; today: string;
}): string | null {
  const answer = known.answers.find((a) => a.id === c.answerId);
  if (!answer || answer.childId !== c.childId || answer.by !== by) return 'First say what it was';
  if (answer.deviceId !== c.deviceId || Date.parse(c.from) < Date.parse(answer.from) || Date.parse(c.to) > Date.parse(answer.to)) return 'Outside the time you answered for';
  if (c.day < known.today) return 'That day is over';
  const here = known.counted.filter((m) => m.deviceId === c.deviceId && within(c, m.at));
  const minutesOf = (list: typeof here): number => Math.ceil(list.reduce((sum, m) => sum + m.seconds, 0) / 60);
  const before = known.earlier.filter((e) => e.way === c.way && e.id !== c.id);
  if (c.way === 'give-back') {
    if (answer.says !== 'school') return 'Only time for school is given back';
    // One real minute cost at most 60 seconds over every laptop, so it is given back once over every laptop too.
    const fun = known.counted.filter((m) => m.as === 'fun');
    const left = new Map<string, number>();
    for (const m of fun) left.set(m.at, Math.min(60, (left.get(m.at) ?? 0) + m.seconds));
    /** Takes up to this many seconds of what is left of that laptop's minutes, and says how many there were. */
    const takeOut = (e: CorrectionInput, most: number): number => {
      let taken = 0;
      for (const m of fun) if (m.deviceId === e.deviceId && within(e, m.at)) {
        const seconds = Math.min(m.seconds, left.get(m.at)!, most - taken);
        left.set(m.at, left.get(m.at)! - seconds);
        taken += seconds;
      }
      return taken;
    };
    for (const e of before) takeOut(e, e.minutes * 60);
    return c.minutes <= Math.ceil(takeOut(c, Infinity) / 60) ? null : 'More than was used';
  }
  const same = before.filter((e) => e.deviceId === c.deviceId && Date.parse(e.from) < Date.parse(c.to) && Date.parse(c.from) < Date.parse(e.to));
  const already = same.reduce((sum, e) => sum + e.minutes, 0);
  if (!known.rules.mayTakeMinutes) return 'You chose never to take minutes';
  if (answer.says !== 'own-interest') return 'Only their own interest can cost minutes';
  // Honesty is never charged for: "just finding out" and the homework list cannot be taken.
  const school = new Set(known.claims.filter((k) => k.deviceId === c.deviceId && k.button === 'for-school').map((k) => k.id));
  if (c.minutes + already > minutesOf(here.filter((m) => m.as === 'trust' && m.claimId !== null && school.has(m.claimId)))) return 'More than was called school';
  const thatDay = before.filter((e) => e.day === c.day).reduce((sum, e) => sum + e.minutes, 0);
  return c.minutes + thatDay <= Math.floor(planFor(known.rules, c.day).funMinutes / 2) ? null : 'Never more than half of a day';
}
