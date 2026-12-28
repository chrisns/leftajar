import { clockAt, covers, reportableUrl, rulesFor, type Ask, type Site, closest, builtInSites } from '@leftajar-next/contract';
import { endOfDay } from '../fun.ts';
import { html } from '../html.ts';
import { newestRules, senderFor, type Host } from '../host.ts';
import { problemWith } from '../judge.ts';
import { edited, setSite, siteSaves } from '../saving.ts';
import { kindWords, siteWords, type OpenAs } from '../say.ts';
import { newId, type Step } from '../sender.ts';
import { chips, well, type Sheet } from '../sheet.ts';
import { createPicker } from './pick-site.ts';

const asChoices: { value: OpenAs; words: string }[] = [{ value: 'school', words: 'Homework' }, { value: 'either', words: 'Could be either' }, { value: 'just-play', words: 'Fun' }];
const hour = 3_600_000;

/** Open a site for a while or for always. With an ask, this is the answer to it. */
export function openSiteSheet(host: Host, childId: string, ask: Extract<Ask, { kind: 'site' }> | null = null): Sheet {
  const sender = senderFor(host, (e) => (e.code !== 'conflict' ? null : ask ? 'This has been answered already. Nothing was changed.' : 'The rules were changed a moment ago. Look again, then press once more.'));
  // One page asked for is not a wish for the whole site, so start with the narrowest.
  const picker = createPicker(ask?.url ?? '', true);
  let as: OpenAs | null = null;
  let length: 'hour' | 'today' | 'always' = 'today';
  const until = (): string => (length === 'hour' ? new Date(Date.parse(host.now()) + hour).toISOString() : endOfDay(host.child(childId).control.day, host.timeZone()));
  /** Homework is on the list already, or the rules would be refused: say so before the tap. */
  const problem = (site: Site): string | null => {
    const newest = newestRules(host.child(childId).control);
    if (!newest) return `${host.child(childId).name} has no limits yet, so every site is open already.`;
    return as ? problemWith(edited(newest, [setSite(site, as)])) : null;
  };
  return {
    title: () => (ask ? `${host.child(childId).name} asks for a site` : `Open a site for ${host.child(childId).name}`),
    body: () => {
      const { name, control } = host.child(childId);
      const site = picker.chosen();
      const rules = rulesFor(control.rules, control.day);
      const now = site && rules && closest([...builtInSites, ...rules.sites], 'https://' + siteWords(site));
      const wrong = site && problem(site);
      return html`${ask && html`<div class="asked"><p><b>${ask.title || siteWords(site ?? { domain: ask.url, path: null })}</b></p><p class="address">${ask.url}</p>${ask.words && html`<p>“${ask.words}”</p>`}
          <a class="button" href="${reportableUrl(ask.url)}" target="_blank" rel="noopener noreferrer">Look at the page</a></div>`}
        ${picker.draw(ask !== null)}
        ${chips('as', 'What is it?', asChoices, as)}
        ${chips('length', 'For how long?', [{ value: 'hour', words: '1 hour' }, { value: 'today', words: 'Today' }, { value: 'always', words: 'Always' }], length)}
        ${wrong ? html`<p class="heads-up">${wrong}</p>` : site && as && well(`${siteWords(site)} opens for ${name} ${length === 'always' ? 'from now on' : length === 'hour' ? 'until ' + clockAt(until(), host.timeZone()) : 'until the end of today'}.`, kindWords[as].long,
          now && covers(now, 'https://' + siteWords(site)) && `It is on the list now as: ${kindWords[now.kind].short.toLowerCase()}.`)}`;
    },
    main: () => {
      const site = picker.chosen();
      return { words: site && !as ? 'Say what it is first' : ask ? 'Yes, open it' : 'Open it', off: !site || !as || problem(site) !== null };
    },
    typed: (_, value) => { picker.typed(value); },
    tap: (what, value) => {
      if (what === 'part') picker.tap(value);
      else if (what === 'as') as = value as OpenAs;
      else length = value as typeof length;
    },
    press() {
      const [site, id, kind, to] = [picker.chosen()!, newId(), as!, until()];
      const askId = ask?.id;
      const steps: Step[] = askId
        // The server changes the rules for "always", so the child gets one answer and not two.
        ? [() => host.call('answerAsk', { askId, says: 'yes', note: null, minutes: null, open: { site, as: kind, until: length === 'always' ? null : to } })]
        : length === 'always' ? siteSaves(host.call, host.child(childId).control, [setSite(site, kind)], 'today')
          : [() => host.call('press', { childId, id, press: { kind: 'open-site', site, as: kind, to } })];
      void sender.start(steps).then(async (done) => { await host.refresh(); if (done) host.sheets.close(); });
    },
    sender,
  };
}

/** A no, with a line for the child if there is one to give. */
export function sayNoSheet(host: Host, childId: string, ask: Ask): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'conflict' ? 'This has been answered already. Nothing was changed.' : null));
  let note = '';
  const quick = ['Not today', 'After tea', 'Come and talk to me'];
  return {
    title: () => `Say no to ${host.child(childId).name}`,
    body: () => html`${chips('quick', 'A word with it?', quick.map((words) => ({ value: words, words })), note)}
      <label class="field"><span>Or your own</span><input name="note" value="${note}" maxlength="300" autocomplete="off"></label>
      <p class="soft">${host.child(childId).name} reads this with your name on it.</p>`,
    main: () => ({ words: 'Say no' }),
    tap: (_, value) => { note = note === value ? '' : value; },
    typed: (_, value) => { note = value; },
    press() {
      const words = note.trim() || null;
      void sender.start([() => host.call('answerAsk', { askId: ask.id, says: 'no', note: words, minutes: null, open: null })]).then(async (done) => { await host.refresh(); if (done) host.sheets.close(); });
    },
    sender,
  };
}
