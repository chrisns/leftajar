/**
 * Runs in every frame of a page, sent there by the worker, so it can use nothing from outside itself. The cover hides the
 * page, but a video in a frame would play on, and one in picture-in-picture floats above everything. The top page is left
 * to content.ts.
 */
export function holdFrames(on: boolean): void {
  if (self === top) return;
  const world = globalThis as unknown as { __leftajarHold?: { on: boolean; connected: () => boolean } };
  /** After an update the old copy is cut off. It must stand down, or it would hold the videos still for ever. */
  const connected = (): boolean => chrome.runtime?.id !== undefined;
  const known = world.__leftajarHold?.connected() ? world.__leftajarHold : null;
  const state = known ?? { on, connected };
  state.on = on;
  const hold = (): void => {
    if (!state.on || !connected()) return;
    document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => { m.pause(); });
    if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => undefined);
  };
  if (!known) {
    world.__leftajarHold = state;
    for (const event of ['play', 'enterpictureinpicture']) document.addEventListener(event, hold, true);
  }
  hold();
}
