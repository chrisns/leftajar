import { decide } from './decide.ts';
import { outlook, warningDue } from './outlook.ts';
import { addLaptops, chargeTick, leisureFromHistory, tabToCount } from './usage.ts';

export { addLaptops, chargeTick, decide, leisureFromHistory, outlook, tabToCount, warningDue };
export type { NextChange, Outlook } from './outlook.ts';
export type { OpenTab } from './usage.ts';

/** Everything in one object. The contract defines only `decide`; the rest is this engine's own. It holds no state. */
export const createEngine = () => ({ decide, outlook, warningDue, addLaptops, leisureFromHistory, chargeTick, tabToCount });
export type Engine = ReturnType<typeof createEngine>;
