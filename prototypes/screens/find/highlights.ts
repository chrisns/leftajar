import { messageKey, pageKey, type Highlight, type StoredEvent } from '#contract';
import { inOrder } from './messages.ts';
import { listedWords, namesHelp } from './text.ts';

/** Names and sites seen on earlier days, from the store. Null means we do not know, so nothing is called new. */
export type SeenBefore = { names: ReadonlySet<string>; sites: ReadonlySet<string> } | null;

/**
 * Marks to draw beside a message or picture, each once, where it was first seen. Words are looked for only in messages
 * copied from the page. Words read from pictures are never marked: essays and games are full of listed words.
 */
export function findHighlights(events: readonly StoredEvent[], list: readonly string[], before: SeenBefore): Highlight[] {
  const out: Highlight[] = [];
  const done = new Set<string>();
  const once = (...parts: string[]): boolean => {
    const key = JSON.stringify(parts);
    if (done.has(key)) return false;
    done.add(key);
    return true;
  };
  for (const event of inOrder(events)) for (const { windowId, shown } of event.windows) {
    if (!shown) continue;
    const where = { eventId: event.id, windowId };
    for (const message of shown.text ? [shown.text.comments, shown.text.chat].flatMap((c) => (c.state === 'read' ? c.messages : [])) : []) {
      if (once('message', pageKey(shown.page), messageKey(message))) {
        for (const word of listedWords(message.text, list)) out.push({ ...where, because: { kind: 'listed-word', word, message } });
      }
      const name = message.author?.trim();
      if (before && name && !before.names.has(name) && once('name', name)) out.push({ ...where, because: { kind: 'new-name', name } });
    }
    const site = new URL(shown.page.url).hostname;
    if (before && !before.sites.has(site) && !namesHelp(site) && once('site', site)) out.push({ ...where, because: { kind: 'new-site', site } });
  }
  return out;
}
