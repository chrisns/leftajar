import { appSite, appUrl, askFirstApps, builtInSites, closest, copied, covers, destination, isHelpSite, playDay, readAddress, rulesFor, within, type Claim, type Decide, type Question, type Rules, type SiteRule, type Verdict } from '@leftajar/contract';
import { guardGraceMs } from './guard.ts';
import { opensAt, usedNow } from '@leftajar/rules';
import { asYouTube, films, filmSite, isAlone, isAtHome, isOneSite, onePage, oneSite, straightened } from './address.ts';
import { allOrders, type Claimed, type State } from './state.ts';
import type { Why } from './cover-words.ts';
import { whenAt } from './words.ts';

export type Judged = Omit<Verdict, 'shut'> & { shut: Why | null; /** Asked with this. null when nobody was asked. */ question: Question | null; claim: Claimed | null; /** The deadline is this app's own minutes, and not the hours or the fun. */ ownLimit?: boolean };
export type Judge = {
  /** null: nobody has saved any. Nothing is stopped, counted or shown. */
  rules: Rules | null;
  /** There are some and they cannot be used, or a grown-up must join this laptop first. Fun is shut by the lists alone. */
  broken: boolean;
  sites: readonly SiteRule[];
  /** Can a one-time code be typed here? */
  codes: boolean;
  /** pressed: may what the child said with a button count here? See judgeTab() in look.ts. */
  of: (url: string, pressed?: boolean) => Judged;
  /** An Android app. */
  app: (app: string) => Judged;
  /** When a shut page opens by itself, in words. null: it does not, or we cannot say. */
  opens: (judged: Judged) => string | null;
  /** A parent opened it as homework these last days, so it may hold a child's work, whatever the list calls it. */
  heldWork: (url: string) => boolean;
};

/** Kindest first. Between two readings of one address the last wins. */
const strictness = (v: Judged): number => ['help', 'ours', 'school', 'neutral', 'either', 'play', 'just-play', 'ask', 'closed'].indexOf(v.site) + (v.shut ? 100 : 0);

/** A play page is claimed alone. What was said of another page does not speak for it, and is not kept alive by it. */
const speaksFor = (claim: Claimed, site: Verdict['site']): boolean => (site === 'play' ? claim.page !== null && !isOneSite(claim.page.key) : true);

/** Everything about one moment. Make a new one at each look. */
export function judgeAt(state: State, now: number, decide: Decide): Judge {
  const { data } = state;
  const at = new Date(now).toISOString();
  const zone = data.rules[0]?.timeZone;
  const rules = zone ? rulesFor(data.rules, playDay(at, zone)) : null;
  const used = zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null;
  const sites = rules?.sites ?? state.salvaged;
  const unjoined = data.unjoined && !rules && !state.broken;
  const orders = allOrders(data);
  const running = data.claims.filter((c) => c.claim.finishedAt === null);

  function claimOn(url: string): Claimed | null {
    if (readAddress(url).kind !== 'web') return null;
    const key = onePage(url);
    return running.find((c) => c.page?.key === key) ?? running.find((c) => c.page?.key === oneSite(url)) ?? running.find((c) => c.page === null) ?? null;
  }
  /** What home may not be told of, the rules here must still know: this claim is for one page. */
  const asked = ({ claim, page }: Claimed): Claim => (page && !claim.page && !isOneSite(page.key) ? { ...claim, page: { url: page.url, title: '' } } : claim);
  const without = (site: Verdict['site'], shut: Why | null): Judged =>
    ({ site, shut, uses: null, deadline: null, buttons: [], funLeft: 0, trustLeft: 0, askAgainAt: null, question: null, claim: null });

  function one(url: string, pressed: boolean): Judged {
    const claim = pressed ? claimOn(url) : null;
    const question: Question = { rules: rules && url === films ? { ...rules, sites: [...rules.sites, filmSite] } : rules, now: at, url, orders, used, claim: claim && asked(claim) };
    const verdict = decide(question);
    return { ...verdict, buttons: !pressed || (verdict.site === 'play' && !isAlone(url)) ? [] : verdict.buttons, question, claim: claim && speaksFor(claim, verdict.site) ? claim : null };
  }
  /**
   * A translator or an archive shows another site under its own name. Where that site is on the list as fun or closed, so is the copy.
   * It can only make the answer stricter: a copy of homework is not homework, since anybody can write such an address.
   */
  const listed = (url: string): string[] => copied(url).filter((u) => {
    const kind = closest([...builtInSites, ...sites], u)?.kind;
    return kind !== undefined && kind !== 'school' && kind !== 'neutral';
  });
  /** The guard app has gone, so nobody sees what is open in Android. Fun waits for it, and homework and a page on no list do not. */
  const unguarded = rules !== null && data.guardKey !== null && data.guardAway >= guardGraceMs;
  const guarded = (judged: Judged): Judged => (unguarded && judged.shut === null && (judged.site === 'play' || judged.site === 'just-play' || judged.uses === 'fun') && judged.uses !== 'school'
    ? { ...judged, shut: 'guard', uses: null, deadline: null, buttons: [] } : judged);
  function oneApp(app: string): Judged {
    const rule = rules!.apps?.find((a) => a.app === app);
    const kind = rule?.kind ?? (askFirstApps.includes(app) ? 'ask' : null);
    const url = appUrl(app);
    const question: Question = { rules: { ...rules!, sites: [...rules!.sites, ...(kind ? [{ ...appSite(app), kind }] : [])] }, now: at, url, orders, used, claim: null };
    const verdict: Judged = { ...decide(question), buttons: [], question, claim: null };
    // A parent who opens it for a while means it, whatever its own minutes.
    const opened = orders.some(({ what }) => what.kind === 'open-site' && covers(what.site, url) && within(what, at));
    if (verdict.shut || !rule || rule.minutes === null || opened) return verdict;
    const left = rule.minutes * 60 - (data.appUse.find((u) => u.app === app && u.day === playDay(at, rules!.timeZone))?.seconds ?? 0);
    if (left <= 0) return { ...verdict, shut: 'app-used', uses: null, deadline: null };
    const ends = now + left * 1000;
    return verdict.deadline !== null && Date.parse(verdict.deadline) <= ends ? verdict : { ...verdict, deadline: new Date(ends).toISOString(), ownLimit: true };
  }
  return {
    app(app) {
      if (unjoined) return without('ask', 'not-joined');
      if (!rules && !state.broken) return without('neutral', null);
      try { if (state.broken) throw new Error('The saved rules cannot be read'); return oneApp(app); } catch (error) {
        data.trouble = 'The rules could not be used for an app: ' + (error instanceof Error ? error.message : String(error)).replace(/[a-z-]+:\/\/\S+/gi, '(address)').slice(0, 200);
        return without('ask', 'fault');
      }
    },
    rules, broken: state.broken || unjoined, sites, codes: rules !== null && !!data.codes?.secret,
    heldWork: (url) => data.work.some((site) => covers(site, url)),
    opens({ shut, question }) {
      // Tomorrow never comes for a site that is closed.
      if (!shut || !question || shut === 'closed' || shut === 'ask' || shut === 'guard' || shut === 'app-used') return null;
      // Without the button: it ends by itself long before the page opens again.
      const then = opensAt({ ...question, claim: null }, data.rules);
      return then && whenAt(then, at, question.rules?.timeZone ?? 'Europe/London');
    },
    of(address, pressed = true) {
      const url = asYouTube(destination(address));
      // First, whatever the rules say and whether or not they work.
      if (readAddress(url).kind === 'system') return without('ours', null);
      if (isHelpSite(url)) return without('help', null);
      // The family's own list has not come yet, so only what is built in is open. No fault of anybody's.
      if (unjoined && !isAtHome([], url)) return without('ask', 'not-joined');
      if (!rules && !state.broken) return without(closest(builtInSites, url)?.kind ?? 'neutral', null);
      try {
        if (state.broken) throw new Error('The saved rules cannot be read');
        const other = straightened(url);
        // A button is for the page itself, never for a copy of it.
        return [one(url, pressed), ...(other === null ? [] : [one(other, pressed)]), ...listed(url).map((u) => one(u, false))].map(guarded).reduce((a, b) => (strictness(b) > strictness(a) ? b : a));
      } catch (error) {
        data.trouble = 'The rules could not be used: ' + (error instanceof Error ? error.message : String(error)).replace(/[a-z-]+:\/\/\S+/gi, '(address)').slice(0, 200);
        // What a parent opened as homework is on no list, and must not be shut by a fault of ours.
        const opened = orders.flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
        return isAtHome([...sites, ...opened], url) ? without('neutral', null) : without('ask', 'fault');
      }
    },
  };
}

/** Is the button on this page the one that says "I still need this page"? */
export const stillAt = ({ site, question }: Judged): boolean => site === 'either' && question?.rules?.unlistedAfter !== undefined;
