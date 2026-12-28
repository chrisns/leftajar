// Pictures still on this laptop, for the child's page. A queue can be hundreds of minutes long after a day away from home, so
// each minute is opened once to learn which pictures are in it, and after that only the one asked for is opened.
import type { CaptureEvent } from '#contract';
import type { Shelf } from '../../capture/src/shelf.ts';

export function waitingOn(shelf: Pick<Shelf, 'heads' | 'read'>): { events(): Promise<CaptureEvent[]>; picture(pictureId: string): Promise<Blob | null> } {
  const minuteOf = new Map<string, string>(), known = new Set<string>();
  /** One look at a time, or six pictures asked for together would each open every minute. */
  let last: Promise<unknown> = Promise.resolve();
  const learn = (): Promise<void> => {
    const mine = last.then(async () => {
      for (const head of await shelf.heads()) {
        if (known.has(head.id) || head.pictures === 0) continue;
        const minute = await shelf.read(head.id);
        known.add(head.id);
        for (const file of minute?.files ?? []) minuteOf.set(file.pictureId, head.id);
      }
    });
    last = mine.catch(() => undefined);
    return mine;
  };
  return {
    async events() {
      const minutes = await Promise.all((await shelf.heads()).filter((x) => x.pictures > 0).map((x) => shelf.read(x.id)));
      return minutes.flatMap((m) => (m ? [m.event] : [])).sort((a, b) => a.minute.localeCompare(b.minute));
    },
    /** Null once it has been sent, or if it never waited here. Then the server has it. */
    async picture(pictureId) {
      await learn();
      const id = minuteOf.get(pictureId), file = id === undefined ? undefined : (await shelf.read(id))?.files.find((f) => f.pictureId === pictureId);
      return file ? new Blob([file.jpeg], { type: 'image/jpeg' }) : null;
    },
  };
}
