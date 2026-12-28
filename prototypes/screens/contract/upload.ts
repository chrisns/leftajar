import * as z from 'zod';
import { CaptureEvent } from './capture.ts';
import { Id, Sha256 } from './primitives.ts';

/** One minute: the event and its picture files. The laptop's key says whose it is, so no child or laptop is named. */
export const UploadMinute = z.strictObject({
  event: CaptureEvent,
  files: z.array(z.strictObject({ pictureId: Id, base64: z.base64().min(1).max(4_000_000) })),
}).refine((u) => sameSet(u.files.map((f) => f.pictureId), u.event.pictures.map((p) => p.id)), 'One file for each picture');
export type UploadMinute = z.infer<typeof UploadMinute>;

const sameSet = (a: string[], b: string[]): boolean => a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));

/**
 * have-it:  safely on disk, now or from an earlier try.
 * discard:  the server will never take this minute. No reason is given. Without this, one refused picture blocks the queue.
 * retry:    not saved. Keep it and try again.
 */
export const Acknowledgement = z.discriminatedUnion('result', [
  z.strictObject({ eventId: Id, result: z.literal('have-it'),
    saved: z.array(z.strictObject({ pictureId: Id, sha256: Sha256 })),
    /** Refused for good, for example because the page was locked away. No reason is given. */
    refused: z.array(Id),
  }),
  z.strictObject({ eventId: Id, result: z.literal('discard') }),
  z.strictObject({ eventId: Id, result: z.literal('retry'), afterSeconds: z.number().int().min(1).max(3600) }),
]);
export type Acknowledgement = z.infer<typeof Acknowledgement>;

/** May the laptop delete its copy? Only if every picture was saved with the fingerprint we made, or refused by name. */
export function mayForget(event: CaptureEvent, ack: Acknowledgement): boolean {
  if (ack.eventId !== event.id || ack.result === 'retry') return false;
  if (ack.result === 'discard') return true;
  return event.pictures.every((p) => ack.refused.includes(p.id) || ack.saved.some((s) => s.pictureId === p.id && s.sha256 === p.sha256));
}
