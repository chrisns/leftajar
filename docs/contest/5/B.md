# Time running out without a row

Paths are under `leftajar-next/trial/`. All of this is 0.2. 0.1 limits nothing.
**PROVEN** = run here on 23 December, or read in our code. **DOCUMENTED** = a linked source. **GUESS** = needs the named test.
Nothing has been tried on a Chromebook, with a real controller, with a real streamed game or with a child.

## 1. The answer

Rows come from three things: "you didn't tell me", "I lost my game" and "that's not fair". This mends the first two. No software mends the third.

1. **At zero, do not rely on the page.** Our worker puts our own "time is up" page in a new tab in front of the game. The game tab is not reloaded, moved or closed. It is muted, hidden and waiting.
2. **Click back on it and you get our page again.** Homework tabs work as usual.
3. **More time brings the same tab forward,** as it was left.
4. **Say the 10 and 3 minute warnings aloud** as well as writing them.
5. **Keep the cover** inside the page as the second lock, and the present behaviour as the last one, for when our worker is dead.

It needs no server change, one new permission (`tts`) and about 70 lines. I built it in a throwaway copy: section 5.

## 2. What is wrong now

| Fault | How sure |
|---|---|
| **A listed game is not always left when its time ends.** `typed.ts` can take a game page for one holding half-typed work, so it is covered and not left, and a cover does not stop everything under it | PROVEN, run with the real `page/main.ts` and a stand-in worker in Chromium 1234. The cause is already noted in `swarm/tune/16.md` and `redteam/16.md` |
| So the cover alone may not end such a game | GUESS for the game. See the sources in section 6 |
| **A listed game that is left loses what it had not saved.** The page is replaced by ours | PROVEN, same run |
| The cover needs the page's help: our script must be in it, its main thread free, and the page must not fight it | CODE. Known: `redteam/11.md` |
| Warnings are silent notes for 12 seconds. Over a full-screen game the strip is hidden | CODE, `page/corner.ts` |
| A warning is up to half a minute late from the worker: it sets no alarm for the warning time | CODE, `worker.ts`, `comeBack` |

## 3. Exact behaviour

| When | The child | Notes |
|---|---|---|
| 10 minutes left | The note, and the same words spoken: "About 10 min of fun left today." | Words come from `warning()`, so T16.1's "Find a place to stop." is spoken too |
| 3 minutes left | The same, with T16.1's "Save now." | No site is ever named aloud |
| Zero, or fun hours end, or a parent's stop, or the night close | A new tab opens in front: the usual title and words, "What you were doing is kept, just as you left it. Do not turn the laptop off.", the ask button and Childline | Only for the tab in front of the child |
| They click the game tab | Back to our page | A split second of the covered game may show |
| They click a homework or help tab | It opens. Nothing happens to it | |
| A parent says yes, gives minutes, or the day turns | The game tab comes forward with its sound. Our tab closes | |
| Installed web app or pop-up window (no row of tabs) | The window is minimised and our page opens | GUESS on ChromeOS |
| Split view with homework beside the game | The cover only, as today | Putting a page in front would take the homework away too |
| "Closed" or "Ask first" site | The cover only, as today | Parking would stop the Back button working |
| A page that was never open | The "not open" page, as today | Nothing to lose |
| Help sites and Chrome's own pages | Never parked, covered, spoken over or named | |

## 4. When things fail

| What fails | What still happens |
|---|---|
| Our script is missing from the page, or the page is frozen | The tab is still parked. PROVEN for the browser calls: 52 ms while a page's main thread was stuck (probe). The patch sends the covers first, so a stuck page can hold it back a few seconds. Moving `park()` above `deliver()` should cure that: not tried |
| The page removes or paints over our cover | The same: a page has no say in which tab is in front |
| Full screen | A tab switch should end it. GUESS: test 3 |
| Controller | A hidden page is given no new controller input [1][2]. It can still read the last reading. DOCUMENTED, not tried |
| Our worker is stopped and restarted | Nothing is remembered: a tab in front that the time has shut gets our page, and the tab to bring back is in that page's address. PROVEN with the pretend Chrome |
| Our worker is dead | As today: the page's own deadline, then the cover, and a listed game is left if nothing was typed. **Unsaved play can be lost here** |
| The browser restarts | Chrome reloads tabs, so the game's state is gone. Fun stays shut by the saved rules |
| Chrome refuses the new tab (while a tab is being dragged [3]) | The cover is already on. The next event tries again |
| Speech fails or the volume is off | The written note, as today |
| An update restarts the extension | Chrome should close our tab. The game shows until the next look parks it again. GUESS |
| Android apps | Nothing. We do not reach them |

## 5. The patch

Built on a copy of `leftajar-next/trial`. The tests for it are in section 11.

| Run, 23 December | Result |
|---|---|
| All `extension/test/enforce` tests with the patch, 8 of them new | **85 of 86 pass** |
| The one failure: "one page showing an alert does not hold up the rest" | **It fails the same way on the unchanged code,** run by itself: no cover in 15 seconds, both sides. It passed in the full run of the unchanged code earlier the same day (78 of 78). I did not find why. Someone should: it guards that a stop gets through |
| Type check of the extension with the patch | Passes |
| The patched `park.ts`, bundled unchanged into a bare extension, on real Chromium | One page after three calls. Parked again after a click back. Game in front and our page gone when time returned |

Not run: the whole patched extension joined to a server in a browser.

Three old expectations change on purpose, and are worth a look: a shut listed game is now told `game: false`; a `data:` or saved-file game in front is parked, not moved to "not open" (two tests).

```diff
--- /dev/null
+++ b/extension/src/enforce/park.ts
@@ -0,0 +1,47 @@
+import type { Why } from './cover-words.ts';
+import { notOpen } from './network-name.ts';
+import type { Seen } from './look.ts';
+
+/** Shut by the time and not by what it is: it was allowed a little while ago and will be again. 'closed' and 'ask' are not: Back must work there. */
+export const forTime = (shut: Why | null): boolean => shut === 'no-time-left' || shut === 'fun-closed' || shut === 'stopped' || shut === 'laptop-closed';
+
+const ours = (): string => chrome.runtime.getURL(notOpen) + '?kept=';
+const keptBy = (url: string): number | null => (url.startsWith(ours()) ? Number.parseInt(url.slice(ours().length), 10) : null);
+
+const origin = (url: string): string => (URL.canParse(url) ? new URL(url).origin : url);
+
+/**
+ * Takes a shut page off the screen without touching it: our own page goes in front. A hidden page draws no frames and hears no
+ * key or controller, nothing in it is lost, and it has no say in the matter: frozen, full screen or without our script.
+ * Nothing is remembered here. The tab to bring back is named in our own page's address, so a new worker carries straight on.
+ * held: the tabs shut by the time. seen: who is in front of the child.
+ */
+export async function park(seen: Seen, held: ReadonlySet<number>): Promise<void> {
+  const all = await chrome.tabs.query({});
+  // Ours for that tab only if the tab is still on the same site: after a restart of the browser the numbers mean other tabs.
+  const waiting = new Map(all.flatMap((t) => {
+    const url = t.pendingUrl || t.url || '';
+    const kept = keptBy(url);
+    const there = kept === null ? undefined : all.find((o) => o.id === kept);
+    return t.id === undefined || (there && origin(there.url ?? '') !== origin(url.slice(url.indexOf('#') + 1))) || kept === null ? [] : [[kept, t] as const];
+  }));
+  // Open again: bring it forward where our page stood, and take our page away. If the child closed it, our page stays.
+  for (const [kept, page] of waiting) {
+    if (held.has(kept) || !all.some((t) => t.id === kept)) continue;
+    if (page.active) await chrome.tabs.update(kept, { active: true });
+    await chrome.tabs.remove(page.id!);
+  }
+  for (const tab of seen.tabs) {
+    // Split view: the other half may be homework, and putting a page in front would take that away too. The cover alone.
+    if (!tab.showing || !held.has(tab.id) || (all.find((t) => t.id === tab.id)?.splitViewId ?? -1) >= 0) continue;
+    const url = ours() + tab.id + '#' + tab.url;
+    const window = await chrome.windows.get(tab.windowId);
+    const page = waiting.get(tab.id);
+    // An installed web app or a pop-up has no row of tabs to put ours in.
+    if (window.type !== undefined && window.type !== 'normal') {
+      await chrome.windows.update(tab.windowId, { state: 'minimized' });
+      if (!page) await chrome.windows.create({ url, focused: true });
+    } else if (page && page.windowId === tab.windowId) await chrome.tabs.update(page.id!, { active: true });
+    else await chrome.tabs.create({ url, windowId: tab.windowId, active: true });
+  }
+}
--- a/extension/src/enforce/deliver.ts
+++ b/extension/src/enforce/deliver.ts
@@ -8,6 +8,7 @@
 import { within } from './small.ts';
 import type { State } from './state.ts';
 import { coverFor } from './cover-words.ts';
+import { forTime } from './park.ts';
 import { minutes, warning } from './words.ts';
 
 export const notOpenPage = (url: string): string => chrome.runtime.getURL(notOpen) + '#' + url;
@@ -30,7 +31,8 @@
     kind: 'leftajar-page', say,
     cover: judged.shut && graceUntil === null ? coverFor(judged.shut, judged.buttons) : null,
     // Only a site the parents themselves put down as a game. One that is merely on no list may hold a drawing.
-    game: closest(judge.sites, tab.url)?.kind === 'just-play' && !judge.heldWork(tab.url),
+    // Shut by the time, an open page is parked (park.ts) and never left. The page still leaves a listed game by itself if nobody answers it.
+    game: !forTime(judged.shut) && closest(judge.sites, tab.url)?.kind === 'just-play' && !judge.heldWork(tab.url),
     stop: until === null ? null : {
       inMs, at: until - offsetMs, cover: coverFor(why, []),
       warnings: (judge.rules?.warnAt ?? []).filter((m) => m * 60_000 < inMs)
@@ -44,7 +46,7 @@
 export type Told = Map<number, string>;
 
 /** Gives every tab its orders at once. Safe to repeat. True for a page that heard. */
-export async function deliver(state: State, seen: Seen, orders: ReadonlyMap<number, ForPage>, lastTold: Told): Promise<ReadonlySet<number>> {
+export async function deliver(state: State, seen: Seen, orders: ReadonlyMap<number, ForPage>, lastTold: Told, held: ReadonlySet<number> = new Set()): Promise<ReadonlySet<number>> {
   const heard = new Set<number>();
   await Promise.all(seen.tabs.map(async (tab) => {
     const order = orders.get(tab.id);
@@ -54,7 +56,7 @@
     const key = tab.shown + JSON.stringify({ ...order, stop: order.stop?.cover.title });
     if (order.stop === null && order.say.length === 0 && lastTold.get(tab.id) === key) return;
     if (order.cover) await silence(state, tab);
-    if (await tell(tab, order)) { heard.add(tab.id); lastTold.set(tab.id, key); }
+    if (await tell(tab, order, held.has(tab.id))) { heard.add(tab.id); lastTold.set(tab.id, key); }
     if (!order.cover) await giveSoundBack(state, tab);
   }));
   const open = new Set(seen.tabs.map((t) => t.id));
@@ -63,13 +65,13 @@
   return heard;
 }
 
-async function tell(tab: OpenTab, order: ForPage): Promise<boolean> {
+async function tell(tab: OpenTab, order: ForPage, parked: boolean): Promise<boolean> {
   const send = async (): Promise<true> => { await chrome.tabs.sendMessage(tab.id, order, { frameId: 0 }); return true; };
   if (await within(send(), 2000)) return true;
   // Open since before we were installed or updated, so it has no script of ours, or an old one that hears nothing.
   const put = await within(chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['page.js'], injectImmediately: true }), 2000);
   if (put && await within(send(), 2000)) return true;
-  if (!order.cover) return false;
+  if (!order.cover || parked) return false;
   // A page that cannot hold our script, such as data:, cannot be typed in through us either. Moved off, unless it has gone by itself.
   const current = await chrome.tabs.get(tab.id).catch(() => null);
   if (put === null && current?.url === tab.shown && !/^https?:/.test(tab.shown)) await chrome.tabs.update(tab.id, { url: notOpenPage(tab.url === elsewhere ? tab.shown : tab.url) }).catch(() => undefined);
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -9,6 +9,7 @@
 import type { Act, ForPage, FromOurs, FromPage, Reply, Say, View } from './messages.ts';
 import { keepAsk, keepClaim, myTime } from './my-time.ts';
 import { apply, compile } from './network.ts';
+import { forTime, park } from './park.ts';
 import { notOpen } from './network-name.ts';
 import { plain, within } from './small.ts';
 import { State } from './state.ts';
@@ -126,7 +127,9 @@
       if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
       return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until)] as const;
     }));
-    const heard = await deliver(s, seen, wanted(judge, seen, orders), pagesTold);
+    const held = new Set(seen.tabs.filter((t) => forTime(judged.get(t.id)!.shut) && !(data.grace?.tab === t.id && now < data.grace.until)).map((t) => t.id));
+    const heard = await deliver(s, seen, wanted(judge, seen, orders), pagesTold, held);
+    await park(seen, held).catch((error: unknown) => { data.trouble = 'A shut page could not be put away: ' + plain(error); });
     for (const n of data.news) if (!n.said && [...heard].some((id) => say.get(id)?.some((x) => x.id === n.id))) n.said = true;
     stopAt.clear();
     for (const [id, order] of orders) if (order.stop && !order.cover) stopAt.set(id, now + order.stop.inMs);
@@ -171,6 +174,8 @@
       const point = due && (told?.points[due.why] ?? []).toSorted((a, b) => a - b)[0];
       const opened = isWork(soonest) && !isAtHome(judge.sites, soonest.question.url);
       if (due) for (const t of showing) say.set(t.id, [{ id: `warn-${point}-${due.why}`, text: warning(due.secondsLeft, due.why, opened) }]);
+      // Said aloud too: heard over a full screen or a game, and needs nothing from the page. It names no site.
+      if (due && showing.length > 0) chrome.tts?.speak(warning(due.secondsLeft, due.why, opened), { enqueue: false });
     }
     const fresh = data.news.filter((n) => !n.said).map(({ id, text }) => ({ id, text }));
     // On a covered page as well: "15 more minutes" is good news there.
@@ -198,6 +203,8 @@
   async function comeBack(judge: Judge, all: readonly Judged[], now: number, offsetMs: number, graceUntil: number | null): Promise<void> {
     const times = [...all, judge.of('https://unlisted.invalid/')].flatMap((j) => [j.askAgainAt, j.deadline]).filter((t) => t !== null).map((t) => Date.parse(t));
     if (graceUntil !== null) times.push(graceUntil);
+    // Wake for the warnings themselves, not only at the next tick after them.
+    for (const j of all) if (j.deadline !== null) for (const m of judge.rules?.warnAt ?? []) times.push(Date.parse(j.deadline) - m * minute);
     const soon = Math.min(...times.filter((t) => t > now));
     if (Number.isFinite(soon)) await chrome.alarms.create(next, { when: soon - offsetMs + 50 });
     const alarm = await chrome.alarms.get(tick);
--- a/extension/src/enforce/our-page.ts
+++ b/extension/src/enforce/our-page.ts
@@ -49,6 +49,11 @@
 async function show(): Promise<void> {
   if (gone) return;
   const { view: v, alone, mayGo } = await view();
+  // The page we stand for is still open behind us: show that one, as it was, and go. Gone: open it afresh, as before.
+  const kept = Number(new URLSearchParams(location.search).get('kept'));
+  if (mayGo && kept > 0) {
+    try { await chrome.tabs.update(kept, { active: true }); gone = true; window.close(); return; } catch { /* the child closed it */ }
+  }
   if (mayGo && triesLeft()) { gone = true; location.replace(wanted!); return; }
   const key = JSON.stringify([v, alone, mayGo]);
   // Do not wipe what the child is reading or writing.
@@ -68,6 +73,7 @@
   childline.append(link);
   const parts: (HTMLElement | null | false)[] = [
     wanted ? p(new URL(wanted).hostname.replace(/^www\./, ''), 'p', 'site') : null,
+    v.cover && new URLSearchParams(location.search).has('kept') ? p('What you were doing is kept, just as you left it. Do not turn the laptop off.') : null,
     p(v.cover?.title ?? (!wanted ? 'My time' : mayGo ? 'This page should be open now' : 'This page cannot open just now'), 'h1'),
     v.cover ? p(v.cover.body) : null, v.opens ? p('It opens at ' + v.opens + '.') : null,
     v.fun === null ? p('No limits have been set.') : p(`Fun left today: ${v.fun}. Free time for finding out: ${v.trust}.`),
--- a/extension/static/manifest.json
+++ b/extension/static/manifest.json
@@ -6,7 +6,7 @@
   "background": { "service_worker": "worker.js" },
   "action": { "default_title": "Pictures are on. Click to see them.", "default_icon": { "16": "icons/on-16.png", "32": "icons/on-32.png" } },
   "icons": { "16": "icons/on-16.png", "32": "icons/on-32.png", "48": "icons/on-48.png", "128": "icons/on-128.png" },
-  "permissions": ["alarms", "declarativeNetRequest", "idle", "scripting", "storage", "system.display", "tabs", "unlimitedStorage", "webNavigation"],
+  "permissions": ["alarms", "declarativeNetRequest", "idle", "scripting", "storage", "system.display", "tabs", "tts", "unlimitedStorage", "webNavigation"],
   "host_permissions": ["<all_urls>"],
   "content_scripts": [{ "matches": ["http://*/*", "https://*/*"], "js": ["page.js"], "run_at": "document_start" }],
   "web_accessible_resources": [{ "resources": ["not-open.html"], "matches": ["http://*/*", "https://*/*"] }],
```

Not tested: the new line on our page, and the page's own "bring the tab forward" lines. Both need a browser.

## 6. Evidence

| Claim | How sure |
|---|---|
| Putting our tab in front hides the game and its frame: **0 frames drawn in 5 seconds**, a 100 ms timer slowed to 1 a second, typed words and the game's level unchanged, no reload, no "Leave site?" | PROVEN, headless Chromium 1234, a small probe extension, no developer tools attached |
| Clicking back (done by the probe, not a mouse) was undone in 12 ms, with a direct listener. The patch waits for a full look instead, so it may be slower | PROVEN for the probe. GUESS for the patch on a Chromebook |
| A minimised pop-up window's page is hidden | PROVEN, headless only |
| `requestAnimationFrame` pauses in background tabs | DOCUMENTED [4] |
| Chromium samples controllers only while the page is visible | DOCUMENTED [1][2], source read |
| `chrome.tts` exists in the worker (180 voices on a desktop computer) | PROVEN on a desktop computer. Nothing was spoken. GUESS that it is heard on the Chromebook over a game [5] |
| A hidden page's timers slow further after 5 minutes, except while WebRTC is in use. A game stream over WebRTC, as a streamed game is thought to be, is not slowed | DOCUMENTED [6] for the rule. GUESS for a streamed game |

Sources, read 23 December 2026:
1. https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/modules/gamepad/navigator_gamepad.cc (main branch)
2. https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/core/frame/platform_event_controller.cc (main branch)
3. https://developer.chrome.com/docs/extensions/reference/api/tabs (9 November 2026)
4. https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame (no date noted)
5. https://developer.chrome.com/docs/extensions/reference/api/tts (21 December 2026)
6. https://developer.chrome.com/blog/timer-throttling-in-chrome-88 (18 January 2021)

## 7. What it costs

- About 70 lines in the extension, 47 of them one new file. About half a day to join and review (GUESS).
- One more permission, `tts`. We install by policy, so there should be no prompt (GUESS).
- One tab query at each look.
- A parked game stays in memory. We already ask Chrome not to discard it. A small Chromebook under strain may still do so (GUESS).

## 8. What it gives up

- **An online match goes on without them.** Their player may die. Only the warnings help.
- A game driven by timers, not by frames, creeps on slowly while parked.
- A streaming service may end an idle session. Whether it saved is the service's business (GUESS).
- A held stick stays "held" in the last reading (DOCUMENTED). A frame-driven game is not drawing, so nothing moves (GUESS for others).
- The game may flash for a moment when clicked, and a child can do that on purpose. It buys them a glimpse.
- A new tab appears by itself. A child may find that odd the first time. Show them once.
- A parent's "Stop now" no longer destroys a listed game. It waits.
- Split view and a dead worker are no better than today.
- While our page is in front, that window gets no picture, as our own pages never do. The parent sees "No pictures of this page".
- The extra wake-ups at the warning times are in the patch with no test of their timing.
- A tab dragged into its own window gets its own "time is up" page. Clutter, no harm.

**Not worth building:** "Finish my go". Nothing is lost, so a parent's yes puts them exactly where they were. A free five minutes a day only teaches that 60 means 65.

## 9. How to prove it, and when to drop it

Run `npx vitest run extension/test/enforce` first. Then on a trial Chromebook, pretend account, a parent beside:

| # | Do | Pass | If it fails |
|---|---|---|---|
| 1 | A listed game that the page script cannot leave: let 3 minutes run out, then give 5 minutes | The game did not go on. Same screen on return | If it still goes on, leave listed games as today |
| 2 | The same with a streamed game, not saved. Wait 2, then 10 minutes before giving time | Back in the session at 2. Note what 10 does | Keep "Save now" and say the stream may drop |
| 3 | A full-screen game at 3 minutes and at zero | Warning heard. Full screen ends at zero | No speech: a chime from an offscreen page. Full screen stays: minimise the window |
| 4 | An installed web app, and split view with a document | App minimised. Document usable | Say so in the parent notes |
| 5 | Zero, then close our tab, restart the worker, drag the game tab out | Our page each time, never more than one for each window | Do not ship |
| 6 | Three evenings: did they hear the 3 minute warning, and did anything get lost? | Heard 2 of 3. Nothing lost | Add a 1 minute warning (`warnAt` allows it) |

## 10. For a parent, one line each

- The laptop will speak the two warnings. Say now if you would rather it did not.
- At zero the game is put away, not thrown away. Saying yes gives it back.

## 11. The tests

```diff
--- /dev/null
+++ b/extension/test/enforce/parked.test.ts
@@ -0,0 +1,85 @@
+import { expect, test } from 'vitest';
+import { help, homework, juniper, Laptop, leaving, cloudgame, told, video } from './laptop.ts';
+
+const ours = (id: number, url: string): string => 'chrome-extension://fake/not-open.html?kept=' + id + '#' + url;
+const front = (laptop: Laptop) => laptop.chrome.tabs.find((t) => t.active)!;
+
+test('fun runs out: the game is put behind our page, hidden, whole and not navigated, and stays behind it', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(1) });
+  // A game whose page the page script would not leave.
+  const game = laptop.chrome.open(cloudgame, { typed: true });
+  await laptop.boot();
+  await laptop.pass(61);
+  expect([game.url, front(laptop).url, game.page.hidden, game.mutedInfo.muted]).toEqual([cloudgame, ours(game.id, cloudgame), true, true]);
+  expect(told(game)).toMatchObject({ cover: { title: "Today's fun time is used up" }, game: false });
+  laptop.chrome.show(game); // the child clicks back
+  await laptop.look();
+  expect([front(laptop).url, laptop.chrome.tabs.length]).toEqual([ours(game.id, cloudgame), 2]);
+});
+
+test('a new worker carries on and does not make a second page', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
+  const game = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  laptop.chrome.killWorker();
+  await laptop.boot();
+  laptop.chrome.show(game);
+  await laptop.look();
+  expect(laptop.chrome.tabs.map((t) => t.url)).toEqual([cloudgame, ours(game.id, cloudgame)]);
+});
+
+test('more time: the game comes back where it was, with its sound, and our page goes', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
+  const game = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  laptop.chrome.killWorker();
+  laptop.chrome.local.kept['enforce.orders'] = [{ id: 'o', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'give', day: '2026-12-08', minutes: 15 } }];
+  await laptop.boot();
+  await laptop.look();
+  expect([laptop.chrome.tabs.map((t) => t.url), game.active, game.mutedInfo.muted]).toEqual([[cloudgame], true, false]);
+});
+
+test('homework and help are never put away, and can be used while a game waits', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
+  const game = laptop.chrome.open(video);
+  const work = laptop.chrome.tab(homework);
+  const call = laptop.chrome.tab(help);
+  await laptop.boot();
+  expect(laptop.chrome.tabs.length).toBe(3);
+  laptop.chrome.show(work);
+  await laptop.look();
+  expect([work.active, call.url, game.url, laptop.chrome.tabs.length]).toEqual([true, help, video, 3]);
+});
+
+test('a site that is closed, not timed, is covered where it is, so that Back still works', async () => {
+  const laptop = new Laptop();
+  const tab = laptop.chrome.open('https://www.youtube.com/');
+  await laptop.boot();
+  laptop.chrome.slip(tab, 'https://www.youtube.com/shorts/abc');
+  await laptop.look();
+  expect([told(tab)?.cover?.title, laptop.chrome.tabs.length]).toEqual(['This site is closed', 1]);
+});
+
+test('an installed app window has no tabs: it is minimised', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
+  const game = laptop.chrome.open(cloudgame, {}, { type: 'app' } as never);
+  await laptop.boot();
+  expect(laptop.chrome.windows.find((w) => w.id === game.windowId)!.state).toBe('minimized');
+  expect(front(laptop).url === ours(game.id, cloudgame) || laptop.chrome.tabs.some((t) => t.url === ours(game.id, cloudgame))).toBe(true);
+});
+
+test('split view: the other half stays usable, so the cover alone is used', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
+  const game = laptop.chrome.open(cloudgame);
+  game.splitViewId = 7;
+  await laptop.boot();
+  expect([laptop.chrome.tabs.length, told(game)?.cover?.title]).toEqual([1, "Today's fun time is used up"]);
+});
+
+test('each warning is spoken once, and a page that cannot hear us changes nothing', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(12) });
+  laptop.chrome.open(cloudgame, { script: false, canHold: false });
+  await laptop.boot();
+  await laptop.pass(11.5 * 60);
+  expect(laptop.chrome.spoken.map((s) => s.slice(0, 12))).toEqual(['About 10 min', 'About 3 min ']);
+});
--- a/extension/test/enforce/fake-chrome.ts
+++ b/extension/test/enforce/fake-chrome.ts
@@ -43,6 +43,7 @@
   windows: FakeWindow[] = [];
   tabs: FakeTab[] = [];
   idle: 'active' | 'idle' | 'locked' = 'active';
+  spoken: string[] = [];
   alarms = new Map<string, { scheduledTime: number; periodInMinutes?: number }>();
   local = new Area();
   session = new Area();
@@ -86,7 +87,13 @@
       },
     },
     idle: { queryState: async () => this.idle, onStateChanged: this.events.onStateChanged },
-    windows: { onFocusChanged: this.events.onFocusChanged, getAll: async () => copy(this.windows) },
+    windows: {
+      onFocusChanged: this.events.onFocusChanged, getAll: async () => copy(this.windows),
+      get: async (id: number) => copy(this.windows.find((w) => w.id === id)),
+      update: async (id: number, { state }: { state: string }) => { this.windows.find((w) => w.id === id)!.state = state; },
+      create: async ({ url }: { url: string }) => { this.open(url, { canHold: false }); },
+    },
+    tts: { speak: (text: string) => { this.spoken.push(text); } },
     webNavigation: {
       onCommitted: this.events.onCommitted, onHistoryStateUpdated: this.events.onHistoryStateUpdated, onReferenceFragmentUpdated: this.events.onReferenceFragmentUpdated,
       getAllFrames: async ({ tabId }: { tabId: number }) => { const t = this.#tab(tabId); return [t.url, ...t.page.frames].map((url, frameId) => ({ url, frameId })); },
@@ -116,8 +123,11 @@
     tabs: {
       onRemoved: this.events.onRemoved, onActivated: this.events.onActivated, onUpdated: this.events.onUpdated,
       get: async (id: number) => copy(this.#tab(id)), query: async () => copy(this.tabs),
-      update: async (id: number, { url, muted }: { url?: string; muted?: boolean }) => {
+      create: async ({ url, windowId }: { url: string; windowId: number }) => { this.tab(url, { canHold: false }, windowId); },
+      remove: async (id: number) => { this.close(this.#tab(id)); },
+      update: async (id: number, { url, muted, active }: { url?: string; muted?: boolean; active?: boolean }) => {
         const tab = this.#tab(id);
+        if (active) this.show(tab);
         if (url !== undefined) tab.url = url;
         if (muted !== undefined) tab.mutedInfo.muted = muted;
       },
--- a/extension/test/enforce/shutting.test.ts
+++ b/extension/test/enforce/shutting.test.ts
@@ -16,7 +16,7 @@
   await laptop.pass(11.5 * 60);
   expect(said(tab)).toEqual(['About 10 min of fun left today.', 'About 3 min of fun left today.']);
   await laptop.pass(31);
-  expect(told(tab)).toMatchObject({ cover: { title: "Today's fun time is used up", ask: 'time' }, game: true });
+  expect(told(tab)).toMatchObject({ cover: { title: "Today's fun time is used up", ask: 'time' }, game: false }); // parked, never left
   expect(tab.mutedInfo.muted).toBe(true);
   expect(doc.page.heard.some((h) => h.cover ?? h.stop)).toBe(false);
   for (const url of [homework, drive, 'https://www.bbc.co.uk/bitesize/x', 'https://www.google.com/search?q=a', ...helpSites.map((d) => `https://${d}/`)]) expect(laptop.chrome.routed(url), url).toBe(url);
@@ -72,7 +72,8 @@
   const odd = laptop.chrome.tab('data:text/html,game', { canHold: false });
   await laptop.boot();
   expect(told(tab)?.cover).toBeTruthy();
-  expect(odd.url).toBe(notOpen('data:text/html,game'));
+  // In front of the child, so put away whole rather than moved off: the page is not lost.
+  expect([odd.url, laptop.chrome.tabs.some((t) => t.url.endsWith('?kept=' + odd.id + '#data:text/html,game'))]).toEqual(['data:text/html,game', true]);
 });
 test('the browser restarts and our worker never does: fun is shut, homework is not', async () => {
   const laptop = new Laptop();
--- a/extension/test/enforce/mended.test.ts
+++ b/extension/test/enforce/mended.test.ts
@@ -70,7 +70,7 @@
   const l = new Laptop({ rules: [juniper], used: leaving(0) });
   const tab = l.chrome.open('file:///home/chronos/x.html', { frames: ['https://www.youtube.com/shorts/a'], canHold: false });
   await l.boot();
-  expect(tab.url).toContain('chrome-extension://fake/not-open.html#');
+  expect(l.chrome.tabs.some((t) => t.url.startsWith('chrome-extension://fake/not-open.html?kept=' + tab.id + '#'))).toBe(true);
 });
 test('a blank tab opened from a blank tab belongs to whoever filled the first', () => {
   vi.stubGlobal('self', { origin: 'https://games.example' });
```
