import { localNow } from '@prototype/contract';

export type Line = { at: number; who: string; text: string };

/** The only clock, the only source of ids and the log. Nothing here looks at the real time or rolls dice. */
export class World {
  readonly timeZone: string;
  now: number;
  readonly lines: Line[] = [];
  /** Broken promises noticed while running, first sighting of each. */
  readonly faults = new Map<string, string>();
  #ids = 0;

  constructor(timeZone: string, start: string) {
    this.timeZone = timeZone;
    this.now = localMoment(start, timeZone);
  }
  id(kind: string): string { return `${kind}-${++this.#ids}`; }
  instant(at = this.now): string { return new Date(at).toISOString(); }
  localDate(at = this.now): string { return localNow(this.instant(at), this.timeZone).localDate; }
  clock(at = this.now): string { return localNow(this.instant(at), this.timeZone).time + ':' + this.instant(at).slice(17, 19); }
  say(who: string, text: string): void { this.lines.push({ at: this.now, who, text }); }
  fault(kind: string, detail: string): void {
    if (this.faults.has(kind)) return;
    this.faults.set(kind, `${this.localDate()} ${this.clock()} ${detail}`);
    this.say('FAULT', kind);
  }
}

/** "2026-12-08 16:00" on a wall clock in that zone, as a moment. Throws for a time the clocks skip. */
export function localMoment(text: string, timeZone: string): number {
  const wanted = Date.parse(text.replace(' ', 'T') + ':00Z');
  let at = wanted;
  const shown = (): number => {
    const local = localNow(new Date(at).toISOString(), timeZone);
    return Date.parse(`${local.localDate}T${local.time}:00Z`);
  };
  for (let i = 0; i < 3 && shown() !== wanted; i++) at += wanted - shown();
  if (Number.isNaN(at) || shown() !== wanted) throw new Error(`"${text}" is not a time in ${timeZone}`);
  return at;
}
