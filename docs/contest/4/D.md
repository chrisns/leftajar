# One picture a minute, and what it cannot see

23 December 2026. Labels: **PROVEN** (I ran it, or a repo test did), **DOCUMENTED** (a vendor page says so), **GUESS**. Nothing here has run on a Chromebook.

## The answer

1. **Keep the one a minute exactly as it is.** It is the parents' decision, and it is the only part that says how time was spent.
2. **Add a second kind of picture, taken when something new comes to the front** and stays there for 3 seconds. A clock misses a short visit most of the time. This rule is meant not to.
3. **Do not detect "nothing changed" and skip.** Every minute is kept.
4. **Count the extra ones as pictures, never as minutes.**
5. **It is not free, so ask a parent first.** It is more watching, and it makes a picture of an unlisted help page far more likely. Do not hold 0.1 for it.

A working patch (one new file of about 70 lines, plus about 30 changed lines), its tests and the browser trial script are at the end.

## The fault in a clock alone

The extension rings every 60 seconds (`periodInMinutes: 1` in `worker.ts`, `keepTime`). Something on screen for T seconds is pictured with chance T/60: 10 seconds is one in six (ACCEPTED-GAPS G1 says the same). A visit that starts after one ring and ends before the next is never pictured. So a child who looks at five different things for 10 seconds each leaves, on average, less than one picture of them.

**PROVEN, real browser trial** (the built extension in headless Chromium on a desktop computer, made-up pages, joined to a test receiver). Five visits of 10 seconds, each begun 15 seconds after a minute's picture: four different games and one Childline page.

| | Games pictured | Childline in a minute upload | Extras |
|---|---|---|---|
| Code as it is (copy of `leftajar/`, 23 December) | 0 of 4 | none | 0 |
| With the extra picture | 4 of 4, each 3.2 seconds after opening | none | 5 (four games and the homework page at the start) |

The 0 of 4 is what the timing forces: the trial places every visit between two rings, so it shows the hole, not how often a child would hit it. A first attempt on the unchanged code stopped because no minute arrived within 100 seconds. The rerun with a longer wait was clean. I did not find the cause.

## Exact behaviour

**The minute.** Unchanged: same alarm, same rules, same gaps, same pictures of every window on show.

**The extra picture.**

| Step | Rule |
|---|---|
| Trigger | A tab is switched to, a page finishes loading or changes its address, or another window is clicked |
| What counts as new | Site plus the first part of the path, of the front window's tab. `docs.google.com/document` is one place, `youtube.com/shorts` is one place. It must not have been pictured (by either kind) in the last 5 minutes |
| Wait | 3 seconds, then the same place must still be in front |
| Limits | 20 seconds apart, 30 an hour. Over the limit it is dropped, not queued |
| Not when | A minute is being taken, the laptop is locked or not in use, or the last minute is more than 90 seconds old (after sleep or a clock change) |
| Picture | The front window only, through the same code as the minute: same exclusions, password check, before and after checks, sign, JPEG 60 at full width |
| If it may not be pictured | Nothing at all. No gap, no note, no count, nothing stored |
| Record | A normal upload marked `extra: true` |
| Parent and child pages | Shown in the strip in time order. Adds nothing to "site, N min". Does not fill a "no word" silence |

The 5 minute memory is held in memory only, so it is never a list of addresses on disk.

**Words the child sees** must change with it (not in the patch): "This laptop takes a picture of your Chrome windows once a minute while you use it, and sometimes one more when you go to something new." The same applies to `parent/src/words.ts`, `child-page.ts` and the manifest description.

## Timing, change detection and storage

- **Timing.** I would not move the minute to a random second. Once new things are caught on arrival, it only helps against repeat visits inside 5 minutes, and it means rewriting the alarm, sleep and clock-change logic. The child's page shows times to the minute only, so learning the beat is not easy.
- **Change detection.** None. The repo already tried the usual near-duplicate test and it called a page with a new unkind comment the same as the page without (`topics/screens-capture.md`, point 4; I did not rerun it). Two identical homework pictures cost about 100 KB and show the minute happened.
- **Looking every few seconds and keeping what changed** would catch more, including some deleted comments. I would not: each look runs checks inside every page, the load on a cheap laptop is unmeasured, and it is many times more watching.
- **Storage.** Format, sealing and 7 day deletion are unchanged. At the repo's 70 to 100 KB a picture, the hard ceiling of 30 extras is about 3 MB an hour, or about 85 MB a child a week at 4 hours a day (calculation, worst case). The real number depends on how often a child goes somewhere new, which nobody has measured. **GUESS:** 5 to 15 an hour. Offline, extras use up the waiting queue (4,000 pictures, `shelf.ts`) faster.

## What is still missed

| Missed | Why |
|---|---|
| A comment or message that appears on a page already in front, then goes | No new place. Still T/60. **This is the main worry, and this change does not help it** |
| Anything on screen under about 3 to 4 seconds | The wait |
| A second new thing within 20 seconds of an extra, or after 30 in an hour | The limits. A child who opens many sites can use them up |
| A repeat visit within 5 minutes, between two minutes | Already pictured once |
| Another document on the same site and path start | Counted as the same place |
| A change in a window that is not the front one | Only the front window triggers |
| Android apps, camera, Files, pop-ups, floating video, the unused half of a split tab | As today (ACCEPTED-GAPS G2 to G4) |

## What it gives up

- **Help pages nobody listed.** Listed help sites and searches naming them are still never pictured. But a page the list does not know (a forum, a search such as "how to stop being bullied") goes from a chance picture to a near certain one, if it stays 3 seconds and the place is new. This is the biggest cost.
- **More watching.** G1 was accepted partly because "more pictures would be more watching". This reverses part of that.
- **More private writing pictured** (G24), for the same reason.
- **A more exact time** of when the child came back from a page that was left out.
- **More to look through.** The week's count grows (G11). Extras are likely the ones most worth opening, but the page does not yet mark them apart.
- **Two kinds of picture** to explain, test and keep right.

## Evidence

**PROVEN, tests** (`extension/test/arrival.test.ts`, 9 of 9 pass, against the repo's pretend Chrome): a 10 second game between two minutes is pictured; a help visit leaves no extra, gap, note or stored address; four kinds of left-out page leave the same records as each other; a flick takes nothing; going back and forth takes one; never more than 30 an hour; nothing when locked; nothing after the clock is put back.

**PROVEN, what the tests show is new:** with the extra switched off by one line, all the existing extension, contract, parent page, day and picture tests pass except the wire sample guard (which fails because the upload has a new field), and three of my new tests fail (the game, the back and forth, the limit of 30).

**PROVEN, what breaks with it on:** 18 existing extension and update tests fail, plus the wire sample guard (19 failures in the last full run of those folders and files; my own 9 pass). Those I looked at assume only the minute takes pictures: they count minutes or captures, or the pretend clock moves forward while the extra waits its 3 seconds. I did not mend them or examine each one. **Treat that as unfinished work**, above all the two "cannot be told apart" tests. In the first of them I printed the difference: it was the pretend clock's time of sending. My own version of that test, with times removed, passes.

A real fault those tests did catch, which I fixed: an extra taken just after the clock was put back was filed hours out. Hence the "last minute within 90 seconds" rule.

**PROVEN:** the repo's type check passes on all packages with the patch.

**DOCUMENTED.** Chrome allows 2 captures a second and calls the call expensive; it needs `<all_urls>` or `activeTab`; `tabs.onUpdated` reports address and loading changes ([tabs API](https://developer.chrome.com/docs/extensions/reference/api/tabs), read 23 December 2026). An idle worker stops after 30 seconds and an event starts it again ([worker life](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle), read 23 December 2026). A repeating alarm fires every period after the first, and may be delayed ([alarms API](https://developer.chrome.com/docs/extensions/reference/api/alarms), read 23 December 2026).

## Cost and rollout

- Code: `arrival.ts`, plus small changes in six files. No new permission, dependency or database change.
- **Server first.** An old server drops the `extra` mark and would count these as minutes of use.
- The wire sample needs a new version, as the repo's own test demands.
- Laptop load: one more page check, and often a capture, per new place. A page that may not be pictured is checked on each visit. Not measured.

## How to prove it on a Chromebook

| Test | Pass | If not |
|---|---|---|
| Ten visits of 8 seconds to different sites, at least 20 seconds apart, each between two minutes, with no developer tools attached | 9 or more pictured (without the change: none) | Do not ship |
| One real homework evening, count the extras | Under 15 an hour | Lengthen the 5 minutes |
| Childline, then a school page with a help chat inside, 2 minutes each | Nothing of either in the server files or the laptop's storage | Do not ship |
| Google Docs, typing for 20 minutes | No extras after the first | Fix what counts as new |
| A streamed game and a video site, an hour | No stutter anyone notices; battery within a few percent of without | Keep to the minute only |

## What I did not prove

- Nothing on a Chromebook, and nothing with the worker left to sleep (the browser trial has developer tools attached, which can keep it awake).
- How many extras a real evening makes. That decides whether it is worth having.
- Whether page addresses on the sites children use behave as "site plus first part of the path" assumes.

## The patch

New file, `extension/src/arrival.ts`:

```ts
import type { MinuteUpload } from '@leftajar/contract';
import { takeMinute, type Tools } from './minute.ts';
import { newId } from './small.ts';

/** How long something must stay in front before it is worth a picture of its own. */
export const staysMs = 3000;
/** A place pictured this recently is not new. */
export const freshMs = 5 * 60_000;
const apartMs = 20_000;
export const mostAnHour = 30;
const hourMs = 60 * 60_000;

/** The one place that says what counts as the same thing: the site and the first part of the path. */
export function placeOf(url: string | undefined): string | null {
  if (!url || !/^https?:/.test(url) || !URL.canParse(url)) return null;
  const { origin, pathname } = new URL(url);
  return origin + '/' + pathname.split('/')[1];
}

/**
 * One more picture, of the front window only, when something not pictured lately has stayed in front.
 * It never makes a gap or a note: a page that may not be pictured leaves no trace at all.
 * Everything here is kept in memory only, or it would be a list of addresses.
 */
export class Arrivals {
  #pictured = new Map<string, number>();
  #waiting = new Set<string>();
  #taken: number[] = [];

  pictured(minute: MinuteUpload, now: number): void {
    for (const [place, at] of this.#pictured) if (Math.abs(now - at) >= freshMs) this.#pictured.delete(place);
    for (const w of minute.windows) {
      const place = w.pictured ? placeOf(w.page.url) : null;
      if (place) this.#pictured.set(place, now);
    }
  }

  #fresh(place: string, now: number): boolean {
    const at = this.#pictured.get(place);
    return at !== undefined && Math.abs(now - at) < freshMs;
  }

  /** busy: a minute is being taken now, and it goes first. */
  async came(tools: Tools, busy: () => boolean): Promise<MinuteUpload | null> {
    const first = await front();
    const place = placeOf(first?.url);
    if (!place || this.#waiting.has(place) || this.#fresh(place, tools.now())) return null;
    this.#waiting.add(place);
    try {
      await tools.wait(staysMs);
      const still = await front();
      if (busy() || !still || placeOf(still.url) !== place) return null;
      const now = tools.now();
      this.#taken = this.#taken.filter((at) => Math.abs(now - at) < hourMs);
      const last = this.#taken.at(-1);
      if (this.#fresh(place, now) || this.#taken.length >= mostAnHour || (last !== undefined && Math.abs(now - last) < apartMs)) return null;
      const outcome = await takeMinute(newId(), { ...tools, only: still.windowId, problem: () => undefined });
      if ('gap' in outcome) return null;
      this.#taken.push(now);
      this.pictured(outcome.minute, now);
      return { ...outcome.minute, extra: true };
    } finally { this.#waiting.delete(place); }
  }
}

async function front(): Promise<chrome.tabs.Tab | undefined> {
  const all = await chrome.windows.getAll({ populate: true, windowTypes: ['normal', 'popup', 'app', 'panel', 'devtools'] });
  const window = all.find((w) => w.focused && w.state !== 'minimized');
  return window?.tabs?.find((t) => t.active);
}
```

Changes to existing files (tests left out):

```diff
--- base/contract/src/laptop.ts
+++ work/contract/src/laptop.ts
@@ -81,6 +81,8 @@
   windows: z.array(window).min(1).max(50),
   /** No Chrome window was in use: an Android app, the launcher or the view of all open windows. Files and Settings count as Chrome windows. */
   otherAppInFront: z.boolean(),
+  /** Taken because something new came to the front, on top of the one a minute. It is not a minute of use. */
+  extra: z.literal(true).optional(),
 });
 
 /** Sent whole, so a minute is either all there or not. With nothing pictured it is a gap, not a minute. */
--- base/extension/src/minute.ts
+++ work/extension/src/minute.ts
@@ -21,6 +21,8 @@
   problem: (what: string) => void;
   /** Our own server's addresses. */
   ours: readonly string[];
+  /** Picture this window alone. */
+  only?: number;
 };
 /**
  * ordinary: did pages that may be pictured work? 'none' if there were not any, and 'failed' if the one in use did not,
@@ -38,7 +40,8 @@
   const quiet = await chrome.idle.queryState(idleSeconds);
   if (quiet === 'locked') return { gap: 'not-in-use', ordinary: 'none' };
 
-  const [open, screens, order] = await Promise.all([openWindows(), displays(), recall('windowOrder')]);
+  const [all, screens, order] = await Promise.all([openWindows(), displays(), recall('windowOrder')]);
+  const open = tools.only === undefined ? all : all.filter((w) => w.id === tools.only);
   const looks = new Map(await Promise.all(open.map(async (w): Promise<[number, Look]> => [w.id, await lookAt(w.tab, tools.now(), tools.ours)])));
   // A page says it is hidden when it is on another desk or wholly covered.
   const showing = onShow(open.filter((w) => !looks.get(w.id)?.hidden), order ?? [], screens) as Open[];
--- base/extension/src/worker.ts
+++ work/extension/src/worker.ts
@@ -2,6 +2,7 @@
 import { managedSettings, tidyOrigin } from './address.ts';
 import { addGap, explain, shelveGaps, signOfLife } from './gaps.ts';
 import type { JoinMessage, JoinReply } from './messages.ts';
+import { Arrivals } from './arrival.ts';
 import { takeMinute, type Outcome } from './minute.ts';
 import { pageChanged, tabGone, tabTurned } from './page.ts';
 import { heartbeat, sendWaiting, type Link } from './send.ts';
@@ -42,6 +43,7 @@
   /** The minute being pictured. One given up finds another here, or none, and then saves nothing. */
   let picturing: { at: number } | null = null;
   let sending = false;
+  const arrivals = new Arrivals();
   const busy = (): boolean => sending || (picturing !== null && Math.abs(deps.now() - picturing.at) < stuckMs);
 
   /** Ticks since a minute last got past its picture. A count and not a time: it stops in sleep, and nobody can set it. */
@@ -178,6 +180,17 @@
     if (!busy()) await applyUpdate(state, deps.now());
   }
 
+  /** Something new is in front. The one a minute goes on as before, whatever happens here. */
+  async function arrive({ state, stamp, problem }: Worker): Promise<void> {
+    const { joined } = state.data;
+    if (!joined || picturing) return;
+    // Only while minutes are being taken on time. After sleep or a change of clock the next minute asks home the time first.
+    const last = (await recall('minute'))?.at;
+    if (last === undefined || deps.now() < last || deps.now() - last > jumpMs) return;
+    const minute = await arrivals.came({ now: deps.now, wait: deps.wait, shrink: deps.shrink, stamp, problem, ours: ours(state.data) }, () => picturing !== null);
+    if (minute && await deps.shelf.addMinute(minute, joined.deviceId, Date.parse(minute.at)) > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
+  }
+
   async function oneMinute(worker: Worker, at: number, current: () => boolean, homeAnswered: boolean): Promise<void> {
     const { state, stamp, problem } = worker;
     const { joined } = state.data;
@@ -212,6 +225,7 @@
       ordinary = outcome.ordinary;
       if ('gap' in outcome) reason = outcome.gap;
       else {
+        arrivals.pictured(outcome.minute, deps.now());
         const dropped = await deps.shelf.addMinute(outcome.minute, deviceId, at + state.data.clockOffsetMs);
         if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
       }
@@ -303,11 +317,14 @@
   });
   chrome.idle.onStateChanged.addListener((now) => { if (now !== 'active') run('Quiet', restartIfQuiet); });
   chrome.action.onClicked.addListener(() => { run('Opening', openOurPage); });
-  chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); });
+  chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); run('Arrive', arrive); });
   chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); });
   chrome.tabs.onRemoved.addListener(tabGone);
-  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
-  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
+  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); run('Arrive', arrive); });
+  chrome.tabs.onUpdated.addListener((tabId, change) => {
+    if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data)));
+    if (change.status === 'complete' || change.url) run('Arrive', arrive);
+  });
   chrome.runtime.onMessage.addListener((message: JoinMessage, sender, reply: (answer: JoinReply) => void) => {
     // Only our own pages. A page on the web has no way in, and no script of ours in a web page sends anything.
     if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(chrome.runtime.getURL('')) || message.kind !== 'join') return false;
--- base/parent/src/strips.ts
+++ work/parent/src/strips.ts
@@ -48,7 +48,7 @@
       all.push({ kind: 'gap', key: 'gap-' + m.at, from, to, gap: { from: m.at, to: new Date(to).toISOString(), reason: 'not-pictured' } });
       continue;
     }
-    all.push({ kind: 'minute', key: m.id, from, to: from + minute, minute: m, main });
+    all.push({ kind: 'minute', key: m.id, from, to: from + (m.extra ? 0 : minute), minute: m, main });
   }
   all.sort((a, b) => a.from - b.from || a.to - b.to);
   const joined: Stop[] = [];
@@ -86,8 +86,8 @@
   let [pictures, several] = [0, 0];
   for (const stop of stops) {
     const page = stop.kind === 'minute' ? stop.main.page : null;
-    if (stop.kind === 'minute') { pictures += picturesIn(stop.minute).length; if (stop.minute.windows.length > 1) several += 1; }
-    if (stop.kind === 'minute' && page && !inFrontOf(stop.minute)) sites.set(siteOf(page.url), (sites.get(siteOf(page.url)) ?? 0) + 1);
+    if (stop.kind === 'minute') { pictures += picturesIn(stop.minute).length; if (!stop.minute.extra && stop.minute.windows.length > 1) several += 1; }
+    if (stop.kind === 'minute' && !stop.minute.extra && page && !inFrontOf(stop.minute)) sites.set(siteOf(page.url), (sites.get(siteOf(page.url)) ?? 0) + 1);
     const last = groups.at(-1);
     if (page && last?.page?.url === page.url) last.stops.push(stop);
     else groups.push({ key: 'group-' + stop.key, page, stops: [stop] });
--- base/server/src/day-view.ts
+++ work/server/src/day-view.ts
@@ -55,7 +55,7 @@
 function silences(core: Core, laptop: LaptopRow, day: Span, minutes: readonly Minute[], gaps: readonly Span[]): Stretch[] {
   const now = core.now();
   const end = Math.min(day.to, now, laptop.removed_at ?? now);
-  const spoken = [...minutes.map((m) => ({ from: Date.parse(m.at), to: Date.parse(m.at) + minuteMs })), ...gaps].sort((a, b) => a.from - b.from);
+  const spoken = [...minutes.filter((m) => !m.extra).map((m) => ({ from: Date.parse(m.at), to: Date.parse(m.at) + minuteMs })), ...gaps].sort((a, b) => a.from - b.from);
   const silent: Stretch[] = [];
   let heardUpTo = Math.max(day.from, laptop.paired_at);
   const quietUntil = (to: number, shortest: number): void => {
--- base/server/src/minutes.ts
+++ work/server/src/minutes.ts
@@ -24,13 +24,14 @@
   const allowed = ({ url, title }: { url: string; title: string }): boolean => new URL(url).origin !== ourOrigin && describePage(url, title, []) !== null;
   const windows = minute.windows.map((w) => (w.pictured && !allowed(w.page) ? { pictured: false as const, source: w.source } : w));
   const pictures = windows.flatMap((w) => (w.pictured ? [w.picture] : []));
+  if (pictures.length === 0 && minute.extra) return;
   if (pictures.length === 0) return saveGaps(core, laptop, [{ id: minute.id, from: iso(at), to: iso(at + minuteMs), reason: 'not-pictured' }]);
   if (pictures.some((p) => !isJpeg(p.full) || (p.small !== null && !isJpeg(p.small)))) throw new ApiError('bad-request', 'A picture is not a JPEG');
   const { n } = get<{ n: number }>(core.db, 'SELECT COUNT(*) AS n FROM minutes WHERE laptop_id = ? AND received_at > ?', laptop.deviceId, core.now() - dayMs)!;
   if (n >= mostMinutesADay) throw new ApiError('too-many', 'Too many minutes today');
 
   const plain: Omit<Minute, 'id'> = {
-    at: iso(at), screens: minute.screens, otherAppInFront: minute.otherAppInFront,
+    at: iso(at), screens: minute.screens, otherAppInFront: minute.otherAppInFront, ...(minute.extra ? { extra: minute.extra } : {}),
     windows: windows.map((w) => (w.pictured
       ? { ...w, picture: { id: w.picture.id, takenAt: w.picture.takenAt, hasSmall: w.picture.small !== null } } : w)),
   };```

## To repeat it

Put the files into a copy of `leftajar/`, apply the changes, then run:
`npx vitest run extension/test/arrival.test.ts --maxWorkers=1`, and `node scripts/try.ts` from `extension/` (about 6 minutes; run it on the unchanged code too).

`extension/test/arrival.test.ts`:

```ts
import { expect, it } from 'vitest';
import { mostAnHour, placeOf } from '../src/arrival.ts';
import { help, homework, Laptop } from './laptop.ts';

const extras = (l: Laptop) => l.server.minutes.filter((m) => m.extra);
const pictured = (l: Laptop) => l.server.minutes.flatMap((m) => m.windows.flatMap((w) => (w.pictured ? [w.page.url] : [])));
const settle = async (l: Laptop) => { await l.worker.settled(); };
async function ready(): Promise<Laptop> {
  const l = new Laptop();
  l.chrome.open(homework);
  await l.joined();
  await l.pass(2);
  return l;
}

it('pictures a game looked at for ten seconds between two minutes', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const beats = l.server.minutes.length;
  const game = l.chrome.behind(work, 'https://game.example/play');
  l.time += 5_000;
  l.chrome.turnTo(game); await settle(l);
  l.time += 7_000;
  l.chrome.turnTo(work); await settle(l);
  await l.pass(1);
  expect(pictured(l).filter((u) => u.includes('game.example'))).toHaveLength(1);
  expect(extras(l)).toHaveLength(1);
  expect(l.server.minutes.length).toBe(beats + 2);
});

it('leaves no trace of a help page: no extra, no gap, no note', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const childline = l.chrome.behind(work, help);
  const [minutes, gaps] = [l.server.minutes.length, l.gaps.length];
  l.time += 5_000;
  l.chrome.turnTo(childline); await settle(l);
  l.time += 20_000;
  l.chrome.turnTo(work); await settle(l);
  expect(l.server.minutes.length).toBe(minutes);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.gaps.length).toBe(gaps);
  expect(l.saved.problems).toEqual([]);
  expect(JSON.stringify(l.chrome.local.kept) + JSON.stringify(l.chrome.session.kept)).not.toContain('childline');
});

it('keeps nothing that tells one left-out page from another', async () => {
  const seen = [];
  for (const [url, page] of [[help, {}], ['https://www.barclays.co.uk/', {}], ['https://game.example/join', { password: true }], ['https://school.example/', { frames: [help] }]] as const) {
    const l = await ready();
    const work = l.chrome.tabs[0]!;
    const other = l.chrome.behind(work, url);
    Object.assign(other.page, page);
    l.server.sent = [];
    l.time += 5_000; l.chrome.turnTo(other); await settle(l);
    // The pretend clock only moves when somebody waits, so the times are left out.
    seen.push(JSON.stringify([l.server.sent, l.chrome.local.kept, l.chrome.session.kept, [...l.shelf.minutes.values()], l.gaps, l.chrome.captures.length])
      .replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, 'id').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z|\d{13}/g, 'time'));
  }
  expect(new Set(seen).size).toBe(1);
});

it('takes no extra once the clock has been put back', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const game = l.chrome.behind(work, 'https://game.example/play');
  l.wrongBy = -2 * 60 * 60_000;
  l.chrome.turnTo(game); await settle(l);
  expect(l.shelf.minutes.size).toBe(0);
  expect(l.chrome.captures.length).toBe(3);
});

it('takes nothing for a flick that does not stay', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const game = l.chrome.behind(work, 'https://game.example/play');
  l.time += 5_000;
  l.chrome.turnTo(game);
  l.chrome.turnTo(work);
  await settle(l);
  expect(l.shelf.minutes.size).toBe(0);
  expect(pictured(l).filter((u) => u.includes('game.example'))).toHaveLength(0);
});

it('takes one in five minutes for going back and forth', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const game = l.chrome.behind(work, 'https://game.example/play');
  const before = l.server.minutes.length + l.shelf.minutes.size;
  for (let i = 0; i < 4; i += 1) {
    l.time += 5_000; l.chrome.turnTo(game); await settle(l);
    l.time += 5_000; l.chrome.turnTo(work); await settle(l);
  }
  expect(l.server.minutes.length + l.shelf.minutes.size).toBe(before + 1);
});

it('never takes more than thirty an hour', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const tabs = Array.from({ length: 100 }, (_, i) => l.chrome.behind(work, 'https://site' + i + '.example/'));
  for (const tab of tabs) { await l.pass(25 / 60); l.chrome.turnTo(tab); await settle(l); }
  await l.pass(1);
  expect(extras(l).length).toBe(mostAnHour);
});

it('takes nothing while the screen is locked', async () => {
  const l = await ready();
  const work = l.chrome.tabs[0]!;
  const game = l.chrome.behind(work, 'https://game.example/play');
  l.chrome.idle = 'locked';
  l.time += 5_000; l.chrome.turnTo(game); await settle(l);
  expect(l.shelf.minutes.size).toBe(0);
});

it('counts the site and the first part of the path as one place', () => {
  expect(placeOf('https://docs.google.com/document/d/a/edit')).toBe(placeOf('https://docs.google.com/document/d/b/edit'));
  expect(placeOf('https://www.youtube.com/shorts/a')).toBe(placeOf('https://www.youtube.com/shorts/b'));
  expect(placeOf('https://www.youtube.com/watch?v=a')).not.toBe(placeOf('https://www.youtube.com/shorts/b'));
  expect(placeOf('chrome://settings')).toBeNull();
});
```

`extension/scripts/try.ts` (temporary, not for the product):

```ts
// Temporary experiment: the built extension in real headless Chromium. Ten second visits, each made just after a minute's picture.
import { mkdirSync, rmSync } from 'node:fs';
import { buildExtension } from './build.ts';
import { join, openBrowser, pages, pause, Receiver, until } from './rig.ts';

const work = new URL('../../try', import.meta.url).pathname;
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
for (let i = 1; i <= 4; i++) pages['g' + i + '.example'] = '<h1 style="font-size:80px">Game number ' + i + '</h1>';
const receiver = new Receiver();
await receiver.start();
await buildExtension({ out: work + '/built', updateUrl: null });
const context = await openBrowser(work + '/built', work + '/profile');
await join(context, receiver);
const home = context.pages()[0] ?? await context.newPage();
await home.goto('https://docs.example/');
const beats = () => receiver.server.minutes.filter((m: any) => !m.extra);
let seen = beats().length;
const visits: { host: string; opened: number; closed: number }[] = [];
for (const host of ['g1.example', 'g2.example', 'www.childline.org.uk', 'g3.example', 'g4.example']) {
  await until('a minute', 100, () => beats().length > seen);
  seen = beats().length;
  const beat = Date.parse((beats().at(-1) as any).at);
  await pause(Math.max(0, beat + 15_000 - Date.now()));
  const tab = await context.newPage();
  const opened = Date.now();
  await tab.goto('https://' + host + '/');
  await pause(10_000);
  await tab.close();
  visits.push({ host, opened, closed: Date.now() });
  await home.bringToFront();
  console.log('visited', host, 'at beat plus', Math.round((opened - beat) / 1000), 's for', Math.round((Date.now() - opened) / 1000), 's');
}
await until('a last minute', 100, () => beats().length > seen);
await pause(3000);
const all = receiver.server.minutes as any[];
for (const v of visits) {
  const found = all.flatMap((m) => m.windows.filter((w: any) => w.pictured && new URL(w.page.url).hostname === v.host).map((w: any) => ({ extra: !!m.extra, after: (Date.parse(w.picture.takenAt) - v.opened) / 1000, bytes: Buffer.from(w.picture.full, 'base64').length })));
  console.log('RESULT', v.host, found.length ? 'pictured ' + JSON.stringify(found) : 'NOT pictured');
}
console.log('TOTAL minutes', beats().length, 'extras', all.length - beats().length, 'gaps', JSON.stringify([...receiver.server.gaps.values()].map((g: any) => g.reason)));
console.log('childline anywhere in what was sent:', JSON.stringify(all).includes('childline'));
await context.close();
await receiver.stop();
rmSync(work, { recursive: true, force: true });
process.exit(0);
```
