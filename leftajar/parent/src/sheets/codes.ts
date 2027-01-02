import { codeMinutes, codesFor, setupAddress, stepAt, type CodeView } from '@leftajar/contract';
import { nameOf } from '../cards.ts';
import { html } from '../html.ts';
import { senderFor, type Host } from '../host.ts';
import { minutesOf } from '../say.ts';
import { chips, field, type Sheet } from '../sheet.ts';
import { sayWhen } from '../times.ts';

export const codesWords = ({ setting, onLaptop, canUse }: CodeView): string =>
  canUse === false ? `${setting ? `${minutesOf(setting.minutes)} each, but it cannot use them yet.` : 'not yet.'} The laptop must update first. It does that by itself while it is on at home.` :
  !setting ? (onLaptop ? 'none.' : 'stopped, but the laptop has not heard yet.') : `${minutesOf(setting.minutes)} each.${onLaptop ? '' : ' Not on the laptop yet.'}`;

/**
 * One-time codes for one laptop, for when it cannot reach home. The secret is on this page from the moment it is made until the sheet shuts,
 * and home never says it again.
 */
export function codesSheet(host: Host, childId: string, deviceId: string): Sheet {
  const sender = senderFor(host);
  const view = (): CodeView | undefined => host.child(childId).control.laptops.find((l) => l.deviceId === deviceId)?.codes;
  const laptop = (): string => nameOf(host.child(childId), deviceId);
  let minutes = view()?.setting?.minutes ?? 60;
  let secret: string | null = null;
  let [typed, checked, copied]: [string, 'right' | 'wrong' | null, string] = ['', null, ''];
  let [replacing, stopping] = [false, false];
  const set = (change: Parameters<typeof host.call<'setCodes'>>[1]['change']) => async (): Promise<void> => { secret = (await host.call('setCodes', { deviceId, change })).secret; };

  return {
    title: () => 'Codes for ' + laptop(),
    body: () => {
      const now = view();
      if (secret) {
        return html`<p>In 1Password, open or make an item, choose <b>Edit</b>, add a <b>one-time password</b>, and paste this in. Share the item with the other grown-ups.</p>
          <p class="secret"><code>${secret}</code></p>
          <div class="chips"><button type="button" data-tap="copy" data-value="key">Copy it</button><button type="button" data-tap="copy" data-value="address">Copy it as an otpauth address</button></div>${copied && html`<p role="status">${copied}</p>`}
          <p class="soft">It is shown only now. Anybody who has it can make codes. If it gets out, make a new one here.</p>
          ${field('typed', 'Now type the code 1Password shows, to check', typed, { hint: '123 456', max: 9, mode: 'numeric' })}
          ${checked === 'right' && html`<p role="status"><b>That is right.</b> ${now?.onLaptop ? 'The laptop has it too.' : 'The laptop has not got it yet. Leave it open at home until this page says it has.'} Then try one code on the laptop, before you go.</p>`}
          ${checked === 'wrong' && html`<p class="alarm" role="alert">That is not the code for this laptop. Is it the newest one? Is this phone's clock right?</p>`}`;
      }
      const at = Date.parse(host.now());
      return html`<p>For a plane, or anywhere with no internet. You read ${host.child(childId).name} a code from 1Password, and the laptop checks it by itself.</p>
        ${chips('minutes', 'How much fun does one code give?', [...new Set([...codeMinutes, minutes])].sort((a, b) => a - b).map((m) => ({ value: String(m), words: minutesOf(m) })), String(minutes))}
        <p class="soft">Each code works once. A second one adds the same again. It opens fun even after bedtime or a stop, and for sites that are fun, not ones that are closed.</p>
        ${now && (now.setting || !now.onLaptop || now.canUse === false) && html`<p>${codesWords(now).replace(/^./, (c) => c.toUpperCase())}${now.setting && ` Set up by ${now.setting.by}, ${sayWhen(now.setting.at, at, host.timeZone())}.`}</p>`}
        ${now && now.used.length > 0 && html`<h3>Used</h3><ul>${now.used.map((u) => html`<li>${sayWhen(u.at, at, host.timeZone())}: ${minutesOf(u.minutes)}</li>`)}</ul>`}
        ${now?.setting && html`<div class="chips"><button type="button" data-tap="replace" aria-pressed="${String(replacing)}">Make a new secret</button><button type="button" data-tap="stop" aria-pressed="${String(stopping)}">Stop codes</button></div>
          ${replacing && html`<p class="heads-up">The one in 1Password stops working when the laptop hears. Until then only the old one works there.</p>`}
          ${stopping && html`<p class="heads-up">No code will work once the laptop hears.</p>`}`}`;
    },
    main: () => {
      if (secret) return { words: 'Check it', off: typed.replace(/\s/g, '').length !== 6 };
      if (stopping) return { words: 'Stop codes' };
      const setting = view()?.setting;
      if (!setting) return { words: 'Set up codes' };
      return replacing ? { words: 'Make a new secret' } : { words: 'Save', off: setting.minutes === minutes };
    },
    tap: (what, value) => {
      if (what === 'minutes') minutes = Number(value);
      if (what === 'replace') [replacing, stopping] = [!replacing, false];
      if (what === 'stop') [replacing, stopping] = [false, !stopping];
      if (what === 'copy') {
        navigator.clipboard.writeText(value === 'key' ? secret! : setupAddress(secret!, laptop()))
          .then(() => { copied = 'Copied. Paste it into 1Password now.'; }, () => { copied = 'This browser would not copy. Hold a finger on the text above instead.'; }).finally(() => { host.sheets.draw(); });
      }
    },
    typed: (_, value) => { [typed, checked] = [value, null]; },
    async press() {
      if (secret) {
        // By this phone's clock, as 1Password goes by it too.
        const step = stepAt(Date.now());
        checked = (await codesFor(secret, [step - 1, step, step + 1])).includes(typed.replace(/\s/g, '')) ? 'right' : 'wrong';
        host.sheets.draw();
        return false;
      }
      const make = replacing || !view()?.setting;
      const done = await sender.start([set(stopping ? { what: 'stop' } : make ? { what: 'make', minutes } : { what: 'minutes', minutes })]);
      if (done) [replacing, stopping] = [false, false];
      return done;
    },
    // Read before the sheet says what the laptop has.
    after: () => host.refresh(),
    // Shut by hand: closing by itself would take the secret away before anybody had copied it.
    stays: true,
    sender,
  };
}
