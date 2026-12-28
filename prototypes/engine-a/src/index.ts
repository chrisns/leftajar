/**
 * Engine A keeps a log and works everything out from it.
 *
 * decide          The contract's Decide. Pure.
 * createEngine    One laptop's log, and the answers from it. No clock, storage or browser: pass the time in, save log().
 * whatCounts      Which tab this second belongs to.
 * advance         Turns readings into "used" events.
 *
 * On a laptop: at each tick and tab change, advance() the meter, record its event, then act on status().
 */
export { decide, nextChange, type Change } from './decide.ts';
export { createEngine, type Engine, type Status, type Warning } from './engine.ts';
export { compact, fold, type LogEvent, type State, type UsedEvent } from './log.ts';
export { advance, longestGapMs, whatCounts, type Mark, type Reading, type Scene } from './meter.ts';
