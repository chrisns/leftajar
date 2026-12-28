import type { Caller } from '@prototype/contract';
import type { Core } from './core.ts';
import { childTopic, parentsTopic } from './hub.ts';

/**
 * GET /live: server-sent events that say "news" and nothing else. The listener then calls sync or overview, so there is
 * one way for data to travel and losing an event loses nothing. Not in the contract: held sync works without it.
 * EventSource cannot send our token, so read it with fetch().
 */
export function liveStream(core: Core, caller: Caller, stillAllowed: () => Promise<boolean>, signal: AbortSignal): Response {
  const encoder = new TextEncoder();
  let stop = (): void => {};
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string): void => { controller.enqueue(encoder.encode(text)); };
      const topic = caller.kind === 'device' ? childTopic(caller.childId) : parentsTopic;
      const unsubscribe = core.hub.subscribe(topic, () => {
        if (core.hub.closed) return end();
        // A reader who has stopped reading needs one reminder, not a growing pile.
        if ((controller.desiredSize ?? 0) > 0) send('event: news\ndata: {}\n\n');
      });
      const beat = setInterval(() => {
        void stillAllowed().then((yes) => (yes ? send(': still here\n\n') : end())).catch(() => end());
      }, 20_000);
      let ended = false;
      const release = (): void => { ended = true; clearInterval(beat); unsubscribe(); signal.removeEventListener('abort', end); };
      function end(): void {
        if (ended) return;
        release();
        controller.close();
      }
      stop = release;
      signal.addEventListener('abort', end);
      send('event: news\ndata: {}\n\n'); // Something may have changed before we were listening.
      if (signal.aborted || core.hub.closed) end();
    },
    cancel() { stop(); },
  }, { highWaterMark: 16 });
  return new Response(body, { headers: { 'content-type': 'text/event-stream', 'x-accel-buffering': 'no' } });
}
