/**
 * Loaded before the real program, with --import. Each SIGUSR2 makes an hour pass at once: the clock moves on, and every
 * repeating timer that has come due runs once. Nothing in the program knows. The real timers still run too.
 */
const hour = 3_600_000;
const realNow = Date.now;
const realSetInterval = globalThis.setInterval;
const realClearInterval = globalThis.clearInterval;
const timers = new Map<unknown, { run: () => void; every: number; due: number }>();
let ahead = 0;

Date.now = () => realNow() + ahead;
globalThis.setInterval = ((run: () => void, every: number) => {
  const timer = realSetInterval(run, every);
  timers.set(timer, { run, every, due: ahead + every });
  return timer;
}) as typeof setInterval;
globalThis.clearInterval = (timer) => { timers.delete(timer); realClearInterval(timer); };

process.on('SIGUSR2', () => {
  ahead += hour;
  for (const timer of timers.values()) {
    if (timer.due > ahead) continue;
    timer.due = ahead + timer.every;
    timer.run();
  }
});
