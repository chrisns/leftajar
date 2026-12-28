import { ActivitySpan, localNow, OpenCategory, type BlockReason, type Policy, type Verdict } from '@prototype/contract';
import { newId, unlisted, type Context } from './context.ts';
import { describe, type Seen, type OpenTab } from './tabs.ts';
import type { Counting } from './store.ts';

export const tickMinutes = 0.5;
/** A longer gap than this means the laptop slept, so only this much is counted. Two ticks, to forgive a late alarm. */
const longestGapMs = 60_000;
/** Spans are cut this often so a parent sees a long session while it is still going on. */
const longestSpanMs = 5 * 60_000;
/** A page that has had a name for less than this is still the same visit when the name changes. */
const settledNameMs = 10_000;

/** Which tab the coming seconds belong to. One second is only ever counted once. */
export function pickCounted(seen: Seen, judge: (url: string) => Verdict): { tab: OpenTab; verdict: Verdict } | null {
  if (seen.state === 'locked') return null;
  const judged = (tab: OpenTab) => ({ tab, verdict: judge(tab.url) });
  // Muted counts as playing: otherwise a silent game beside the homework would be free.
  const front = seen.inFront && (seen.state === 'active' || seen.inFront.audible) ? judged(seen.inFront) : null;
  if (front?.verdict.charged) return front;
  const playing = seen.tabs.filter((t) => t.audible).map(judged).find((t) => t.verdict.charged);
  return playing ?? (front?.verdict.outcome === 'allow' ? front : null);
}

/** The two clocks are never read at quite the same moment, and the network nudges one of them. */
const clockSlackMs = 2000;

/**
 * Notes how long it is since we last looked. Call before anything uses the time. A clock that has been put back is made
 * up for, so the household's time never runs backwards. One put forward looks just like sleep, and only the server can tell.
 * So what was made up is not taken away again until the server answers: an hour asleep would undo it, and time would run late.
 */
export function keepTime(ctx: Context): void {
  const { data } = ctx.store;
  const last = data.lastLook;
  data.lastLook = { at: ctx.now(), steady: ctx.steady(), run: ctx.run };
  if (!last) return;
  const byClock = data.lastLook.at - last.at;
  const passed = last.run === ctx.run ? data.lastLook.steady - last.steady : Math.max(0, byClock);
  const counted = Math.min(longestGapMs, passed);
  data.unsettledMs += counted;
  const span = data.openSpan;
  if (span && data.sample?.counting) {
    span.ms += counted;
    span.until = last.at + data.clockOffsetMs + counted;
  }
  // Asleep, by whichever clock noticed. Being in use again afterwards is another visit.
  if (Math.max(passed, byClock) > longestGapMs + clockSlackMs) closeSpan(ctx);
  if (byClock - passed < -clockSlackMs) data.clockOffsetMs += passed - byClock;
}

/** Credits the time since we last looked to whatever was in use then. before is when that was. */
export function settle(ctx: Context, policy: Policy, before: number): void {
  const { data } = ctx.store;
  const { sample } = data;
  const today = ctx.today(policy);
  const ms = data.unsettledMs;
  data.unsettledMs = 0;

  // The few seconds straddling midnight go to the day that is ending.
  if (sample?.counting?.charged && ms > 0) {
    const day = localNow(new Date(before).toISOString(), policy.timeZone).localDate;
    data.ledger = { ...data.ledger, [day]: (data.ledger[day] ?? 0) + ms };
  }

  const span = data.openSpan;
  if (!span) return;
  if (span.localDate !== today || span.ms >= longestSpanMs) closeSpan(ctx);
}

/** Notes what is in use from now on. */
export function startCounting(ctx: Context, policy: Policy, picked: { tab: OpenTab; verdict: Verdict } | null): void {
  const { data } = ctx.store;
  const category = OpenCategory.safeParse(picked?.verdict.category);
  const counting: Counting | null = picked && category.success
    ? { tab: describe(policy, picked.tab), category: category.data, charged: picked.verdict.charged } : null;
  data.sample = { counting };

  const span = data.openSpan;
  const tab = counting?.tab ?? null;
  const same = span && tab && counting && span.tab.tabId === tab.tabId && span.tab.url === tab.url
    && span.category === counting.category && steady(span.tab.title) === steady(tab.title);
  if (same) return;
  // A title usually arrives a moment after the page, and some pages count a score or scroll a message in theirs. That is the
  // same visit, not a new one.
  if (span && tab && counting && (span.tab.title === '' || span.ms - (span.namedAtMs ?? 0) < settledNameMs)
    && span.tab.url === tab.url && span.tab.tabId === tab.tabId && span.category === counting.category) {
    span.tab = tab;
    span.namedAtMs = span.ms;
    return;
  }
  closeSpan(ctx);
  if (tab && counting) {
    const localDate = ctx.today(policy);
    const { category } = counting;
    const ms = data.crumbs?.localDate === localDate ? data.crumbs.ms[category] ?? 0 : 0;
    data.crumbs = { localDate, ms: { ...(data.crumbs?.localDate === localDate ? data.crumbs.ms : {}), [category]: 0 } };
    data.openSpan = { id: newId(), tab, category, localDate, startedAt: ctx.stamp(), ms, until: ctx.time(), namedAtMs: ms };
  }
}
/** "(3) Inbox" and "(4) Inbox" are one page. A new title otherwise is a new page: every YouTube video shares one address. */
const steady = (title: string): string => title.replace(/^\(\d+\)\s*/, '');

export function closeSpan(ctx: Context): void {
  const { data } = ctx.store;
  const span = data.openSpan;
  data.openSpan = null;
  if (!span) return;
  // Only whole seconds can be listed. The rest is kept for the next visit, or a page that keeps moving would hide its time.
  const activeSeconds = Math.floor(span.ms / 1000);
  const kept = data.crumbs?.localDate === span.localDate ? data.crumbs.ms : {};
  data.crumbs = { localDate: span.localDate, ms: { ...kept, [span.category]: (kept[span.category] ?? 0) + span.ms % 1000 } };
  if (activeSeconds === 0) return;
  // It ended when it was last seen, not when we noticed, which may be the next morning. The clock may have been corrected
  // midway, so the end is never sooner than the time in use allows.
  const end = Math.max(span.until || 0, Date.parse(span.startedAt) + span.ms);
  const made = {
    id: span.id, tab: span.tab, category: span.category, localDate: span.localDate, activeSeconds,
    startedAt: span.startedAt, endedAt: new Date(end).toISOString(),
  };
  const checked = ActivitySpan.safeParse(made);
  // One odd record must never stop the counting.
  if (checked.success) data.spans.push(checked.data);
  else data.quarantine = [...data.quarantine, { at: ctx.stamp(), why: checked.error.message, item: made }].slice(-50);
}

/**
 * Says how long is left as each warning point is passed, whatever will end it. since is how things stood when we last did
 * this, so a point passed by another laptop's use, or while waiting for the server, is not missed.
 */
export async function warn(ctx: Context, policy: Policy, { tab, verdict }: { tab: OpenTab; verdict: Verdict }, since: { at: number; left: number }): Promise<void> {
  const left = ctx.judge(policy, unlisted).leisureSecondsLeft;
  const stops = (from: number, minutes: number): BlockReason | null => ctx.judge(policy, tab.url, from + minutes * 60_000).reason;
  for (const minutes of policy.warnAtMinutes.toSorted((a, b) => a - b)) {
    const spent = verdict.charged && left > 0 && left <= minutes * 60 && minutes * 60 < since.left;
    const closing = stops(since.at, minutes) === null ? stops(ctx.time(), minutes) : null;
    if (!spent && !closing) continue;
    const time = `about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
    await ctx.tell(spent ? `A${time.slice(1)} of free time left today.`
      : verdict.charged && closing === 'outside-hours' ? `Free time closes in ${time}.` : `This site closes in ${time}.`, { id: 'warning', keep: false });
    return;
  }
}
