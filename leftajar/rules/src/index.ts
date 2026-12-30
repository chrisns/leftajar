/** The seam. Everything else here helps those who ask it. All pure: no clock, storage, network or browser. */
export { decide } from './decide.ts';
export { opensAt, roomForFun, stopsAt } from './outlook.ts';
export { warn, type Told, type WarnedOf, type Warning } from './warn.ts';
export { heard, look, timeOf, type Clock, type Reading } from './clock.ts';
export { finished, longestGapMs, notAfter, note, usedNow, type Note } from './minutes.ts';
export { giftsFrom } from './code.ts';
export { orderFrom, splitLanding, whereItLands, type Landing, type Split } from './correct.ts';
