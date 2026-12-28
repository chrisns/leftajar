# Job 7: the child's page and the sign

23 December 2026. Built and run in a throwaway copy. No child and no real Chromebook has seen it.

**PROVEN**: run, or read in our code. **DOCUMENTED**: a linked vendor page. **GUESS**: needs the named test.

## 1. The answer

**One press on the sign opens a small card over the page the child is on. It shows them the thing itself.**

- What happens to **this page**, now.
- **The last picture of their screen**, if under ten minutes old, with its time.
- What a picture shows, who gets it, and why.
- A button to all their pictures. Childline.

The full page of pictures stays, one press further on. A list asks a child to believe us. A picture of their own screen does not.

About 92 lines of new extension code, one line of new words. No new permission, server call or stored file.

## 2. What is wrong today

Read from `leftajar/`, which also had changes not yet committed.

| Fault | Evidence |
|---|---|
| The press opens a new tab, so the child leaves the page they were asking about. Nothing on that tab says what happens to **that** page. Only the icon and a hover title do | PROVEN, read: `leftajar/extension/src/worker.ts`, `openOurPage()`. That a young child does not hover is a GUESS |
| The list a child is told gives no **why**. The product brief asks for it | PROVEN, read: `notice()` in `leftajar/parent/src/words.ts`, committed and uncommitted. I found none in the set-up page, the child's page or the lines `INSTALL.md` has a grown-up say. **Not new:** `docs/spec/9.md` section C, row F, already says so and settles a line |
| Childline is far down the child's page. The button ended **1,008 pixels** down a **681** pixel window | PROVEN on an earlier commit, Chromium 151, measured after home had forgotten the laptop, so with its alarm text. `tune/12.md` found this first. **The uncommitted work moves it to the top**, so do not count it once that lands |

A fourth fault, where hover titles hid the "problem" words on open tabs, was in the build when I started. It was mended while I worked. I do not claim it.

## 3. Exact behaviour

The toolbar icon, badge and hover words are **unchanged**. Only the press changes.

| State | Card, top to bottom |
|---|---|
| Ordinary page | "This page is pictured, once a minute." Then "Your last picture: 18:24." and that picture. Then the three lines below. **All my pictures**. Childline |
| Any page left out | "No pictures of this page." The rest is the same. **Help, bank and password pages give the same card, byte for byte** |
| Page too slow to look inside | "This page may be pictured." |
| Pictures failing, or Leftajar starting | The sign's own sentence in a red box first. A left-out page still says "No pictures"; any other says "may be" |
| Home has forgotten the laptop | The sign's sentence in the box. The page line as usual, since pictures go on. No "Pictures go to your grown-ups". Button: **For a grown-up** |
| Not set up | "Leftajar is not set up yet. A grown-up can click here." **For a grown-up**. Childline. No claim about pictures |
| No picture in the last ten minutes | No time and no picture. The rest is the same |
| The card's own script fails | Childline is written into the page, not by the script, so it is still there (PROVEN by reading `popup.html`, not run) |

The three lines:

> A picture shows what you type, and what friends type.
> Pictures go to your grown-ups.
> Why? So your grown-ups can help you. They can see what was for school.

The last is also added to `notice()`, so it is on the setup page that is read aloud. **The parents must agree that this is why.**

**Before merging, use the spec's line in both places instead of mine:** "Your grown-ups want to help if someone is unkind. They also want to see homework and fun. Both are fine." I read it after my test runs, so it is not in the patch and not tested.

Rules:

- The page line comes from `lookAt()`, the function the camera uses. When the Zoom or bank rules change, the card follows with no edit.
- It never says why a page is left out.
- The picture is the front window's, or else the first pictured. Only if taken for this same joined place.
- **Only if under ten minutes old.** The laptop is not told when a parent locks a picture away, or when home deletes it. An old copy must not come back.
- It is held in Chrome's session memory, never written to disk by us. Joining for another child clears it.
- Opening the card saves and sends nothing about it. There is no record that a child looked.

## 4. Evidence

### Run

The patch below, on the committed code (not the uncommitted work). Chromium 151 headless on a desktop computer, with the repository's stand-in server. I applied the patch as printed to a clean copy of that commit: its source matches the tested tree.

| Test | Result |
|---|---|
| Extension tests and the parent page's word tests | **207 passed** |
| Type check | Clean |
| The repository's own browser check, `extension/scripts/browser.ts` | **All passed**, 29 checks |
| Card on a pictured, help, bank and password page | 54 to 56 words. Childline ends at 448 to 477 pixels |
| Card with a warning (failing, forgotten) | 558 and 563 pixels tall. Chrome's popup limit is 600 |
| Help, bank and password cards compared | Identical HTML, picture included |
| Time until the card answers about the page | 49 to 83 ms. A cheap laptop will be slower |
| **A real popup**, opened with `chrome.action.openPopup()`, then a capture of the window | One popup open. **0 of 930,246 pixels differ** from the capture before it |
| Press **All my pictures** | The card shuts and `day.html` opens |

Card sizes were measured with the card loaded as a tab 336 pixels wide. That it fits the real popup unscrolled is a GUESS.

**Against it:** an earlier form of the patch, on an earlier commit, failed two browser checks. One was my own faulty edit to that check, since removed. The other, "a window behind the others is not pictured", I did not trace. It passed in both later runs.

### Platform claims

| Claim | Source, read 23 December 2026 |
|---|---|
| With a popup set, `action.onClicked` does not fire, so that listener goes. A popup is at most 800 by 600 | DOCUMENTED, [chrome.action](https://developer.chrome.com/docs/extensions/reference/api/action) |
| Session storage is held in memory and cleared on disable, reload, update and browser restart. Page scripts cannot read it by default | DOCUMENTED, [chrome.storage](https://developer.chrome.com/docs/extensions/reference/api/storage) |
| `captureVisibleTab` takes "the visible area of the currently active tab" | DOCUMENTED, [chrome.tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs). That this leaves out the popup is PROVEN only in headless Chromium 151 |
| All of this holds on ChromeOS | GUESS |

## 5. What it costs

| | |
|---|---|
| New | `popup.ts` 40 lines, `card.ts` 19, `popup.html` 25, `popup.css` 8, one test file of 42 |
| Changed | `worker.ts` +11 / -8, a few lines in six other source and build files, two test files, one line in INSTALL.md |
| Server, contract, permissions | None |
| Memory | One small picture, at most 60,000 characters |
| Undo | Release the old version under a new number. The press opens the tab again. Nothing stored needs converting |

### Joining it to the uncommitted work

As read that day:

- The patch applies to the committed code whole. On the uncommitted tree all of it applies **except the one line in `words.ts`**.
- The new `notice.test.ts` caps the list at 185 words. It has about 182, and my "why" line is 14. **Something must come out**, or "why" lives only on the card.
- The new list says "click the Leftajar sign" to see pictures. That is then one press to the card, and one more to all of them.

## 6. How to prove it

1. Make a clean copy of the committed code. The working `leftajar/` has uncommitted and new test files, so these figures will not repeat there. In a scratch folder: `cp -Rc` the tree (for `node_modules`), overlay `git archive` of the committed `leftajar/`, delete the files `git status` shows as new, then `git apply` the patch. Then run `npx vitest run extension parent/test/pages.test.ts --maxWorkers=1`, then `node scripts/typecheck.mjs`, then `node extension/scripts/browser.ts`.
2. Save the script at the end as `extension/scripts/x-card.ts` and run it with `node`. It gives the card, sameness and popup-in-picture results.
3. On a real Chromebook, ten minutes:
   - Press the sign on a Google document, on Childline and on a bank. Read the first line.
   - Does a card with a warning fit without scrolling, at the child's screen size and one zoom step larger?
   - Keep the card open over a minute. Is it absent from the picture? Does the parent's strip look as usual?
4. With each child: "Is this page being pictured? Show me how you know." "Show me what your grown-ups will see." "Who would you talk to, not us?" A wrong answer means change the card.

## 7. What it gives up

- **All my pictures is now two presses, not one.**
- **Anyone at an open laptop sees the last picture in one press**, with no new tab to notice. Accepted gap G18 gets a little easier.
- **The small picture is too small to read.** It shows "this is your screen", not the words.
- **Often there is no picture on the card:** after ten idle or left-out minutes, or a restart.
- **A picture locked away within ten minutes of being taken** could still show on the card until the ten minutes end.
- **Only one window** is shown when two are on screen.
- **A slow page leaves the first line blank for up to four seconds**, Childline's included: `lookAt()` waits for both answers before it judges (PROVEN by reading `page.ts`). The picture and Childline show at once.
- **The old small copy stays in memory.** The ten-minute rule only stops it being shown. It goes at the next picture or a restart.
- **The card lacks a warning the spec wants** beside the way to help (9.md, H): "A search might still be seen. Chrome may still list your visit in its History." Add it, and check the height again.
- **A tall card.** With a warning it is within 40 pixels of Chrome's limit.
- **It may make a child watch the clock.**
- **The sign is hidden in full screen** (GUESS, test V5), so the card is out of reach then.
- **The long list under the pictures is untouched.** This does not replace shortening it.
- **More code in the child's path.** If `popup.ts` breaks, the way to the pictures breaks. Childline does not.

## Patch

Against the committed `leftajar/` of that day.

```diff
--- a/leftajar/extension/src/popup.ts
+++ b/leftajar/extension/src/popup.ts
@@ -0,0 +1,40 @@
+// The card that opens from the sign. It only reads: the worker alone changes what is saved.
+import { describeLast, fresh, pageWords } from './card.ts';
+import { lookAt, ours } from './page.ts';
+import type { OpenMessage } from './messages.ts';
+import { signs } from './sign.ts';
+import { readSaved, recall } from './state.ts';
+
+const at = (id: string): HTMLElement => document.getElementById(id)!;
+const say = (id: string, text: string): void => { at(id).textContent = text; at(id).hidden = text === ''; };
+
+async function show(): Promise<void> {
+  // The worker has already decided what state we are in, and written it on the sign. The card says the same.
+  const [state, saved] = await Promise.all([chrome.action.getTitle({}), readSaved()]);
+  const warning = state === signs.on ? '' : state;
+  say('warning', warning);
+  if (state === signs.new || !saved.joined) { say('open', 'For a grown-up'); return; }
+  // The picture first: looking at a busy page can take a few seconds.
+  const [last, now] = [await recall('last'), Date.now() + saved.clockOffsetMs];
+  if (last && last.place === saved.joined.deviceId && fresh(last.at, now)) {
+    say('when', describeLast(last.at, saved.timeZone ?? undefined));
+    if (last.small) { (at('picture') as HTMLImageElement).src = 'data:image/jpeg;base64,' + last.small; at('see').hidden = false; }
+    at('last').hidden = false;
+  }
+  if (state === signs.forgotten) at('goes').hidden = true;
+  at('about').hidden = false;
+  say('open', state === signs.forgotten ? 'For a grown-up' : 'All my pictures');
+  // For a test only: a web page cannot open or address a page of ours.
+  const asked = Number(new URLSearchParams(location.search).get('tab'));
+  const tab = asked ? await chrome.tabs.get(asked) : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
+  // A forgotten laptop takes pictures as before. With any other problem we cannot promise one.
+  if (tab) say('page', pageWords((await lookAt(tab, Date.now(), ours(saved))).verdict.may, warning !== '' && state !== signs.forgotten));
+}
+
+const open = (): void => { void chrome.runtime.sendMessage<OpenMessage>({ kind: 'open' }).finally(() => { window.close(); }); };
+for (const id of ['open', 'see']) at(id).addEventListener('click', open);
+show().catch((error: unknown) => {
+  console.warn(error);
+  say('warning', 'This did not work. It is not your fault. Please tell a grown-up.');
+  say('open', 'All my pictures');
+});
--- a/leftajar/extension/src/card.ts
+++ b/leftajar/extension/src/card.ts
@@ -0,0 +1,19 @@
+// The words on the card, apart from the page so that they can be tested.
+import type { Verdict } from './page.ts';
+import { signs } from './sign.ts';
+
+/** Never says why a page is left out: a help site, a bank and a password box get the same words. */
+export function pageWords(may: Verdict['may'], troubled: boolean): string {
+  if (may === 'no') return signs.off;
+  return may === 'cannot-tell' || troubled ? 'This page may be pictured.' : 'This page is pictured, once a minute.';
+}
+
+/**
+ * Only a picture from the last ten minutes. The laptop is not told when a parent puts one away or home deletes it, so an
+ * older copy must not come back on the card.
+ */
+export const fresh = (taken: number, now: number): boolean => now - taken < 10 * 60_000;
+
+/** The household's time. */
+export const describeLast = (taken: number, timeZone: string | undefined): string =>
+  'Your last picture: ' + new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }).format(taken) + '.';
--- a/leftajar/extension/static/popup.html
+++ b/leftajar/extension/static/popup.html
@@ -0,0 +1,25 @@
+<!doctype html>
+<html lang="en-GB">
+<meta charset="utf-8">
+<title>Leftajar</title>
+<link rel="stylesheet" href="style.css">
+<link rel="stylesheet" href="popup.css">
+<main>
+  <p id="warning" class="warning" role="alert" hidden></p>
+  <h1 id="page" hidden></h1>
+  <div id="last" hidden>
+    <p id="when"></p>
+    <button id="see" type="button" aria-label="All my pictures" hidden><img id="picture" alt="The last picture of this laptop"></button>
+  </div>
+  <div id="about" hidden>
+    <p>A picture shows what you type, and what friends type.</p>
+    <p id="goes">Pictures go to your grown-ups.</p>
+    <p class="soft">Why? So your grown-ups can help you. They can see what was for school.</p>
+  </div>
+  <button id="open" type="button" class="main" hidden></button>
+  <!-- Written here and not by the script, so it is there even if the script fails. -->
+  <p>Want to talk to someone? Childline is free: <b>0800 1111</b>.
+    <a href="https://www.childline.org.uk/" target="_blank" rel="noopener noreferrer">Go to Childline</a></p>
+</main>
+<script src="popup.js"></script>
+</html>
--- a/leftajar/extension/static/popup.css
+++ b/leftajar/extension/static/popup.css
@@ -0,0 +1,8 @@
+body { width: 21rem; font-size: 1rem; }
+main { padding: .8rem 1rem; }
+h1 { font-size: 1.2rem; }
+#see { display: block; width: 100%; padding: 0; line-height: 0; }
+#picture { width: 100%; height: auto; max-height: 10rem; object-fit: contain; border-radius: 8px; }
+#open { width: 100%; margin: .5rem 0; }
+p { margin: .2rem 0; line-height: 1.35; }
+.warning { border: 2px solid #b3261e; border-radius: 8px; padding: .5rem .7rem; font-weight: 600; }
--- a/leftajar/extension/test/card.test.ts
+++ b/leftajar/extension/test/card.test.ts
@@ -0,0 +1,42 @@
+import { expect, it } from 'vitest';
+import { describeLast, fresh, pageWords } from '../src/card.ts';
+import type { Session } from '../src/state.ts';
+import { help, homework, Laptop } from './laptop.ts';
+
+const kept = (l: Laptop): Session['last'] => l.chrome.session.kept['last'] as Session['last'];
+
+it('keeps the last picture for the card, never one of a help page, and forgets it for another child', async () => {
+  const l = await new Laptop().joined();
+  const tab = l.chrome.open(homework);
+  await l.pass(1);
+  const first = kept(l)!;
+  expect([first.small, first.place]).toEqual(['c21hbGw=', l.saved.joined!.deviceId]);
+  tab.url = help;
+  await l.pass(5);
+  expect(kept(l)).toEqual(first);
+
+  l.server.places[0]!.token = 'gone';
+  await l.pass(2);
+  expect(l.saved.refused).toBe(true);
+  expect(await l.chrome.join({ code: 'wxyz-6789' })).toEqual({ ok: true });
+  await l.worker.settled();
+  expect(l.saved.joined!.childName).not.toBe('Juniper');
+  expect(kept(l)).toBeNull();
+});
+
+it('says the same about every page it leaves out, and promises nothing it cannot tell', () => {
+  expect(pageWords('no', false)).toBe('No pictures of this page.');
+  expect(pageWords('no', true)).toBe('No pictures of this page.');
+  expect(pageWords('yes', false)).toBe('This page is pictured, once a minute.');
+  expect(pageWords('not-yet', false)).toBe('This page is pictured, once a minute.');
+  expect(pageWords('cannot-tell', false)).toBe('This page may be pictured.');
+  expect(pageWords('yes', true)).toBe('This page may be pictured.');
+});
+
+it('shows only a picture from the last ten minutes, so one put away or deleted at home does not come back', () => {
+  expect([fresh(0, 9 * 60_000), fresh(0, 10 * 60_000), fresh(0, 8 * 86_400_000)]).toEqual([true, false, false]);
+});
+
+it('gives the time in the household time', () => {
+  expect(describeLast(Date.parse('2026-12-08T17:04:00Z'), 'Europe/London')).toBe('Your last picture: 17:04.');
+});
--- a/leftajar/extension/static/manifest.json
+++ b/leftajar/extension/static/manifest.json
@@ -5,5 +5,5 @@
   "minimum_chrome_version": "140",
   "background": { "service_worker": "worker.js" },
-  "action": { "default_title": "Leftajar is starting. If this stays, tell a grown-up. It is not your fault.", "default_icon": { "16": "icons/on-16.png", "32": "icons/on-32.png" } },
+  "action": { "default_popup": "popup.html", "default_title": "Leftajar is starting. If this stays, tell a grown-up. It is not your fault.", "default_icon": { "16": "icons/on-16.png", "32": "icons/on-32.png" } },
   "options_ui": { "page": "setup.html", "open_in_tab": true },
   "icons": { "16": "icons/on-16.png", "32": "icons/on-32.png", "48": "icons/on-48.png", "128": "icons/on-128.png" },
--- a/leftajar/extension/scripts/build.ts
+++ b/leftajar/extension/scripts/build.ts
@@ -33,5 +33,5 @@
   for (const size of [16, 32, 48, 128]) writeFileSync(join(out, `icons/on-${size}.png`), icon(size, 'on'));
   await build({
-    absWorkingDir: here, entryPoints: { worker: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts' },
+    absWorkingDir: here, entryPoints: { worker: 'src/index.ts', setup: 'src/setup.ts', day: 'src/day.ts', popup: 'src/popup.ts' },
     outdir: out, bundle: true, format: 'iife', platform: 'browser', target: 'chrome' + minimumChrome, charset: 'utf8', legalComments: 'none', logLevel: 'warning',
   });
--- a/leftajar/extension/src/worker.ts
+++ b/leftajar/extension/src/worker.ts
@@ -2,7 +2,7 @@
 import { managedSettings, tidyOrigin } from './address.ts';
 import { addGap, explain, shelveGaps, signOfLife } from './gaps.ts';
-import type { JoinMessage, JoinReply } from './messages.ts';
+import type { JoinMessage, JoinReply, OpenMessage } from './messages.ts';
 import { takeMinute, type Outcome } from './minute.ts';
-import { pageChanged, tabGone, tabTurned } from './page.ts';
+import { ours, pageChanged, tabGone, tabTurned } from './page.ts';
 import { clockOffset, heartbeat, sendWaiting, type Link } from './send.ts';
 import { minuteMs, room, type Shelf } from './shelf.ts';
@@ -30,6 +30,4 @@
 /** 200 seconds. The longest honest wait is about 140: a quick minute, then one that waits for everything. */
 const silentTicks = 10;
-/** Pages of our own server, which show other days and perhaps another child's. */
-const ours = ({ lastOrigin, joined }: Saved): string[] => [lastOrigin, joined?.typedOrigin].filter((o) => typeof o === 'string');
 
 /** Listeners go on at once, before anything is awaited, or Chrome would not wake us for them again. */
@@ -244,4 +242,8 @@
         const dropped = await deps.shelf.addMinute(outcome.minute, deviceId);
         if (dropped > 0) problem('Too many pictures were waiting, so the oldest were dropped.');
+        const { windows } = outcome.minute;
+        const shown = windows.find((w) => w.pictured && w.source.front) ?? windows.find((w) => w.pictured);
+        // Only for the card. A minute is never lost over it.
+        if (shown?.pictured) await remember({ last: { at: at + state.data.clockOffsetMs, small: shown.picture.small, place: deviceId } }).catch(() => undefined);
       }
     } catch (error) {
@@ -298,5 +300,5 @@
       if (!samePlace) Object.assign(d, { lastMinute: null, openGap: null, gapsToShelve: [] });
     });
-    if (!samePlace) await remember({ minute: null });
+    if (!samePlace) await remember({ minute: null, last: null });
     // A different place may mean a different child. What the last one did is never sent as this one's: it goes by place.
     // Our server gives the same laptop and child the same place every time, even when rebuilt (placeOf), so refile is only
@@ -335,5 +337,4 @@
   });
   chrome.idle.onStateChanged.addListener((now) => { if (now !== 'active') run('Quiet', restartIfQuiet); });
-  chrome.action.onClicked.addListener(() => { run('Opening', openOurPage); });
   chrome.windows.onFocusChanged.addListener((id) => { run('Window', () => inTurn(() => windowUsed(id))); });
   chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); });
@@ -341,7 +342,9 @@
   chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), state)); });
   chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), state)); });
-  chrome.runtime.onMessage.addListener((message: JoinMessage, sender, reply: (answer: JoinReply) => void) => {
+  chrome.runtime.onMessage.addListener((message: JoinMessage | OpenMessage, sender, reply: (answer: JoinReply) => void) => {
     // Only our own pages. A page on the web has no way in, and no script of ours in a web page sends anything.
-    if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(chrome.runtime.getURL('')) || message.kind !== 'join') return false;
+    if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(chrome.runtime.getURL(''))) return false;
+    if (message.kind === 'open') { run('Opening', openOurPage); return false; }
+    if (message.kind !== 'join') return false;
     ready.then((worker) => join(worker, message)).then(() => { reply({ ok: true }); }, (error: unknown) => { reply({ ok: false, message: plain(error) }); });
     return true;
--- a/leftajar/extension/src/page.ts
+++ b/leftajar/extension/src/page.ts
@@ -1,4 +1,5 @@
 import { describePage, isMoneySite, mayPicture, type Page } from '@leftajar/contract';
 import { within } from './small.ts';
+import type { Saved } from './state.ts';
 
 /**
@@ -26,4 +27,7 @@
 export const tabGone = (tabId: number): void => { changed.delete(tabId); };
 
+/** Where our own server is. */
+export const ours = ({ lastOrigin, joined }: Saved): string[] => [lastOrigin, joined?.typedOrigin].filter((o) => typeof o === 'string');
+
 /** ours: where our own server is. Its pages show other days, and perhaps another child's, so they are left out like any other. */
 export async function lookAt(tab: chrome.tabs.Tab, now: number, ours: readonly string[]): Promise<Look> {
--- a/leftajar/extension/src/state.ts
+++ b/leftajar/extension/src/state.ts
@@ -127,4 +127,6 @@
 /** Forgotten when the browser closes or the extension restarts, but not when only the worker stops. */
 export type Session = {
+  /** For the card: when the last picture was taken, by the server's time, a small copy, and the place it was taken for. */
+  last: { at: number; small: string | null; place: string } | null;
   /** When the last minute began, and whether it ended. null after joining as another child. */
   minute: { at: number; ended: boolean } | null;
--- a/leftajar/extension/src/messages.ts
+++ b/leftajar/extension/src/messages.ts
@@ -1,3 +1,5 @@
 /** From our own setup page to the worker, which alone may change what is saved. */
 export type JoinMessage = { kind: 'join'; address: string | null; code: string; laptopName: string };
+/** From our card: show all the pictures, or the set-up page. */
+export type OpenMessage = { kind: 'open' };
 export type JoinReply = { ok: true } | { ok: false; message: string };
--- a/leftajar/parent/src/words.ts
+++ b/leftajar/parent/src/words.ts
@@ -25,4 +25,5 @@
   'It never uses the camera. It does not look at you.',
   'Your grown-ups can see the pictures. So can you, all of them.',
+  'Why? So your grown-ups can help you. They can see what was for school.',
   'It leaves out help pages like Childline, bank pages, and pages where you type a password. It does not say which one it was.',
   'It leaves out a search for a help service by name too, like "Childline". It does take pictures of other searches.',
--- a/leftajar/extension/test/fake-chrome.ts
+++ b/leftajar/extension/test/fake-chrome.ts
@@ -172,4 +172,9 @@
   }
 
+  /** The card's button. */
+  press(from = home + 'popup.html'): void {
+    this.events.onMessage.emit({ kind: 'open' } as never, { id: 'fake', url: from }, () => undefined);
+  }
+
   /** Chrome stopping the worker: its memory and listeners go, everything else stays, unless an update was waiting for this. */
   killWorker(): void {
--- a/leftajar/extension/test/worker.test.ts
+++ b/leftajar/extension/test/worker.test.ts
@@ -928,5 +928,5 @@
   /** The page in front of the child after a click, and all our own pages that are open. */
   const click = async (): Promise<{ front: string | undefined; ours: string[] }> => {
-    l.chrome.events.onClicked.emit();
+    l.chrome.press();
     await l.worker.settled();
     const window = l.chrome.windows.find((w) => w.focused);
--- a/leftajar/INSTALL.md
+++ b/leftajar/INSTALL.md
@@ -569,5 +569,5 @@
 4. Still nothing? Look for the sign on the laptop.
    - **No sign:** is this the right account? If so, Leftajar has gone. Check its row in the Admin console, then go through "Check the policies arrived" again.
-   - **A "!":** click it. If it asks for a code, do "Join the laptop" again, with a new code for the same child. If it opens the child's pictures instead, Leftajar is running but its pictures fail. The laptop may be full, so do the next line. Then right-click the sign, choose **Options**, and open **Notes for a grown-up**, at the bottom.
+   - **A "!":** click it. The small card says what is wrong. If it says home has forgotten this laptop or it is not set up, press **For a grown-up** and do "Join the laptop" again, with a new code for the same child. If it says Leftajar has a problem, it is running but its pictures fail. The laptop may be full, so do the next line. Then right-click the sign, choose **Options**, and open **Notes for a grown-up**, at the bottom.
      If it began on the day of a new version, see "A bad version".
    - **"Pictures are on":** check that the laptop's clock is right, and that Settings > System preferences > Storage management shows room. If it is nearly full, make room first: a full Chromebook can delete the account of somebody who is signed out. Then sign out and in. **Unproven** on a real Chromebook.
```

## Script for the card results

```ts
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { buildExtension } from './build.ts';
import { join, minuteNow, openBrowser, pause, Receiver, until, worker } from './rig.ts';
const work = mkdtempSync(path(tmpdir(), 'x7-'));
const [out, profile] = [path(work, 'built'), path(work, 'profile')];
const shots = new URL('../../shots', import.meta.url).pathname; mkdirSync(shots, { recursive: true });
const receiver = new Receiver(); await receiver.start();
await buildExtension({ out, updateUrl: null });
const context = await openBrowser(out, profile);
await context.route(/^https:\/\/monzo\.com/, (r) => r.fulfill({ contentType: 'text/html', body: '<h1>Bank</h1>' }));
const step = async (what: string, job: () => Promise<unknown>) => { try { console.log(what, JSON.stringify(await job())); } catch (e) { console.log('ERR ', what, String(e).slice(0, 600)); } };
const activeId = async () => (await worker(context)).evaluate(async () => (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0]!.id!);
try {
  const home = new URL('.', (await worker(context)).url()).href;
  const page = context.pages()[0]!;
  await step('CARD not joined', async () => {
    const c = await context.newPage(); await c.setViewportSize({ width: 336, height: 600 });
    await c.goto(home + 'popup.html'); await c.locator('#open').waitFor(); await pause(500);
    const r = { text: await c.locator('body').innerText(), height: await c.evaluate('Math.ceil(document.querySelector("main").getBoundingClientRect().height)') };
    await c.close(); return r;
  });
  await join(context, receiver);
  await page.bringToFront();
  await page.goto('https://docs.example/castles'); await pause(1500);
  await minuteNow(context); await until('minute', 30, () => receiver.server.minutes.length > 0); await pause(500);
  const card = async (name: string, url: string) => {
    await page.bringToFront(); await page.goto(url); await pause(1500);
    const id = await activeId();
    const c = await context.newPage(); await c.setViewportSize({ width: 336, height: 600 });
    const from = Date.now();
    await c.goto(home + 'popup.html?tab=' + id); await c.locator('#page').waitFor();
    const answered = Date.now() - from;
    await c.locator('#open').waitFor();
    await pause(500);
    const text = await c.locator('body').innerText();
    const link = await c.getByRole('link', { name: 'Go to Childline' }).boundingBox();
    const height = await c.evaluate('Math.ceil(document.querySelector("main").getBoundingClientRect().height)');
    await c.screenshot({ path: path(shots, name + '.png') });
    const html = await c.locator('main').innerHTML();
    await c.close();
    return { answered, text, html, height, linkBottom: Math.round(link!.y + link!.height), words: text.split(/\s+/).filter(Boolean).length };
  };
  const out1: Record<string, Awaited<ReturnType<typeof card>>> = {};
  for (const [n, u] of [['pictured', 'https://docs.example/castles'], ['help', 'https://www.childline.org.uk/'], ['bank', 'https://monzo.com/'], ['password', 'https://secret.example/']] as const) {
    await step('CARD ' + n, async () => { const r = out1[n] = await card(n, u); return { msToAnswer: r.answered, words: r.words, height: r.height, childlineBottom: r.linkBottom, text: r.text }; });
  }
  await step('SAME help/bank/password card, byte for byte', async () => [out1['help']!.html === out1['bank']!.html, out1['bank']!.html === out1['password']!.html]);
  await step('REAL POPUP, is it in the picture', async () => {
    await page.bringToFront(); await page.goto('https://docs.example/castles'); await pause(1500);
    const w = await worker(context);
    return w.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      const grab = async () => { const url = await chrome.tabs.captureVisibleTab(tab!.windowId, { format: 'png' }); const image = await createImageBitmap(await (await fetch(url)).blob()); const c = new OffscreenCanvas(image.width, image.height); const g = c.getContext('2d')!; g.drawImage(image, 0, 0); return { w: image.width, h: image.height, d: g.getImageData(0, 0, image.width, image.height).data }; };
      const before = await grab();
      await new Promise((r) => setTimeout(r, 700));
      let opened = 'ok';
      try { await chrome.action.openPopup(); } catch (e) { opened = String(e); }
      await new Promise((r) => setTimeout(r, 2500));
      const contexts = (await chrome.runtime.getContexts({ contextTypes: ['POPUP' as chrome.runtime.ContextType] })).length;
      const focused = (await chrome.windows.getAll()).map((x) => x.focused);
      const during = await grab();
      let differ = 0;
      for (let i = 0; i < before.d.length; i += 4) if (Math.abs(before.d[i]! - during.d[i]!) + Math.abs(before.d[i + 1]! - during.d[i + 1]!) > 40) differ += 1;
      return { opened, popupsOpen: contexts, windowFocused: focused, size: [during.w, during.h], pixelsDifferent: differ, ofPixels: during.w * during.h };
    });
  });
  await step('CARD with the longest warning', async () => {
    await (await worker(context)).evaluate(async () => chrome.action.setTitle({ title: 'Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up.' }));
    const r = await card('problem', 'https://news.example/');
    await (await worker(context)).evaluate(async () => chrome.action.setTitle({ title: 'Pictures are on. Click to see them.' }));
    return { text: r.text, height: r.height, childlineBottom: r.linkBottom };
  });
  await step('CLICK All my pictures', async () => {
    const c = await context.newPage(); await c.goto(home + 'popup.html'); await c.locator('#open').waitFor();
    const gone = c.waitForEvent('close'); await c.locator('#open').click(); await gone;
    await until('day.html', 10, () => context.pages().some((p) => p.url() === home + 'day.html'));
    return true;
  });
  await step('FORGOTTEN', async () => {
    receiver.server.places = [];
    await minuteNow(context);
    await until('refused', 60, async () => (await worker(context)).evaluate(async () => (await chrome.storage.local.get('refused'))['refused'] === true));
    await pause(1500);
    const r = await card('forgotten', 'https://news.example/');
    const id = await activeId();
    const title = await (await worker(context)).evaluate(async (tabId) => chrome.action.getTitle({ tabId }), id);
    return { titleOnThisTab: title, text: r.text, height: r.height, childlineBottom: r.linkBottom };
  });
} finally { await context.close(); await receiver.stop(); rmSync(work, { recursive: true, force: true }); }
```
