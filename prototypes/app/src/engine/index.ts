import { decide } from './decide.ts';
import { outlook } from './outlook.ts';

export { decide, outlook };
export type { NextChange, Outlook } from './outlook.ts';

/** Both in one object. The contract defines only `decide`; `outlook` is this engine's own. It holds no state. */
export const createEngine = () => ({ decide, outlook });
export type Engine = ReturnType<typeof createEngine>;
/** What scripts/build.ts of the extension puts into the worker. */
export const engine: Engine = createEngine();
