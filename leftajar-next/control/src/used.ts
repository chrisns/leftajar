import { addDays, playDay, standing, type Answer, type Counted, type Used } from '@leftajar-next/contract';
import { answersBetween } from './answers.ts';
import { countedBetween, type CountedHere } from './counted.ts';
import { endOfDay, type ControlCore } from './shared.ts';

/** Every day these minutes fall on, those we did not keep as well: the laptop may only drop a minute when its day is in the reply. */
export const usedOnDaysOf = (core: ControlCore, childId: string, minutes: readonly Counted[]): Used[] =>
  [...new Set(minutes.map((m) => playDay(m.at, core.household.timeZone)))].sort().map((day) => usedOn(core, childId, day));

/** Added up afresh each time, never stored, so late minutes and a parent's answer put it right by themselves. */
export function usedOn(core: ControlCore, childId: string, day: string): Used {
  const { timeZone } = core.household;
  const [from, to] = [endOfDay(addDays(day, -1), timeZone), endOfDay(day, timeZone)];
  return { day, ...addUp(countedBetween(core, childId, from, to), answersBetween(core, childId, from, to)) };
}
/** One real minute costs at most 60 seconds over every laptop, fun first. Trust time that a parent has called school costs nothing. */
export function addUp(counted: readonly CountedHere[], answers: readonly Answer[]): Omit<Used, 'day'> {
  const minutes = new Map<string, { fun: number; trust: number }>();
  for (const { at, as, seconds, deviceId } of counted) {
    if (as === 'school' || (as === 'trust' && standing([], answers, deviceId, at)?.says === 'school')) continue;
    const minute = minutes.get(at) ?? { fun: 0, trust: 0 };
    minute[as] += seconds;
    minutes.set(at, minute);
  }
  let [funSeconds, trustSeconds] = [0, 0];
  for (const { fun, trust } of minutes.values()) {
    const charged = Math.min(60, fun);
    funSeconds += charged;
    trustSeconds += Math.min(60 - charged, trust);
  }
  return { funSeconds, trustSeconds };
}
