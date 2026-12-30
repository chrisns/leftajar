import { ApiError, costOf, dayUsed, playDay, whatIsWrongWithCorrection, type Answer, type AnswerInput, type Correction, type CorrectionInput, type Output } from '@leftajar/contract';
import { claimsBetween } from './claims.ts';
import { countedBetween } from './counted.ts';
import { addNew } from './orders.ts';
import { noRules, rulesOn } from './rules.ts';
import { dayNow, has, isSame, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { childNamed } from '../laptops.ts';
import { iso, keptSince, minuteMs, record } from '../core.ts';

type AnswerRow = { id: string; child_id: string; laptop_id: string; from_at: number; to_at: number; says: Answer['says']; by_parent: string; at: number };
type CorrectionRow = Omit<AnswerRow, 'says'> & { answer_id: string; way: Correction['way']; minutes: number; day: string };
const span = (r: { child_id: string; laptop_id: string; from_at: number; to_at: number; by_parent: string; at: number }) =>
  ({ childId: r.child_id, deviceId: r.laptop_id, from: iso(r.from_at), to: iso(r.to_at), by: r.by_parent, at: iso(r.at) });
const asAnswer = (r: AnswerRow): Answer => ({ id: r.id, ...span(r), says: r.says });
const asCorrection = (r: CorrectionRow): Correction => ({ id: r.id, ...span(r), answerId: r.answer_id, way: r.way, minutes: r.minutes, day: r.day });

/** A new answer is a new one, and an old one stays. The day is added up again: time called school costs nothing. */
export function saveAnswer(core: ControlCore, by: string, input: AnswerInput): Answer {
  mustKnow(core, input);
  return transaction(core.db, () => {
    const answer: Answer = { ...tidy(input), by, at: iso(core.now()) };
    const before = get<AnswerRow>(core.db, 'SELECT * FROM answers WHERE id = ?', input.id);
    if (before) return sameAsBefore(asAnswer(before), answer);
    if (Date.parse(input.to) > core.now() + 2 * minuteMs) throw new ApiError('bad-request', 'Only time that has been can be answered for');
    if (Date.parse(input.to) <= keptSince(core)) throw new ApiError('bad-request', 'That time is past its days');
    run(core.db, 'INSERT INTO answers (id, child_id, laptop_id, from_at, to_at, says, by_parent, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      answer.id, answer.childId, answer.deviceId, Date.parse(answer.from), Date.parse(answer.to), answer.says, by, core.now());
    record(core, parent(by), 'answered-time', answer.childId, `${answer.says}, ${answer.from} to ${answer.to}`);
    return answer;
  });
}

/** The only thing that moves minutes to another day, and only a parent reaches it. The laptop hears of it as an order. */
export function saveCorrection(core: ControlCore, by: string, input: CorrectionInput): Correction {
  mustKnow(core, input);
  return transaction(core.db, () => {
    const correction: Correction = { ...tidy(input), by, at: iso(core.now()) };
    const before = get<CorrectionRow>(core.db, 'SELECT * FROM corrections WHERE id = ?', input.id);
    if (before) return sameAsBefore(asCorrection(before), correction);
    const rules = rulesOn(core, input.childId, input.day);
    if (!rules) throw noRules();
    const [from, to] = [Date.parse(input.from), Date.parse(input.to)];
    const wrong = whatIsWrongWithCorrection(input, by, {
      rules, today: dayNow(core), claims: claimsBetween(core, input.childId, from, to), counted: countedBetween(core, input.childId, 0, Number.MAX_SAFE_INTEGER),
      answers: all<AnswerRow>(core.db, 'SELECT * FROM answers WHERE child_id = ? ORDER BY at, rowid', input.childId).map(asAnswer),
      earlier: all<CorrectionRow>(core.db, 'SELECT * FROM corrections WHERE child_id = ? ORDER BY at, rowid', input.childId).map(asCorrection),
    });
    if (wrong) throw new ApiError('bad-request', wrong);
    run(core.db, 'INSERT INTO corrections (id, child_id, laptop_id, from_at, to_at, answer_id, way, minutes, day, by_parent, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      input.id, input.childId, input.deviceId, from, to, input.answerId, input.way, input.minutes, input.day, by, core.now());
    addNew(core, by, input.childId, { kind: 'correct', day: input.day, minutes: input.way === 'give-back' ? input.minutes : -input.minutes, correctionId: input.id });
    record(core, parent(by), 'corrected', input.childId, `${input.way} ${input.minutes} minutes for ${input.day}`);
    return correction;
  });
}

export const answersBetween = (core: ControlCore, childId: string, from: number, to: number): Answer[] => all<AnswerRow>(core.db,
  'SELECT * FROM answers WHERE child_id = ? AND to_at > ? AND from_at < ? ORDER BY at, rowid', childId, Math.max(from, keptSince(core)), to).map(asAnswer);
export const correctionsBetween = (core: ControlCore, childId: string, from: number, to: number): Correction[] => all<CorrectionRow>(core.db,
  'SELECT * FROM corrections WHERE child_id = ? AND to_at > ? AND from_at < ? ORDER BY at, rowid', childId, Math.max(from, keptSince(core)), to).map(asCorrection);

/** One tap may answer for many stretches, one call each. A tap is told once it is over, and never grows after that. */
const oneTapMs = 5000;
/** What each parent's taps brought back today, for the child to hear of. The day is added up as it was before each, and after. What it moved to another day goes as an order. */
export function gaveBackToday(core: ControlCore, childId: string): NonNullable<Output<'checkIn'>['gaveBack']> {
  const day = dayNow(core);
  const rules = rulesOn(core, childId, day);
  if (!rules) return [];
  const { timeZone } = rules;
  const answers = all<AnswerRow>(core.db, 'SELECT * FROM answers WHERE child_id = ? AND to_at > ? ORDER BY at, rowid', childId, core.now() - 2 * 86_400_000).map(asAnswer);
  if (!answers.some((a) => a.says === 'school' && playDay(a.at, timeZone) === day)) return [];
  const corrections = all<CorrectionRow>(core.db, 'SELECT * FROM corrections WHERE child_id = ? AND to_at > ? ORDER BY at, rowid', childId, core.now() - 2 * 86_400_000).map(asCorrection);
  const counted = countedBetween(core, childId, core.now() - 2 * 86_400_000, Number.MAX_SAFE_INTEGER);
  const costAfter = (said: readonly Answer[]): number => costOf(rules, dayUsed(day, counted, rules, { answers: said, corrections: corrections.filter((c) => said.some((a) => a.id === c.answerId)) }));
  const taps: { first: Answer; last: number; upTo: number }[] = [];
  answers.forEach((a, i) => {
    const [at, tap] = [Date.parse(a.at), taps.at(-1)];
    if (tap && a.says === 'school' && tap.first.says === 'school' && tap.first.by === a.by && at - tap.last < oneTapMs) Object.assign(tap, { last: at, upTo: i + 1 });
    else taps.push({ first: a, last: at, upTo: i + 1 });
  });
  let before = costAfter([]);
  return taps.flatMap(({ first, last, upTo }) => {
    const after = costAfter(answers.slice(0, upTo));
    const minutes = Math.ceil((before - after) / 60);
    before = after;
    return first.says === 'school' && minutes > 0 && playDay(first.at, timeZone) === day && core.now() - last >= oneTapMs ? [{ id: first.id, by: first.by, minutes, day }] : [];
  });
}

/** A removed laptop's too: its time was still somebody's homework. */
function mustKnow(core: ControlCore, { childId, deviceId }: { childId: string; deviceId: string }): void {
  childNamed(core, childId);
  if (!has(core, 'SELECT 1 FROM laptops WHERE id = ? AND child_id = ?', deviceId, childId)) throw new ApiError('not-found', 'No such laptop');
}
/** Moments written one way, so that the same thing sent twice looks the same. */
const tidy = <T extends { from: string; to: string }>(input: T): T => ({ ...input, from: iso(Date.parse(input.from)), to: iso(Date.parse(input.to)) });
function sameAsBefore<T extends { at: string }>(before: T, now: T): T {
  const plain = (x: T): string => JSON.stringify(Object.entries({ ...x, at: null }).sort(([a], [b]) => (a < b ? -1 : 1)));
  if (plain(before) !== plain(now)) throw new ApiError('conflict', 'That id was used for something else');
  return before;
}
