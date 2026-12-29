import { addDays, RulesDraft, rulesFor, type Call, type ChildControl, type SiteKind } from '@leftajar/contract';
import { newestRules, waitingRules } from './host.ts';
import type { Step } from './sender.ts';

/** One change to the rules. Kept as a change, not as a whole copy, so that the other parent's save meanwhile is not undone. */
export type Edit = (draft: RulesDraft) => void;
export const edited = (rules: RulesDraft, edits: Iterable<Edit>): RulesDraft => {
  const draft = structuredClone(RulesDraft.parse(rules));
  for (const edit of edits) edit(draft);
  return draft;
};

/**
 * The save one change to the sites needs. The newest rules always win, so a change for today, made while others wait for
 * tomorrow, sends both: today's rules with it, and tomorrow's with it. In one call, so that tomorrow's cannot be lost half way.
 */
export function siteSaves(call: Call, control: ChildControl, edits: readonly Edit[], from: 'today' | 'tomorrow'): Step[] {
  const { childId, day } = control;
  const basedOn = newestRules(control)?.version ?? 0;
  const save = (rules: RulesDraft, when: 'today' | 'tomorrow', next?: RulesDraft): Step => () =>
    call('saveRules', { childId, basedOn, from: when, draft: edited(rules, edits), ...(next && { tomorrow: edited(next, edits) }) });
  const [today, waiting] = [rulesFor(control.rules, day), waitingRules(control)];
  if (!today && !waiting) throw new Error('Nothing is saved yet, so there is no list to change');
  if (!waiting) return [save(today!, from)];
  // With none in force today everything is open already, and a save for today would start tomorrow's limits early.
  return from === 'today' && today ? [save(today, 'today', waiting)] : [save(waiting, 'tomorrow')];
}

export const setSite = (site: { domain: string; path: string | null }, kind: SiteKind | null): Edit => (draft) => {
  draft.sites = draft.sites.filter((s) => s.domain !== site.domain || s.path !== site.path);
  if (kind) draft.sites.push({ domain: site.domain, path: site.path, kind });
};

/**
 * Fun from the first save, so that "For school" does not open the games we know of all evening. The limits sheet names them
 * before they are saved. "play": one YouTube video at a time may still be claimed for school. It covers youtube-nocookie.com
 * too, which must not get a line of its own: that line would keep it open when a parent shuts YouTube.
 */
const firstSites: RulesDraft['sites'] = [
  { domain: 'luna.amazon.co.uk', path: null, kind: 'just-play' }, { domain: 'luna.amazon.com', path: null, kind: 'just-play' },
  { domain: 'amazon.co.uk', path: '/luna', kind: 'just-play' }, { domain: 'amazon.com', path: '/luna', kind: 'just-play' },
  { domain: 'playluna.tv', path: null, kind: 'just-play' }, { domain: 'youtube.com', path: null, kind: 'play' },
];
/** Where a family starts. Placeholders, shown to a parent and never saved without them. */
export const firstRules = (timeZone: string, day: string): RulesDraft => {
  const plan = (funMinutes: number, funOpens: string) => ({ funMinutes, funOpens, laptopOpens: null });
  return {
    timeZone, sites: structuredClone(firstSites), unlisted: 'either',
    // No term dates: past knownUntil, Monday to Friday are school days, and holidays are still taken off. So it
    // is yesterday, or limits that start today would call a school day a holiday.
    calendar: { terms: [], daysOff: [], knownUntil: addDays(day, -1), chosen: [] },
    days: { school: plan(60, '15:30'), weekend: plan(120, '08:00'), holiday: plan(120, '08:00') },
    nights: { beforeSchool: { funCloses: '19:00', laptopCloses: null }, other: { funCloses: '20:00', laptopCloses: null } },
    trustMinutes: 45, unlistedAfter: 'uses-fun', schoolPastTrust: 'stays-free', mayTakeMinutes: false, warnAt: [10, 3],
  };
};
