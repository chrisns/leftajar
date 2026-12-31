import type { Handlers, RouteName } from '@leftajar/contract';

/**
 * A number that is another one after anything a parent could see has changed, so that Home Assistant hears of it at once and not
 * at its next look. It says nothing of what changed. In memory only: after a restart whoever waits is answered straight away.
 */
export type Changes = {
  readonly number: number;
  made: () => void;
  /** Answers when the number is not `seen`, the time is up, they have gone or we are stopping. */
  after: (seen: number, ms: number, gone: AbortSignal) => Promise<number>;
};

export function createChanges(stopping: AbortSignal): Changes {
  // Not from nought: somebody who waited for the server that ran before this one must not think that nothing has changed.
  let number = Math.floor(Math.random() * 1e9);
  const waiting = new Set<() => void>();
  const letGo = (): void => { for (const go of [...waiting]) go(); };
  stopping.addEventListener('abort', letGo);
  return {
    get number() { return number; },
    made() { number += 1; letGo(); },
    async after(seen, ms, gone) {
      if (seen !== number || gone.aborted || stopping.aborted) return number;
      await new Promise<void>((resolve) => {
        const go = (): void => { clearTimeout(timer); gone.removeEventListener('abort', go); waiting.delete(go); resolve(); };
        const timer = setTimeout(go, ms);
        gone.addEventListener('abort', go);
        waiting.add(go);
      });
      return number;
    },
  };
}

/** These only read. All others are taken to have changed something, so that a new call is never forgotten here. */
const onlyRead: ReadonlySet<RouteName> = new Set(['myDay', 'myRules', 'myNotes', 'overview', 'day', 'control', 'notes', 'search', 'openedPicture']);

/** The same handlers, and each that did what it was asked counts as a change. */
export function noticing(changes: Changes, handlers: Handlers): Handlers {
  const said = new Map<string, string>();
  return Object.fromEntries(Object.entries(handlers).map(([name, handle]) => {
    if (onlyRead.has(name as RouteName)) return [name, handle];
    if (name === 'checkIn') {
      const checkIn: Handlers['checkIn'] = (input, context) => {
        const answer = handlers.checkIn(input, context); // It has saved what was said, and may now wait for most of a minute.
        const { waitSeconds: _, ...news } = input;
        const now = JSON.stringify(news);
        const { deviceId } = context.caller;
        if (said.get(deviceId) !== now) { said.set(deviceId, now); changes.made(); }
        return answer;
      };
      return [name, checkIn];
    }
    return [name, async (input: never, context: never) => {
      const answer = await (handle as (input: never, context: never) => Promise<unknown>)(input, context);
      changes.made();
      return answer;
    }];
  })) as unknown as Handlers;
}
