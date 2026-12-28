import type { ActivitySpan, BlockedVisit, DayView } from '@prototype/contract';
import { hostName, pageName } from './site.ts';
import { minute } from './time.ts';

export type PageUse = { url: string; name: string; title: string; seconds: number };
export type FeedItem =
  | { kind: 'use'; id: string; childId: string; from: number; until: number; seconds: number; category: ActivitySpan['category']; pages: PageUse[] }
  | { kind: 'stopped'; id: string; childId: string; from: number; until: number; times: number; url: string; title: string; reason: BlockedVisit['reason'] };

const longestGap = 5 * minute;

/** Joins neighbouring visits of one kind, so an hour of homework is one line and not forty. Newest first. */
export function feedOf(day: DayView): FeedItem[] {
  const items: FeedItem[] = [];
  const visits = [
    ...day.spans.map((span) => ({ at: Date.parse(span.startedAt), span, blocked: null })),
    ...day.blocked.map((blocked) => ({ at: Date.parse(blocked.at), span: null, blocked })),
  ].sort((a, b) => a.at - b.at);

  for (const { at, span, blocked } of visits) {
    if (span) {
      const until = Date.parse(span.endedAt);
      const last = items.findLast((i) => i.kind === 'use');
      if (last?.kind === 'use' && last.category === span.category && at - last.until <= longestGap) {
        last.until = Math.max(last.until, until);
        last.seconds += span.activeSeconds;
        addPage(last.pages, span);
      } else {
        const item: FeedItem = { kind: 'use', id: span.id, childId: day.childId, from: at, until, seconds: span.activeSeconds, category: span.category, pages: [] };
        addPage(item.pages, span);
        items.push(item);
      }
    } else if (blocked) {
      const same = items.findLast((i) => i.kind === 'stopped');
      if (same?.kind === 'stopped' && same.reason === blocked.reason && hostName(same.url) === hostName(blocked.tab.url) && at - same.until <= longestGap) {
        same.until = at;
        same.times += 1;
      } else {
        items.push({ kind: 'stopped', id: blocked.id, childId: day.childId, from: at, until: at, times: 1, url: blocked.tab.url, title: blocked.tab.title, reason: blocked.reason });
      }
    }
  }
  for (const item of items) if (item.kind === 'use') item.pages.sort((a, b) => b.seconds - a.seconds);
  return newestFirst(items);
}

export const newestFirst = (items: FeedItem[]): FeedItem[] => items.toSorted((a, b) => b.from - a.from);

function addPage(pages: PageUse[], span: ActivitySpan): void {
  const known = pages.find((p) => p.url === span.tab.url && p.title === span.tab.title);
  if (known) known.seconds += span.activeSeconds;
  else pages.push({ url: span.tab.url, name: pageName(span.tab.url), title: span.tab.title, seconds: span.activeSeconds });
}
