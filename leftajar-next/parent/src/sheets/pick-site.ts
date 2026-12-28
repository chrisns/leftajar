import type { Site } from '@leftajar-next/contract';
import { html, type Html } from '../html.ts';
import { siteWords } from '../say.ts';
import { chips, field } from '../sheet.ts';
import { readSite } from '../typed-site.ts';

/** Which site, and how much of it. Used to open one, to answer for one, and to change the list. */
export function createPicker(start = '', narrow = false) {
  let [typed, at] = [start, narrow ? -1 : 0];
  const read = () => readSite(typed);
  const which = (many: number): number => (at < 0 || at >= many ? many - 1 : at);
  const chosen = (): Site | null => { const r = read(); return 'problem' in r ? null : r.choices[which(r.choices.length)]!; };
  return {
    chosen,
    typed(value: string): void { typed = value; at = -1; },
    tap(value: string): void { at = Number(value); },
    draw(fixed: boolean): Html {
      const r = read();
      const site = chosen();
      return html`${!fixed && field('site', 'Address', typed, { type: 'text', mode: 'url', hint: 'bbc.co.uk/bitesize', max: 2000 })}
        ${'problem' in r ? r.problem && html`<p class="heads-up">${r.problem}</p>` : html`
          ${r.choices.length > 1 ? chips('part', 'How much of it?', r.choices.map((c, i) => ({ value: String(i), words: (c.path ? 'Only ' : 'All of ') + siteWords(c) })), String(which(r.choices.length)))
            : html`<p class="soft">${r.note ?? `All of ${siteWords(site!)}`}</p>`}`}`;
    },
  };
}
