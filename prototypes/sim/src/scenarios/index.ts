import { homeworkEvening } from './homework-evening.ts';
import { gameBinge } from './game-binge.ts';
import { offlineTrip } from './offline-trip.ts';
import { serverDown } from './server-down.ts';
import { twoLaptops } from './two-laptops.ts';
import { clockTampering } from './clock-tampering.ts';
import { bedtime } from './bedtime.ts';
import { halfTerm } from './half-term.ts';
import { bonusTime } from './bonus-time.ts';
import { bothParents } from './both-parents.ts';
import { clocksChange } from './clocks-change.ts';
import { schoolWeek } from './school-week.ts';
import type { Scenario } from '../run.ts';

export const scenarios: readonly Scenario[] = [
  homeworkEvening, gameBinge, offlineTrip, serverDown, twoLaptops, clockTampering,
  bedtime, halfTerm, bonusTime, bothParents, clocksChange, schoolWeek,
];
