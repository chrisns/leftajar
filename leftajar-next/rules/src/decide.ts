import { builtInSites, closest, isHelpSite, mayPicture, readAddress, type Decide, type Verdict } from '@leftajar-next/contract';
import { buttonsFor, caseFor, type State } from './case.ts';
import { iso } from './moments.ts';

const untouched = (site: Verdict['site']): Verdict =>
  ({ site, shut: null, uses: null, deadline: null, buttons: [], funLeft: 0, trustLeft: 0, askAgainAt: null });

/**
 * funLeft and trustLeft are seconds. On Chrome's own pages, on help sites and with no rules they are 0 and mean nothing:
 * do not show them. Ask about any other page instead.
 */
export const decide: Decide = (question) => {
  const { url } = question;
  if (readAddress(url).kind === 'system') return untouched('ours');
  if (isHelpSite(url)) return untouched('help');
  const known = caseFor(question);
  if (!known) return untouched(closest(builtInSites, url)?.kind ?? 'neutral');

  const { house, now, said } = known;
  const state = house.at(now, question.used, said);
  const { funLeft, trustLeft } = state.pot;
  const stop = state.homework ? null : house.nextStop(now, question.used, said);
  const runsOut = state.spends === 'fun' ? funLeft : state.spends === 'trust' ? trustLeft : Infinity;
  return {
    site: state.kind, shut: state.shut, uses: usesOf(url, state),
    deadline: stop && iso(stop.at),
    // On a shut page, only a button that would open it.
    buttons: buttonsFor(state.kind).filter((button) => !state.shut || house.at(now, question.used, button).shut === null),
    funLeft, trustLeft,
    askAgainAt: iso(Math.min(house.edges(now)[0]!, now + runsOut * 1000)),
  };
};

/** Such a page may be open and still count for nothing, or the count would say where the child had been. */
function usesOf(url: string, { shut, spends, kind }: State): Verdict['uses'] {
  if (shut || kind === 'neutral' || !mayPicture(url, [])) return null;
  return spends === 'free' ? 'school' : spends;
}
