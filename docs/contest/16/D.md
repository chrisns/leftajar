# YouTube: school clips, suggestions, Shorts

23 December 2026. **PROVEN** = I ran it today, or read it in our code today, as said. **DOCUMENTED** = a primary source says so. **GUESS** = needs a test. Nothing was tried on a Chromebook or a managed account.

## The answer

**A video opens on its own.** A link to one video becomes, in the same tab, YouTube's bare player (`https://www.youtube.com/embed/ID`): no list beside it, no comments, no autoplay, and the player is taken away at the end. Whether the child may see it is still decided by the parents' list, the clock and "For school", as now.

So we need not decide whether YouTube is school or fun. We separate what a child was given (one video) from what keeps them there (everything round it).

It takes Chrome rules (four address redirects, five where Shorts is open, and one header), one listener for moves inside YouTube and a small page script. No server, database or contract change. It belongs in 0.2.

**One thing a parent must accept first:** YouTube's words on this use pull two ways (see "What it gives up").

## Exact behaviour

| The child | What happens |
|---|---|
| Opens a `watch` link (also `m.youtube.com`, `youtu.be`) from a lesson, a Doc, a message or a search | The tab goes to the bare player before the watch page is fetched. A start time such as `t=90s` is kept when it follows `v=` |
| Clicks a video on YouTube's own Home or results | The watch page is swapped for the bare player (1.3 s after the click, one run). Back returns to the results |
| Arrives | Sees the player and the video's name, and presses play |
| Reaches the end | The player is removed: "That is the end. Press Back, or close this tab." |
| Opens a Short, with Shorts shut | Shut, as today |
| Opens a Short, with Shorts open | It plays as one clip. There is nothing to swipe |
| Opens a video that cannot play bare (I tried a missing one; a forbidden embed or age check should look alike, GUESS) | That tab goes to the ordinary watch page, judged by the same list, until it moves to something else |
| Types their own `/embed/...` address, such as a playlist with autoplay | No header is added, so it fails as it does today |
| Watches a video set inside Classroom or Slides | Unchanged. Our rules act on a tab's own address, not a frame |
| Opens a `/live/` or `/playlist` link | Unchanged |

**Three settings a parent can choose for each child, with the list as it stands:**

| Setting | List entries | Result |
|---|---|---|
| YouTube is fun | `youtube.com` = Fun, at times school | Browsing works. Videos open bare |
| Videos sent to me, not YouTube | `youtube.com` = Closed, and `youtube.com/embed` = Fun, at times school | A link plays. Home, search, channels and Shorts are shut |
| Chosen videos only | `youtube.com` = Closed, and one `youtube.com/embed/ID` = For school line each | Those videos play, even with fun time gone. Others are shut |

PROVEN for the second and third against the repo's stand-in for Chrome. The second is new: a child who is not allowed YouTube can still watch what they are sent. It does let them open any video they have a link to, at the price of fun time.

**What the child is told:** "Videos open by themselves, without YouTube's lists. Grown-ups can see which video it was."

**What the parents see and can do:**

- The record holds `https://www.youtube.com/embed/ID` and the title, "Name - YouTube". Today every video is recorded as `youtube.com/watch`, so their addresses cannot be told apart or opened again. PROVEN with `describePage`.
- One video can be put on the list. Today it cannot (`parent/src/typed-site.ts` says so). The patch offers it when a watch link is pasted.
- "For school" still covers that one video and no other. Today's code already treats `/embed/ID` as the same video as `/watch?v=ID` (`onePage`, `isAlone`, and the claim rule in `network.ts`). PROVEN.
- Time is counted as before (PROVEN, test). The one place that decides school or fun is untouched.

## Evidence

Browser runs: the repo's Playwright Chromium, headless, signed out, real YouTube, with a **small stand-in extension holding the same rules**. The patched Leftajar extension itself was run only against the repo's stand-in for Chrome.

| Run | Result |
|---|---|
| Tab on `/embed/M7lc1UVf-VE?autoplay=1&mute=1`, no Referer | "Error 153". Nothing plays |
| The same, Referer set by a header rule | Plays. Title is "Name - YouTube" |
| `watch`, `watch&t=600s`, `m.youtube.com`, `youtu.be?t=30`, `/shorts/jNQXAC9IVRw` | Each redirected to the bare player before the page was fetched |
| A stand-in "shut" rule for youtube.com | `watch` went to the bare player, then to the shut page. So the list still applies |
| An "allow" rule for youtube.com, header rule weaker than it | **Error 153.** Header rule stronger: loads, no error |
| Video ID written `{11}` in the redirect patterns | **Chrome refuses four of the five** (`memoryLimitExceeded`). With `+` it takes all five |
| One update holding a good rule and an `{11}` rule | Error, and **neither** rule added |
| Three videos, with a rule adding `YouTube-Restrict: Strict`, play pressed | All three played |
| Load with autoplay allowed by the browser | Stays paused. Nothing starts by itself |
| A 19 second video played to its end (`jNQXAC9IVRw`) | Player removed, text shown |
| Click on a real results page | Bare player after 1,290 ms. Back went to the results |
| Missing video (`aaaaaaaaaaa`) | Error box seen, tab moved to the watch page. Two good videos did not trigger it |
| Title link inside the bare player | New tab, rewritten back to the bare player |
| Channel link inside it | New tab on the channel's address, which stopped at a cookie question (not answered) |
| Typed playlist and typed `autoplay=1` embed, header limited to our own address shape | The bare player refused both. The stand-in then moved them to the watch page; the patch's guard is meant to leave them on the error (not run) |
| Embed address opened with another site as Referer (a parent clicking a record) | Loads, no error |

Two of these would have shipped broken with unit tests alone. Our stand-in for Chrome accepted `{11}`, and real Chrome would then have refused the whole update, new limits included. It also did not care about header rule strength.

To repeat the three traps in any test extension with `declarativeNetRequest` and host access:

1. Open `https://www.youtube.com/embed/M7lc1UVf-VE` in a tab. See error 153. Add a `modifyHeaders` rule that sets `referer` on `main_frame`. Reload. It plays.
2. Add an `allow` rule for `youtube.com` at priority 202000. With the header rule at priority 1, error 153 returns. At 600000 it does not.
3. In the worker, call `isRegexSupported` on `^https?://(?:www\.|m\.)?youtube\.com/watch\?(?:[^#]*&)?v=([\w-]{11})(?:[&#].*)?$` with `requireCapturing: true`.

Unit tests and types, final code: `vitest run extension/test/enforce parent/test/judge.test.ts`: **97 pass, 3 fail**. The new file `one-video.test.ts` (10 tests) passes. The three failures expect the old watch address for the made-up video `abc`: "the buttons: free time first, then fun, and a video is claimed alone" (`counting`), "fun runs out" and "one video for school opens" (`shutting`). They need their expected address changed. `tsc` passes for `extension` and `parent`.

Not run at all: a Short reached by a move inside YouTube. Not run in a real browser: the last two guards (the page script acting only on our own address shape, and a tab being let go after a video that would not play bare).

Sources, all opened 23 December 2026:

- DOCUMENTED: an embedder must send a Referer. For apps that have none, the page describes loading the embed address directly with the header added, naming the app ([Required Minimum Functionality](https://developers.google.com/youtube/terms/required-minimum-functionality), updated 3 December 2026). Applying that to a browser tab under an extension is my reading. The patch sends `https://leftajar.<extension id>/`, which names no person.
- DOCUMENTED: a header rule applies only if stronger than any matching allow, a pattern rule must compile under 2KB, and an update is all or nothing ([declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest)).
- DOCUMENTED: a move inside a page raises `onHistoryStateUpdated` ([webNavigation](https://developer.chrome.com/docs/extensions/reference/api/webNavigation)).
- DOCUMENTED: Chrome adds the forced Restricted Mode header by host name, `youtube.` plus a country ending, so `www.youtube.com/embed` gets it ([throttle](https://raw.githubusercontent.com/chromium/chromium/main/chrome/common/google_url_loader_throttle.cc), [host check](https://raw.githubusercontent.com/chromium/chromium/main/components/google/core/common/google_util.cc)). That a refused video is then refused in the bare player: GUESS.
- DOCUMENTED: `rel=0` no longer removes related videos at the end, only narrows them to the same channel ([player parameters](https://developers.google.com/youtube/player_parameters)). That is why the player is removed.

## What it costs

- Money: £0. No server load.
- Code: a new file of 43 lines, a page script of 27, small edits in four files and the parent page. Tests 103 lines.
- Old tests to change: the three above, a few additions to the stand-in for Chrome (in the patch), and `parent/test/control-browser.ts` line 255, which waits for the old "cannot be chosen" note (read, not run).
- A parent: one setting per child, and the sitting below.

## How to prove it

A parent, the pretend child, a real Chromebook, YouTube off in Admin, Strict on, the patched extension:

| | Do | Pass | If not |
|---|---|---|---|
| 1 | Open ten videos like a teacher's, from a Doc, and press play | 8 or more play bare | Stop. Keep today's way |
| 2 | Open a video that Restricted Mode refuses | Refused | Strict does not reach the player: stop |
| 3 | Watch until an advert has played | The video follows the advert | Fix the advert check |
| 4 | Open a video whose owner forbids embedding | It lands on the watch page | Fix the error check |
| 5 | Click from results, reach the end, press Back | As in the behaviour table | |
| 6 | Look at the parent page | The picture shows the player, the address has the ID | |
| 7 | Sign out, restart, repeat 1 once | Same | |

Test 1 decides. A managed account with YouTube off may treat the bare player differently from my signed-out browser. GUESS either way.

## What it gives up

- **YouTube's terms are not clearly on our side.** The terms of 17 March 2025 allow showing videos in the embeddable player ([terms](https://www.youtube.com/t/terms?hl=en-GB&gl=GB)). But a help page says that player "is only intended to be used within an embedded context" ([YouTube Help](https://support.google.com/youtube/answer/171780?hl=en)). The [developer policies](https://developers.google.com/youtube/terms/developer-policies) (6 November 2026) also forbid changing YouTube's own screens without written approval, and disabling player functions or links. Swapping the watch page for the player, and removing the player at the end, could be read as either. They further ask API clients to check each video's "made for kids" mark, which this does not do. A parent decides.
- **Our own notes sit on top of the player** (by reading). The strip with its buttons and the warnings are drawn over pages, and YouTube says nothing may cover a player. Before a real child they must move off it on these pages. Not built.
- **YouTube can undo it.** It has tightened embeds before (error 153). Remove the rules and today's behaviour returns.
- **Home and search still suggest**, where YouTube is open. Only the other two settings remove them.
- **Links remain in the player:** title, channel and a sign-in link (not clicked). Suggestion links sit hidden in the page. Any video opened from them opens bare and is charged as usual.
- **A long film or live stream still runs** if the child walks away.
- **The video ID now leaves the laptop.** Before, everything after "?" was left out. The title already went. Tell the child first. YouTube also learns the extension's ID from the Referer.
- **No comments. A playlist link with `v=` plays that one video.**
- **An extra press of play.**
- **A click on YouTube loads the watch page for a moment** and it may start to sound (GUESS).
- **Adverts stay.**
- **The end and error checks read YouTube's page** (`.ad-showing`, `yt-interstitial-view-model`). A redesign breaks them. The old `.ytp-error` box did not appear in my run. No advert appeared either, so the advert check is untried.

Not worth doing: restyling YouTube to hide parts of it, or our own page with a player inside. The first breaks often. The second needs somewhere to live and makes the pictures and the clock learn a new kind of page.

## The patch

Against `leftajar-next/trial` as it stood on 23 December. `patch -p1 --dry-run` applies it cleanly. Nothing there was changed.

```diff
--- /dev/null
+++ b/extension/src/enforce/one-video.ts
@@ -0,0 +1,43 @@
+// A video opens on its own, in YouTube's bare player: no list beside it, no comments, no swipe. The tab is still a YouTube
+// address, so the lists, the clock, "For school" and the pictures treat it as that one video (address.ts: onePage, isAlone).
+type Rule = chrome.declarativeNetRequest.Rule;
+type From = { pattern: string; to: string; priority: number; short?: true };
+
+const id = '([\\w-]+)';
+const yt = '^https?://(?:www\\.|m\\.)?youtube\\.com';
+const tu = '^https?://youtu\\.be/';
+const player = 'https://www.youtube.com/embed/\\1?rel=0';
+/** The whole address is consumed, because Chrome replaces only the part that matched. Above every rule of the lists. */
+const froms: readonly From[] = [
+  { priority: 500_001, pattern: yt + '/watch\\?v=' + id + '&t=(\\d+)s?(?:[&#].*)?$', to: player + '&start=\\2' },
+  { priority: 500_000, pattern: yt + '/watch\\?(?:[^#]*&)?v=' + id + '(?:[&#].*)?$', to: player },
+  { priority: 500_001, pattern: tu + id + '\\?(?:[^#]*&)?t=(\\d+)s?(?:[&#].*)?$', to: player + '&start=\\2' },
+  { priority: 500_000, pattern: tu + id + '(?:[?&#/].*)?$', to: player },
+  // Only where the lists leave Shorts open. A shut Shorts stays shut.
+  { priority: 500_000, pattern: yt + '/shorts/' + id + '(?:[?&#/].*)?$', to: player, short: true },
+];
+export const aShort = 'https://www.youtube.com/shorts/aaaaaaaaaaa';
+/** YouTube asks for a Referer that names the app (developer terms, "API Client Identity"). Ours names the extension and nobody. */
+export const appName = (extensionId: string): string => 'https://leftajar.' + extensionId + '/';
+
+export const ourShape = '^https://www\\.youtube\\.com/embed/[\\w-]+\\?rel=0(?:&start=\\d+)?$';
+
+export function videoRules(extensionId: string, shortsOpen: boolean, fullPage: readonly number[] = []): Omit<Rule, 'id'>[] {
+  return [
+    ...froms.filter((f) => shortsOpen || !f.short).map((f): Omit<Rule, 'id'> => ({ priority: f.priority,
+      action: { type: 'redirect', redirect: { regexSubstitution: f.to } }, condition: { regexFilter: f.pattern, resourceTypes: ['main_frame'], ...(fullPage.length > 0 ? { excludedTabIds: [...fullPage] } : {}) } })),
+    // Above the lists' "allow" rules too: Chrome drops a header rule that is weaker than an allow that matches.
+    { priority: 600_000, action: { type: 'modifyHeaders', requestHeaders: [{ header: 'referer', operation: 'set', value: appName(extensionId) }] },
+      // Only an address of the shape we make ourselves. A typed playlist or "autoplay=1" gets no header, so it still fails.
+      condition: { regexFilter: ourShape, resourceTypes: ['main_frame'] } },
+  ];
+}
+
+/** A move inside YouTube loads nothing, so no rule of Chrome's sees it. The same patterns, asked by us. null: leave it. */
+export function bare(url: string, shortsOpen: boolean): string | null {
+  for (const f of [...froms].sort((a, b) => b.priority - a.priority)) {
+    const found = (shortsOpen || !f.short) && new RegExp(f.pattern).exec(url);
+    if (found) return f.to.replace(/\\(\d)/g, (_, n: string) => found[Number(n)]!);
+  }
+  return null;
+}
--- /dev/null
+++ b/extension/src/enforce/page/video.ts
@@ -0,0 +1,27 @@
+import type { FromPage } from '../messages.ts';
+
+/**
+ * In YouTube's bare player only. End means end: the player goes, so there is nothing next to press. A video that will not
+ * play here (its owner forbids it, or it wants an age check) goes to YouTube's own page, judged by the same lists.
+ */
+export function bareVideo(signal: AbortSignal): void {
+  if (window !== top || location.hostname !== 'www.youtube.com') return;
+  // Only an address of our own making: a typed one must not be a way to the full page.
+  const video = /^\/embed\/(?!videoseries$|live_stream$)([\w-]+)$/.exec(location.pathname)?.[1];
+  if (!video || !/^\?rel=0(&start=\d+)?$/.test(location.search)) return;
+  document.addEventListener('ended', (event) => {
+    // An advert ends too.
+    if (!(event.target instanceof HTMLVideoElement) || document.querySelector('.ad-showing')) return;
+    const said = document.createElement('p');
+    said.textContent = 'That is the end. Press Back, or close this tab.';
+    said.style.cssText = 'color:#fff;font:24px sans-serif;padding:40px';
+    document.body.replaceChildren(said);
+  }, { capture: true, signal });
+  const look = setInterval(() => {
+    // YouTube's error screen, new and old. A redesign would break this, and only this.
+    if (!document.querySelector('yt-interstitial-view-model, .ytp-error')) return;
+    clearInterval(look);
+    void chrome.runtime.sendMessage<FromPage>({ kind: 'leftajar-page', do: { what: 'full-page', video } });
+  }, 1000);
+  signal.addEventListener('abort', () => { clearInterval(look); });
+}
--- a/extension/src/enforce/network.ts
+++ b/extension/src/enforce/network.ts
@@ -1,5 +1,6 @@
 import { builtInSites, helpSites, plain, readAddress, within, type BuiltIn, type Site, type SiteRule } from '@leftajar/contract';
 import type { Judge } from './judge.ts';
+import { aShort, videoRules } from './one-video.ts';
 import type { Data } from './state.ts';
 
 type Rule = chrome.declarativeNetRequest.Rule;
@@ -33,7 +34,7 @@
 const rank = ({ domain, path }: Site): number => domain.split('.').length * 1000 + (path?.split('/').length ?? 0);
 const sample = ({ domain, path }: Site): string => `https://${domain}${path ?? '/'}`;
 
-export function compile(data: Data, judge: Judge, now: number, ourPage: string): Net {
+export function compile(data: Data, judge: Judge, now: number, ourPage: string, fullPage: readonly number[] = []): Net {
   if (!judge.rules && !judge.broken) return { floor: [], now: [], marks: [] };
   const at = new Date(now).toISOString();
   const opened = data.orders.flatMap(({ what }) => (what.kind === 'open-site' && within(what, at) ? [{ ...what.site, kind: what.as }] : []));
@@ -78,6 +79,7 @@
     nowRules.push({ id: nowRules.length + 1, priority: 400_000, action: { type: 'allow' }, condition: { resourceTypes: ['main_frame'], isUrlFilterCaseSensitive: true,
       regexFilter: video ? `^https?://([a-z]+\\.)?youtube(-nocookie)?\\.com/(watch\\?(.*&)?v=${video}(&.*)?|embed/${video}(\\?.*)?)$` : `^https?://${escaped(host + pathname + search)}$` } });
   }
+  for (const rule of videoRules(new URL(ourPage).host, openNow(aShort), fullPage)) nowRules.push({ id: nowRules.length + 1, ...rule });
   return { floor: layer(usual, 0, isHomework, false), now: nowRules, marks: marks(usual.filter(isHomework), usual.filter((s) => !isHomework(s))) };
 }
 
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -1,7 +1,7 @@
 import { Ask, Claim, destination, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
 import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
 import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
-import { isAtHome } from './address.ts';
+import { isAtHome, onePage } from './address.ts';
 import { deliver, forPage, type Told } from './deliver.ts';
 import { judgeAt, type Judge, type Judged } from './judge.ts';
 import { askTheTime, sendAsks, sendClaims, talk, type Line } from './link.ts';
@@ -9,6 +9,7 @@
 import type { Act, ForPage, FromOurs, FromPage, Reply, Say, View } from './messages.ts';
 import { keepAsk, keepClaim, myTime } from './my-time.ts';
 import { apply, compile } from './network.ts';
+import { aShort, bare } from './one-video.ts';
 import { notOpen } from './network-name.ts';
 import { plain, within } from './small.ts';
 import { State } from './state.ts';
@@ -52,6 +53,8 @@
   /** When each open page was to stop, at the last look. Memory only: a worker stopped just before fun ends far away costs that page its two minutes, and no words. */
   const stopAt = new Map<number, number>();
   const pagesTold: Told = new Map();
+  /** A tab whose video would not play in the bare player, and which video. Let go when it moves to anything else. */
+  const fullPage = new Map<number, string>();
   /** By the steady clock. Until then the time is in doubt. */
   let doubtUntil = 0;
   const sure = { now: false };
@@ -118,7 +121,7 @@
     count(s, judge, seen, judged, now, passed);
     await s.save(); // before anything that waits for a page
 
-    await apply(compile(data, judge, now, chrome.runtime.getURL(notOpen))).catch((error: unknown) => { data.trouble = 'Chrome would not take the list of sites: ' + plain(error); });
+    await apply(compile(data, judge, now, chrome.runtime.getURL(notOpen), [...fullPage.keys()])).catch((error: unknown) => { data.trouble = 'Chrome would not take the list of sites: ' + plain(error); });
     const say = judge.rules ? warnings(s, judge, seen, judged, now) : new Map<number, Say[]>();
     const orders = new Map(seen.tabs.map((tab) => {
       const j = judged.get(tab.id)!;
@@ -295,6 +298,14 @@
     switch (message.do.what) {
       case 'hello': { pagesTold.delete(tab.id); const order = await queue((s) => greet(s, tab, url)); lookSoon(); return order; }
       case 'here': { pagesTold.delete(tab.id); lookSoon(); talkIfQuiet(); return queue((s) => greet(s, tab, url)); }
+      case 'full-page': {
+        // This tab only, and only its rewrite: the lists still judge YouTube's own page. Lost with the worker, and found again.
+        const id = tab.id;
+        fullPage.set(id, 'youtube.com/watch?v=' + message.do.video);
+        await queue(review);
+        await chrome.tabs.update(id, { url: 'https://www.youtube.com/watch?v=' + encodeURIComponent(message.do.video) });
+        return null;
+      }
       default: { const act_ = message.do; pagesTold.delete(tab.id); return queue((s) => act(s, url, tab.title ?? '', act_)); }
     }
   }
@@ -321,10 +332,21 @@
   chrome.alarms.onAlarm.addListener(({ name }) => { if (name === tick || name === next) { lookSoon(); talkSoon(); } });
   chrome.tabs.onActivated.addListener(lookSoon);
   chrome.tabs.onUpdated.addListener((_id, change) => { if (change.url !== undefined || change.audible !== undefined || change.status !== undefined) lookSoon(); });
-  chrome.tabs.onRemoved.addListener((id) => { pagesTold.delete(id); lookSoon(); });
+  chrome.tabs.onRemoved.addListener((id) => { pagesTold.delete(id); fullPage.delete(id); lookSoon(); });
   chrome.windows.onFocusChanged.addListener(lookSoon);
   chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) { pagesTold.delete(tabId); lookSoon(); } });
-  chrome.webNavigation.onHistoryStateUpdated.addListener(({ frameId }) => { if (frameId === 0) lookSoon(); });
+  chrome.webNavigation.onHistoryStateUpdated.addListener(({ tabId, frameId, url }) => {
+    if (frameId !== 0) return;
+    if (fullPage.has(tabId) && fullPage.get(tabId) !== onePage(url)) fullPage.delete(tabId);
+    lookSoon();
+    if (fullPage.has(tabId) || bare(url, true) === null) return; // not a video: nothing to ask the rules
+    background(queue(async (s) => {
+      const judge = judgeAt(s, (await settle(s)).now, deps.decide);
+      const to = judge.rules ? bare(url, judge.of(aShort).shut === null) : null;
+      // location.replace, so that Back goes to where they were, not to the page just swapped out.
+      if (to) await chrome.scripting.executeScript({ target: { tabId }, func: (next: string) => { location.replace(next); }, args: [to], injectImmediately: true });
+    }));
+  });
   chrome.webNavigation.onReferenceFragmentUpdated.addListener(({ frameId }) => { if (frameId === 0) lookSoon(); });
   chrome.idle.onStateChanged.addListener(lookSoon);
   const begin = (): void => { lookSoon(); talkSoon(); };
--- a/extension/src/enforce/page/main.ts
+++ b/extension/src/enforce/page/main.ts
@@ -6,6 +6,7 @@
 import { Curtain } from './curtain.ts';
 import { Corner } from './corner.ts';
 import { Typed } from './typed.ts';
+import { bareVideo } from './video.ts';
 
 // Runs in every web page, before the page does. It reads nothing but whether a box somebody typed in still holds words, and
 // tells nobody even that, except our worker when it wants to restart.
@@ -33,6 +34,7 @@
   ]);
   const act = (what: Exclude<FromPage['do'], { what: 'hello' | 'here' }>): Promise<string> => ask(what).then(String);
   keepToOurselves(signal); // first of all, and before we listen for typing ourselves: words to us are not work on the page
+  bareVideo(signal);
   const curtain = new Curtain(typed, act, signal);
   const corner = new Corner(act, signal);
 
--- a/extension/src/enforce/messages.ts
+++ b/extension/src/enforce/messages.ts
@@ -24,7 +24,7 @@
   | { what: 'words'; words: string }
   | { what: 'finish' }
   | { what: 'ask'; for: 'time' | 'site'; words: string | null };
-export type FromPage = { kind: 'leftajar-page'; do: { what: 'hello' } | { what: 'here' } | Act };
+export type FromPage = { kind: 'leftajar-page'; do: { what: 'hello' } | { what: 'here' } | { what: 'full-page'; video: string } | Act };
 /** From our own page, which may speak of a page that is not open. */
 export type FromOurs = { kind: 'leftajar-ours'; url: string | null; do: { what: 'view' } | Mine | Act };
 /** From the child's own page of pictures. Its asks and claims come with their ids, so either may be sent again. */
--- a/parent/src/typed-site.ts
+++ b/parent/src/typed-site.ts
@@ -12,9 +12,11 @@
   const whole = Site.safeParse({ domain, path: null });
   if (!parsed || !whole.success) return { problem: 'That is not the address of a site. Try something like bbc.co.uk/bitesize' };
   if (coversHelp(whole.data)) return { problem: 'That is a help site, or holds one. Help sites are always open and never noted, so there is nothing to set.', help: true };
-  // The name of one video comes after a "?", which our lists leave out. Opening "/watch" would open every video.
+  // A video opens in the bare player, whose address holds its name in the path, so one video can be chosen by itself.
   if (/(^|\.)(youtube\.com|youtu\.be)$/.test(domain) && (domain.endsWith('youtu.be') || parsed.pathname === '/watch')) {
-    return { choices: [{ domain: 'youtube.com', path: null }], note: 'One video cannot be chosen by itself yet. This is all of YouTube.' };
+    const found = /(?:[?&]v=|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(text)?.[1];
+    const one = found ? [{ domain: 'youtube.com', path: '/embed/' + found }] : [];
+    return { choices: [{ domain: 'youtube.com', path: null }, ...one], note: found ? 'The second choice is this one video.' : 'This is all of YouTube.' };
   }
   const parts = parsed.pathname.split('/').filter(Boolean);
   const paths = [...new Set([parts.slice(0, 1), parts].filter((p) => p.length > 0).map((p) => '/' + p.join('/')))];
--- a/extension/test/enforce/fake-chrome.ts
+++ b/extension/test/enforce/fake-chrome.ts
@@ -152,20 +152,24 @@
     this.events.onActivated.emit({ tabId: tab.id });
   }
   /** Where Chrome's own rules send an address. The strongest rule wins, and of two as strong, "allow". */
-  routed(url: string): string {
+  routed(url: string, hops = 0, tabId = -1): string {
     const { hostname } = new URL(url.startsWith('blob:') ? 'about:blank' : url);
-    const fits = [...this.floor, ...this.now].filter(({ condition: c }) =>
+    const fits = [...this.floor, ...this.now].filter(({ action, condition: c }) => action.type !== 'modifyHeaders' && !c.excludedTabIds?.includes(tabId) &&
       (!c.requestDomains || c.requestDomains.some((d) => hostname === d || hostname.endsWith('.' + d)))
       && (!c.regexFilter || (/^https?:/.test(url) && new RegExp(c.regexFilter, c.isUrlFilterCaseSensitive ? '' : 'i').test(url))));
     const best = fits.sort((a, b) => b.priority! - a.priority! || Number(b.action.type === 'allow') - Number(a.action.type === 'allow'))[0];
-    return best?.action.type === 'redirect' ? best.action.redirect!.regexSubstitution!.replace('\\0', () => url) : url;
+    if (best?.action.type !== 'redirect') return url;
+    const found = new RegExp(best.condition.regexFilter!, 'i').exec(url)!;
+    const to = best.action.redirect!.regexSubstitution!.replace(/\\(\d)/g, (_, n: string) => (n === '0' ? url : found[Number(n)] ?? ''));
+    // Chrome asks its rules again about where a redirect leads.
+    return /^https:/.test(to) && hops < 3 ? this.routed(to, hops + 1, tabId) : to;
   }
   /** An ordinary navigation. */
   go(tab: FakeTab, url: string): void { this.slip(tab, this.routed(url)); }
   /** One that Chrome's rules never see: a move inside a page, or a page served from the site's own store. */
   slip(tab: FakeTab, url: string): void {
     tab.url = url;
-    this.events.onHistoryStateUpdated.emit({ tabId: tab.id, frameId: 0 });
+    this.events.onHistoryStateUpdated.emit({ tabId: tab.id, frameId: 0, url });
     this.events.onUpdated.emit(tab.id, { url });
   }
   close(tab: FakeTab): void {
--- /dev/null
+++ b/extension/test/enforce/one-video.test.ts
@@ -0,0 +1,103 @@
+import { builtInSites, closest, describePage, type SiteRule } from '@leftajar/contract';
+import { expect, test } from 'vitest';
+import { isAlone, onePage } from '../../src/enforce/address.ts';
+import { bare, videoRules } from '../../src/enforce/one-video.ts';
+import { readSite } from '../../../parent/src/typed-site.ts';
+import { juniper, Laptop, leaving } from './laptop.ts';
+
+const v = 'M7lc1UVf-VE';
+const other = 'jNQXAC9IVRw';
+const embed = (id: string, more = ''): string => 'https://www.youtube.com/embed/' + id + '?rel=0' + more;
+const watch = (id: string): string => 'https://www.youtube.com/watch?v=' + id;
+const page = (url: string): string => 'chrome-extension://fake/not-open.html#' + url;
+
+test('what the 0.2 code already knows about the bare player', () => {
+  // One video, the same one as its watch page.
+  expect(onePage(embed(v))).toBe(onePage(watch(v)));
+  expect([isAlone(embed(v)), isAlone('https://www.youtube.com/embed/videoseries?list=PL1')]).toEqual([true, false]);
+  // The name of the video is in the path, so it reaches the parents' record. The watch page loses it.
+  expect(describePage(embed(v), 'A title - YouTube', [])?.url).toBe('https://www.youtube.com/embed/' + v);
+  expect(describePage(watch(v), 'A title - YouTube', [])?.url).toBe('https://www.youtube.com/watch');
+  // So one video can be listed, with the lists as they are.
+  const sites: SiteRule[] = [{ domain: 'youtube.com', path: null, kind: 'closed' }, { domain: 'youtube.com', path: '/embed/' + v, kind: 'school' }];
+  expect([v, other].map((id) => closest([...builtInSites, ...sites], embed(id))?.kind)).toEqual(['school', 'closed']);
+});
+test('every address of one video leads to the bare player', () => {
+  for (const url of [watch(v), 'https://m.youtube.com/watch?app=desktop&v=' + v + '&list=PL1&index=2', 'https://youtu.be/' + v + '?si=x', 'https://www.youtube.com/shorts/' + v]) expect(bare(url, true), url).toBe(embed(v));
+  expect(bare(watch(v) + '&t=90s', true)).toBe(embed(v, '&start=90'));
+  expect(bare('https://youtu.be/' + v + '?si=x&t=30', true)).toBe(embed(v, '&start=30'));
+  expect(bare('https://www.youtube.com/shorts/' + v, false)).toBeNull(); // a shut Shorts stays shut
+  for (const url of ['https://www.youtube.com/', 'https://www.youtube.com/results?search_query=a', embed(v), 'https://evil.example/watch?v=' + v, 'https://youtube.com.evil.example/watch?v=' + v]) expect(bare(url, true), url).toBeNull();
+});
+test('the rules Chrome is given: rewrite first, then the lists judge the player', async () => {
+  const laptop = new Laptop();
+  await laptop.boot();
+  expect(laptop.chrome.routed(watch(v))).toBe(embed(v));
+  // juniper shuts Shorts, so no rewrite for them.
+  const short = 'https://www.youtube.com/shorts/' + v;
+  expect(laptop.chrome.routed(short)).toBe(page(short));
+  // The header rule is stronger than the list's allow, or Chrome would drop it.
+  const header = laptop.chrome.now.find((r) => r.action.type === 'modifyHeaders')!;
+  expect(header.priority).toBeGreaterThan(Math.max(...laptop.chrome.now.filter((r) => r.action.type === 'allow' && r.priority! < 1_000_000).map((r) => r.priority!)));
+});
+test('fun spent: shut; For school on that video opens it in either form and no other', async () => {
+  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
+  await laptop.boot();
+  expect(laptop.chrome.routed(embed(v))).toBe(page(embed(v)));
+  await laptop.chrome.send({ kind: 'leftajar-ours', url: embed(v), do: { what: 'press', button: 'for-school' } });
+  await laptop.enforcer.settled();
+  expect(laptop.chrome.routed(embed(v))).toBe(embed(v));
+  expect(laptop.chrome.routed(watch(v))).toBe(embed(v));
+  expect(laptop.chrome.routed(embed(other))).toBe(page(embed(other)));
+});
+test('the bare player costs the same as the watch page, and a move inside YouTube is caught', async () => {
+  const counted = async (url: string) => { const l = new Laptop(); l.chrome.open(url, { playing: true }); await l.boot(); await l.pass(600); return l.counted; };
+  expect(await counted(embed(v))).toEqual(await counted(watch(v)));
+  const laptop = new Laptop();
+  await laptop.boot();
+  const ran: string[] = [];
+  const real = laptop.chrome.api.scripting.executeScript;
+  laptop.chrome.api.scripting.executeScript = (async (what: { args?: string[] }) => { if (what.args) { ran.push(...what.args); return []; } return real(what as never); }) as never;
+  const tab = laptop.chrome.open('https://www.youtube.com/results?search_query=volcano');
+  laptop.chrome.slip(tab, watch(v)); // a click on a result: the address changes and nothing loads
+  await laptop.enforcer.settled();
+  expect(ran).toEqual([embed(v)]);
+});
+test('a video that will not play in the bare player goes to the watch page, in that tab only, still under the lists', async () => {
+  const laptop = new Laptop();
+  await laptop.boot();
+  const tab = laptop.chrome.open(embed(v));
+  await laptop.act({ what: 'full-page', video: v }, tab);
+  expect(laptop.chrome.routed(watch(v), 0, tab.id)).toBe(watch(v));
+  expect(laptop.chrome.routed(watch(v), 0, tab.id + 1)).toBe(embed(v));
+  // It is for that video only: the next one opens bare again.
+  laptop.chrome.slip(tab, watch(other));
+  await laptop.enforcer.settled();
+  await laptop.look();
+  expect(laptop.chrome.routed(watch(other), 0, tab.id)).toBe(embed(other));
+});
+test('a third choice with the lists as they are: links to videos open, YouTube itself does not', async () => {
+  const sites: SiteRule[] = [{ domain: 'youtube.com', path: null, kind: 'closed' }, { domain: 'youtube.com', path: '/embed', kind: 'play' }];
+  const laptop = new Laptop({ rules: [{ ...juniper, sites }] });
+  await laptop.boot();
+  expect(laptop.chrome.routed(watch(v))).toBe(embed(v));
+  for (const url of ['https://www.youtube.com/', 'https://www.youtube.com/results?search_query=a', 'https://www.youtube.com/@someone', 'https://www.youtube.com/shorts/' + v]) expect(laptop.chrome.routed(url), url).toBe(page(url));
+});
+test('chosen videos only: a listed video plays with no fun time left, any other stays shut', async () => {
+  const sites: SiteRule[] = [{ domain: 'youtube.com', path: null, kind: 'closed' }, { domain: 'youtube.com', path: '/embed/' + v, kind: 'school' }];
+  const laptop = new Laptop({ rules: [{ ...juniper, sites }], used: leaving(0) });
+  await laptop.boot();
+  expect(laptop.chrome.routed(watch(v))).toBe(embed(v));
+  expect(laptop.chrome.routed(watch(other))).toBe(page(embed(other)));
+});
+test('the header goes only to an address of our own shape', () => {
+  const header = videoRules('abc', false).find((r) => r.action.type === 'modifyHeaders')!;
+  const ours = new RegExp(header.condition.regexFilter!);
+  expect([embed(v), embed(v, '&start=9')].map((u) => ours.test(u))).toEqual([true, true]);
+  for (const url of ['https://www.youtube.com/embed/videoseries?list=PL1&autoplay=1', 'https://www.youtube.com/embed/' + v + '?autoplay=1', embed(v, '&list=PL1'), embed(v, '&autoplay=1')]) expect(ours.test(url), url).toBe(false);
+});
+test('a parent can choose the one video', () => {
+  expect(readSite(watch(v))).toMatchObject({ choices: [{ path: null }, { domain: 'youtube.com', path: '/embed/' + v }] });
+  expect(readSite('youtu.be/' + v)).toMatchObject({ choices: [{ path: null }, { path: '/embed/' + v }] });
+  expect(videoRules('abc', false)).toHaveLength(5);
+});
```
