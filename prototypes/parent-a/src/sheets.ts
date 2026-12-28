import type { ChildRequest, Grant, SiteMatch } from '@prototype/contract';
import type { App } from './app.ts';
import { choose, h, openSheet } from './dom.ts';
import { approveSite, editPolicy, newId, sendGrants, sendPause, sendUnpause, setSite, siteGrant, siteUntil } from './edits.ts';
import { categoryWords, childOf, isOn, leftOf, playLine, policyOf } from './home.ts';
import { homeworkWarning, likelyMatch, readSite, siteName } from './site.ts';
import { categoryOf, stillStopped, timeGrants } from './state.ts';
import { clockTime, minute } from './time.ts';

/** Whether a change lands now or later, so "sent" is never mistaken for "done". */
const arrival = (app: App, childId: string): string =>
  childOf(app, childId).devices.some((d) => isOn(d, app.now())) ? '' : ' It will arrive when the laptop is next on.';
const minutesWord = (minutes: number): string => (minutes === 60 ? '1 hour' : minutes + ' min');

/** The same amount from the same sheet reuses its ids, so trying again after a lost reply cannot give it twice. */
const minted = new Map<string, Grant[]>();

/** about names this one act of giving: the request, or a fresh id for an open sheet. */
export async function sendTime(app: App, childId: string, minutes: number, about: string, requestId: string | null = about): Promise<void> {
  const key = [childId, about, minutes].join(' ');
  const policy = policyOf(app, childId);
  const grants = minted.get(key) ?? timeGrants(policy, app.now(), minutes, newId).grants;
  minted.set(key, grants);
  if (requestId) await app.call('decide', { requestId, outcome: 'approved', note: null, grants, addRule: null });
  else await sendGrants(app.call, childId, grants);
  minted.delete(key);
  const hours = grants.find((g) => g.kind === 'hours');
  const by = hours ? ', to use by ' + clockTime(Date.parse(hours.until), policy.timeZone) : '';
  app.say(`${policy.childName} has ${minutes} more minutes${by}.${arrival(app, childId)}`);
  await app.refresh();
}

export function giveTimeSheet(app: App, childId: string, request: ChildRequest | null = null): void {
  const policy = policyOf(app, childId);
  let minutes = 15;
  const about = newId();
  const effect = h('p', { class: 'effect' });
  const tellEffect = (): void => {
    const { extendsTo } = timeGrants(policy, app.now(), minutes, newId);
    effect.textContent = [
      extendsTo === null ? 'Added to today’s play time.' : `Play hours will stay open until ${clockTime(extendsTo, policy.timeZone)} so it can be used.`,
      childOf(app, childId).devices.some((d) => d.locked) ? 'The laptop is paused, so end the pause as well.' : '',
      'Homework never needs extra time.',
    ].filter(Boolean).join(' ');
  };
  tellEffect();
  const sheet = openSheet({
    title: `Give ${policy.childName} play time`,
    body: [h('p', {}, playLine(app, childOf(app, childId)) + '.'),
      choose('How much', [10, 15, 30, 60].map((m) => ({ value: m, label: minutesWord(m) })), minutes, (m) => { minutes = m; tellEffect(); sheet.refresh(); }), effect],
    action: () => 'Give ' + minutesWord(minutes),
    run: () => sendTime(app, childId, minutes, about, request?.id ?? null),
  });
}

export function declineSheet(app: App, childId: string, request: ChildRequest): void {
  const name = policyOf(app, childId).childName;
  const note = h('input', { type: 'text', id: 'note', maxlength: 300, autocomplete: 'off' });
  const ready = ['Dinner is nearly ready', 'Homework first, then ask again', 'Let’s talk about it'];
  openSheet({
    title: 'Not now',
    body: [h('p', {}, `${name} will see this answer, with your note if you add one.`),
      h('label', { for: 'note' }, 'Note, if you like'), note,
      h('div', { class: 'ready' }, ready.map((text) => h('button', { type: 'button', onclick: () => { note.value = text; } }, text)))],
    action: () => 'Send answer',
    run: async () => {
      await app.call('decide', { requestId: request.id, outcome: 'declined', note: note.value.trim() || null, grants: [], addRule: null });
      app.say(`Your answer to ${name} is sent.${arrival(app, childId)}`);
      await app.refresh();
    },
  });
}

/** Answers a request, or lets a parent open a stopped page without waiting to be asked. */
export function allowSiteSheet(app: App, childId: string, url: string, requestId: string | null): void {
  const policy = policyOf(app, childId);
  const site = readSite(url);
  const likely = site.ok ? likelyMatch(site.matches, [policy]) : undefined;
  if (!site.ok || !likely) {
    app.say('This address cannot be turned into a rule, so it can only be refused.');
    return;
  }
  let match = likely;
  let as: 'homework' | 'leisure' = 'homework';
  let length: 'hour' | 'today' | 'always' = homeworkWarning(match) ? 'hour' : 'today';
  const minting = new Map<string, string>();
  const effect = h('p', { class: 'effect' });
  const warning = h('p', { class: 'warning', hidden: true });
  const tellEffect = (): void => {
    const stop = stillStopped(policy, app.now(), leftOf(childOf(app, childId)), as);
    effect.textContent = (as === 'homework' ? 'It will not use play time.' : 'It will use play time.') + (stop ? ' ' + stop : '');
    const care = as === 'homework' ? homeworkWarning(match) : null;
    warning.hidden = care === null;
    warning.textContent = care;
  };
  tellEffect();
  openSheet({
    title: `Allow ${site.matches[0]?.domain ?? 'this site'} for ${policy.childName}`,
    body: [
      choose('Count it as', [{ value: 'homework' as const, label: 'Homework' }, { value: 'leisure' as const, label: 'Play' }], as, (v) => { as = v; tellEffect(); }),
      choose('For how long', [{ value: 'hour' as const, label: '1 hour' }, { value: 'today' as const, label: 'Today' }, { value: 'always' as const, label: 'From now on' }], length, (v) => { length = v; }),
      site.matches.length > 1 ? chooseParts(site.matches, match, (m) => { match = m; tellEffect(); }) : null, effect, warning],
    action: () => 'Allow',
    run: async () => {
      const answer = { match, as, until: siteUntil(policy, app.now(), length) };
      const choice = [siteName(match), as, length].join(' ');
      const id = minting.get(choice) ?? newId();
      minting.set(choice, id);
      if (requestId) await approveSite(app.call, requestId, answer, id, app.now());
      else if (answer.until === 'always') await editPolicy(app.call, childId, (latest) => setSite(latest, answer.match, answer.as));
      else await sendGrants(app.call, childId, [siteGrant(answer.match, answer.as, answer.until, id, app.now())]);
      app.say(`${siteName(match)} is allowed for ${policy.childName}.${arrival(app, childId)}`);
      await app.refresh();
    },
  });
}

const chooseParts = (matches: SiteMatch[], start: SiteMatch, pick: (match: SiteMatch) => void): HTMLElement =>
  choose('How much of it', matches.map((m) => ({ value: m, label: m.path ? 'Only ' + siteName(m) : 'All of ' + m.domain })), start, pick, 'list');

export function pauseSheet(app: App, childId: string): void {
  const policy = policyOf(app, childId);
  let length: number | null = 10;
  const note = h('input', { type: 'text', id: 'note', maxlength: 300, autocomplete: 'off' });
  openSheet({
    title: `Pause ${policy.childName}’s laptop`,
    body: [h('p', {}, `${policy.childName} will be told. This stops homework too. Help sites such as Childline stay open.`),
      choose<number | null>('How long', [{ value: 10, label: '10 min' }, { value: 30, label: '30 min' }, { value: 60, label: '1 hour' }, { value: null, label: 'Until I end it' }], length, (v) => { length = v; }),
      h('label', { for: 'note' }, 'Note, if you like'), note],
    action: () => 'Pause',
    run: async () => {
      const until = length === null ? null : app.now() + length * minute;
      await sendPause(app.call, childId, app.now(), until, note.value.trim() || null);
      app.state.pauses.set(childId, { asked: 'pause', until });
      app.say('Pause sent.' + arrival(app, childId));
      await app.refresh();
    },
  });
}
export async function unpause(app: App, childId: string): Promise<void> {
  await sendUnpause(app.call, childId, app.now());
  app.state.pauses.set(childId, { asked: 'unpause', until: null });
  app.say('End of pause sent.' + arrival(app, childId));
  await app.refresh();
}

export function homeworkSiteSheet(app: App, onSaved: () => void): void {
  const policies = [...app.state.policies.values()];
  const address = h('input', { type: 'text', inputmode: 'url', id: 'address', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', oninput: () => read() });
  const ticks = policies.map((policy) => ({ policy, tick: h('input', { type: 'checkbox', checked: true, onchange: () => tellEffect() }) }));
  const parts = h('div', {});
  const effect = h('ul', { class: 'effect' });
  const warning = h('p', { class: 'warning', hidden: true });
  let match: SiteMatch | undefined;

  const tellEffect = (): void => {
    const url = match && 'https://' + siteName(match);
    const care = match ? homeworkWarning(match) : null;
    warning.hidden = care === null;
    warning.textContent = care;
    effect.replaceChildren(...(url ? ticks.filter((t) => t.tick.checked).map(({ policy }) => {
      const was = categoryOf(policy, url, app.now());
      return h('li', {}, was === 'homework' ? `${policy.childName}: already homework` : `${policy.childName}: changes from “${categoryWords[was].toLowerCase()}” to homework`);
    }) : []));
  };
  const read = (): void => {
    const site = readSite(address.value);
    match = site.ok ? likelyMatch(site.matches, policies) : undefined;
    parts.replaceChildren(...(site.ok && match && site.matches.length > 1 ? [chooseParts(site.matches, match, (m) => { match = m; tellEffect(); })] : []));
    tellEffect();
  };
  openSheet({
    title: 'Add a homework site',
    body: [h('label', { for: 'address' }, 'Web address'), address, parts,
      h('fieldset', { class: 'ticks' }, h('legend', {}, 'Who for'), ticks.map(({ policy, tick }) => h('label', {}, tick, h('span', {}, policy.childName)))), effect, warning],
    action: () => 'Add site',
    run: async () => {
      const site = readSite(address.value);
      if (!site.ok) throw new Error(site.problem);
      const chosen = match;
      const who = ticks.filter((t) => t.tick.checked).map((t) => t.policy);
      if (!chosen || who.length === 0) throw new Error('Tick at least one child.');
      const done: string[] = [];
      try {
        for (const { childId, childName } of who) {
          await editPolicy(app.call, childId, (latest) => setSite(latest, chosen, 'homework'));
          done.push(childName);
        }
      } catch (error) {
        if (done.length === 0) throw error;
        throw new Error(`Added for ${done.join(' and ')}, but not for everyone. Try again to finish: it will not be added twice.`);
      }
      app.say(`${siteName(chosen)} is now homework for ${done.join(' and ')}.`);
      await app.refresh();
      onSaved();
    },
  });
}
