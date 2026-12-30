/**
 * What time it is at home, on a laptop whose clock a child can change. Plain data: save it at every look.
 * steady: milliseconds that only go forwards, such as performance.now(). run: this worker's life, since two cannot be compared.
 */
export type Reading = { wall: number; steady: number; run: string };
export type Clock = Reading & { /** Added to the laptop's clock to get the time at home. */ offsetMs: number };

/** The two are never read at quite the same moment, and the network nudges one of them. */
const slackMs = 2000;
export const timeOf = (clock: Clock): number => clock.wall + clock.offsetMs;

/**
 * - Put back: we carry on from the time we had. Time at home never runs backwards by itself.
 * - Put right again while we run: the jump comes off what is added, or home time would end up ahead. Sleep looks the same, so
 *   on a slow or put-back clock it can leave home time slow, by what was added at most, until the server answers.
 * - Put forward: looks just like sleep, or like a laptop days from home, so we believe it until the server answers. That is
 *   not watertight while offline. note() charges a minute for the gap, and notAfter() moves the minutes back.
 * - Time zone changed: nothing happens. Only the rules' own zone is ever used.
 */
export function look(before: Clock | null, reading: Reading): Clock {
  if (!before) return { ...reading, offsetMs: 0 };
  const byWall = reading.wall - before.wall;
  // Across two runs only the wall can say what passed, so there a jump forward is never seen.
  const passed = before.run === reading.run ? Math.max(0, reading.steady - before.steady) : Math.max(0, byWall);
  const jump = byWall - passed;
  const putBack = byWall < 0 || jump < -slackMs;
  const takeOff = putBack ? jump : jump > slackMs ? Math.min(jump, Math.max(0, before.offsetMs)) : 0;
  return { ...reading, offsetMs: before.offsetMs - takeOff };
}

/** The server's word is final, and the only thing that can move time back. serverNow is its time at this reading. */
export const heard = (reading: Reading, serverNow: number): Clock => ({ ...reading, offsetMs: serverNow - reading.wall });
