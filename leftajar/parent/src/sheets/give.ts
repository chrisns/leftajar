import { clockAt } from '@leftajar/contract';
import { endOfDay, funNow, ofKind, withMore } from '../fun.ts';
import { html } from '../html.ts';
import { heldOf, senderFor, type Host } from '../host.ts';
import { minutes, minutesOf } from '../say.ts';
import { newId, type Step } from '../sender.ts';
import { chips, well, type Sheet } from '../sheet.ts';

const amounts = [5, 10, 15, 30, 45, 60];
const minute = 60_000;

/** More fun today. If it will not fit before fun shuts, says so and offers to move that too. */
export function giveSheet(host: Host, childId: string, given: { minutes?: number; /** Answers this ask instead of pressing. */ askId?: string } = {}): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'conflict' ? 'This has been answered already. Nothing was added.' : null));
  let chosen = given.minutes ?? 15;
  let later = false;
  let checking = false;
  const look = () => {
    const at = host.now();
    const fun = funNow(heldOf(host, childId), at);
    if (!fun) return null;
    const willBe = withMore(heldOf(host, childId), fun, chosen, at);
    const tight = willBe > fun.room;
    // What does not fit goes on after fun shuts: up to the next five minutes, and never past the end of the day of play.
    const from = Math.max(Date.parse(at), Date.parse(fun.shuts));
    const needed = Math.min(Math.ceil((from + (willBe - fun.room) * 1000) / (5 * minute)) * 5 * minute, Date.parse(endOfDay(fun.pot.day, host.timeZone())));
    // Later is no help while a stop goes on longer than fun would.
    const mayMove = tight && !(fun.stop && Date.parse(fun.stop.until) >= from);
    return { fun, at, willBe, tight, mayMove, needed: new Date(needed).toISOString(), fits: fun.room };
  };
  return {
    title: () => `More fun for ${host.child(childId).name}`,
    body: () => {
      const { name, control } = host.child(childId);
      const now = look();
      if (!now) return well(`${name} has no limits yet, so there is nothing to add to.`);
      const { fun, willBe, tight, mayMove, needed, fits, at } = now;
      const zone = host.timeZone();
      const recent = ofKind(heldOf(host, childId).orders, 'give').filter((o) => Date.parse(at) - Date.parse(o.at) < 10 * minute).at(-1);
      return html`${recent && html`<p class="heads-up">${recent.by} gave ${minutesOf(recent.what.minutes)} at ${clockAt(recent.at, zone)}. This would be on top.</p>`}
        ${chips('minutes', 'How much more?', [...new Set([...amounts, chosen])].sort((a, b) => a - b).map((m) => ({ value: String(m), words: minutesOf(m) })), String(chosen))}
        ${mayMove && chips('later', `Fun shuts at ${clockAt(fun.shuts, zone)}`, [{ value: '', words: 'Leave it at ' + clockAt(fun.shuts, zone) }, { value: 'yes', words: 'Move it to ' + clockAt(needed, zone) }], later ? 'yes' : '')}
        ${well(`${name} will have ${minutes(willBe)} left today.`,
          tight && !(later && mayMove) && fun.now !== 'stopped' && (fits < 60 ? 'None of it can be used, because fun has shut.' : `Only ${minutes(fits)} of it fits before fun shuts.`),
          fun.now === 'stopped' && `Fun is stopped until ${clockAt(fun.stop!.until, zone)}. This does not start it again.`)}
        <p class="soft">Only for today. Homework never uses it.</p>
        ${control.laptops.some((l) => !l.canObey) && html`<p class="soft">A laptop that is too old will not hear this.</p>`}`;
    },
    main: () => (look() ? { off: checking, words: checking ? 'Sending' : `Give ${minutesOf(chosen)}${later && look()!.mayMove ? ', until ' + clockAt(look()!.needed, host.timeZone()) : ''}` } : null),
    tap: (what, value) => { if (what === 'minutes') chosen = Number(value); else later = value === 'yes'; },
    async press() {
      if (!look()) return false;
      // Not the minutes themselves: those go down while a child plays.
      const decided = (): string => JSON.stringify([heldOf(host, childId).orders.map((o) => o.id), heldOf(host, childId).rules.map((r) => r.version)]);
      const before = decided();
      checking = true;
      host.sheets.draw();
      await host.refresh();
      checking = false;
      host.sheets.draw();
      const now = look();
      // The other parent was quicker. What it says here is new, so it is asked again and not pressed for them.
      if (!now || decided() !== before) return false;
      const [first, second] = [newId(), newId()];
      const { askId } = given;
      const steps: Step[] = [askId
        ? () => host.call('answerAsk', { askId, says: 'yes', note: null, minutes: chosen, open: null })
        : () => host.call('press', { childId, id: first, press: { kind: 'give', minutes: chosen } })];
      if (later && now.mayMove) steps.push(() => host.call('press', { childId, id: second, press: { kind: 'fun-until', to: now.needed } }));
      return sender.start(steps);
    },
    after: () => host.refresh(),
    sender,
  };
}
