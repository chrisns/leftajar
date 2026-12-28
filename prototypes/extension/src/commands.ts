import { isConfidential, reportableUrl, type Ack, type Command, type Decision, type Policy } from '@prototype/contract';
import { late, messageOf, unlisted, type Context } from './context.ts';
import { takePicture } from './pictures.ts';
import { look } from './tabs.ts';

type Answer = Pick<Ack, 'status' | 'detail'>;
const done: Answer = { status: 'done', detail: null };
const handledKept = 300;

/** Carries out each command once and returns how many were new. The server repeats them until it has our answer. */
export async function obey(ctx: Context, policy: Policy, commands: Command[]): Promise<number> {
  const { data } = ctx.store;
  let fresh = 0;
  for (const command of commands) {
    const before = data.handled.find((a) => a.commandId === command.id);
    if (before) {
      if (!data.acks.some((a) => a.commandId === command.id)) data.acks = [...data.acks, before];
      continue;
    }
    fresh += 1;
    const tooLate = Date.parse(command.expiresAt) <= ctx.time();
    if (tooLate) await missed(ctx, command);
    const answer = tooLate
      ? { status: 'expired', detail: null } as const
      : await carryOut(ctx, policy, command).catch((error: unknown): Answer => {
          ctx.problem(`A ${command.body.type} command failed: ${messageOf(error)}`);
          return { status: 'failed', detail: 'It went wrong on the laptop.' };
        });
    const ack: Ack = { commandId: command.id, at: ctx.stamp(), ...answer };
    data.handled = [...data.handled, ack].slice(-handledKept);
    data.acks = [...data.acks, ack];
    await ctx.save(); // so a worker stopped here does not do it twice
  }
  return fresh;
}

/** Too late to act on, but a question that has been answered is no longer waiting, and the child may ask again. */
async function missed(ctx: Context, { body }: Command): Promise<void> {
  if (body.type !== 'decision') return;
  const { requestId } = body.decision;
  const asked = ctx.store.data.asks.find((a) => a.request.id === requestId);
  if (!asked) return;
  Object.assign(asked, { decision: body.decision, state: 'sent' });
  await ctx.tell(tooLateFor(body.decision));
}
const tooLateFor = ({ decidedBy, outcome, note }: Decision): string =>
  `${decidedBy} said ${outcome === 'approved' ? 'yes' : 'not this time'}, but this laptop was away too long to hear it. You can ask again.` + (note ? ' ' + note : '');
/** A yes that lasted an hour, heard two hours later, gives nothing. */
const isSpent = (ctx: Context, policy: Policy, { outcome, grants, addRule }: Decision): boolean =>
  outcome === 'approved' && addRule === null && grants.every((g) => (g.kind === 'time' ? g.localDate < ctx.today(policy) : Date.parse(g.until) <= ctx.time()));

async function carryOut(ctx: Context, policy: Policy, { id, issuedAt, body }: Command): Promise<Answer> {
  const { data } = ctx.store;
  switch (body.type) {
    case 'message':
      await ctx.tell('From a parent: ' + body.text);
      return done;
    case 'lock':
    case 'unlock': {
      const age = data.lockIssuedAt ? Date.parse(issuedAt) - Date.parse(data.lockIssuedAt) : 1;
      // Of two from the same moment the lock wins, whichever arrives first.
      if (age < 0 || (age === 0 && body.type === 'unlock' && data.lock)) return { status: 'done', detail: 'A newer lock or unlock had already arrived.' };
      data.lockIssuedAt = issuedAt;
      const wasLocked = ctx.lock() !== null;
      // One that ended while the laptop was away still replaces an older one, which may have had no end.
      const starts = body.type === 'lock' && (body.until === null || Date.parse(body.until) > ctx.time());
      data.lock = starts ? { until: body.until, note: body.note } : null;
      if (starts) await ctx.tell('A parent has paused this laptop.' + (body.note ? ' ' + body.note : ''));
      else if (wasLocked) await ctx.tell('The laptop is no longer paused.');
      return done;
    }
    case 'close-tab': {
      const tab = (await look(ctx, policy)).tabs.find((t) => t.id === body.tabId);
      // The same answer for a private page, or guessing addresses would reveal one.
      if (!tab || isConfidential(policy, tab.url) || reportableUrl(tab.url) !== body.url) return { status: 'refused', detail: 'The tab no longer shows that page.' };
      // A page with unsaved work may ask "Leave site?", and Chrome waits for the child's answer.
      if ((await ctx.within(chrome.tabs.remove(body.tabId), 1.5)) === late) return { status: 'failed', detail: 'The page is still open. It may be asking whether to leave.' };
      await ctx.tell('A parent closed one of your tabs.');
      return done;
    }
    case 'grant':
      if (!data.extraGrants.some((g) => g.id === body.grant.id)) data.extraGrants = [...data.extraGrants, body.grant];
      if (body.grant.kind !== 'time') await ctx.tell('A parent has opened something up for a while.');
      else {
        // What is left, not what was given: some of it may make up for time already used past the limit.
        const left = Math.round(ctx.judge(policy, unlisted).leisureSecondsLeft / 60);
        await ctx.tell(`A parent gave you more free time. You have ${left} ${left === 1 ? 'minute' : 'minutes'} left today.`);
      }
      return done;
    case 'capture-now': {
      const result = await takePicture(ctx, policy, id);
      await ctx.tell(result.status === 'done' ? 'A parent asked for a picture of this page, and one was taken.' : 'A parent asked for a picture. None was taken.');
      return result;
    }
    case 'decision': {
      const { decision } = body;
      const asked = data.asks.find((a) => a.request.id === decision.requestId);
      if (asked) { asked.decision = decision; asked.state = 'sent'; }
      const known = new Set(data.extraGrants.map((g) => g.id));
      data.extraGrants = [...data.extraGrants, ...decision.grants.filter((g) => !known.has(g.id))];
      await ctx.tell(isSpent(ctx, policy, decision) ? tooLateFor(decision) : `${decision.decidedBy} said ${decision.outcome === 'approved' ? 'yes' : 'not this time'}.` + (decision.note ? ' ' + decision.note : ''));
      return done;
    }
  }
}
