import { addDays, addUp, playDay, type Counted, type Used } from '@leftajar/contract';
import { answersBetween } from './answers.ts';
import { countedBetween } from './counted.ts';
import { endOfDay, type ControlCore } from './shared.ts';

/** Every day these minutes fall on, those we did not keep as well: the laptop may only drop a minute when its day is in the reply. */
export const usedOnDaysOf = (core: ControlCore, childId: string, minutes: readonly Counted[]): Used[] =>
  [...new Set(minutes.map((m) => playDay(m.at, core.household.timeZone)))].sort().map((day) => usedOn(core, childId, day));

/** Added up afresh each time, never stored, so late minutes and a parent's answer put it right by themselves. */
export function usedOn(core: ControlCore, childId: string, day: string): Used {
  const { timeZone } = core.household;
  const [from, to] = [endOfDay(addDays(day, -1), timeZone), endOfDay(day, timeZone)];
  return addUp(countedBetween(core, childId, from, to), timeZone, answersBetween(core, childId, from, to)).find((u) => u.day === day) ?? { day, funSeconds: 0, trustSeconds: 0 };
}
