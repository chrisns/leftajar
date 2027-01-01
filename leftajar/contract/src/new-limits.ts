import type { RulesDraft } from './rules.ts';

/**
 * Limits that came after 0.2.2. A laptop drops a field it has never heard of and says that it took the rules, so a parent would believe in a
 * limit that nobody keeps. So each laptop says which of these it knows, home holds back any rules that use one it does not, and the parent is
 * told. It goes on with the last ones it does know.
 *
 * Not by the laptop's version: an undo sends older code out under a higher number.
 *
 * Add a line with every new field or choice in RulesDraft. contract/test/wire.test.ts fails until you do. It cannot see an old field that has
 * come to mean something else: give that a new name. Never change an id or take a line away.
 */
export type NewLimit = {
  id: string;
  /** For a parent, after "it must update first, to know about ". */
  words: string;
  uses: (rules: RulesDraft) => boolean;
};
export const newLimits: NewLimit[] = [
  { id: 'apps', words: 'Android apps', uses: (rules) => rules.apps !== undefined },
];

/** What this version says it knows. */
export const limitsKnown = (): string[] => newLimits.map((l) => l.id);
/** knows: what the laptop said. Nothing at all from 0.2.2 or before. */
export const notKnown = (rules: RulesDraft, knows: readonly string[] = []): NewLimit[] => newLimits.filter((l) => !knows.includes(l.id) && l.uses(rules));
