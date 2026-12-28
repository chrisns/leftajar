import * as z from 'zod';
import { CaptureEvent } from './capture.ts';
import { Page, pageKey } from './page.ts';
import { addMinutes, Id, Instant, Minute, minutesBetween } from './primitives.ts';

export const StoredEvent = CaptureEvent.safeExtend({
  deviceId: Id,
  /** The server's clock. Pictures from a day offline arrive late, so takenAt and this can be far apart. */
  receivedAt: Instant,
});
export type StoredEvent = z.infer<typeof StoredEvent>;

/** The only words for a gap, for parents and child alike. No reason exists to show. */
export const GAP_WORDS = 'No picture this minute';
export const OUTSIDE_CHROME_WORDS = 'Something outside Chrome was in front';

/** One minute of the strip. */
export const Cell = z.discriminatedUnion('kind', [
  /** Usually one id. Two if the laptop's timer or clock slipped; both are kept. */
  z.strictObject({ kind: z.literal('pictures'), minute: Minute, eventIds: z.array(Id).min(1) }),
  z.strictObject({ kind: z.literal('gap'), minute: Minute, outsideChrome: z.boolean() }),
]);
export type Cell = z.infer<typeof Cell>;

/** Every picture of one page within a session, folded for reading. Folded by address, never by how alike they look. */
export const Strip = z.strictObject({ page: Page, firstMinute: Minute, lastMinute: Minute, eventIds: z.array(Id).min(1) });
export type Strip = z.infer<typeof Strip>;

/**
 * A stretch of use on one laptop. Worked out when viewed, never stored and never given an id: pictures that arrive late
 * regroup it. So labels and minutes hang on a laptop and a stretch of time, not on a session.
 */
export const Session = z.strictObject({
  deviceId: Id, from: Minute, to: Minute, cells: z.array(Cell).min(1), strips: z.array(Strip),
});
export type Session = z.infer<typeof Session>;

/** This many empty minutes in a row end a session. A long private visit then looks like a shut lid. */
export const SESSION_BREAK_MINUTES = 5;

/** The one definition of a session and a gap. A gap is simply a minute nothing arrived for. */
export function groupIntoSessions(events: readonly StoredEvent[]): Session[] {
  const sessions: Session[] = [];
  for (const deviceId of [...new Set(events.map((e) => e.deviceId))].sort()) {
    const mine = events.filter((e) => e.deviceId === deviceId).sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));
    let run: StoredEvent[] = [];
    for (const event of mine) {
      const last = run.at(-1);
      if (last && minutesBetween(last.minute, event.minute) > SESSION_BREAK_MINUTES) {
        sessions.push(toSession(deviceId, run));
        run = [];
      }
      run.push(event);
    }
    if (run.length > 0) sessions.push(toSession(deviceId, run));
  }
  return sessions.sort((a, b) => Date.parse(a.from) - Date.parse(b.from));
}

function toSession(deviceId: string, run: readonly StoredEvent[]): Session {
  const from = run[0]!.minute;
  const to = addMinutes(run.at(-1)!.minute, 1);
  const cells: Cell[] = [];
  for (let minute = from; minute < to; minute = addMinutes(minute, 1)) {
    const here = run.filter((e) => e.minute === minute);
    const pictured = here.filter((e) => e.pictures.length > 0);
    cells.push(pictured.length > 0
      ? { kind: 'pictures', minute, eventIds: pictured.map((e) => e.id) }
      : { kind: 'gap', minute, outsideChrome: here.some((e) => e.note === 'outside-chrome') });
  }
  const strips = new Map<string, Strip>();
  for (const event of run) {
    for (const { shown } of event.windows) {
      if (!shown) continue;
      const strip = strips.get(pageKey(shown.page));
      if (!strip) {
        strips.set(pageKey(shown.page), { page: shown.page, firstMinute: event.minute, lastMinute: event.minute, eventIds: [event.id] });
      } else {
        strip.lastMinute = event.minute;
        if (!strip.eventIds.includes(event.id)) strip.eventIds.push(event.id);
      }
    }
  }
  return { deviceId, from, to, cells, strips: [...strips.values()] };
}
