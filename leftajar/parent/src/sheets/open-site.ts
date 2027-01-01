import { appIn, clockAt, covers, reportableUrl, rulesFor, type Ask, type Site, closest, builtInSites } from '@leftajar/contract';
import { endOfDay } from '../fun.ts';
import { html } from '../html.ts';
import { newestRules, senderFor, type Host } from '../host.ts';
import { problemWith } from '../judge.ts';
import { edited, setAsked, setSite, siteSaves } from '../saving.ts';
import { kindWords, siteWords, type OpenAs } from '../say.ts';
import { newId, type Step } from '../sender.ts';
import { chips, well, type Sheet } from '../sheet.ts';
import { createPicker } from './pick-site.ts';

const asChoices: { value: OpenAs; words: string }[] = [{ value: 'school', words: 'Homework' }, { value: 'either', words: 'Could be either' }, { value: 'just-play', words: 'Fun' }];
const hour = 3_600_000;

/** Open a site for a while or for always. With an ask, this is the answer to it. */
export function openSiteSheet(host: Host, childId: string, ask: Extract<Ask, { kind: 'site' }> | null = null): Sheet {
  const sender = senderFor(host, (e) => (e.code !== 'conflict' ? null : ask ? `${e.message}. Nothing was changed.` : 'The rules were changed a moment ago. Look again, then press once more.'));
  // One page asked for is not a wish for the whole site, so start with the narrowest.
  const picker = createPicker(ask?.url ?? '', true);
  const app = ask && appIn(new URL(ask.url).hostname);
  const called = (site: Site): string => (app && ask.title ? ask.title : siteWords(site));
  let as: OpenAs | null = null;
  let chosen: 'hour' | 'today' | 'always' | null = null;
  /** Until a parent taps one. Homework starts on an hour, so a game a teacher set is not free all day. Where every new site needs a yes, an hour would shut homework, so there it starts on the day. */
  const lengthNow = (): 'hour' | 'today' | 'always' => {
    const { control } = host.child(childId);
    return chosen ?? (as === 'school' && rulesFor(control.rules, control.day)?.unlisted !== 'ask' ? 'hour' : 'today');
  };
  const until = (): string => (lengthNow() === 'hour' ? new Date(Date.parse(host.now()) + hour).toISOString() : endOfDay(host.child(childId).control.day, host.timeZone()));
  /** Homework is on the list already, or the rules would be refused: say so before the tap. */
  const problem = (site: Site): string | null => {
    const newest = newestRules(host.child(childId).control);
    if (!newest) return `${host.child(childId).name} has no limits yet, so every site is open already.`;
    return as ? problemWith(edited(newest, [setAsked(site, as, ask?.title ?? '')])) : null;
  };
  return {
    title: () => (ask ? `${host.child(childId).name} asks for ${app ? 'an app' : 'a site'}` : `Open a site for ${host.child(childId).name}`),
    body: () => {
      const { name, control } = host.child(childId);
      const site = picker.chosen();
      const rules = rulesFor(control.rules, control.day);
      const now = site && !app && rules && closest([...builtInSites, ...rules.sites], 'https://' + siteWords(site));
      const wrong = site && problem(site);
      return html`${ask && html`<div class="asked"><p><b>${ask.title || siteWords(site ?? { domain: ask.url, path: null })}</b></p>${!app && html`<p class="address">${ask.url}</p>`}${ask.words && html`<p>“${ask.words}”</p>`}
          ${!app && html`<a class="button" href="${reportableUrl(ask.url)}" target="_blank" rel="noopener noreferrer">Look at the page</a>`}</div>`}
        ${!app && picker.draw(ask !== null)}
        ${chips('as', 'What is it?', app ? asChoices.filter((c) => c.value !== 'either') : asChoices, as)}
        ${chips('length', 'For how long?', [{ value: 'hour', words: '1 hour' }, { value: 'today', words: 'Today' }, { value: 'always', words: 'Always' }], lengthNow())}
        ${wrong ? html`<p class="heads-up">${wrong}</p>` : site && as && well(`${called(site)} opens for ${name} ${lengthNow() === 'always' ? 'from now on' : lengthNow() === 'hour' ? 'until ' + clockAt(until(), host.timeZone()) : 'until the end of today'}.`, kindWords[as].long,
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
      else chosen = value as NonNullable<typeof chosen>;
    },
    press() {
      const [site, id, kind, to] = [picker.chosen()!, newId(), as!, until()];
      const askId = ask?.id;
      const steps: Step[] = askId
        // The server changes the rules for "always", so the child gets one answer and not two.
        ? [() => host.call('answerAsk', { askId, says: 'yes', note: null, minutes: null, open: { site, as: kind, until: lengthNow() === 'always' ? null : to } })]
        : lengthNow() === 'always' ? siteSaves(host.call, host.child(childId).control, [setSite(site, kind)], 'today')
          : [() => host.call('press', { childId, id, press: { kind: 'open-site', site, as: kind, to } })];
      return sender.start(steps);
    },
    after: () => host.refresh(),
    sender,
  };
}

/** A no, with a line for the child if there is one to give. */
export function sayNoSheet(host: Host, childId: string, ask: Ask): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'conflict' ? `${e.message}. Nothing was changed.` : null));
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
      return sender.start([() => host.call('answerAsk', { askId: ask.id, says: 'no', note: words, minutes: null, open: null })]);
    },
    after: () => host.refresh(),
    sender,
  };
}
