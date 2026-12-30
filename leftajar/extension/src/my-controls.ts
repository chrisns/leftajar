import type { MyControls } from '@leftajar/parent';
import type { FromOurs, MyTime, Reply } from './enforce/messages.ts';
import { within } from './small.ts';

/** The child's page asks the worker, which alone may change what is saved. */
export function myControls(deviceId: string): MyControls {
  async function ask<T>(what: FromOurs['do']): Promise<T> {
    const reply = await within(chrome.runtime.sendMessage<FromOurs, Reply | undefined>({ kind: 'leftajar-ours', url: null, do: what }), 5000);
    if (!reply) throw new Error('Leftajar did not answer.');
    if (!reply.ok) throw new Error(reply.message);
    return reply.value as T;
  }
  return {
    deviceId, now: () => ask<MyTime>({ what: 'my-time' }),
    ask: (question) => ask({ what: 'keep-ask', ask: question }), claim: (claim) => ask({ what: 'keep-claim', claim }), code: (typed) => ask<string>({ what: 'code', typed }),
  };
}
