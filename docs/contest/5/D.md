# Time running out without a row

23 December 2026. A proposal for 0.2 and later, with a working patch. 0.1 limits nothing. **It is not agreed** (the nearest idea, "Finish my go", is marked "Not yet").

Marks: **PROVEN** (run, or read in our code where it says "read"), **DOCUMENTED** (linked), **GUESS**. Code is a copy of `leftajar-next/trial` as it stood.

## The answer

**When time ends, do not take away what is in front of the child. Stop anything new from starting.**

The game, race or video already on may finish, for at most N minutes (parents choose 0 to 15; I suggest 10, a GUESS), once a day. Nothing else opens, and the next video does not play. Then it shuts as it does today.

It is off until a parent sets it. Off is meant to be today's behaviour: the old tests pass unchanged.

Why this rather than better warnings: a warning cannot move the end of a race. Zero can still land in the middle of one, however well it was announced.

## Exact behaviour

| At the moment | What happens |
|---|---|
| Fun minutes reach zero on the page being used | It carries on for N minutes. Note: "That is your time. Finish this one: it closes in 10 min. Nothing new will start." The strip says "Last one. Closes at 17:11" (hidden in full screen, as all strips are) |
| Fun hours end by the clock | The same. It never passes laptop closing |
| Free time from "For school" or "Just finding out" runs into shut fun | The same |
| A new tab, a link to another page | Refused, as now |
| The next video starts by itself, or the child moves to another address | The last go is over. Covered at the first look (about a quarter of a second in Chromium). Going back does not restore it |
| Looking at homework, then back to the game inside N | Allowed |
| N minutes later | As today: a listed game is left, anything else is covered and kept |
| A parent presses Stop | Ends at once |
| Laptop closing time | No last go. Work stays underneath the cover, as now |
| Lid shut through zero, or the page untouched and silent | No last go: nothing was in progress |
| The child's own "Finished" uses up what kept it open | No last go |
| More minutes given, then used up again | No second last go that day |
| Two fun pages at zero | The one in front, not one only heard behind |

**Warnings** stay at 10 and 3. They gain one sentence: "What you are on then can finish." The child knows in advance that zero is not a cliff.

**Saving work.** Homework is never touched by fun running out. At laptop closing the page is covered, not left. For a game, the last go is the time to reach its save point. After it, a listed game is left and unsaved play is lost, as now.

**Charging.** The last go is not counted, like today's two minutes. Pictures carry on each minute.

## Evidence

| Claim | Mark |
|---|---|
| Today, at zero, a listed game being played is covered and marked to be left | **PROVEN:** run against the unchanged code |
| The patch behaves as the table says. Not tested: the button's free time row, and the untouched silent page | **PROVEN** for the rest: 14 new tests; they passed in one run with the existing enforcement, rules and contract tests (15 files, 294 tests, all passed). Typecheck of `extension` and `contract` passed. After that run I tightened one condition in `greet`: the new tests, `shutting` and `mended` passed again (62), the other files and the typecheck were not re-run |
| In real Chromium 151 with the real extension and family server: one minute of fun used up, the video page carries on, a new game tab does not open, and `history.pushState` to the next video is covered and paused within about 250 ms | **PROVEN** (made-up sites, desktop computer, headless, idle state faked; run before that last one-line change). The game version, which should leave the game at the end of the minute, was **not run** |
| An extension is told when a page moves on with the History API | DOCUMENTED: [`webNavigation.onHistoryStateUpdated`](https://developer.chrome.com/docs/extensions/reference/api/webNavigation), read 23 December 2026 |
| Children coped better when an ending fell at a natural break, and worse after a parent's two-minute warning | DOCUMENTED, weak here: children aged 1 to 5, interviews with 27 families and diaries from 28. [University of Washington, 5 May 2016](https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/) |
| Autoplay kept preschoolers watching | DOCUMENTED, same limit: [University of Washington, 1 May 2018](https://www.washington.edu/news/2018/05/01/apps-for-children-should-emphasize-parent-and-child-choice-researchers-say/) |
| It means fewer rows at home | **GUESS.** Only trying it will tell |

## A fault found on the way, in the 0.2 code as it is

I found no mention of it in `must-fix.md` or `FIX-QUEUE.md`. **PROVEN by running** against the unchanged code, with a stand-in for Chrome.

1. A video plays sound in a tab behind. A game is in front, opened after it.
2. The other laptop uses up the day's fun.
3. The two minutes to finish go to the **tab behind**. The game in front is covered with no notice.

Cause: the notice goes to the first tab in Chrome's order that is showing **or** busy. Fix, one line in `worker.ts`, in the patch: judge showing tabs first (`seen.tabs.toSorted(...)`). Test 13 covers it. It is worth taking whether or not anybody wants the rest.

## Cost

- 50 lines of product code added and 19 replaced, in five files. One optional rule field, `lastGoMinutes`, and one saved value, `lastGoDay`.
- Server and laptops need the new `contract`. An old one drops the field, which means off.
- **Not built:** the box on the parent page (GUESS: ten lines and one test). Saving other rules there should keep the value (read: `saving.ts` copies the rules it edits), not run.
- It reuses the "two minutes to finish" store and screen that 0.2 already has, so there is no new page, button or server call.

## How to prove it on a child's laptop, before any child relies on it

1. **A streamed game, the one that matters.** Set 2 minutes of fun and a 10 minute last go. Play a race across zero, in full screen, with a controller. Expect the note to show and the race to go on. **Note whether the service changes its address during play** (menu to race, pause, reconnect). If it does, the last go ends there and games a parent listed must be matched by domain instead. That is not written.
2. YouTube with autoplay on, across zero: the next video must not be heard.
3. Shut the lid one minute before zero, open 20 minutes later: no last go.
4. After two weeks: count how often the hard end fell mid-game, and ask a child and a parent whether endings went better. **Drop it** if most last goes run the full N and still end in a row. That would show the things they play do not finish.

## What it gives up

- **The limit gets longer.** On a day it is used in full, 60 minutes is 70, and the parent page still says 60. Parents who want 60 in all should set 50 and 10.
- **Endless games and live streams do not finish.** For them the cliff only moves N minutes, with fair warning of where it is.
- A new race started at the same address looks like the same race. The cap is the only guard.
- Once a day is **per laptop**, so two laptops give two.
- A reload during the last go should be refused by Chrome's own rules (read: `network.ts`, not run), so a dropped stream could not be reconnected.
- If our worker is dead at zero, the page's own clock shuts it with no last go.
- Fun hours ending by the clock can run N minutes late, which moves a bedtime routine. A parent who minds sets closing N earlier.

## Not worth doing

- More warnings, sounds or a countdown. The child needs to know one thing: this one can finish.
- A "give me five minutes" button. It adds a press, a count and a wrangle, and can open anything.
- Guessing where a match ends from the picture or the sound. It would often be wrong.
- Taking the overrun off tomorrow. It turns a kindness into a debt, and is software taking time away.

## Appendix 1: the patch

`patch -p1` in a copy of `leftajar-next/trial`.

```diff
--- a/contract/src/rules.ts
+++ b/contract/src/rules.ts
@@ -63,6 +63,8 @@
   mayTakeMinutes: z.boolean(),
   /** Say how long is left at these many minutes. */
   warnAt: z.array(z.number().int().min(1).max(60)).max(5),
+  /** When fun minutes or fun hours end, the page in use may go on this long, once a day. Absent or 0: it stops at once. */
+  lastGoMinutes: z.number().int().min(0).max(15).optional(),
 }).superRefine((draft, ctx) => {
   const wrong = (path: (string | number)[], message: string): void => { ctx.addIssue({ code: 'custom', path, message }); };
   const keys = draft.sites.map((s) => s.domain + (s.path ?? ''));
--- a/extension/src/enforce/state.ts
+++ b/extension/src/enforce/state.ts
@@ -38,7 +38,9 @@
   /** Tabs we made silent, so that we give their sound back and nobody else's. */
   muted: list(z.number()),
   /** A page that may finish though its time has gone, and until when. Kept, so that the worker stopping does not take it away. */
-  grace: z.object({ tab: z.number(), url: z.string(), until: Millis }).nullable().catch(null),
+  grace: z.object({ tab: z.number(), url: z.string(), until: Millis, last: z.boolean().optional() }).nullable().catch(null),
+  /** The day of play whose one last go has been used. */
+  lastGoDay: z.string().nullable().catch(null),
   /** Sites a parent opened as something other than play. An order goes when it is over, and the child's work may still be there. */
   work: list(z.object({ id: Id, domain: z.string(), path: z.string().nullable(), until: Millis })),
   /** For a grown-up mending this. Never says which page. */
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -1,7 +1,7 @@
-import { Ask, Claim, destination, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
+import { Ask, Claim, destination, isHelpSite, playDay, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
 import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
 import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
-import { isAtHome } from './address.ts';
+import { isAtHome, onePage } from './address.ts';
 import { deliver, forPage, type Told } from './deliver.ts';
 import { judgeAt, type Judge, type Judged } from './judge.ts';
 import { askTheTime, sendAsks, sendClaims, talk, type Line } from './link.ts';
@@ -12,7 +12,7 @@
 import { notOpen } from './network-name.ts';
 import { plain, within } from './small.ts';
 import { State } from './state.ts';
-import { warning } from './words.ts';
+import { lastGoWords, warning } from './words.ts';
 import { viewOf } from './view.ts';
 
 export type Deps = {
@@ -110,21 +110,24 @@
   /** Counts, then makes the browser match the rules as they are now. Safe at any moment, and all it needs is saved. */
   async function review(s: State): Promise<void> {
     const { data } = s;
+    const before = data.inUse; // what the time up to now went to
     const { now, passed } = await settle(s);
     remember(data, now);
     const judge = judgeAt(s, now, deps.decide);
     const seen = last = await look(judge);
     const judged = new Map(seen.tabs.map((tab) => [tab.id, judge.of(tab.url)]));
     count(s, judge, seen, judged, now, passed);
+    lastGo(data, judge, seen, judged, before, now, passed);
     await s.save(); // before anything that waits for a page
 
     await apply(compile(data, judge, now, chrome.runtime.getURL(notOpen))).catch((error: unknown) => { data.trouble = 'Chrome would not take the list of sites: ' + plain(error); });
     const say = judge.rules ? warnings(s, judge, seen, judged, now) : new Map<number, Say[]>();
-    const orders = new Map(seen.tabs.map((tab) => {
+    // In front first: only one page is given time to finish, and it must not be one only heard behind.
+    const orders = new Map(seen.tabs.toSorted((a, b) => Number(b.showing) - Number(a.showing)).map((tab) => {
       const j = judged.get(tab.id)!;
       const until = noticeFor(data, tab, j, now, passed);
-      if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
-      return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until)] as const;
+      if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: data.grace?.last ? lastGoWords((until - now) / 1000) : warning((until - now) / 1000, 'fun-closed') }]);
+      return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until, until !== null && data.grace?.last === true, lastGoLeft(data, judge, now))] as const;
     }));
     const heard = await deliver(s, seen, wanted(judge, seen, orders), pagesTold);
     for (const n of data.news) if (!n.said && [...heard].some((id) => say.get(id)?.some((x) => x.id === n.id))) n.said = true;
@@ -170,7 +173,7 @@
       // The page may have said it already, by its own clock. It knows by the id.
       const point = due && (told?.points[due.why] ?? []).toSorted((a, b) => a - b)[0];
       const opened = isWork(soonest) && !isAtHome(judge.sites, soonest.question.url);
-      if (due) for (const t of showing) say.set(t.id, [{ id: `warn-${point}-${due.why}`, text: warning(due.secondsLeft, due.why, opened) }]);
+      if (due) for (const t of showing) say.set(t.id, [{ id: `warn-${point}-${due.why}`, text: warning(due.secondsLeft, due.why, opened, lastGoLeft(data, judge, now)) }]);
     }
     const fresh = data.news.filter((n) => !n.said).map(({ id, text }) => ({ id, text }));
     // On a covered page as well: "15 more minutes" is good news there.
@@ -180,10 +183,30 @@
 
   const isWork = (j: Judged): boolean => j.site === 'school' || j.site === 'neutral';
 
+  const lastGoMs = (judge: Judge): number => (judge.rules?.lastGoMinutes ?? 0) * minute;
+  const today = (judge: Judge, now: number): string => playDay(new Date(now).toISOString(), judge.rules!.timeZone);
+  const lastGoLeft = (data: State['data'], judge: Judge, now: number): boolean => lastGoMs(judge) > 0 && data.lastGoDay !== today(judge, now);
+  /** Fun, or a button's free time, ran out under a page that was being used: it may go on, once a day. The one in front before one only heard. */
+  function lastGo(data: State['data'], judge: Judge, seen: Seen, judged: ReadonlyMap<number, Judged>, before: State['data']['inUse'], now: number, passed: number): void {
+    if (data.grace || !before || before.as === 'school' || passed >= graceMs || !lastGoLeft(data, judge, now)) return;
+    const over = seen.tabs.filter((t) => isUsed(seen, t) && ['no-time-left', 'fun-closed'].includes(judged.get(t.id)!.shut ?? ''));
+    const tab = over.find((t) => t.showing) ?? over[0];
+    if (!tab) return;
+    data.grace = { tab: tab.id, url: onePage(tab.url), until: now + lastGoMs(judge), last: true };
+    data.lastGoDay = today(judge, now);
+  }
+
   /** Until when a page may finish, or null. Only the page that was in use, once, and never while we were not looking. Never after the child's own press: see act(). */
   function noticeFor(data: State['data'], tab: OpenTab, j: Judged, now: number, passed: number): number | null {
     // Over, open again, or put there by a clock that ran ahead.
-    if (data.grace && (now >= data.grace.until || data.grace.until > now + graceMs || (data.grace.tab === tab.id && j.shut === null))) data.grace = null;
+    // A last go also ends when its page is left, for the next video as much as for another game.
+    const mayFinish = j.shut === 'no-time-left' || j.shut === 'fun-closed';
+    if (data.grace && (now >= data.grace.until || data.grace.until > now + (data.grace.last ? 15 * minute : graceMs)
+      || (data.grace.tab === tab.id && j.shut === null))) data.grace = null;
+    if (data.grace?.last && data.grace.tab === tab.id && (!mayFinish || data.grace.url !== onePage(tab.url))) {
+      data.grace = null;
+      stopAt.delete(tab.id); // or the two minutes below would take the end of a last go for a stop nobody warned of
+    }
     const had = stopAt.get(tab.id);
     if (!data.grace && (j.shut === 'no-time-left' || j.shut === 'fun-closed') && had !== undefined && (tab.showing || tab.busy)) {
       const doubt = doubtUntil - read().steady;
@@ -191,7 +214,7 @@
       else if (had - now > graceMs && passed < graceMs) data.grace = { tab: tab.id, url: tab.url, until: now + graceMs };
     }
     const { grace } = data;
-    return grace?.tab === tab.id && grace.url === tab.url && j.shut !== null && j.shut !== 'stopped' ? grace.until : null;
+    return grace?.tab === tab.id && grace.url === (grace.last ? onePage(tab.url) : tab.url) && j.shut !== null && j.shut !== 'stopped' ? grace.until : null;
   }
 
   /** The half-minute tick is only a floor. Chrome wakes us at the moment something changes. */
@@ -254,7 +277,7 @@
     const judge = judgeAt(s, now, deps.decide);
     const j = judge.of(url);
     // Two minutes to finish are for what others did. A child who presses a button knows what it does.
-    if (what.what === 'press' || what.what === 'finish') stopAt.clear();
+    if (what.what === 'press' || what.what === 'finish') { stopAt.clear(); data.inUse = null; }
     let said: string;
     switch (what.what) {
       case 'press':
@@ -284,8 +307,8 @@
     if ((!judge.rules && !judge.broken) || isHelpSite(url)) return null;
     const j = judge.of(url);
     const { grace } = s.data;
-    const kept = grace?.tab === tab.id && grace?.url === url && now < grace.until ? grace.until : null;
-    return forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept);
+    const kept = grace && grace.tab === tab.id && grace.url === (grace.last ? onePage(url) : url) && now < grace.until && (grace.last ? j.shut === 'no-time-left' || j.shut === 'fun-closed' : j.shut !== 'stopped') ? grace.until : null;
+    return forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept, kept !== null && grace?.last === true, judge.rules !== null && lastGoLeft(s.data, judge, now));
   }
   async function fromPage(message: FromPage, sender: chrome.runtime.MessageSender): Promise<unknown> {
     const { tab } = sender;
--- a/extension/src/enforce/deliver.ts
+++ b/extension/src/enforce/deliver.ts
@@ -1,4 +1,4 @@
-import { closest } from '@leftajar/contract';
+import { clockAt, closest } from '@leftajar/contract';
 import { stopsAt } from '@leftajar/rules';
 import { elsewhere } from './address.ts';
 import type { Judge, Judged } from './judge.ts';
@@ -8,7 +8,7 @@
 import { within } from './small.ts';
 import type { State } from './state.ts';
 import { coverFor } from './cover-words.ts';
-import { minutes, warning } from './words.ts';
+import { lastGoWords, minutes, warning } from './words.ts';
 
 export const notOpenPage = (url: string): string => chrome.runtime.getURL(notOpen) + '#' + url;
 
@@ -22,7 +22,7 @@
 const buttonsMatter = (site: Judged['site'], alone: boolean): boolean => site === 'either' || (site === 'play' && alone);
 
 /** What one page is told. graceUntil: it was open and in use, and something far away shut it with no warning. */
-export function forPage(judge: Judge, tab: { url: string; showing: boolean }, judged: Judged, now: number, offsetMs: number, say: Say[], graceUntil: number | null): ForPage {
+export function forPage(judge: Judge, tab: { url: string; showing: boolean }, judged: Judged, now: number, offsetMs: number, say: Say[], graceUntil: number | null, inLastGo = false, lastGoToCome = false): ForPage {
   const until = graceUntil ?? (judged.deadline === null ? null : Date.parse(judged.deadline));
   const why = (judged.shut === 'fault' ? null : judged.shut) ?? (judged.question && until !== null && graceUntil === null ? stopsAt(judged.question)?.why : null) ?? 'fun-closed';
   const inMs = until === null ? 0 : Math.max(0, until - now);
@@ -34,9 +34,10 @@
     stop: until === null ? null : {
       inMs, at: until - offsetMs, cover: coverFor(why, []),
       warnings: (judge.rules?.warnAt ?? []).filter((m) => m * 60_000 < inMs)
-        .map((m) => ({ id: `warn-${m}-${why}`, inMs: inMs - m * 60_000, text: warning(m * 60, why) })),
+        .map((m) => ({ id: `warn-${m}-${why}`, inMs: inMs - m * 60_000, text: graceUntil !== null && inLastGo ? lastGoWords(m * 60) : warning(m * 60, why, false, lastGoToCome) })),
     },
-    strip: tab.showing && !judged.shut ? strip(judged) : null,
+    strip: tab.showing && !judged.shut ? strip(judged)
+      : tab.showing && inLastGo && graceUntil !== null ? { time: 'Last one. Closes at ' + clockAt(new Date(graceUntil).toISOString(), judge.rules!.timeZone), buttons: [], claim: null } : null,
   };
 }
 
--- a/extension/src/enforce/words.ts
+++ b/extension/src/enforce/words.ts
@@ -8,8 +8,10 @@
   return [h > 0 ? h + ' hr' : '', m > 0 || h === 0 ? m + ' min' : ''].filter(Boolean).join(' ');
 };
 /** opened: homework only because a parent opened it for a while. */
-export function warning(secondsLeft: number, why: WarnedOf, opened = false): string {
+export function warning(secondsLeft: number, why: WarnedOf, opened = false, lastGo = false): string {
   const left = 'About ' + minutes(secondsLeft);
+  if (lastGo && !opened && why === 'no-time-left') return left + ' of fun left. What you are on then can finish.';
+  if (lastGo && !opened && why === 'fun-closed') return left + ' until fun closes. What you are on then can finish.';
   if (opened && why !== 'laptop-closed') return left + ' until this page stops being open as homework. Finish what you are doing.';
   switch (why) {
     case 'no-time-left': return left + ' of fun left today.';
@@ -19,6 +21,8 @@
     case 'ask': case 'closed': return left + ' until this site closes.';
   }
 }
+/** Said when the last go begins, and near its end. */
+export const lastGoWords = (secondsLeft: number): string => 'That is your time. Finish this one: it closes in ' + minutes(secondsLeft) + '. Nothing new will start.';
 /** "16:00", "16:00 tomorrow", "09:00 on Saturday". The time at home, not the laptop's. */
 export function whenAt(instant: string, now: string, timeZone: string): string {
   const [then, today] = [localDate(instant, timeZone), localDate(now, timeZone)];
```

## Appendix 2: the tests (`extension/test/enforce/last-go.test.ts`)

`npx vitest run extension/test/enforce/last-go.test.ts --maxWorkers=1`. The patch and this file, taken from this document onto a fresh copy, passed with `shutting.test.ts` and `mended.test.ts`: 3 files, 62 tests.

```ts
import { expect, test } from 'vitest';
import { exampleRules } from '@leftajar/contract/example';
import { homework, Laptop, leaving, cloudgame, said, told, video } from './laptop.ts';

const rules = { ...exampleRules.juniper, lastGoMinutes: 10 };
const one = (): Laptop => new Laptop({ rules: [rules], used: leaving(1) } as never);
const cover = (t: Parameters<typeof told>[0]): string | null => told(t)?.cover?.title ?? null;
const used = 'Today\'s fun time is used up';
const notOpen = (url: string): string => 'chrome-extension://fake/not-open.html#' + url;

test('1 at zero the game in use goes on, is told once, and is shut ten minutes later', async () => {
  const l = one();
  const doc = l.chrome.open(homework);
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  expect(cover(game)).toBeNull();
  expect(game.mutedInfo.muted).toBe(false);
  expect(said(game)).toEqual(['About 1 min of fun left. What you are on then can finish.', 'That is your time. Finish this one: it closes in 10 min. Nothing new will start.']);
  expect(told(game)?.strip?.time).toBe('Last one. Closes at 17:11');
  await l.pass(6 * 60);
  expect(cover(game)).toBeNull();
  await l.pass(5 * 60);
  expect([cover(game), told(game)?.game]).toEqual([used, true]);
  expect(doc.page.heard.some((h) => h.cover ?? h.stop)).toBe(false);
});
test('2 the next video is not started: it is covered at the first look', async () => {
  const l = one();
  const tab = l.chrome.open(video, { playing: true });
  await l.boot();
  await l.pass(62);
  expect(cover(tab)).toBeNull();
  l.chrome.slip(tab, 'https://www.youtube.com/watch?v=next');
  await l.look();
  expect(cover(tab)).toBe(used);
  l.chrome.slip(tab, video); // going back does not bring it back
  await l.look();
  expect(cover(tab)).toBe(used);
});
test('2b the same video with a time added to its address is the same video', async () => {
  const l = one();
  const tab = l.chrome.open(video, { playing: true });
  await l.boot();
  await l.pass(62);
  l.chrome.slip(tab, video + '&t=90s');
  await l.look();
  expect(cover(tab)).toBeNull();
});
test('3 nothing new opens during a last go, and a look at homework does not end it', async () => {
  const l = one();
  const doc = l.chrome.open(homework);
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  expect(l.chrome.routed('https://games.example/')).toBe(notOpen('https://games.example/'));
  const other = l.chrome.tab(video);
  expect(other.url).toBe(notOpen(video));
  l.chrome.close(other);
  l.chrome.show(doc);
  await l.pass(120);
  l.chrome.show(game);
  await l.look();
  expect(cover(game)).toBeNull();
});
test('4 the page asking at its own deadline does not beat the last go', async () => {
  const l = one();
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(30);
  l.time += 31_000; // no alarm has run yet
  const order = await l.act({ what: 'here' }, game) as { cover: unknown; stop: { inMs: number } };
  expect(order.cover).toBeNull();
  expect(order.stop.inMs).toBeGreaterThan(9 * 60_000);
});
test('5 it outlives the worker, and no restart is allowed under it', async () => {
  const l = one();
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  l.chrome.killWorker();
  await l.boot();
  expect(cover(game)).toBeNull();
  expect(await l.enforcer.quiet()).toBe(false);
  await l.pass(11 * 60, { kill: true });
  expect(cover(game)).toBe(used);
});
test('6 once a day: more time, used up again, gives no second one', async () => {
  const l = one();
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  l.chrome.killWorker();
  l.chrome.local.kept['enforce.orders'] = [{ id: 'o', by: 'Alex', at: new Date(l.time).toISOString(), what: { kind: 'give', day: '2026-12-08', minutes: 2 } }];
  await l.boot();
  expect(cover(game)).toBeNull();
  await l.pass(3 * 60);
  expect(cover(game)).toBe(used);
});
test('7 a parent\'s stop ends it at once', async () => {
  const l = one();
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  l.chrome.killWorker();
  l.chrome.local.kept['enforce.orders'] = [{ id: 's', by: 'Alex', at: new Date(l.time).toISOString(), what: { kind: 'stop-fun', from: new Date(l.time).toISOString(), to: new Date(l.time + 30 * 60_000).toISOString() } }];
  await l.boot();
  expect(cover(game)).toBe('A grown-up has stopped fun for now');
});
test('8 the lid shut through zero gives no last go', async () => {
  const l = one();
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(30);
  await l.sleep(30);
  await l.pass(120);
  expect(cover(game)).toBeTruthy();
});
test('9 laptop closing gets no last go', async () => {
  const day = rules.nights.beforeSchool;
  const l = new Laptop({ rules: [{ ...rules, nights: { beforeSchool: { ...day, funCloses: '18:00', laptopCloses: '18:00' }, other: { ...day, funCloses: '18:00', laptopCloses: '18:00' } } }] } as never);
  l.time = Date.parse('2026-12-08T17:59:00Z');
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  expect(cover(game)).toBe('The laptop is closed for the night');
});
test('9b fun closing by the clock does get one, and it cannot cross laptop closing', async () => {
  const day = rules.nights.beforeSchool;
  const night = { ...day, funCloses: '18:00', laptopCloses: '18:05' };
  const l = new Laptop({ rules: [{ ...rules, nights: { beforeSchool: night, other: night } }] } as never);
  l.time = Date.parse('2026-12-08T17:59:00Z');
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  expect(cover(game)).toBeNull();
  await l.pass(5 * 60);
  expect(cover(game)).toBe('The laptop is closed for the night');
});
test('10 the page in front gets it, not one only heard behind', async () => {
  const l = one();
  const music = l.chrome.open(video, { playing: true });
  music.audible = true;
  const game = l.chrome.tab(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  expect([cover(game), cover(music)]).toEqual([null, used]);
});
test('11 after the child\'s own Finished there is none', async () => {
  const l = new Laptop({ rules: [{ ...rules, days: { ...rules.days, school: { ...rules.days.school, funMinutes: 0 } } }] } as never);
  const tab = l.chrome.open(video, { playing: true });
  await l.boot();
  await l.act({ what: 'press', button: 'for-school' }, tab);
  await l.pass(120);
  expect(cover(tab)).toBeNull();
  await l.act({ what: 'finish' }, tab);
  expect(cover(tab)).toBeTruthy();
});
test('12 without the setting, everything is as before', async () => {
  const l = new Laptop({ rules: [exampleRules.juniper], used: leaving(1) } as never);
  const game = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  await l.pass(62);
  expect([cover(game), told(game)?.game, said(game)]).toEqual([used, true, ['About 1 min of fun left today.']]);
});
test('13 two minutes for a surprise stop go to the page in front (today they can go to a tab behind)', async () => {
  const l = new Laptop();
  const music = l.chrome.open(video, { playing: true });
  music.audible = true;
  const game = l.chrome.tab(cloudgame, { playing: true });
  await l.boot();
  await l.pass(60);
  l.line = async () => ({ deviceId: 'one', call: (async (name: string) => (name === 'sendCounted' ? { used: leaving(0) } : { serverTime: new Date(l.time).toISOString(), rulesVersion: 1, orders: [], used: leaving(0), askAnswers: [] })) as never });
  await l.pass(40);
  expect([cover(game), cover(music)]).toEqual([null, used]);
});
```

## Appendix 3: the real-browser run

`extension/scripts/enforce-browser.ts` up to the line that writes `worker.js` (with `allowPositionals: true`), then this. Run as `node scripts/lastgo-browser.ts video`.

```ts
const scenario = process.argv.at(-1)!; // video or game
async function lastGoRules(): Promise<void> {
  const day = { ...all, funMinutes: 1 };
  const night = { funCloses: '23:59', laptopCloses: null };
  await alex('saveRules', { childId: 'child-1', basedOn: version, from: 'today', draft: { ...draftOf(exampleRules.juniper), lastGoMinutes: 1, days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } } });
  version += 1;
}
const before = 'chrome.idle.queryState = async () => (await chrome.storage.session.get("testIdle")).testIdle ?? "active";';
writeFileSync(path(out, 'worker.js'), before + '\n' + readFileSync(path(out, 'worker.js'), 'utf8'));
let context = await open();
const t0 = Date.now();
const at = (): string => ' (' + Math.round((Date.now() - t0) / 1000) + ' s)';
try {
  console.log('Chromium ' + (context.browser()?.version() ?? '?') + ', scenario ' + scenario);
  const base = new URL('.', (await worker()).url()).href;
  const page = context.pages()[0]!;
  const { code } = await alex('makePairingCode', { childId: 'child-1' });
  const setup = await context.newPage();
  await setup.goto(base + 'setup.html');
  await setup.getByLabel('Server address').fill(origin);
  await setup.getByLabel('A name for this laptop').fill('Blue laptop');
  await setup.getByLabel('Code from the parent page').fill(code);
  await setup.getByRole('button', { name: 'We have read this' }).click();
  await setup.getByText('This laptop has joined').waitFor();
  for (const extra of context.pages()) if (extra !== page) await extra.close();
  const first = scenario === 'video' ? tube + 'watch?v=first' : cloudgame;
  await go(page, first);
  await page.waitForFunction('v.readyState > 2');
  await lastGoRules();
  await check('one minute of fun is used up and the page in use is not covered', async () => {
    await until('the last-go strip', 150, async () => (await reads(page, 'leftajar-strip')).includes('Last one'));
    equal([page.url(), await cover(page), await page.evaluate('v.paused')], [first, '', false]);
    return (await reads(page, 'leftajar-strip')) + at();
  });
  const began = Date.now();
  await shot(page, 'last-go-' + scenario);
  await check('a new tab to a game does not open', async () => {
    const other = await context.newPage();
    const url = await go(other, 'https://games.example/play');
    await other.close();
    await page.bringToFront();
    if (!isNotOpen(url)) throw new Error('opened ' + url);
  });
  if (scenario === 'video') {
    await check('the next video by history.pushState, as an autoplaying site does it, is covered and paused', async () => {
      const from = Date.now();
      await page.evaluate("history.pushState({}, '', '/watch?v=second')");
      await until('the cover', 15, async () => (await cover(page)).includes('used up'));
      await pause(500);
      equal(await page.evaluate('v.paused'), true);
      return 'covered within ' + (Date.now() - from - 500) + ' ms';
    });
  } else {
    await check('half way through the minute it still plays', async () => { await pause(25_000); equal([await cover(page), await page.evaluate('v.paused')], ['', false]); });
    await check('at the end of the minute the listed game is left, though it asks to be kept', async () => {
      await until('the end', 60, () => isNotOpen(page.url()));
      const lasted = Math.round((Date.now() - began) / 1000);
      if (lasted < 50 || lasted > 75) throw new Error('lasted ' + lasted + ' s');
      return 'lasted ' + lasted + ' s, asked "leave site?" ' + asked + ' times';
    });
  }
  equal(home.problems, []);
} finally {
  await context.close().catch(() => undefined);
  http.close(); await sites.close?.(); await home.close?.();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed ? failed + ' failed' : 'all passed');
process.exit(failed ? 1 : 0);
```
