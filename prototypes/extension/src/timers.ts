/** Timers inside the worker. They are not moved by the laptop's clock, but they end with the worker. */
export type Timers = {
  every: (ms: number, work: () => void) => void;
  /** Gives back a way to call it off. */
  after: (ms: number, work: () => void) => () => void;
};
export const realTimers: Timers = {
  every: (ms, work) => { setInterval(work, ms); },
  after: (ms, work) => { const id = setTimeout(work, ms); return () => { clearTimeout(id); }; },
};
