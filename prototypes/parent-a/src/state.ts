import { bestMatch, localNow, planFor, type Category, type Grant, type Policy, type SiteMatch } from '@prototype/contract';
import { addDays, instantAt, iso, minute } from './time.ts';

/**
 * What the page must work out for itself, because Overview does not say it.
 * The laptop's engine is what counts; the tests hold this to the shared engine cases.
 */
export function categoryOf(policy: Policy, url: string, now: number): Category {
  const live = policy.grants.filter((g) => g.kind === 'site' && Date.parse(g.from) <= now && now < Date.parse(g.until));
  const grant = bestMatch(live.filter((g) => g.kind === 'site'), url);
  return grant?.category ?? bestMatch(policy.rules, url)?.category ?? policy.defaultCategory;
}

type Span = { from: number; until: number };

function spans(policy: Policy, now: number, kind: 'leisureWindows' | 'homeworkWindows'): Span[] {
  const day = localNow(iso(now), policy.timeZone);
  const windows = planFor(policy, day)[kind].map((w) => ({
    from: instantAt(day.localDate, w.from, policy.timeZone), until: instantAt(day.localDate, w.to, policy.timeZone),
  }));
  const extra = kind === 'leisureWindows'
    ? policy.grants.flatMap((g) => (g.kind === 'hours' ? [{ from: Date.parse(g.from), until: Date.parse(g.until) }] : []))
    : [];
  return [...windows, ...extra];
}

/** When the hours now open will close, joining windows that touch. null if closed now. */
function closesAt(all: Span[], now: number): number | null {
  let end = now;
  for (let grew = true; grew;) {
    const further = Math.max(end, ...all.filter((s) => s.from <= end && end < s.until).map((s) => s.until));
    grew = further > end;
    end = further;
  }
  return end > now ? end : null;
}

export type Hours = { closes: number | null; opens: number | null };
export function hoursOf(policy: Policy, now: number, kind: 'leisureWindows' | 'homeworkWindows'): Hours {
  const all = spans(policy, now, kind);
  const later = all.map((s) => s.from).filter((from) => from > now);
  return { closes: closesAt(all, now), opens: later.length > 0 ? Math.min(...later) : null };
}

export const endOfDay = (policy: Policy, now: number): number =>
  instantAt(addDays(localNow(iso(now), policy.timeZone).localDate, 1), '00:00', policy.timeZone);

/** "15 more minutes" that can really be used: opens the hours too when they would close first. */
export function timeGrants(policy: Policy, now: number, minutes: number, newId: () => string): { grants: Grant[]; extendsTo: number | null } {
  const issuedAt = iso(now);
  const until = Math.min(now + minutes * minute, endOfDay(policy, now));
  const { closes } = hoursOf(policy, now, 'leisureWindows');
  const time: Grant = { id: newId(), issuedAt, kind: 'time', localDate: localNow(issuedAt, policy.timeZone).localDate, minutes };
  if (closes !== null && closes >= until) return { grants: [time], extendsTo: null };
  return { grants: [{ id: newId(), issuedAt, kind: 'hours', from: issuedAt, until: iso(until) }, time], extendsTo: until };
}

export type SiteAnswer = { match: SiteMatch; as: 'homework' | 'leisure'; until: number | 'always' };
/** Why a yes would still leave the page stopped, in words. null if it opens. */
export function stillStopped(policy: Policy, now: number, leftSeconds: number, as: SiteAnswer['as']): string | null {
  const hours = hoursOf(policy, now, as === 'homework' ? 'homeworkWindows' : 'leisureWindows');
  if (hours.closes === null) return `It is outside ${as === 'homework' ? 'homework' : 'play'} hours, so this stays stopped for now.`;
  if (as === 'leisure' && leftSeconds <= 0) return 'There is no play time left, so this stays stopped until you give some.';
  return null;
}
