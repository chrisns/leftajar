import { ApiError, type Command, type Context, type Input, type Output, type Policy } from '@prototype/contract';
import { iso, type Core } from './core.ts';
import { acknowledge, waitingCommands } from './commands.ts';
import { transaction } from './db.ts';
import { leisureUsed, recordHeartbeat } from './devices.ts';
import { childTopic, parentsTopic } from './hub.ts';
import { currentPolicy } from './policies.ts';

/** How soon a command is sent again if no answer has come. Without this, a slow answer would make sync spin. */
const resendMs = 5000;

/** Heartbeat, then hold until there is news or the time is up. One held request per laptop: a second frees the first. */
export function createSync(core: Core): (input: Input<'sync'>, context: Context<'sync'>) => Promise<Output<'sync'>> {
  const holding = new Map<string, AbortController>();
  /** Command id to when it was last sent. Forgotten on restart, which only means sending again. Uses its own clock. */
  const sent = new Map<string, number>();

  return async (input, { caller, signal }) => {
    const { deviceId, childId } = caller;
    const hasIt = (policy: Policy): boolean =>
      policy.version === input.policyVersion && (input.policyIssuedAt === undefined || policy.issuedAt === input.policyIssuedAt);
    try {
      transaction(core.db, () => {
        const policy = currentPolicy(core, childId);
        recordHeartbeat(core, deviceId, policy, input);
        acknowledge(core, deviceId, policy, input.acks);
      });
      input.acks.forEach((ack) => sent.delete(ack.commandId));
    } catch (error) {
      // Most likely a full disk. The laptop must still get the rules and commands that were saved before. It says all this
      // again next time: totals only rise, and an answer we could not keep brings the command back to it.
      if (error instanceof ApiError) throw error;
      core.report(error);
    }
    core.hub.wake(parentsTopic);

    holding.get(deviceId)?.abort();
    const mine = new AbortController();
    holding.set(deviceId, mine);
    const stop = AbortSignal.any([signal, mine.signal]);
    const look = (): { policy: Policy; commands: Command[] } =>
      ({ policy: currentPolicy(core, childId), commands: waitingCommands(core, deviceId) });

    const deadline = performance.now() + input.waitSeconds * 1000;
    let found = look();
    while (!stop.aborted && !core.hub.closed) {
      const now = performance.now();
      const due = found.commands.map(({ id }) => (sent.has(id) ? sent.get(id)! + resendMs : now));
      if (!hasIt(found.policy) || due.some((at) => at <= now) || now >= deadline) break;
      await core.hub.wait(childTopic(childId), Math.ceil(Math.min(deadline, ...due) - now), stop);
      found = look();
    }
    if (holding.get(deviceId) === mine) holding.delete(deviceId);
    // If nobody is listening any more, the commands do not count as sent.
    if (!stop.aborted) found.commands.forEach(({ id }) => sent.set(id, performance.now()));

    return {
      serverTime: iso(core.now()),
      policy: hasIt(found.policy) ? null : found.policy,
      commands: found.commands,
      leisureElsewhere: leisureUsed(core, childId, input.leisureHere.localDate, deviceId),
    };
  };
}
