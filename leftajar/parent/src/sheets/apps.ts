import { AppKind, askFirstApps, type AppRule } from '@leftajar/contract';
import { html, type Html } from '../html.ts';
import { newestRules, senderFor, type Host, type ShownChild } from '../host.ts';
import { nameOf } from '../cards.ts';
import { appKindWords, appWords, minutes as timeWords, minutesOf } from '../say.ts';
import { setApp, siteSaves } from '../saving.ts';
import { chips, stepper, well, type Sheet } from '../sheet.ts';

/** In sight wherever apps are spoken of: with the guard away nothing stops an app that is open. */
export const guardTrouble = (child: ShownChild): Html[] => child.control.laptops.flatMap((l) => (!l.apps || l.apps.guard === 'on' ? [] : [html`<p class="alarm" data-key="guard-${l.deviceId}">${nameOf(child, l.deviceId)}: ${l.apps.guard === 'away'
  ? 'the app guard was not running when it last said. Until it runs again, nothing stops an Android app, and fun in Chrome stays shut.' : 'the app guard has lost a permission it needs. Open Leftajar Guard on the laptop, and it says which.'}</p>`]));

type Choice = AppKind | 'none';
const longest = 240;
/** Every app the laptops have, and what each child may do with it. An app's own minutes are its most in a day, out of the same fun time. */
export function appsSheet(host: Host): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'conflict' ? 'The other parent has just changed these. Nothing of yours was lost. Look, then save again.' : null));
  const ready = () => host.children().filter((c) => newestRules(c.control) !== null);
  let app: string | null = null;
  let [kind, own, from]: [Choice, number | null, 'today' | 'tomorrow'] = ['none', null, 'today'];
  let who = new Set<string>();

  const ruleOf = (child: ShownChild, id: string): AppRule | undefined => newestRules(child.control)?.apps?.find((a) => a.app === id);
  const rows = () => {
    const all = new Set(host.children().flatMap((c) => [...(newestRules(c.control)?.apps ?? []), ...c.control.laptops.flatMap((l) => l.apps?.apps ?? [])]).map((a) => a.app));
    return [...all].sort((a, b) => appWords(a).localeCompare(appWords(b)));
  };
  const says = (rule: AppRule | undefined, id: string): string => (rule ? appKindWords[rule.kind].short + (rule.minutes === null ? '' : `, ${minutesOf(rule.minutes)} a day at most`) : askFirstApps.includes(id) ? 'Ask first' : 'On no list');
  const usedToday = (child: ShownChild, id: string): number => child.control.laptops.flatMap((l) => l.apps?.used ?? []).filter((u) => u.app === id && u.day === child.control.day).reduce((sum, u) => sum + u.seconds, 0);
  const line = (id: string) => {
    const each = ready().map((c) => ({ name: c.name, words: says(ruleOf(c, id), id) }));
    const same = each.every((e) => e.words === each[0]!.words);
    const used = host.children().flatMap((c) => { const s = usedToday(c, id); return s > 0 ? [`${c.name} ${timeWords(s)} today`] : []; });
    return html`<li data-key="${id}"><span><b>${appWords(id)}</b><small>${same ? each[0]!.words : each.map((e) => `${e.name}: ${e.words}`).join('. ')}</small>${used.length > 0 && html`<small>${used.join(', ')}</small>`}</span>
      <span class="sure"><button type="button" class="quiet" data-tap="edit" data-value="${id}" aria-label="Change ${appWords(id)}">Change</button></span></li>`;
  };
  const edit = (id: string): void => {
    app = id;
    // A laptop from before apps were known refuses limits that name them, and then keeps its old ones. So nobody is chosen who has no guard.
    who = new Set(ready().filter((c) => c.control.laptops.some((l) => l.apps) || ruleOf(c, id)).map((c) => c.childId));
    const rule = ready().map((c) => ruleOf(c, id)).find((r) => r);
    [kind, own] = [rule?.kind ?? 'none', rule?.minutes ?? null];
  };
  const mayLimit = (): boolean => kind === 'just-play' || kind === 'school';
  return {
    title: () => (app ? appWords(app) : 'Android apps'),
    body: () => {
      if (ready().length === 0) return well('Nobody has limits yet, so every app is open. Set limits for a child first.');
      const trouble = html`${host.children().flatMap(guardTrouble)}`;
      if (app === null) {
        return html`${trouble}<p class="soft">An app on no list is like a site on no list: the free minutes first, then as the limits say. Of these, Leftajar takes pictures of VLC only, because nobody can make a call in it.</p>
          <ul class="list">${rows().map(line)}</ul>`;
      }
      return html`${trouble}${chips('kind', 'What is it?', [...AppKind.options.map((k) => ({ value: k, words: appKindWords[k].short })), { value: 'none', words: 'On no list' }], kind)}
        <p class="soft">${kind !== 'none' ? appKindWords[kind].long : askFirstApps.includes(app) ? 'Shut until one of you says yes. From here the guard could be stopped, or apps added.' : 'The free minutes first, then as the limits say.'}</p>
        ${askFirstApps.includes(app) && mayLimit() && html`<p class="heads-up">From here a child could stop the guard, or add and remove apps. To let them in once, open it for an hour when they ask.</p>`}
        ${mayLimit() && html`${chips('limit', 'A limit of its own?', [{ value: 'no', words: 'No' }, { value: 'yes', words: 'Yes' }], own === null ? 'no' : 'yes')}
          ${own !== null && html`${stepper('own', 'At most, each day', minutesOf(own), own > 5, own < longest)}<p class="soft">Each child has this much of it on each laptop.${kind === 'just-play' && ' It comes out of their fun time, and is not on top.'}</p>`}`}
        <div class="ask-row" role="group" aria-label="Who for?"><h3>Who for?</h3><div class="chips">${ready().map((c) => html`<button type="button" data-tap="who" data-value="${c.childId}" aria-pressed="${String(who.has(c.childId))}">${c.name}</button>`)}</div></div>
        ${ready().filter((c) => who.has(c.childId) && !c.control.laptops.some((l) => l.apps)).map((c) => html`<p class="heads-up">${c.name} has no app guard, so this stops nothing there.</p>`)}
        ${chips('from', 'Start', [{ value: 'today', words: 'Today' }, { value: 'tomorrow', words: 'Tomorrow' }], from)}
        <button type="button" class="quiet" data-tap="back">Back to all the apps</button>`;
    },
    main: () => (app ? { words: `Save, from ${from}`, off: who.size === 0 } : null),
    tap: (what, value) => {
      switch (what) {
        case 'edit': edit(value); break;
        case 'back': app = null; break;
        case 'kind': kind = value as Choice; break;
        case 'limit': own = value === 'yes' ? own ?? 30 : null; break;
        case 'own': own = Math.min(longest, Math.max(5, (own ?? 30) + Number(value) * (value === '-1' ? (own ?? 30) > 60 ? 15 : 5 : (own ?? 30) >= 60 ? 15 : 5))); break;
        case 'who': who = new Set(who.has(value) ? [...who].filter((w) => w !== value) : [...who, value]); break;
        case 'from': from = value as typeof from; break;
      }
    },
    press: () => {
      const id = app!;
      const change = setApp(id, kind === 'none' ? null : { name: appWords(id).slice(0, 300), kind, minutes: mayLimit() ? own : null });
      return sender.start(ready().filter((c) => who.has(c.childId)).flatMap((c) => siteSaves(host.call, c.control, [change], from)));
    },
    stays: true,
    after: async (done) => { if (done) app = null; await host.refresh(); },
    sender,
  };
}
