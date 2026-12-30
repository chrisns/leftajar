import { callKinds, kindWords, sayCallRules, type CallHours, type CallRules, type CallView, type DayView, type Overview, type TellView } from '@leftajar/contract';
import { html, type Html } from './html.ts';
import { clock, sayWhen } from './times.ts';

type Child = Overview['children'][number];

/** "Opened", because an address cannot show that anybody joined. */
const line = (c: CallView, zone: string): string => {
  const [from, to] = [clock(c.from, zone), clock(c.to, zone)];
  return `${c.service}, opened at ${from}${to === from ? '' : `, last seen open at ${to}`}`;
};
const seenBy = (seen: CallView['seen']): string => (seen ? ` ${seen.by} has seen this.` : '');

/** What no parent has said they have seen. A child who spoke up comes before everything else on the page. */
export function drawNews(children: readonly Child[], now: number, zone: string, current: boolean): Html {
  const when = (at: string): string => sayWhen(at, now, zone, current);
  return html`${children.flatMap((child) => (child.tells ?? []).map((t: TellView) => html`<section class="alarm" role="alert" data-key="tell-${t.tellId}"><p><b>${child.name} says something on a call upset them</b>, ${when(t.at)}.</p>
      <p>Go to them, calmly. Listen, and let them choose how much to say. Do not ask them to show you anything. Thank them for telling you.</p>
      <p>If they are in danger, ring 999. The NSPCC helpline for adults is 0808 800 5000.</p>
      <button data-do="saw" data-owner="${child.childId}" data-ids="${t.tellId}">I have seen this</button></section>`))}
    ${children.flatMap((child) => ((child.calls ?? []).length === 0 ? [] : [html`<section class="checking" data-key="calls-${child.childId}"><p><b>${child.name}: video calls</b></p>
      <ul>${child.calls!.map((c) => html`<li>${c.service}, opened ${when(c.from)}${clock(c.to, zone) !== clock(c.from, zone) && `, last seen open ${when(c.to)}`}</li>`)}</ul>
      <button data-do="saw" data-owner="${child.childId}" data-ids="${child.calls!.map((c) => c.callId).join(' ')}">Seen</button></section>`]))}`;
}

/** Under a day's pictures. A parent and the child get the same list. */
export function drawCalls(day: DayView, forParent: boolean): Html {
  const { calls = [], tells = [], timeZone } = day;
  if (calls.length + tells.length === 0) return html``;
  return html`<section class="told" data-key="calls"><h3>Calls</h3><ul>
    ${tells.map((t) => html`<li><b>${forParent ? `${day.childName} said` : 'You said'} a call was upsetting</b>, at ${clock(t.at, timeZone)}.${seenBy(t.seen)}</li>`)}
    ${calls.map((c) => html`<li>${line(c, timeZone)}.${seenBy(c.seen)}</li>`)}</ul>
    <p>Calls are never pictured. This list can miss some.</p></section>`;
}

/** What is allowed, in the same words for both. */
export const drawRules = (rules: CallRules | null): Html => html`<ul>${sayCallRules(rules).map((said) => html`<li>${said}</li>`)}</ul>`;

/** For a parent, one child at a time. Left out when home is too old to know of limits. */
export function drawCallRules(child: Child): Html | false {
  if (child.callRules === undefined) return false;
  const old = child.laptops.filter((l) => l.watchesCalls === false);
  return html`<div class="call-rules" data-key="rules-${child.childId}"><h4>Calls ${child.name} can make</h4>${drawRules(child.callRules)}
    ${old.map((l) => html`<p class="alarm">${l.name} has an older version. It cannot tell you about calls or keep to these limits yet.</p>`)}
    <button class="quiet" data-do="call-rules" data-owner="${child.childId}">Change calls</button></div>`;
}

const hourFields = (name: string, title: string, hours: CallHours): Html => {
  const times = typeof hours === 'string' ? { from: '16:00', to: '18:00' } : hours;
  const kind = typeof hours === 'string' ? hours : 'between';
  return html`<fieldset><legend>${title}</legend><label>When<select name="${name}">
    ${([['any', 'At any time'], ['between', 'Between these times'], ['none', 'No calls']] as const).map(([value, label]) => (value === kind ? html`<option value="${value}" selected>${label}</option>` : html`<option value="${value}">${label}</option>`))}</select></label>
    <label>From<input type="time" name="${name}-from" value="${times.from}" required></label><label>To<input type="time" name="${name}-to" value="${times.to}" required></label></fieldset>`;
};
export function rulesForm(rules: CallRules | null): Html {
  const { allowed, weekdays, weekend }: CallRules = rules ?? { allowed: [...callKinds], weekdays: 'any', weekend: 'any' };
  return html`<fieldset><legend>Allowed</legend>${callKinds.map((k) => html`<label class="tick">${allowed.includes(k) ? html`<input type="checkbox" name="allowed" value="${k}" checked>` : html`<input type="checkbox" name="allowed" value="${k}">`} ${kindWords[k]}</label>`)}</fieldset>
    ${hourFields('weekdays', 'Monday to Friday', weekdays)}${hourFields('weekend', 'Saturday and Sunday', weekend)}`;
}
/** Everything ticked and at any time is the same as no limits. */
export function readRules(typed: FormData): CallRules | null {
  const hours = (name: string): CallHours => {
    const kind = typed.get(name);
    return kind === 'any' || kind === 'none' ? kind : { from: String(typed.get(name + '-from')), to: String(typed.get(name + '-to')) };
  };
  const rules: CallRules = { allowed: callKinds.filter((k) => typed.getAll('allowed').includes(k)), weekdays: hours('weekdays'), weekend: hours('weekend') };
  return rules.allowed.length === callKinds.length && rules.weekdays === 'any' && rules.weekend === 'any' ? null : rules;
}
