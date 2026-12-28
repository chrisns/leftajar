# Help sites and private searches: never recorded, new and misspelt names included

23 December 2026. About a working copy of `leftajar/` taken that day; the seven existing files the patch changes were identical to the last commit. Everything ran in a throwaway clone with stand-in pages on a desktop computer. No real help site was opened and no real Chromebook was used.

**PROVEN** = run by me, or read in our code. **DOCUMENTED** = a named source says so. **GUESS** = neither.

## The answer

No list and no spelling rule is ever complete. So: several small rules, none trusted to be complete, and one road that needs no recognition at all. Every new rule only ever leaves MORE out.

1. **The road with no matching:** "Go to Childline" at the top of the child's page, plus a Childline bookmark set by Google policy.
2. **Keep today's gate** (address, frames, search words, title; laptop before and after, server again). Add to it, never replace it.
3. **Allow one slip** in seven long names, and tidy the words first.
4. **Read the search box** on a search site's front and results pages, so a half-typed name is not pictured.
5. **Follow the help site one step:** where it forwards to, and the one page its link leads to.
6. **When the rules improve, run them again over what is stored,** and delete what is now private.

Size (PROVEN): 74 added and 8 removed lines in four product files, two new product files of 29 and 52 lines, two new test files, small test-rig edits. No new permission, service or feed. Running cost £0.

## What changes, seen in the real extension (PROVEN, Chromium 151)

One script (appendix B), run on the untouched copy and the patched one.

| On screen | Today | With the change |
|---|---|---|
| control: a document | pictured | pictured |
| results page for the misspelling "shildline" | pictured | left out |
| search home page, "childli" typed, suggestions showing | pictured | left out |
| empty search box with "childline" offered under it | pictured | left out |
| listed help site that now forwards to a new name (301) | pictured | left out |
| unlisted chat page reached by a link on a listed help site | pictured | left out |
| google.com/url page on the way to a help site | left out | left out |
| control: forwarded by the help site, then typed another address | pictured | pictured |
| control: a video page with "childline" left in the box above it | pictured | pictured |
| control: a help site link, then another "?" page without loading | pictured | pictured |
| control: an "open redirect" on a listed site, pointed at a game | pictured | pictured |

Also from that run: the word "shildline" was in what the untouched laptop sent. With the change none of `childli`, `shildline`, `kooth`, `childline` was in the addresses and titles sent or in anything the extension kept. The last four rows are controls against hiding and must stay pictured.

The Google link page is already handled by the current code. Five of the misspellings are already listed as open in `docs/knowledge/7.md`. I found no earlier run of the forwarding, help-link, half-typed or stored-picture cases.

## Exact behaviour

"Left out" is always the existing plain `not-pictured`: no reason, log, counter or alarm.

| # | Rule | New? | What else could catch a miss | If nothing does, recorded |
|---|---|---|---|---|
| 1 | Listed help address: itself, in a frame, or inside a translator, archive, fast copy or "you are leaving" page | no | 5, 6; 9 once listed | the unlisted page |
| 2 | Search words or title name a service: today's pattern, OR the same pattern on tidied words (dots, accents, invisible characters), OR one dropped, added, changed or swapped letter in `childline samaritans youngminds kidscape reportremove winstonswish giveusashout` | tidying and slips | 3; 9 once the rule learns it | the results page |
| 3 | On a search site's front or results page only: the search box, or a visible offer under it, names a service, or is the first 6 or more letters of `childline`, `samaritans` or `youngminds` | yes | nothing: the box is not stored | the page with the half-typed name |
| 4 | DuckDuckGo `/l/` and Bing `/ck/` link pages are judged by where they go (Google and YouTube already are). The real address shapes are a GUESS | yes | 9 | that in-between page |
| 5 | A listed address with no `?` sends the tab elsewhere by server redirect: that new site is left out in that tab until the tab goes to another site. Never a search site | yes | 9, once listed | the renamed charity's pages |
| 6 | The page's referrer is a listed help site, and its address is still the one it loaded with ("?" part included, "#" part not). Never a search site | yes | 9, once listed | the linked page |
| 7 | A move within a page (`history.pushState`, `#`) into or out of a search site restarts the one-second settle | yes | none | at most a second of the old screen |
| 8 | Server, on arrival: address and title judged by today's rules | no | 9 | what the laptop sent |
| 9 | Server, at every start, so after every upgrade: run rule 8 over every stored minute. Delete the files and title of any window now refused. A minute with none left becomes `not-pictured`. Nothing is written in the record of who did what. A stretch a parent keeps is not touched; locked pictures are out of reach already | yes | `admin.mjs forget` | |
| 10 | The child uses the button or bookmark | top and bookmark | none needed | nothing: no search happens |

Rule 9 deletes, so it doubts itself first. It deletes nothing, and says so, if the rules would refuse a plain Google document, or want more than 200 windows and more than a tenth of all pictures.

Why rule 7: the worker listens only to `onCommitted`, which `pushState` does not raise; `onHistoryStateUpdated` does (PROVEN, last line of appendix B's output; [webNavigation](https://developer.chrome.com/docs/extensions/reference/api/webNavigation), no date, read 23 December 2026). That a real results page stays on screen under its next address is a GUESS.

Rules 5 and 6 rest on: `server_redirect` marks a redirect sent in HTTP headers (same page, DOCUMENTED), and by default a link to another site sends the first site's origin as referrer ([MDN Referrer-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy), 4 September 2026, DOCUMENTED).

## Misspellings, measured (PROVEN, Node, `/usr/share/dict/words`)

"Today" is the current pattern. A slip is one letter (a to z) dropped, added, changed or swapped with its neighbour, in the name typed as one word.

| Name | Slips tried | Left out today | With the change | Missed with the change |
|---|---|---|---|---|
| childline | 493 | 115 | 490 | childlike, childlink, childlinea |
| samaritans | 545 | 52 | 544 | samaritan |
| youngminds | 545 | 52 | 544 | youngmind |
| kidscape | 441 | 52 | 441 | |
| winstonswish | 649 | 0 | 649 | |

The misses are on purpose: real words or close to them.

**Names typed as separate words get no slip,** except Childline with "line" spelt right. All of these stay pictured (tried): "winstons wsh", "winstns wish", "young mids", "report remve", "give us a shot", "kid scape", "kids cape", "samaritan s". The one-word rows above overstate the gain for names people type as two or three words.

- **False hides, one-word searches:** none of 234,309 dictionary words is newly hidden.
- **Two words:** the only new ones are "X line" or "X lines" where X is chield, chil, childe, chile, chili, chill or chold.
- Of 33 homework-like and everyday phrases tried ("the good samaritan", "child line drawing", "kid cape costume"), none is newly hidden.
- Now left out, pictured today: "chiled line", "shildline", "chyldline", "chaildline", "chilline", "ch1ldline", "child.line", "childlnie", "samaritins", "youngmids", and "childline" written with accents or invisible characters.

The looser **spelling** rule gives a child no new way to hide: adding "childline" to a search already hides that results page today. (Rule 3 is different: see below.)

## New names

| The new name is | What covers it | When |
|---|---|---|
| A charity that renames and forwards, as Kooth did to Soluna | Rule 5 | at once (PROVEN with a stand-in; whether a given charity forwards by HTTP is a GUESS until seen) |
| A chat or form on another firm's address, linked from the help page | Rule 6, that first page only | at once, unless the help site sends no referrer |
| A new charity nobody links to | A release. `help.test.ts` fails until the name says what a child would type, or that it has no name of its own | next release |
| Pictured before the name was added | Rule 9 | the server's next start |

The list stays in the code and changes only by a signed release. A list served from home is rejected: whoever holds the server could hide a game from the camera. 0.3's `find/` must use the exported `namesHelp` in place of its own word list.

**If a laptop has not updated.** Update the server first. It then refuses by address and title what an old laptop sends (PROVEN in code, `server/src/minutes.ts`), and rule 9 clears what is already there. It cannot judge frames, search words or the box. Never undo to a version older than the last help fix.

## The road with no recognition

- Move "Go to Childline" from the foot of the child's page to the top (already queued as T12.2; not my idea).
- Add one managed bookmark, "Childline", on the bookmarks bar, in Google Admin. `ManagedBookmarks` is a per-user policy, on ChromeOS since version 37 ([Chromium policy file](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ManagedBookmarks.yaml), no date, read 23 December 2026). DOCUMENTED, not tried on an account. It needs nothing of ours to be working.
- One more line for the child: "It also leaves out a page that a help page sends you to. Chrome keeps its own history."

## Cost

- Laptop: on search sites only, a few more strings read from the page each look, tested in memory and dropped.
- One new thing held: `storage.session` notes "this tab was forwarded to this site". In memory, gone when Chrome closes, never sent.
- Server: one pass over at most seven days of minutes (and kept ones) at each start. Seconds at most: GUESS, not timed.
- `webNavigation`, `storage` and `<all_urls>` are already held.

## How to prove it

Done here (PROVEN):
- Tests: 211 of 211 pass in 13 test files of the patched copy, including 6 new ones. Rules 3, 5 and 6 as wired into the extension are covered only by appendix B: the fake Chrome in the unit tests always gives empty search boxes and referrers (rule 3's matching has its own unit test). The effect of rule 7 is not tested at all; only the event it listens for.
- Appendix B before and after, above.
- The type check (`scripts/typecheck.mjs`) passes on every project of the patched copy.
- The patch applies cleanly to that commit. Against later unfinished edits, one hunk fails: the new call in `server/src/family.ts`, because the start-up clean-up beside it has been rewritten. The line goes after that clean-up, before the `catch`. Not tried against that edit.

To repeat: take a copy of `leftajar` as it was then, then `patch -p1 < appendix-A`, then `npx vitest run contract/test/help.test.ts server/test/recheck.test.ts --maxWorkers=1`. Save appendix B as `extension/scripts/probe.ts` and from `extension/` run `node scripts/probe.ts` (about three minutes; it also runs on the untouched copy).

Still to do on one real Chromebook, about fifteen minutes. Never start a real chat.

| Do | Pass | Why not proven here |
|---|---|---|
| Type "childli" on Google's real front page and wait a minute. Clear it and click the box so past searches show | Both minutes not pictured | Rule 3 assumes Google's box is `name=q` and its offers are `role=option`: GUESS |
| A parent opens Childline, its chat as far as sign-in, and an outward link | Each left out; note any that is not | Childline may send no referrer: GUESS |
| Search "shildline" on YouTube, then open a video | Results not pictured, video pictured | Real YouTube moves within the page |
| Stand-in addresses that forward by 301 and by 302, to a second site | Left out after each | Chrome's documentation says `onBeforeNavigate` can repeat when a load is redirected to another site. If it does, rule 5 forgets. It did not in Chromium 151 with one 301 |

## What it gives up

- **A worried search in the child's own words is still pictured** ("someone is hurting me"), with the results that offer Childline. The standing decision is to leave out only searches that name a service.
- **Still pictured:** "kids helpline", "child hotline", "childhelpline", "report remve", "chidrens line" (two slips), and slips in short names ("koooth", "nspc"): "booth" and "tooth" are one letter from "kooth".
- **Newly hidden by mistake:** the seven "... line" searches, and a box holding the first six letters of a long name while somebody types.
- **Rule 3 is a new way to hide.** A front or results page stays unpictured while a help name sits, unsent, in its search box. That includes the small games inside Google's results. It does not reach other sites or a video page.
- **Rule 3 goes against `docs/spec/2-promise.md` S7,** which says a name typed but not yet searched is pictured. That row is a derivation, not a parent's decision, but a parent should be told.
- **Rule 6 can hide one address.** If a listed site links to a game that never changes its address, or changes only the part after "#", that game is unpictured while the child stays on it. A child cannot write such a link.
- **Rule 5 can hide a whole site in one tab** if a listed address with no `?` forwards there. An "open redirect" with a `?` stays pictured (tested); one built into the path would not.
- **Rules 5 and 6 go further than the written plan.** `docs/spec/2-promise.md` K5 says being opened by a help site is not enough, and `docs/knowledge/7.md` rejects "every window a help site opens". These are narrower (one page by link, one site by forwarding), but a parent should say yes.
- **Rule 5 keeps a small trace.** `storage.session` holds the site a help site forwarded to, for as long as Chrome is open. That goes against "nothing here is logged or kept" in `page.ts`. Appendix B searched it for four words, not for that address.
- **Rule 9 can give a visit away.** A parent who had already seen a picture, and later finds it gone, can tell which page it was.
- **Rule 9 cannot be undone.** A parent should say yes before it is switched on. It cannot see frames or search words, which are not stored, and it leaves kept stretches alone even if a help page is in one.
- **A lost mark:** if the worker restarts between setting off and arriving, rule 5 does not fire.
- **A gap still shows that something was left out,** and Chrome's history, the router or a person passing can still show a visit. No code here changes that.
- Somebody who buys a lapsed help address can hide whatever it forwards to. They could already hide anything served on it. The twice-yearly look by hand stays.

## Not worth building

Slips in short names. Reading page text for "0800 1111" (it would hide worry searches and any leaflet). A list of worry words. A classifier. A list that the server or a feed can change. Checking every address for "childline" (a game could add it).

## Appendix A: the change

`patch -p1` from the root of a copy of `leftajar/`.

```diff
--- a/contract/src/private.ts
+++ b/contract/src/private.ts
@@ -1,2 +1,3 @@
 import { isOnSite, readAddress, reportableUrl, type Page } from './address.ts';
+import { nearHelpName, plain } from './near.ts';
 
@@ -72,2 +73,4 @@
 ].map((name) => name.source).join('|'), 'i');
+/** Today's pattern, the same pattern on the tidied words, or one slip from a long name. Each only ever leaves more out. */
+export const namesHelp = (text: string): boolean => helpNames.test(text) || helpNames.test(plain(text).join(' ')) || nearHelpName(text);
 function searchesForHelp(url: string, title: string): boolean {
@@ -75,5 +78,22 @@
   const place = address.kind === 'web' ? searches.find((s) => s.host.test(address.host) && s.path.test(address.path)) : undefined;
-  return place !== undefined && (helpNames.test(title) || new URL(url).searchParams.getAll(place.words).some((w) => helpNames.test(w)));
+  return place !== undefined && (namesHelp(title) || new URL(url).searchParams.getAll(place.words).some(namesHelp));
 }
 
+/** Any page of a search site, its front page included. */
+export function isSearchSite(url: string): boolean {
+  const address = readAddress(url);
+  return address.kind === 'web' && searches.some((s) => s.host.test(address.host));
+}
+/** A search site's front or results page. Not a video page, or typing "childline" in the box above one would hide it. */
+function isSearchFront(url: string): boolean {
+  const address = readAddress(url);
+  return address.kind === 'web' && searches.some((s) => s.host.test(address.host) && (address.path === '/' || address.path === '/webhp' || s.path.test(address.path)));
+}
+const longNames = ['childline', 'samaritans', 'youngminds'];
+/** What is in a search box, or offered under it, on a search site. Part of a long name counts: the picture shows the rest. */
+export const searchingForHelp = (url: string, typed: readonly string[]): boolean => isSearchFront(url) && typed.some((text) => {
+  const sofar = plain(text).join('');
+  return namesHelp(text) || (sofar.length >= 6 && longNames.some((name) => name.startsWith(sofar)));
+});
+
 /**
@@ -94,2 +114,7 @@
   if (/^(www\.)?google\./.test(host) && path === '/url') return named('q', 'url');
+  if (/^(www\.)?duckduckgo\.com$/.test(host) && path === '/l/') return named('uddg');
+  if (/^(www\.)?bing\.com$/.test(host) && path.startsWith('/ck/')) {
+    const packed = /^a1([\w-]+)=*$/.exec(searchParams.get('u') ?? '')?.[1];
+    try { return packed ? [whole(atob(packed.replace(/-/g, '+').replace(/_/g, '/')))] : []; } catch { return []; }
+  }
   if (/^(www\.)?google\./.test(host) && path === '/imgres') return named('imgurl', 'imgrefurl');
--- a/extension/src/page.ts
+++ b/extension/src/page.ts
@@ -1,2 +1,2 @@
-import { describePage, isMoneySite, mayPicture, type Page } from '@leftajar/contract';
+import { describePage, isHelpSite, isMoneySite, isSearchSite, mayPicture, searchingForHelp, type Page } from '@leftajar/contract';
 import { within } from './small.ts';
@@ -25,4 +25,28 @@
 export const turnsOf = (windowId: number): number => turns.get(windowId) ?? 0;
-export const tabGone = (tabId: number): void => { changed.delete(tabId); };
+export const tabGone = (tabId: number): void => { changed.delete(tabId); addresses.delete(tabId); sentOn.delete(tabId); };
 
+/** A move within a page raises no "committed". It counts only into or out of a search site, or a page could stay unsettled for ever. */
+const addresses = new Map<number, string>();
+export function movedWithin(tabId: number, url: string, now: number): void {
+  const last = addresses.get(tabId);
+  addresses.set(tabId, url);
+  if (isSearchSite(url) || (last !== undefined && isSearchSite(last))) pageChanged(tabId, now);
+}
+
+/** Tabs that a listed help site has forwarded to another address: tab to where. Memory only, gone when Chrome closes. */
+const sentOn = new Map<number, string>();
+const goingToHelp = new Set<number>();
+const originOf = (url: string): string => (URL.canParse(url) ? new URL(url).origin : '');
+/** Called once by a worker that has just started. */
+export const recallSentOn = async (): Promise<void> => { for (const [tab, to] of ((await chrome.storage.session.get('sentOn'))['sentOn'] ?? []) as [number, string][]) sentOn.set(tab, to); };
+/** An address with a question in it may be an "open redirect", which anyone can point anywhere. A charity that moves does not need one. */
+export const setOff = (tabId: number, url: string): void => { if (isHelpSite(url) && !new URL(url).search) goingToHelp.add(tabId); else goingToHelp.delete(tabId); };
+export function arrived(tabId: number, url: string, qualifiers: readonly string[]): void {
+  addresses.set(tabId, url);
+  if (goingToHelp.delete(tabId) && qualifiers.includes('server_redirect') && !isHelpSite(url) && !isSearchSite(url)) sentOn.set(tabId, originOf(url));
+  else if (!sentOn.has(tabId) || sentOn.get(tabId) === originOf(url)) return;
+  else sentOn.delete(tabId);
+  void chrome.storage.session.set({ sentOn: [...sentOn] });
+}
+
 /** ours: where our own server is. Its pages show other days, and perhaps another child's, so they are left out like any other. */
@@ -38,3 +62,3 @@
     ask(chrome.webNavigation.getAllFrames({ tabId: id })),
-    ask(chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: lookInside, injectImmediately: true })),
+    ask(chrome.scripting.executeScript({ target: { tabId: id, allFrames: true }, func: lookInside, args: [isSearchSite(url)], injectImmediately: true })),
   ]);
@@ -56,2 +80,3 @@
     if ([url, tab.pendingUrl, ...inside].some((u) => u && URL.canParse(u) && ours.includes(new URL(u).origin))) return null;
+    if (sentOn.get(id!) === originOf(url)) return null;
     return describePage(url, tab.title ?? '', inside);
@@ -62,2 +87,5 @@
     if (!looked) return { may: late ? 'cannot-tell' : 'no' };
+    if (searchingForHelp(url, main.typed)) return { may: 'no' };
+    // The one page a help site's link led to, until its address moves, "?" part and all. Never a search site.
+    if (!isSearchSite(url) && isHelpSite(main.referrer) && main.landed.split('#')[0] === main.url.split('#')[0]) return { may: 'no' };
     const moved = now - (changed.get(id!) ?? -Infinity);
@@ -79,3 +107,5 @@
 /** Runs inside the page, in each frame, on its own: it cannot use anything outside itself. */
-function lookInside(): { url: string; hidden: boolean; ready: boolean; playing: boolean; secret: boolean } {
+function lookInside(searchSite: boolean): { url: string; hidden: boolean; ready: boolean; playing: boolean; secret: boolean; typed: string[]; referrer: string; landed: string } {
+  // Only on a search site: what is in the search box and what is offered under it. Tested, then dropped.
+  const typed: string[] = [];
   let found = false;
@@ -116,3 +146,8 @@
   }
-  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, secret: found };
+  if (searchSite) {
+    for (const box of document.querySelectorAll<HTMLInputElement>('input[name=q], textarea[name=q], input[name=search_query], input[name=p], input[name=query], input[type=search]')) typed.push(box.value.slice(0, 200));
+    for (const offered of document.querySelectorAll<HTMLElement>('[role=option]')) if (offered.checkVisibility()) typed.push(offered.innerText.slice(0, 200));
+  }
+  const landed = performance.getEntriesByType('navigation')[0]?.name ?? '';
+  return { url: location.href, hidden: document.visibilityState === 'hidden', ready: document.readyState !== 'loading', playing, secret: found, typed, referrer: document.referrer, landed };
 }
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -5,3 +5,3 @@
 import { takeMinute, type Outcome } from './minute.ts';
-import { pageChanged, tabGone, tabTurned } from './page.ts';
+import { arrived, movedWithin, pageChanged, recallSentOn, setOff, tabGone, tabTurned } from './page.ts';
 import { clockOffset, heartbeat, sendWaiting, type Link } from './send.ts';
@@ -338,3 +338,7 @@
   chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); });
-  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); });
+  recallSentOn().catch(() => undefined);
+  chrome.webNavigation.onBeforeNavigate.addListener(({ tabId, frameId, url }) => { if (frameId === 0) setOff(tabId, url); });
+  chrome.webNavigation.onCommitted.addListener(({ tabId, frameId, url, transitionQualifiers }) => { if (frameId === 0) { pageChanged(tabId, deps.now()); arrived(tabId, url, transitionQualifiers); } });
+  chrome.webNavigation.onHistoryStateUpdated.addListener(({ tabId, frameId, url }) => { if (frameId === 0) movedWithin(tabId, url, deps.now()); });
+  chrome.webNavigation.onReferenceFragmentUpdated.addListener(({ tabId, frameId, url }) => { if (frameId === 0) movedWithin(tabId, url, deps.now()); });
   chrome.tabs.onRemoved.addListener(tabGone);
--- a/server/src/family.ts
+++ b/server/src/family.ts
@@ -4,2 +4,3 @@
 import { cleanUp } from './clean-up.ts';
+import { recheck } from './recheck.ts';
 import type { Core } from './core.ts';
@@ -47,2 +48,3 @@
     await cleanUp(core, 0);
+    if (await recheck(core) < 0) options.onProblem('The new rules would delete too much of what is stored, so nothing was deleted');
   } catch (error) {
--- /dev/null
+++ b/contract/src/near.ts
@@ -0,0 +1,29 @@
+/** One slip of the finger from a long, coined help name. Added beside helpNames, so it only ever leaves MORE out. */
+const names = ['childline', 'samaritans', 'youngminds', 'kidscape', 'reportremove', 'winstonswish', 'giveusashout'];
+/** Two words count only when the second is "line" ("chiled line"). Any pair hid "child life"; other names hid "kid cape". */
+const pairsFor = ['childline'];
+/** Ordinary words one slip from a name. Found by trying every slip against /usr/share/dict/words. */
+const ordinary = new Set(['childlike', 'childling', 'childlink', 'childlinea']);
+
+/** Same, or one letter dropped, added, changed or swapped with its neighbour. */
+export function oneSlip(a: string, b: string): boolean {
+  if (a === b) return true;
+  if (Math.abs(a.length - b.length) > 1) return false;
+  let i = 0;
+  while (i < a.length && a[i] === b[i]) i += 1;
+  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
+  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
+  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
+}
+const after = /^(up|art|drawings?|graphs?|plots?|dance|dances|dancing|danc)$/;
+/** Lower case, no accents or invisible characters, apostrophes closed up, everything else a space. */
+export const plain = (text: string): string[] =>
+  text.normalize('NFKD').replace(/[\p{M}\p{Cf}'’]/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
+export function nearHelpName(text: string): boolean {
+  const words = plain(text);
+  const near = (typed: string, name: string): boolean =>
+    // Losing only the last "s" is an ordinary word: "the good Samaritan", "a young mind".
+    typed + 's' !== name && !ordinary.has(typed) && oneSlip(typed, name);
+  return words.some((word, i) => names.some((name) => near(word, name))
+    || (word !== 'child' && word !== 'childs' && /^lines?$/.test(words[i + 1] ?? '') && !after.test(words[i + 2] ?? '') && pairsFor.some((name) => near(word + 'line', name))));
+}
--- /dev/null
+++ b/server/src/recheck.ts
@@ -0,0 +1,52 @@
+import { describePage, type Minute } from '@leftajar/contract';
+import { minuteMs, type Core } from './core.ts';
+import { all, run, transaction } from './db.ts';
+import { isKept } from './keeps.ts';
+import { aboutMinute } from './minutes.ts';
+import { removePictures } from './picture-files.ts';
+
+type Allowed = (page: { url: string; title: string }) => boolean;
+const today: Allowed = ({ url, title }) => describePage(url, title, []) !== null;
+
+/**
+ * Today's rules over what is already stored. A help site added today, or a spelling we can now read, then takes back what
+ * was pictured before we knew. Nothing is logged or recorded: a time would name the visit. Gives how many windows went.
+ * A stretch a parent keeps is not touched, as with "forget". A locked picture is no longer in a minute, so it is not either.
+ * It deletes, so it first doubts itself: -1, and nothing touched, if the rules refuse a plain document or want more than a tenth.
+ */
+export async function recheck(core: Pick<Core, 'db' | 'seal' | 'pictureDir' | 'now'>, allowed: Allowed = today, most = 200): Promise<number> {
+  const { db } = core;
+  if (!allowed({ url: 'https://docs.google.com/document/d/castles/edit', title: 'Castles' })) return -1;
+  let gone = 0;
+  let pictured = 0;
+  const found: { row: { laptop_id: string; id: string; child_id: string; at: number }; about: string; minute: Omit<Minute, 'id'>; bad: string[] }[] = [];
+  for (const row of all<{ laptop_id: string; id: string; child_id: string; at: number; sealed: Uint8Array }>(db, 'SELECT laptop_id, id, child_id, at, sealed FROM minutes')) {
+    const about = aboutMinute(row.laptop_id, row.id);
+    const minute = JSON.parse(core.seal.open(row.sealed, about).toString()) as Omit<Minute, 'id'>;
+    const bad = minute.windows.flatMap((w) => (w.pictured && !allowed(w.page) ? [w.picture.id] : []));
+    pictured += minute.windows.filter((w) => w.pictured).length;
+    if (bad.length > 0 && !isKept(db, core.now(), row.child_id, row.at, row.at + 1)) found.push({ row, about, minute, bad });
+  }
+  if (found.reduce((sum, f) => sum + f.bad.length, 0) > Math.max(most, pictured / 10)) return -1;
+  for (const { row, about, minute, bad } of found) {
+    for (const picture of bad) {
+      const files = all<{ full_file: string; small_file: string | null }>(db, 'SELECT full_file, small_file FROM pictures WHERE id = ?', picture);
+      await removePictures(core, files.flatMap((f) => [f.full_file, ...(f.small_file ? [f.small_file] : [])]));
+    }
+    const windows = minute.windows.map((w) => (w.pictured && bad.includes(w.picture.id) ? { pictured: false as const, source: w.source } : w));
+    transaction(db, () => {
+      for (const picture of bad) run(db, 'DELETE FROM pictures WHERE id = ?', picture);
+      if (windows.some((w) => w.pictured)) {
+        run(db, 'UPDATE minutes SET sealed = ? WHERE laptop_id = ? AND id = ?', core.seal.close(Buffer.from(JSON.stringify({ ...minute, windows })), about), row.laptop_id, row.id);
+      } else {
+        run(db, 'DELETE FROM minutes WHERE laptop_id = ? AND id = ?', row.laptop_id, row.id);
+        run(db, `INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, 'not-pictured') ON CONFLICT DO NOTHING`,
+          row.laptop_id, row.id, row.child_id, row.at, row.at + minuteMs);
+      }
+    });
+    gone += bad.length;
+  }
+  // Old titles sit in the write-ahead log until it is emptied.
+  if (gone > 0) db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
+  return gone;
+}
--- /dev/null
+++ b/contract/test/help.test.ts
@@ -0,0 +1,33 @@
+import { expect, test } from 'vitest';
+import { describePage, helpSites, mayPicture, namesHelp, searchingForHelp } from '../src/index.ts';
+
+test('one slip from a long name is the name', () => {
+  for (const words of ['chiled line', 'shildline', 'chyldline', 'chaildline', 'chilline', 'childlnie', 'child.line', 'ch1ldline', 'childl' + String.fromCodePoint(0xad) + 'ine', 'samaritins', 'youngmids']) expect(namesHelp(words), words).toBe(true);
+  for (const words of ['the good samaritan', 'a young mind', 'childlike wonder', 'childlink', 'child life', 'child line drawing', 'kid cape', 'chalk line']) expect(namesHelp(words), words).toBe(false);
+});
+test('a box on a search site holding a help name, or the start of a long one, and only there', () => {
+  expect(searchingForHelp('https://www.google.com/', ['childli'])).toBe(true);
+  expect(searchingForHelp('https://www.google.com/', ['child', 'castles'])).toBe(false);
+  expect(searchingForHelp('https://game.example/', ['childline'])).toBe(false);
+  expect(searchingForHelp('https://www.youtube.com/watch?v=1', ['childline'])).toBe(false);
+  expect(searchingForHelp('https://www.youtube.com/', ['childline'])).toBe(true);
+});
+test('a link that goes by way of a search site is judged by where it goes', () => {
+  for (const url of ['https://duckduckgo.com/l/?uddg=https%3A%2F%2Fwww.childline.org.uk%2F', 'https://www.bing.com/ck/a?u=a1' + btoa('https://www.childline.org.uk/')]) {
+    expect(describePage(url, 'Redirect', []), url).toBeNull();
+  }
+  expect(mayPicture('https://duckduckgo.com/l/?uddg=https%3A%2F%2Fcastles.example%2F', [])).toBe(true);
+});
+/** A new name must come with what a child would type. Forwarding hosts have none: add them here. */
+const searched: Record<string, string> = {
+  'beateatingdisorders.org.uk': '', 'ceop.police.uk': 'ceop', 'ceopeducation.co.uk': 'ceop', 'childbereavementuk.org': 'child bereavement uk', 'childline.org.uk': 'childline',
+  'childrenscommissioner.gov.uk': 'childrens commissioner', 'coramkidscape.org.uk': 'kidscape', 'giveusashout.org': 'give us a shout', 'hopeagain.org.uk': '', 'kooth.com': 'kooth',
+  'nacoa.org.uk': 'nacoa', 'nationalbullyinghelpline.co.uk': 'bullying helpline', 'nspcc.org.uk': 'nspcc', 'refuge.org.uk': 'refuge helpline', 'samaritans.org': 'samaritans',
+  'themix.org.uk': 'the mix helpline', 'winstonswish.org': 'winstons wish', 'youngminds.org.uk': 'youngminds', 'iwf.org.uk': 'report remove',
+  'nationaldahelpline.org.uk': 'domestic abuse helpline', 'safecall.org.uk': 'safecall', 'solunaapp.com': 'soluna', 'talkgrief.org': 'talk grief',
+  'childbereavementuk.tfaforms.net': '', 'secure.callhandling.co.uk': '', 'validate.perfdrive.com': '',
+};
+test('every listed address says what a search for it looks like, or that it has no name of its own', () => {
+  expect(Object.keys(searched).sort()).toEqual([...helpSites].sort());
+  for (const name of Object.values(searched)) if (name) expect(namesHelp(name), name).toBe(true);
+});
--- /dev/null
+++ b/server/test/recheck.test.ts
@@ -0,0 +1,47 @@
+import { join } from 'node:path';
+import { expect, test } from 'vitest';
+import { databaseFile, openDatabase } from '../src/db.ts';
+import { recheck } from '../src/recheck.ts';
+import { createSeal } from '../src/seal.ts';
+import { everything, minute, minuteAt, pictureFiles, setUp, shown, start } from './helpers.ts';
+
+test('a site that joins the list later takes its stored pictures and titles with it', async () => {
+  const { laptop, dataDir, key, clock, close } = await setUp();
+  const child = await laptop();
+  await child.call('sendMinute', minuteAt(start, [shown('https://newhelp.example/talk', 'HELPTITLE one', 'a ', 1), shown('https://docs.example/castles', 'Castles', 'b ', 2)]));
+  await child.call('sendMinute', minuteAt(start + minute, [shown('https://newhelp.example/talk', 'HELPTITLE two', 'c ', 1)]));
+  clock.now += 2 * minute;
+  expect(pictureFiles(dataDir)).toHaveLength(6);
+  await close();
+  const db = openDatabase(join(dataDir, databaseFile));
+  const core = { db, seal: createSeal(key), pictureDir: join(dataDir, 'pictures'), now: () => clock.now };
+  const allowed = ({ url }: { url: string }): boolean => !url.startsWith('https://newhelp.example/');
+  expect(await recheck(core, () => false)).toBe(-1); // rules gone wrong: a plain document refused
+  expect(await recheck(core, allowed, 1)).toBe(-1); // too many at once
+  expect(pictureFiles(dataDir)).toHaveLength(6);
+  expect(await recheck(core, allowed)).toBe(2);
+  expect(await recheck(core, allowed)).toBe(0);
+  expect(await recheck(core)).toBe(0);
+  db.close();
+  expect(pictureFiles(dataDir)).toHaveLength(2);
+  const again = await setUp({ dataDir, key, at: clock.now });
+  const [seen] = (await (await again.laptop()).call('myDay', { localDate: null })).laptops.filter((l) => l.minutes.length > 0);
+  expect(seen!.minutes.map((m) => m.windows.map((w) => w.pictured))).toEqual([[false, true]]);
+  expect(seen!.gaps.map((g) => g.reason)).toEqual(['not-pictured']);
+  expect(everything(dataDir).includes('newhelp')).toBe(false);
+});
+
+test('a kept stretch is left as it is', async () => {
+  const { laptop, parent, dataDir, key, clock, close } = await setUp();
+  const child = await laptop();
+  const window = shown('https://newhelp.example/talk', 'A page', 'a ', 1);
+  await child.call('sendMinute', minuteAt(start, [window]));
+  clock.now += minute;
+  await (await parent()).call('keepPicture', { keepId: '0b0f6f2e-0d3c-4c55-9a7e-3f6b4a2c1d11', pictureId: window.picture.id, note: null, reviewOn: null });
+  await close();
+  const db = openDatabase(join(dataDir, databaseFile));
+  const core = { db, seal: createSeal(key), pictureDir: join(dataDir, 'pictures'), now: () => clock.now };
+  expect(await recheck(core, ({ url }) => !url.startsWith('https://newhelp.example/'))).toBe(0);
+  db.close();
+  expect(pictureFiles(dataDir)).toHaveLength(2);
+});
--- a/extension/test/fake-chrome.ts
+++ b/extension/test/fake-chrome.ts
@@ -63,3 +63,4 @@
     onStateChanged: new Event<[string]>(), onClicked: new Event<[]>(), onFocusChanged: new Event<[number]>(),
-    onCommitted: new Event<[{ tabId: number; frameId: number }]>(), onRemoved: new Event<[number]>(),
+    onCommitted: new Event<[{ tabId: number; frameId: number; url: string; transitionQualifiers: string[] }]>(), onBeforeNavigate: new Event<[{ tabId: number; frameId: number; url: string }]>(),
+    onHistoryStateUpdated: new Event<[{ tabId: number; frameId: number; url: string }]>(), onReferenceFragmentUpdated: new Event<[{ tabId: number; frameId: number; url: string }]>(), onRemoved: new Event<[number]>(),
     onActivated: new Event<[{ tabId: number; windowId: number }]>(), onUpdated: new Event<[number, { status?: string; url?: string }]>(),
@@ -99,3 +100,3 @@
     webNavigation: {
-      onCommitted: this.events.onCommitted,
+      onCommitted: this.events.onCommitted, onBeforeNavigate: this.events.onBeforeNavigate, onHistoryStateUpdated: this.events.onHistoryStateUpdated, onReferenceFragmentUpdated: this.events.onReferenceFragmentUpdated,
       getAllFrames: async ({ tabId }: { tabId: number }) => { const t = this.#tab(tabId); return [t.url, ...t.page.frames].map((url, frameId) => ({ url, frameId })); },
@@ -108,3 +109,4 @@
         const { hidden, ready, playing, password } = page;
-        const inside = [{ url, hidden, ready, playing, secret: password }, ...page.frames.map((frame) => ({ url: frame, hidden, ready: true, playing: false, secret: page.inFrames[frame]?.password ?? false }))];
+        const nothing = { typed: [] as string[], referrer: '', landed: url };
+        const inside = [{ url, hidden, ready, playing, secret: password, ...nothing }, ...page.frames.map((frame) => ({ url: frame, hidden, ready: true, playing: false, secret: page.inFrames[frame]?.password ?? false, ...nothing }))];
         // Chrome runs it in the main frame alone unless asked for them all.
--- a/extension/test/worker.test.ts
+++ b/extension/test/worker.test.ts
@@ -420,3 +420,3 @@
   l.time = l.chrome.alarm!.scheduledTime;
-  l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0 });
+  l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0, url: tab.url, transitionQualifiers: [] });
   await l.ring();
--- a/extension/test/minutes.test.ts
+++ b/extension/test/minutes.test.ts
@@ -173,3 +173,3 @@
   const tab = l.chrome.tabs[0]!;
-  const go = (url: string): void => { tab.url = url; l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0 }); };
+  const go = (url: string): void => { tab.url = url; l.chrome.events.onCommitted.emit({ tabId: tab.id, frameId: 0, url, transitionQualifiers: [] }); };
   const usual = l.chrome.capture;
```

## Appendix B: the script

```ts
// node scripts/probe.ts   Built extension, real Chromium, every host is made up and served from this computer.
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import type { AddressInfo } from 'node:net';
import { buildExtension } from './build.ts';
import { everythingKept, join, minuteNow, openBrowser, pause, Receiver, until, worker } from './rig.ts';

const playing = `<video autoplay muted width=2 height=2></video><script>{const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let n=0;setInterval(()=>{d.fillStyle=n++%2?'#000':'#111';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play()}</script>`;
const sites = createServer((q, a) => {
  const host = (q.headers.host ?? '').split(':')[0]!, url = new URL(q.url ?? '/', 'http://' + host);
  if (host === 'www.kooth.com') { a.writeHead(301, { location: 'http://newname.example/' }).end(); return; }
  if (host === 'www.childline.org.uk' && url.pathname === '/go') { a.writeHead(302, { location: url.searchParams.get('to') ?? '/' }).end(); return; }
  let body = '<h1>' + host + '</h1>';
  if (host === 'www.youtube.com') body += '<input name="search_query" value="childline">';
  if (host === 'www.childline.org.uk') body += '<a href="http://chat.vendor.example/room">Chat to a counsellor</a> <a href="http://videos.example/watch?v=1">A video</a>';
  if (host === 'www.google.com' && url.pathname === '/') body += '<textarea name="q" rows="1"></textarea><ul><li>childline</li><li>childline number</li></ul>';
  if (host === 'www.google.com' && url.pathname === '/webhp') body += '<textarea name="q" rows="1"></textarea><div role="listbox"><div role="option">childline</div><div role="option">castles</div></div>';
  if (host === 'www.google.com' && url.pathname === '/search') body += '<p>Showing results for <b>childline</b>. 0800 1111</p>';
  if (host === 'www.google.com' && url.pathname === '/url') body += '<p>Redirect notice: the page is sending you to childline.org.uk</p>';
  const title = url.searchParams.get('q') && url.pathname === '/search' ? url.searchParams.get('q') + ' - Google Search' : 'A page';
  a.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><meta charset=utf-8><title>' + title + '</title>' + body + playing);
});
await new Promise<void>((done) => { sites.listen(0, '127.0.0.1', done); });
const port = (sites.address() as AddressInfo).port;
const work = mkdtempSync(path(tmpdir(), 'probe-'));
const receiver = new Receiver();
await receiver.start();
await buildExtension({ out: path(work, 'built'), updateUrl: null });
const context = await openBrowser(path(work, 'built'), path(work, 'profile'),
  ['--screen-info={0,0 2400x1400}', '--host-resolver-rules=MAP * 127.0.0.1:' + port + ', EXCLUDE 127.0.0.1']);
try {
  console.log('Chromium ' + context.browser()?.version());
  await join(context, receiver);
  for (const extra of context.pages()) await extra.goto('about:blank');
  const scenarios: [string, (page: import('playwright').Page) => Promise<unknown>][] = [
    ['control: a document', (p) => p.goto('http://docs.example/castles')],
    ['results page for the misspelling "shildline"', (p) => p.goto('http://www.google.com/search?q=shildline')],
    ['search home page, "childli" typed, suggestions showing', async (p) => { await p.goto('http://www.google.com/'); await p.locator('textarea').fill('childli'); }],
    ['empty search box with "childline" offered under it', (p) => p.goto('http://www.google.com/webhp')],
    ['listed help site that now forwards to a new name (301)', (p) => p.goto('http://www.kooth.com/')],
    ['unlisted chat page reached by a link on a listed help site', async (p) => { await p.goto('http://www.childline.org.uk/'); await p.getByRole('link', { name: 'Chat to a counsellor' }).click(); await p.waitForURL(/chat/); }],
    ['google.com/url page on the way to a help site', (p) => p.goto('http://www.google.com/url?q=http%3A%2F%2Fwww.childline.org.uk%2F')],
    ['control: forwarded by the help site, then typed another address', async (p) => { await p.goto('http://www.kooth.com/'); await p.goto('http://news.example/'); }],
    ['control: a video page with "childline" left in the box above it', (p) => p.goto('http://www.youtube.com/watch?v=1')],
    ['control: a help site link, then another "?" page without loading', async (p) => { await p.goto('http://www.childline.org.uk/'); await p.getByRole('link', { name: 'A video' }).click(); await p.waitForURL(/watch/); await p.evaluate(() => history.pushState(null, '', '?v=2')); }],
    ['control: an "open redirect" on a listed site, pointed at a game', (p) => p.goto('http://www.childline.org.uk/go?to=http%3A%2F%2Fgame.example%2F')],
  ];
  // Two minutes of five windows: one minute takes eight pictures at most.
  for (let batch = 0; batch < scenarios.length; batch += 5) {
    const chunk = scenarios.slice(batch, batch + 5);
    const at: number[] = [], ids: number[] = [];
    for (const [i, [, go]] of chunk.entries()) {
      const left = (i % 4) * 600, top = Math.floor(i / 4) * 650;
      const opened = context.waitForEvent('page');
      const made = await (await worker(context)).evaluate((b) => chrome.windows.create({ url: 'about:blank', ...b }).then((w) => ({ id: w!.id!, left: w!.left, top: w!.top })), { left, top, width: 590, height: 640 });
      const page = await opened;
      await go(page);
      at.push(made.left! * 10_000 + made.top!);
      ids.push(made.id);
    }
    // Any other window would lie under or beside ours. Close it.
    await (await worker(context)).evaluate(async (ours) => { for (const w of await chrome.windows.getAll()) if (!ours.includes(w.id!)) await chrome.windows.remove(w.id!); }, ids);
    await pause(8000);
    const before = receiver.server.minutes.length;
    await minuteNow(context);
    await until('a minute', 60, () => receiver.server.minutes.length > before);
    const minute = receiver.server.minutes.at(-1)!;
    for (const [i, [what]] of chunk.entries()) {
      const found = minute.windows.find((w) => w.source.area.left * 10_000 + w.source.area.top === at[i]);
      console.log((found === undefined ? 'no window' : found.pictured ? 'PICTURED ' : 'left out ') + ' | ' + what + (found?.pictured ? ' | ' + found.page.url + ' | ' + found.page.title : ''));
    }
  }
  const kept = JSON.stringify(receiver.server.minutes.map((m) => m.windows.map((w) => (w.pictured ? w.page : null)))) + await everythingKept(context);
  console.log('words found in what was sent (addresses, titles) or kept on the laptop:', ['childli', 'shildline', 'kooth', 'childline'].filter((w) => kept.includes(w)).join(', ') || 'none');

  // Which events does a same-page move raise? (YouTube moves this way.)
  const page = await context.newPage();
  await page.goto('http://videos.example/results');
  await (await worker(context)).evaluate(() => {
    const g = globalThis as unknown as { seen: string[] };
    g.seen = [];
    chrome.webNavigation.onCommitted.addListener((d) => { g.seen.push('onCommitted ' + d.url); });
    chrome.webNavigation.onHistoryStateUpdated.addListener((d) => { g.seen.push('onHistoryStateUpdated ' + d.url); });
  });
  await page.evaluate(() => history.pushState(null, '', '/watch?v=1'));
  await pause(1000);
  console.log('after history.pushState:', await (await worker(context)).evaluate(() => (globalThis as unknown as { seen: string[] }).seen.join('; ')));
} finally {
  await context.close();
  await receiver.stop();
  sites.closeAllConnections(); sites.close();
  rmSync(work, { recursive: true, force: true });
}
```
