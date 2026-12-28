import type { Ack, Call, ChildRequest, Command, Output } from '@prototype/contract';
import type { Laptop } from './laptop.ts';
import { Unreachable } from './wire.ts';

const heartbeatMs = 25_000;

/** One laptop's side of the conversation. A held sync is modelled as a sync every 25 seconds, plus one when there is news. */
export class Uplink {
  readonly #laptop: Laptop;
  readonly #call: Call;
  readonly #requests: ChildRequest[] = [];
  /** Kept for ever, so a repeated command is answered again but not obeyed again. */
  readonly #handled = new Map<string, Ack>();
  #acks: Ack[] = [];
  #lockIssuedAt = -Infinity;
  #reachable = true;
  dueAt = 0;

  constructor(laptop: Laptop, call: Call) { this.#laptop = laptop; this.#call = call; }

  ask(request: ChildRequest): void { this.#requests.push(request); }

  async sync(): Promise<void> {
    const { world } = this.#laptop;
    this.dueAt = world.now + heartbeatMs;
    const heard = await this.#attempt(() => this.#sync());
    // Sent even when the sync got no answer: the server may have heard, and ids make a repeat harmless.
    const flushed = await this.#attempt(() => this.#flush());
    const reachable = heard && flushed;
    if (reachable !== this.#reachable) world.say(this.#laptop.label, reachable ? 'server answers again' : 'no answer from the server, carrying on alone');
    this.#reachable = reachable;
  }

  async #attempt(job: () => Promise<void>): Promise<boolean> {
    try { await job(); return true; } catch (error) {
      if (error instanceof Unreachable) return false;
      throw error;
    }
  }

  async #sync(): Promise<void> {
    const laptop = this.#laptop;
    laptop.settle();
    const acks = this.#acks.slice(0, 100);
    const reply = await this.#call('sync', {
      sentAt: laptop.stamp(), waitSeconds: 0, extensionVersion: 'sim', policyVersion: laptop.policy.version, acks,
      locked: laptop.locked, leisureHere: laptop.leisureHere(), tab: laptop.visibleTab(),
    });
    this.#acks = this.#acks.filter((ack) => !acks.includes(ack));
    this.#apply(reply);
  }

  #apply(reply: Output<'sync'>): void {
    const laptop = this.#laptop;
    const correction = Date.parse(reply.serverTime) - laptop.deviceNow();
    if (correction !== laptop.correctionMs) laptop.closeSpan();
    laptop.correctionMs = correction;
    if (reply.policy) laptop.policy = reply.policy;
    laptop.redate();
    laptop.elsewhere = reply.leisureElsewhere;
    // The policy in this reply is at least as new as its commands, so older extras are in it or were withdrawn.
    laptop.extraGrants = [];
    for (const command of reply.commands) this.#obey(command);
    if (this.#acks.length > 0) this.dueAt = laptop.world.now + 1000;
    laptop.refresh();
  }

  #obey(command: Command): void {
    const laptop = this.#laptop;
    const known = this.#handled.get(command.id);
    const ack = known ?? { commandId: command.id, at: laptop.stamp(), status: this.#carryOut(command), detail: null };
    this.#handled.set(command.id, ack);
    if (!this.#acks.includes(ack)) this.#acks.push(ack);
  }

  #carryOut({ body, issuedAt, expiresAt }: Command): Ack['status'] {
    const laptop = this.#laptop;
    const tell = (text: string): void => laptop.world.say(laptop.label, 'is told: ' + text);
    if (Date.parse(expiresAt) <= laptop.now()) return 'expired';
    switch (body.type) {
      case 'lock': case 'unlock':
        if (Date.parse(issuedAt) <= this.#lockIssuedAt) return 'done';
        this.#lockIssuedAt = Date.parse(issuedAt);
        laptop.lock = body.type === 'lock' ? { until: body.until } : null;
        tell(body.type === 'lock' ? 'this laptop is locked' : 'this laptop is unlocked');
        return 'done';
      case 'grant': laptop.extraGrants.push(body.grant); tell(`you have been given extra (${body.grant.kind})`); return 'done';
      case 'decision':
        laptop.extraGrants.push(...body.decision.grants);
        tell(`${body.decision.decidedBy} ${body.decision.outcome} your request`);
        return 'done';
      case 'message': tell(body.text); return 'done';
      case 'close-tab': case 'capture-now': throw new Error(`The simulator has no ${body.type}`);
    }
  }

  async #flush(): Promise<void> {
    const { spans, blocked } = this.#laptop;
    for (const request of [...this.#requests]) {
      await this.#call('askParent', request);
      this.#requests.splice(this.#requests.indexOf(request), 1);
    }
    while (spans.length > 0 || blocked.length > 0) {
      const batch = { spans: spans.slice(0, 500), blocked: blocked.slice(0, 500) };
      await this.#call('reportActivity', batch);
      spans.splice(0, batch.spans.length);
      blocked.splice(0, batch.blocked.length);
    }
  }
}
