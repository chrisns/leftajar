import type { Decide, EngineInput } from '@prototype/contract';

/**
 * All the extension needs from an engine. Anything with a contract `decide` fits: startWorker({ engine: { decide } }).
 * Charging, warnings, network rules and the cover are worked out here from `decide` alone, so engines stay swappable.
 */
export type Engine = {
  decide: Decide;
  /** Better words for the child, if the engine has them. Only ever for showing. */
  outlook?: (input: EngineInput) => { text: string; playableSecondsToday: number };
};
