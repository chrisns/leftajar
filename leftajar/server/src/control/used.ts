import { addDays, dayUsed, playDay, type Counted, type Rules, type Used } from '@leftajar/contract';
import { answersBetween, correctionsBetween } from './answers.ts';
import { countedBetween } from './counted.ts';
import { rulesOn } from './rules.ts';
import { endOfDay, type ControlCore } from './shared.ts';

/** Every day these minutes fall on, those we did not keep as well: the laptop may only drop a minute when its day is in the reply. */
export const usedOnDaysOf = (core: ControlCore, childId: string, minutes: readonly Counted[]): Used[] =>
  [...new Set(minutes.map((m) => playDay(m.at, core.household.timeZone)))].sort().map((day) => usedOn(core, childId, day));

/** Rules that cannot be read never stop an order, which goes home in the same reply as these sums. The count then costs what it always has. */
function costsOn(core: ControlCore, childId: string, day: string): Pick<Rules, 'timeZone' | 'trustMinutes' | 'unlistedAfter'> {
  const plain = { timeZone: core.household.timeZone, trustMinutes: 0 };
  try { return rulesOn(core, childId, day) ?? plain; } catch { return plain; }
}

/** Added up afresh each time, never stored, so late minutes and a parent's answer put it right by themselves. */
export function usedOn(core: ControlCore, childId: string, day: string): Used {
  const { timeZone } = core.household;
  const [from, to] = [endOfDay(addDays(day, -1), timeZone), endOfDay(day, timeZone)];
  return dayUsed(day, countedBetween(core, childId, from, to), costsOn(core, childId, day),
    { answers: answersBetween(core, childId, from, to), corrections: correctionsBetween(core, childId, from, to) });
}
