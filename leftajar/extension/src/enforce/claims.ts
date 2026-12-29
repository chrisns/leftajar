import { Claim, describePage, playDay, type Button } from '@leftajar/contract';
import { onePage } from './address.ts';
import type { Judged } from './judge.ts';
import type { Claimed, Data } from './state.ts';

const minute = 60_000;
const reachesBackMs = 5 * minute;
const quietMs = 10 * minute;
const playedMs = 15 * minute;
const iso = (at: number): string => new Date(at).toISOString();
const running = (data: Data): Claimed[] => data.claims.filter((c) => c.claim.finishedAt === null);

/**
 * One press. It reaches back up to five minutes for the record, never past when this page came to the front. What was already
 * counted stays counted: only a parent gives minutes back. A 'play' page is claimed alone; any other claim covers every page
 * that could be either.
 * frames: every address in the tab, null if nobody can say, as when it is pressed on our own page in its place. A page that frames
 * a help site, or may, is claimed all the same, but home is never told which page it was.
 */
export function press(data: Data, page: { url: string; title: string; judged: Judged; since: number; frames: readonly string[] | null }, button: Button, now: number): void {
  const { url, title, judged, frames } = page;
  const alone = judged.site === 'play';
  if (!judged.buttons.includes(button) || (alone && !describePage(url, title, []))) throw new Error('That does not go with this page.');
  for (const c of running(data)) if ((c.page === null) === !alone) finish(c, now);
  const ended = Math.max(0, ...data.claims.map((c) => Date.parse(c.claim.to)));
  const from = Math.min(now, Math.max(now - reachesBackMs, page.since, ended));
  const claim = Claim.safeParse({ id: crypto.randomUUID(), button, from: iso(from), to: iso(Math.max(now, from + 1000)), pressedAt: iso(now), finishedAt: null, words: null, page: alone && frames ? describePage(url, title, frames) : null });
  if (!claim.success) throw new Error('That does not go with this page.');
  data.claims.push({
    claim: claim.data, page: alone ? { key: onePage(url), url } : null, lastUsed: now, funMs: 0, unsent: true,
  });
}
export function finish(c: Claimed, at: number): void {
  const to = iso(Math.max(at, Date.parse(c.claim.from) + 1000));
  c.claim = { ...c.claim, to, finishedAt: to };
  c.unsent = true;
}
export function sayWhatFor(c: Claimed, words: string): void {
  c.claim = { ...c.claim, words: words.trim().slice(0, 300) || null };
  c.unsent = true;
}

/** At each look. passed: milliseconds since the last. used: the claims on pages in use now. Ends one that has been left. */
export function moveAlong(data: Data, now: number, passed: number, used: ReadonlySet<Claimed>, playing: boolean, timeZone: string): void {
  for (const c of running(data)) {
    if (playDay(c.claim.from, timeZone) !== playDay(iso(now), timeZone)) finish(c, Math.min(now, c.lastUsed));
    // Before anything else: the laptop may have slept since, on that very page.
    else if (now - c.lastUsed > quietMs) finish(c, c.lastUsed);
    else if (used.has(c)) {
      c.lastUsed = now;
      c.funMs = 0;
      // Sent once a minute, not at every look.
      if (now - Date.parse(c.claim.to) >= minute) { c.claim = { ...c.claim, to: iso(now) }; c.unsent = true; }
    } else {
      if (playing) c.funMs += passed;
      if (c.funMs > playedMs) finish(c, c.lastUsed);
    }
  }
  data.claims = data.claims.filter((c) => c.unsent || c.claim.finishedAt === null || now - Date.parse(c.claim.to) < 24 * 60 * minute);
}
