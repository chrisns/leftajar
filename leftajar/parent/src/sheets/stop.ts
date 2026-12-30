import { clockAt } from '@leftajar/contract';
import { endOfDay, funNow, keptAfter } from '../fun.ts';
import { html } from '../html.ts';
import { heldOf, senderFor, type Host } from '../host.ts';
import { minutes, minutesOf, stillWords } from '../say.ts';
import { newId } from '../sender.ts';
import { hasClock } from '../told.ts';
import { chips, well, type Sheet } from '../sheet.ts';

const waits = [{ value: '5', words: 'In 5 min' }, { value: '10', words: 'In 10 min' }, { value: '0', words: 'Now' }];
const lengths = [{ value: '30', words: '30 min' }, { value: '60', words: '1 h' }, { value: '120', words: '2 h' }, { value: '', words: 'Rest of today' }];

/** Fun only. Homework and help are never touched. A game on the list is left, so what is not saved in it may be lost. */
export function stopSheet(host: Host, childId: string): Sheet {
  const sender = senderFor(host);
  // With a little warning, so that a game can be saved.
  let [wait, length] = ['5', '60'];
  return {
    title: () => `Stop fun for ${host.child(childId).name}`,
    body: () => {
      const { name, control } = host.child(childId);
      const fun = funNow(heldOf(host, childId), host.now());
      const zone = host.timeZone();
      const from = Date.parse(host.now()) + Number(wait) * 60_000;
      const kept = keptAfter(heldOf(host, childId), host.now(), new Date(from).toISOString());
      const last = Date.parse(endOfDay(control.day, zone));
      const until = length === '' ? last : Math.min(last, from + Number(length) * 60_000);
      return html`${chips('wait', 'When?', waits, wait)}${chips('length', 'For how long?', lengths, length)}
        ${well(`Fun stops ${wait === '0' ? 'at once' : 'at ' + clockAt(new Date(from).toISOString(), zone)}${until === last ? ' and stays off for the rest of today.' : ` and may start again at ${clockAt(new Date(until).toISOString(), zone)}.`}`,
          fun && kept > 0 && until < Date.parse(fun.shuts) && `${name} keeps the ${minutes(kept)} left.`)}
        ${wait === '0' && html`<p class="heads-up">A game that is open can close at once, saved or not. "In 5 min" gives time to save.</p>`}
        <p class="soft">Homework sites and help stay open. So does a page ${name} ${hasClock(host.child(childId).control) ? html`opens again with "${stillWords}"` : html`marks "For school"`}: to shut that one, put its site on the list as Fun, from today. If the laptop is shut or away, fun stops when it next hears from home.</p>`;
    },
    main: () => ({ words: `Stop fun ${wait === '0' ? 'now' : 'in ' + minutesOf(Number(wait))}` }),
    tap: (what, value) => { if (what === 'wait') wait = value; else length = value; },
    press() {
      const id = newId();
      const press = { kind: 'stop-fun' as const, inMinutes: Number(wait), forMinutes: length === '' ? null : Number(length) };
      return sender.start([() => host.call('press', { childId, id, press })]);
    },
    after: () => host.refresh(),
    sender,
  };
}
