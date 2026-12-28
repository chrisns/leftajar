import type { ControlCore } from './shared.ts';

/**
 * Lets a laptop's check-in wait here until a parent does something. In memory only: after a restart every laptop is
 * answered at once, which is the safe way round. Uses the real clock, because it is about how long a socket stays open.
 */
export type News = {
  /** A parent changed something for this child. */
  tell: (childId: string) => void;
  /** Ends when there is something this laptop was not told, the time is up, it asks again, it has gone or we are stopping. */
  wait: (laptop: { childId: string; deviceId: string }, ms: number, gone: AbortSignal) => Promise<void>;
  /** Call as the reply is put together. A laptop that has gone was told nothing. */
  told: (laptop: { childId: string; deviceId: string }, gone: AbortSignal) => void;
};

export function createNews(core: ControlCore): News {
  const changes = new Map<string, number>();
  const heard = new Map<string, number>();
  const waiting = new Map<string, { childId: string; letGo: () => void }>();
  const changesFor = (childId: string): number => changes.get(childId) ?? 0;
  core.stopping.addEventListener('abort', () => { for (const w of [...waiting.values()]) w.letGo(); });
  return {
    tell(childId) {
      changes.set(childId, changesFor(childId) + 1);
      for (const w of [...waiting.values()]) if (w.childId === childId) w.letGo();
    },
    async wait({ childId, deviceId }, ms, gone) {
      waiting.get(deviceId)?.letGo(); // One each, however often it asks.
      if (ms <= 0 || heard.get(deviceId) !== changesFor(childId) || gone.aborted || core.stopping.aborted) return;
      await new Promise<void>((resolve) => {
        const letGo = (): void => {
          clearTimeout(timer);
          gone.removeEventListener('abort', letGo);
          if (waiting.get(deviceId) === mine) waiting.delete(deviceId);
          resolve();
        };
        const mine = { childId, letGo };
        const timer = setTimeout(letGo, ms);
        gone.addEventListener('abort', letGo);
        waiting.set(deviceId, mine);
      });
    },
    told({ childId, deviceId }, gone) { if (!gone.aborted) heard.set(deviceId, changesFor(childId)); },
  };
}
