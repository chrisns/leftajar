import { mayForget, UploadMinute } from '#contract';
import { toBase64 } from './bytes.ts';
import type { Call } from './server.ts';
import type { Shelf } from './shelf.ts';

/** Under Chrome's 30 seconds, after which it may stop us. The rest goes next minute. */
const longest = 25_000;

/** This many "not now" answers in a row are about the server, not about one minute. */
const enoughRefusals = 2;

/**
 * Oldest first, one at a time. A copy goes only when the server's answer allows it, so being stopped half way means sending
 * a minute twice, never losing it. A minute that cannot be read, or sent, or taken waits its turn again, longer each time, and
 * does not block the others.
 */
export async function sendWaiting(shelf: Shelf, call: Call): Promise<void> {
  const began = Date.now();
  const { sendAfter } = await chrome.storage.session.get<{ sendAfter?: number }>('sendAfter');
  if (sendAfter !== undefined && sendAfter > began && sendAfter - began <= 3600_000) return;
  let refusals = 0;
  const ready = (await shelf.heads()).filter((h) => h.notBefore <= began).sort((a, b) => a.takenMs - b.takenMs);
  for (const head of ready) {
    if (Date.now() - began > longest) return;
    const again = Math.min(3600, 60 * 2 ** Math.min(head.tries, 6));
    const later = (seconds = 0): Promise<void> => shelf.later(head.id, Date.now() + Math.max(seconds, again) * 1000);
    const minute = await shelf.read(head.id).catch(() => 'broken' as const);
    if (!minute) continue;
    const upload = minute === 'broken' ? null : UploadMinute.safeParse({ event: minute.event, files: minute.files.map(({ pictureId, jpeg }) => ({ pictureId, base64: toBase64(jpeg) })) });
    if (minute === 'broken' || !upload?.success) { await later(); continue; }
    const answer = await call('uploadMinute', upload.data);
    if (!answer.ok && answer.why === 'away') return;
    // It may be the server, or something about this minute. So the next try begins with another one.
    if (!answer.ok && answer.why === 'slow') { await later(); return; }
    if (!answer.ok) { await later(); continue; }
    const ack = answer.value;
    if (mayForget(minute.event, ack)) {
      refusals = 0;
      const lost = ack.result === 'discard' || (ack.result === 'have-it' && ack.refused.length > 0);
      await shelf.forget([head.id], lost);
      continue;
    }
    const notNow = ack.result === 'retry' && ack.eventId === head.id ? ack.afterSeconds : 0;
    await later(notNow);
    if (notNow > 0 && (refusals += 1) >= enoughRefusals) { await chrome.storage.session.set({ sendAfter: Date.now() + Math.min(3600, notNow) * 1000 }); return; }
  }
}
