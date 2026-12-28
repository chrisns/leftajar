import type { Label, LabelName } from '#contract';
import { childOf, isChild, me, type App } from './app.ts';

/** The same facts, said to a parent or to the child. */
export const words = (app: App) => (isChild(app) ? {
  unsaid: 'Nobody has said what this was for.', homework: 'For school', personal: 'Just for me', notSure: 'I do not know', noticed: 'The computer noticed',
  noticedNote: 'It is only guessing. A person decides.',
} : {
  unsaid: 'Nobody has said.', homework: 'Homework', personal: 'Personal', notSure: 'Not sure', noticed: 'Software guess', noticedNote: 'Worked out from page names, times and any words read from the pictures. You decide.',
});

export function saidBy(app: App, childId: string, label: Label): string {
  const quoted = label.setBy.who === 'child' && label.setBy.words ? ': “' + label.setBy.words + '”' : '';
  const kinds: Record<LabelName, string> = isChild(app)
    ? (label.setBy.who === 'child' ? { homework: 'for school', personal: 'just for me', 'not-sure': 'I do not know' } : { homework: 'it was for school', personal: 'it was just for you', 'not-sure': 'not sure' })
    : { homework: 'homework', personal: 'personal', 'not-sure': 'not sure' };
  const who = label.setBy.who === 'child' ? (isChild(app) ? 'You' : childOf(app, childId).name) : label.setBy.name === me(app) ? 'You' : label.setBy.name;
  return who + ' said ' + kinds[label.label] + quoted;
}
