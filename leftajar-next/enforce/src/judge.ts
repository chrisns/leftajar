import { builtInSites, closest, isHelpSite, playDay, readAddress, rulesFor, type Decide, type Question, type Rules, type SiteRule, type Verdict } from '@leftajar-next/contract';
import { usedNow } from '@leftajar-next/rules';
import { isAtHome, onePage, straightened } from './address.ts';
import type { Claimed, State } from './state.ts';
import type { Why } from './cover-words.ts';

export type Judged = Omit<Verdict, 'shut'> & { shut: Why | null; /** Asked with this. null when nobody was asked. */ question: Question | null; claim: Claimed | null };
export type Judge = {
  /** null: nobody has saved any. Nothing is stopped, counted or shown. */
  rules: Rules | null;
  /** There are some and they cannot be used. */
  broken: boolean;
  sites: readonly SiteRule[];
  of: (url: string) => Judged;
};

/** Kindest first. Between two readings of one address the last wins. */
const strictness = (v: Judged): number => ['help', 'ours', 'school', 'neutral', 'either', 'play', 'just-play', 'ask', 'closed'].indexOf(v.site) + (v.shut ? 100 : 0);

/** Everything about one moment. Make a new one at each look. */
export function judgeAt(state: State, now: number, decide: Decide): Judge {
  const { data } = state;
  const at = new Date(now).toISOString();
  const zone = data.rules[0]?.timeZone;
  const rules = zone ? rulesFor(data.rules, playDay(at, zone)) : null;
  const used = zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null;
  const sites = rules?.sites ?? state.salvaged;
  const running = data.claims.filter((c) => c.claim.finishedAt === null);

  function claimOn(url: string): Claimed | null {
    if (readAddress(url).kind !== 'web') return null;
    const key = onePage(url);
    return running.find((c) => c.page?.key === key) ?? running.find((c) => c.page === null) ?? null;
  }
  const without = (site: Verdict['site'], shut: Why | null): Judged =>
    ({ site, shut, uses: null, deadline: null, buttons: [], funLeft: 0, trustLeft: 0, askAgainAt: null, question: null, claim: null });

  function one(url: string): Judged {
    const claim = claimOn(url);
    const question: Question = { rules, now: at, url, orders: data.orders, used, claim: claim?.claim ?? null };
    return { ...decide(question), question, claim };
  }
  return {
    rules, broken: state.broken, sites,
    of(url) {
      // First, whatever the rules say and whether or not they work.
      if (readAddress(url).kind === 'system') return without('ours', null);
      if (isHelpSite(url)) return without('help', null);
      if (!rules && !state.broken) return without(closest(builtInSites, url)?.kind ?? 'neutral', null);
      try {
        if (state.broken) throw new Error('The saved rules cannot be read');
        const other = straightened(url);
        return [one(url), ...(other === null ? [] : [one(other)])].reduce((a, b) => (strictness(b) > strictness(a) ? b : a));
      } catch (error) {
        data.trouble = 'The rules could not be used: ' + (error instanceof Error ? error.message : String(error)).replace(/[a-z-]+:\/\/\S+/gi, '(address)').slice(0, 200);
        return isAtHome(sites, url) ? without('neutral', null) : without('ask', 'fault');
      }
    },
  };
}
