import { addUp, builtInSites, closest, costOf, type Answer, type DayNotes, type DayView, type RulesDraft, type SiteRule } from '@leftajar/contract';
import type { Span } from './judge.ts';
import { siteOf, stopsOf } from './strips.ts';

const minute = 60_000;
const iso = (ms: number): string => new Date(ms).toISOString();

/** Time that a parent may give back: one unbroken stretch of one site. site is null for all counted minutes with no picture to go by, together. */
export type GiveRow = { site: string | null; spans: Span[]; /** Counted, for fun time or free. */ seconds: number; /** Of fun time, if a parent gives this row back now and nothing else. */ returns: number };
type Known = Pick<DayNotes, 'answers' | 'counted'>;

/**
 * Every counted minute that was not on the homework list is in just one row, so a missing picture hides no time. The words on a page are
 * never looked at: it would be a guess about homework, and a title is the page's own to choose. Not drawn yet.
 */
export function giveRows(day: Pick<DayView, 'laptops'>, notes: Known, rules: RulesDraft): GiveRow[] {
  // A minute after a press costs nothing and still shows. The homework list has no button, so it is never one of these.
  const counted = notes.counted.filter((m) => m.as !== 'school' || m.claimId !== null);
  const sites = new Map(day.laptops.map((laptop) => [laptop.deviceId, sitesByMinute(laptop, rules)]));
  const rows: GiveRow[] = [];
  const other: GiveRow = { site: null, spans: [], seconds: 0, returns: 0 };
  for (const deviceId of new Set(counted.map((m) => m.deviceId))) {
    const here = new Map<number, number>();
    for (const m of counted) if (m.deviceId === deviceId) here.set(Date.parse(m.at), (here.get(Date.parse(m.at)) ?? 0) + m.seconds);
    let last: { site: string | null; to: number; row: GiveRow } | undefined;
    for (const [at, seconds] of [...here].sort(([a], [b]) => a - b)) {
      const site = sites.get(deviceId)?.get(at) ?? null;
      const joins = last?.site === site && last.to === at;
      const row = joins ? last!.row : site === null ? other : { site, spans: [], seconds: 0, returns: 0 };
      if (joins) row.spans.at(-1)!.to = iso(at + minute);
      else row.spans.push({ deviceId, from: iso(at), to: iso(at + minute) });
      if (!joins && site !== null) rows.push(row);
      row.seconds += seconds;
      last = { site, to: at + minute, row };
    }
  }
  if (other.spans.length > 0) rows.push(other);
  return rows.map((row) => ({ ...row, returns: returnsOf(row.spans, notes, rules) }))
    .sort((a, b) => Number(a.site === null) - Number(b.site === null) || (a.spans[0]!.from < b.spans[0]!.from ? -1 : 1));
}

/** The site in front in each minute's picture. A homework page there was not what cost the time, so it names nothing. */
function sitesByMinute(laptop: DayView['laptops'][number], rules: RulesDraft): Map<number, string> {
  return new Map(stopsOf(laptop).flatMap((stop): [number, string][] => {
    if (stop.kind !== 'minute' || !stop.main.source.front || stop.minute.otherAppInFront) return [];
    const { url } = stop.main.page;
    const kind = closest<SiteRule>([...builtInSites, ...rules.sites], url)?.kind;
    const site = siteOf(url);
    return site === '' || kind === 'school' || kind === 'neutral' ? [] : [[Math.floor(stop.from / minute) * minute, site]];
  }));
}

/** By the same sum as everything else, with this as one more answer. What has been given back already returns nothing. */
function returnsOf(spans: readonly Span[], { answers, counted }: Known, rules: RulesDraft): number {
  const latest = Math.max(0, ...answers.map((a) => Date.parse(a.at)));
  const mine = spans.map((span, i): Answer => ({ ...span, id: 'not-sent-yet-' + i, childId: 'not-sent-yet', says: 'school', by: 'not-sent-yet', at: iso(latest) }));
  const cost = (given: readonly Answer[]): number => addUp(counted, rules.timeZone, given).reduce((sum, used) => sum + costOf(rules, used), 0);
  return cost(answers) - cost([...answers, ...mine]);
}
