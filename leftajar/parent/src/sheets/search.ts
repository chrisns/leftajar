import type { SearchResult } from '@leftajar/contract';
import { html } from '../html.ts';
import { senderFor, type Host } from '../host.ts';
import { field, well, type Sheet } from '../sheet.ts';
import { longDate } from '../times.ts';
import { count } from '../words.ts';

const where = { 'page-name': 'Name of a page', message: 'A message', picture: 'Read from a picture' };

/** Through the words of every day still kept. The child is told, and the parent reads that before pressing. */
export function searchSheet(host: Host, childId: string): Sheet {
  const sender = senderFor(host, (e) => (e.code === 'not-found' ? 'Messages are not turned on for this child.' : e.code === 'bad-request' ? 'Type a word to look for.' : e.code === 'conflict' ? e.message + '.' : null));
  let words = '';
  let shown: { words: string; result: SearchResult } | null = null;
  return {
    title: () => `Search ${host.child(childId).name}'s days`,
    body: () => html`${field('words', 'Look for', words, { hint: 'volcano', mode: 'search' })}
      <p class="heads-up">${host.child(childId).name} will see that you looked, and for what.</p>
      ${shown && html`<section class="found"><h3>${shown.result.found.length === 0 ? `“${shown.words}” was not found` : `“${shown.words}”`}</h3>
        ${shown.result.notRead > 0 && html`<p class="not-read">${count(shown.result.notRead, 'picture')} not read, so it may still be there.</p>`}
        <ul class="list">${shown.result.found.map((f) => html`<li><span>${f.line}<small>${where[f.foundIn]}, ${longDate(f.localDate)}</small></span></li>`)}</ul>
        ${shown.result.more && well('There are more than these. Add a word to find fewer.')}</section>`}`,
    main: () => ({ words: 'Search', off: words.trim() === '' }),
    typed: (_, value) => { words = value; },
    press() {
      const asked = words.trim();
      return sender.start([async () => { shown = { words: asked, result: await host.call('search', { childId, words: asked }) }; }]);
    },
    stays: true,
    after: () => host.refresh(),
    sender,
  };
}
