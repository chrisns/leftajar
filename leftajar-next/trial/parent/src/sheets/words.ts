import type { FamilyWords } from '@leftajar/contract';
import { suggestedWords } from '@leftajar/find';
import { html, type Html } from '../html.ts';
import { isConflict, senderFor, type Host } from '../host.ts';
import { chips, field, well, type Sheet } from '../sheet.ts';

/** The family's two lists. A listed word is pointed out inside a message. It never moves one up, and never sends anything. */
export function wordsSheet(host: Host, held: () => FamilyWords | null): Sheet {
  const sender = senderFor(host);
  let typed = '';
  let which: keyof FamilyWords = 'marked';
  const now = (): FamilyWords => held() ?? { marked: [], topics: [] };
  /** Kept as a change, not as a whole list, so that what the other parent adds meanwhile is not undone. */
  type Change = (words: FamilyWords) => FamilyWords;
  const save = (change: Change): Promise<boolean> => sender.start([async () => {
    for (let tries = 1; ; tries += 1) {
      const basedOn = now();
      try { return await host.call('saveWords', { ...change(basedOn), basedOn }); } catch (error) {
        if (!isConflict(error) || tries === 3) throw error;
        await host.refresh();
      }
    }
  }]);
  const list = (key: keyof FamilyWords, title: string, why: string): Html => html`<section data-key="${key}"><h3>${title}</h3><p class="soft">${why}</p>
    <ul class="list">${now()[key].map((w) => html`<li data-key="${w}"><span>${w}</span><button type="button" class="quiet" data-tap="${key}" data-value="${w}" aria-label="Remove ${w}">Remove</button></li>`)}</ul></section>`;
  const sheet: Sheet = {
    title: () => 'Words to point out',
    // Not "none": a list saved now would take the place of the one that was not read.
    body: () => (held() === null ? well('The list could not be read just now, so it cannot be changed. Close this and try again in a minute.') : html`${chips('which', 'Add to', [{ value: 'marked', words: 'Unkind words' }, { value: 'topics', words: 'School topics' }], which)}
      ${field('word', which === 'marked' ? 'A word, or a few' : 'What school is teaching now', typed, { hint: which === 'marked' ? 'go away' : 'volcanoes' })}
      ${list('marked', 'Unkind words', 'Pointed out in messages. Most unkindness uses ordinary words, so read the messages too. The children can see this list.')}
      ${now().marked.length === 0 && html`<button type="button" class="quiet wide" data-tap="start">Start with our list of ${suggestedWords.length}</button>`}
      ${list('topics', 'School topics', 'From the note school sends home. They help to guess what was homework.')}`),
    main: () => (held() === null ? null : { words: 'Add', off: typed.trim() === '' || now()[which].includes(typed.trim()) }),
    typed: (_, value) => { typed = value; },
    tap: (what, value) => {
      if (what === 'which') which = value as keyof FamilyWords;
      else if (what === 'start') void host.sheets.send(sheet, save((words) => ({ ...words, marked: [...new Set([...suggestedWords, ...words.marked])] })));
      else { const key = what as keyof FamilyWords; void host.sheets.send(sheet, save((words) => ({ ...words, [key]: words[key].filter((w) => w !== value) }))); }
    },
    press() { const [key, word] = [which, typed.trim()]; return save((words) => ({ ...words, [key]: [...new Set([...words[key], word])] })); },
    stays: true,
    after: async (done) => { if (done) typed = ''; await host.refresh(); },
    sender,
  };
  return sheet;
}
