import { CaptureEvent, type Page } from '#contract';

export type Redacted = {
  /** Null when nothing of the minute may be kept: it becomes an ordinary gap. */
  event: CaptureEvent | null;
  /** Pictures that must go. */
  gone: string[];
};

/**
 * Takes pages and pictures out of a minute and leaves no trace that they were there: the window becomes the same grey box
 * as any other, and the page leaves the lists of open pages. Used on arrival and again when something is locked away.
 */
export function redact(event: CaptureEvent, isGone: (page: Page) => boolean, alsoGone: ReadonlySet<string> = new Set()): Redacted {
  const gone = new Set(alsoGone);
  for (const { shown } of event.windows) if (shown && isGone(shown.page)) gone.add(shown.pictureId);
  const rest: CaptureEvent = {
    ...event,
    pictures: event.pictures.filter((p) => !gone.has(p.id)),
    windows: event.windows.map((w) => (!w.shown ? w : {
      ...w, shown: gone.has(w.shown.pictureId) ? null
        : { ...w.shown, openedFrom: w.shown.openedFrom && !isGone(w.shown.openedFrom) ? w.shown.openedFrom : null },
    })),
    alsoOpen: event.alsoOpen.filter((o) => !isGone(o.page)),
  };
  if (gone.size === 0) return { event: rest, gone: [] };
  // The contract refuses what cannot be shown safely, such as one whole screen left beside a hidden window.
  const { deviceId: _d, receivedAt: _r, ...plain } = rest as CaptureEvent & { deviceId?: string; receivedAt?: string };
  if (rest.pictures.length === 0 || !CaptureEvent.safeParse(plain).success) return { event: null, gone: event.pictures.map((p) => p.id) };
  return { event: rest, gone: [...gone] };
}
