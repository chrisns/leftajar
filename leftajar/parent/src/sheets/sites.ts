import { type Site, type SiteKind } from '@leftajar/contract';
import { html } from '../html.ts';
import { newestRules, senderFor, type Host } from '../host.ts';
import { problemWith } from '../judge.ts';
import { edited, setSite, siteSaves } from '../saving.ts';
import { alwaysHomework, kinds, kindWords, siteWords } from '../say.ts';
import { chips, well, type Sheet } from '../sheet.ts';
import { createPicker } from './pick-site.ts';

/** The homework list, and every other site the parents have named. One list for the house, each line saying whose it is. */
export function sitesSheet(host: Host, start: { url?: string; childId?: string; /** null: nothing chosen. */ kind?: SiteKind | null } = {}): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'conflict' ? 'The other parent has just changed these. Nothing of yours was lost. Look, then save again.' : null));
  let picker = createPicker(start.url ?? '', true);
  let kind: SiteKind | null = start.kind !== undefined ? start.kind : start.url ? 'school' : null;
  let from: 'today' | 'tomorrow' = 'today';
  const ready = () => host.children().filter((c) => newestRules(c.control) !== null);
  let who = new Set(start.childId ? [start.childId] : ready().map((c) => c.childId));
  let removing: string | null = null;

  const rows = () => {
    const all = new Map<string, { site: Site; kinds: Map<string, SiteKind> }>();
    for (const child of ready()) for (const { domain, path, kind: k } of newestRules(child.control)!.sites) {
      const row = all.get(siteWords({ domain, path })) ?? { site: { domain, path }, kinds: new Map<string, SiteKind>() };
      row.kinds.set(child.childId, k);
      all.set(siteWords(row.site), row);
    }
    return [...all.values()].sort((a, b) => siteWords(a.site).localeCompare(siteWords(b.site)));
  };
  const problem = (): string | null => {
    const site = picker.chosen();
    if (!site || !kind) return null;
    for (const child of ready()) if (who.has(child.childId)) { const wrong = problemWith(edited(newestRules(child.control)!, [setSite(site, kind)])); if (wrong) return wrong; }
    return null;
  };
  const save = (site: Site, to: SiteKind | null, whose: ReadonlySet<string>, when: typeof from): Promise<boolean> => {
    const steps = ready().filter((c) => whose.has(c.childId)).flatMap((c) => siteSaves(host.call, c.control, [setSite(site, to)], when));
    return sender.start(steps);
  };
  /** A line is one site as one kind: another child may have the same site as something else, on a line of their own. */
  const lineOf = (value: string) => {
    const [one, key] = [value.slice(0, value.indexOf('|')) as SiteKind, value.slice(value.indexOf('|') + 1)];
    const row = rows().find((r) => siteWords(r.site) === key);
    return row && { key, one, site: row.site, whose: new Set([...row.kinds].filter(([, k]) => k === one).map(([childId]) => childId)) };
  };
  const line = (row: ReturnType<typeof rows>[number], one: SiteKind) => {
    const names = ready().filter((c) => row.kinds.get(c.childId) === one).map((c) => c.name);
    const key = siteWords(row.site);
    const value = one + '|' + key;
    return html`<li data-key="${key + one}"><span><b>${key}</b><small>${names.length === host.children().length ? 'Everyone' : names.join(', ')}</small></span>
      ${removing === value ? html`<span class="sure"><button type="button" class="main" data-tap="remove" data-value="${value}">Yes, remove</button><button type="button" class="quiet" data-tap="keep">Keep</button></span>`
        : html`<span class="sure"><button type="button" class="quiet" data-tap="edit" data-value="${value}" aria-label="Change ${key}">Change</button><button type="button" class="quiet" data-tap="ask-remove" data-value="${value}" aria-label="Remove ${key}">Remove</button></span>`}</li>`;
  };

  const sheet: Sheet = {
    title: () => 'Homework and other sites',
    body: () => {
      if (ready().length === 0) return well('Nobody has limits yet, so every site is open. Set limits for a child first.');
      const site = picker.chosen();
      const wrong = problem();
      const listed = rows();
      const without = host.children().filter((c) => newestRules(c.control) === null).map((c) => c.name);
      return html`<div class="ask-row"><h3>Add or change a site</h3>${picker.draw(false)}</div>
        ${site && html`${chips('kind', 'What is it?', kinds.map((k) => ({ value: k, words: kindWords[k].short })), kind)}
          ${kind && html`<p class="soft">${kindWords[kind].long}</p>`}
          <div class="ask-row" role="group" aria-label="Who for?"><h3>Who for?</h3><div class="chips">${ready().map((c) => html`<button type="button" data-tap="who" data-value="${c.childId}" aria-pressed="${String(who.has(c.childId))}">${c.name}</button>`)}</div></div>
          ${chips('from', 'Start', [{ value: 'today', words: 'Today' }, { value: 'tomorrow', words: 'Tomorrow' }], from)}
          ${wrong && html`<p class="heads-up" role="alert">${wrong}</p>`}`}
        ${without.length > 0 && html`<p class="soft">${without.join(' and ')}: no limits yet, so every site is open.</p>`}
        ${kinds.map((k) => { const these = listed.filter((r) => [...r.kinds.values()].includes(k)); return (these.length > 0 || k === 'school') && html`<section data-key="${k}"><h3>${kindWords[k].short}</h3><p class="soft">${kindWords[k].long}</p><ul class="list">${these.map((r) => line(r, k))}${k === 'school' && html`<li data-key="built-in"><span><b>Google homework pages</b><small>${alwaysHomework.join(', ')}. Built in, for everyone, always.</small></span></li>`}</ul></section>`; }).filter((x) => x !== false)}
        <p class="soft">Help sites such as Childline are always open and never noted. They need no line here.</p>`;
    },
    main: () => {
      const site = picker.chosen();
      return site ? { words: `Save, from ${from}`, off: !kind || who.size === 0 || problem() !== null } : null;
    },
    typed: (_, value) => { picker.typed(value); },
    tap: (what, value) => {
      switch (what) {
        case 'part': picker.tap(value); break;
        case 'kind': kind = value as SiteKind; break;
        case 'from': from = value as typeof from; break;
        case 'who': who = new Set(who.has(value) ? [...who].filter((w) => w !== value) : [...who, value]); break;
        case 'edit': { const line = lineOf(value); if (line) { picker = createPicker(line.key, true); [kind, who] = [line.one, line.whose]; } break; }
        case 'ask-remove': removing = value; break;
        case 'keep': removing = null; break;
        case 'remove': { const line = lineOf(value); if (line) void host.sheets.send(sheet, save(line.site, null, line.whose, 'today')); break; }
      }
    },
    press: () => save(picker.chosen()!, kind, who, from),
    stays: true,
    after: async (done) => {
      if (done) { picker = createPicker(); kind = null; removing = null; }
      await host.refresh();
    },
    sender,
  };
  return sheet;
}
