# Time running out without a row

23 December 2026. All of it is 0.2. Paths are under `leftajar-next/trial/`.
**PROVEN**: run or read in our code, as stated. **DOCUMENTED**: a linked page. **GUESS**: needs the test named.

## 1. The answer

**Stop the machine throwing the game away. Make the number true. Say what to do. Build nothing else.**

Today a game on the parents' list is *left* the moment time ends (unless it holds typed words, or the child has clicked into a frame on it): the page is replaced and "Leave site?" is silenced. Whatever it had not saved is gone, and a parent's "all right, five more" comes too late. Cover it instead, as every other page already is. Then the mistake can be undone.

About 30 new lines of source. No new screen, button, setting or server call.

## 2. Exact behaviour

| Moment | What happens |
|---|---|
| Playing | The strip says "12 min of fun left". If the clock or a parent's stop comes first, it says "Stops in 5 min" |
| 10 minutes | "About 10 min of fun left today. Find a place to stop." 12 seconds, no sound, takes no keys |
| 3 minutes | "About 3 min of fun left today. Save now." |
| Time ends, listed game already open | Cover over it. Tab muted, keys and taps blocked. **Not left and not paused.** "This page is still here underneath. Do not close it." |
| Child | "Ask for 15 more minutes", already on the cover |
| Parent says yes | Give, then 5 min, then confirm (already built). The cover lifts on the same game, sound back. The child saves |
| Fun closed by the clock | The parent also picks "Move it to" (already on that sheet). Minutes alone will not open it |
| A parent's "stop" | They take the stop back. Giving minutes does not start fun again |
| Nobody says yes | It stays covered until the child closes it or the browser restarts. Then it is lost, as closing always loses it |
| A game opened after the end | The "not open" page, as now |
| Homework and help | Untouched |

Say one thing to each child: **"If it covers up before you saved, do not close it. Come and get us."**

"Still here" is not "frozen". The game runs on unseen: a race or match carries on without them, and a character may lose a life. What survives is what would survive the child walking away from it.

**A muted game is not paused** because a paused video stays paused when the cover lifts. A cloud game stream may have no play button, so the child would get a still picture (GUESS; the paused state itself is standard HTML).

## 3. Evidence

### Before and after, in a real browser (PROVEN)

Chromium 151, headless, on a desktop computer, with the real extension and family server. The game was made up: video over WebRTC (as a cloud game's arrives), one unsaved number set to 7, a save call to its own server every second, and a "Leave site?" handler. One minute of fun, then a parent gave 5.

| | Today | With the change |
|---|---|---|
| Note before the end | "About 1 min of fun left today." | "... Save now." |
| At the end | Sent to `not-open.html` | Same address, covered, tab muted, video still playing |
| Saves reaching the game's server in the next 10 s | 0 | 10 |
| A key pressed on the cover | (page gone) | The game did not hear it |
| After the parent's 5 minutes | Game loads afresh, **unsaved number 0** | Same game, **unsaved number 7**, tab sound back |

**To repeat it:** take the setup and joining step of `extension/scripts/enforce-browser.ts`, set `rules(1)`, open the made-up game address with `window.progress = 7`, wait for the end, then `press({ kind: 'give', minutes: 5 })` and read `window.progress` and the address. My throwaway script is not kept.

The saving works because our Chrome rules redirect only whole pages (`resourceTypes: ['main_frame']` in `network.ts`), not a game's own requests (PROVEN, read and seen above).

### The number is wrong today (PROVEN, test run)

In both of these the strip says **"1 hr of fun left"** with 5 minutes to go: at 18:55 when fun closes at 19:00, and after a parent's "stop in 5 minutes". `decide()` knows the true end; `strip()` never looks at it. Both tests (in the patch) fail on today's code with exactly that sentence, and pass with the change.

### Other checks (PROVEN, run)

- `extension/test/enforce` and `parent` tests: 125 of 126 passed. The one failure was an old expected sentence, now updated; `shutting.test.ts` then passed 16 of 16.
- `npm run typecheck`: every project ok.
- The patch below fits today's `trial/` in a dry run.

### Why games are left now, and why that is not enough

`curtain.ts` says a game is left because a controller cannot be stopped. That is true: the Gamepad standard does not hide the controller from a page for being out of view (DOCUMENTED, [1]), and nothing in our cover touches it (PROVEN, read; not tried with a controller). But the child is then pressing buttons on a game they **cannot see or hear**. That is not playing it. The price of closing that gap is the unsaved play in a listed game, at the one moment a row is likeliest.

### Why only two notes, from the machine

A study of 28 families with children aged 1 to 5 found that a parent's two-minute warning went with more upset, natural stopping points with less, and that endings blamed on the device went down better [2]. DOCUMENTED, and thin for primary-age children. So: the laptop says it, it says "find a place to stop", and no more are added until a child shows they are needed.

## 4. What it costs

| Cost | How bad |
|---|---|
| **A covered game keeps running.** Processor, broadband, a cloud session. Homework in the next tab may be slower on a small Chromebook | GUESS. Test 1 and 3 |
| **A microphone or camera a game has open stays on.** Muting a tab only silences what comes out. Today leaving cuts them | Real, and new. **If a listed game has voice chat, do not take change 1** until that is solved |
| A controller still presses buttons blind: an online character can move, a menu can be confirmed | Accepted. Watch for any game that can spend money |
| A game page whose own script fought the cover is no longer thrown out | Listed games only. The tab stays muted |
| With our worker dead, the tab is not muted: a game using Web Audio may be heard under the cover | Rare. `<video>` and `<audio>` are still muted by the page |
| A game the child muted themselves is not marked "do not discard", so Chrome may throw it away when short of memory | Existing gap, one line in `tune/16.md` patch 2 |
| Minutes are not counted while covered | Right: nothing is being seen (PROVEN, read) |

## 5. How to prove the rest

On the trial Chromebook, with a parent beside it.

| # | Steps | Pass |
|---|---|---|
| **1** | **Decides it.** A real streamed game with a controller, with an unsaved run. Let time end. Give 5 minutes after 1, 5 and 15 minutes of cover | Same run, live picture, controller works. Write down the longest wait that still works. **If the streaming service drops the session within a minute or two, change 1 buys little for streamed games** (it still helps browser games) |
| 2 | Full screen, 11 minutes of fun | Both notes seen over the game |
| 3 | Game covered, type in a document for 10 minutes | No slower than with the game closed, to the child's eye |
| 4 | Two weeks: each time, ask "did you lose anything?" | No, every time |

How long an idle streaming session lasts is unknown.

**Before joining:** three old checks expect the game to be left and must be changed: "Stop fun now: the game is left" and "the game keeps its own deadline" in `extension/scripts/enforce-browser.ts`, and "its time runs out: it shuts by itself" in `proof/scripts/evening.ts`. I did not edit or run those two scripts.

## 6. Left out, on purpose

| Left out | Why |
|---|---|
| "Finish my go" | A daily 5 minutes becomes the real limit. The cover plus a parent's yes does the same when it matters |
| "Ask" button on the strip | It says "carry on" beside a note saying "stop" |
| One-minute note, sound, ticking seconds | Add only if the child misses both notes |
| Extra grace before the cover | Nothing is lost at the cover, so none is needed |
| Saving for the child, pausing the game | No general way to do either from outside a game |
| A warning to parents that "Now" loses work | With change 1 it no longer does, for a page already open |
| Trying again when a note reached no page | Rare |
| The same true number on "My time" | It can still overstate. Children meet the strip while playing |
| Android games | An extension cannot warn or cover them. Say so to the children |

## 7. The patch

`patch -p1` in `leftajar-next/trial/`. Three parts: keep the game (`main.ts`, `curtain.ts`, `deliver.ts`), true number (`deliver.ts`), words (`words.ts`).

```diff
--- a/extension/src/enforce/README.md
+++ b/extension/src/enforce/README.md
@@ -26,7 +26,7 @@
 2. **The check of every tab** catches what the list cannot see: moves inside a page, odd spellings, `data:` and blank tabs.
 3. **The page's own script** (`page/`) draws the cover. The page underneath is not changed.
 
-A page is left only if it was never open, or if the parents listed it as `just-play` and nobody has typed in it. Everything else is covered and kept. **So a game that is not on the parents' list is covered, not left, and a controller still reaches it.** Put games on the list.
+A page is left only if it was never open. Everything that was open is covered and kept, listed games too. A listed game is muted and runs on unseen, so more time brings it back live. A controller still reaches it, blind.
 
 ## Odd addresses
 
--- a/extension/src/enforce/deliver.ts
+++ b/extension/src/enforce/deliver.ts
@@ -12,10 +12,13 @@
 
 export const notOpenPage = (url: string): string => chrome.runtime.getURL(notOpen) + '#' + url;
 
-export function strip({ site, uses, buttons, claim, funLeft, trustLeft, question }: Judged): Strip | null {
+/** stopIn: seconds until this page shuts, whether the minutes or the clock end it. */
+export function strip({ site, uses, buttons, claim, funLeft, trustLeft, question }: Judged, stopIn: number | null): Strip | null {
   if (!question) return null;
   if (site !== 'either' && site !== 'play' && site !== 'just-play') return null;
-  const time = uses === 'fun' ? minutes(funLeft) + ' of fun left' : uses === 'trust' ? minutes(trustLeft) + ' free left' : 'Free';
+  const left = uses === 'fun' ? funLeft : uses === 'trust' ? trustLeft : 0;
+  const time = stopIn !== null && stopIn < left - 1 ? 'Stops in ' + minutes(stopIn)
+    : uses === 'fun' ? minutes(funLeft) + ' of fun left' : uses === 'trust' ? minutes(trustLeft) + ' free left' : 'Free';
   const said = claim && buttonsMatter(site, claim.page !== null) ? { button: claim.claim.button, words: claim.claim.words } : null;
   return { time, buttons: said ? [] : [...buttons], claim: said };
 }
@@ -36,7 +39,7 @@
       warnings: (judge.rules?.warnAt ?? []).filter((m) => m * 60_000 < inMs)
         .map((m) => ({ id: `warn-${m}-${why}`, inMs: inMs - m * 60_000, text: warning(m * 60, why) })),
     },
-    strip: tab.showing && !judged.shut ? strip(judged) : null,
+    strip: tab.showing && !judged.shut ? strip(judged, until === null ? null : inMs / 1000) : null,
   };
 }
 
@@ -53,7 +56,7 @@
     if (!order) return giveSoundBack(state, tab);
     const key = tab.shown + JSON.stringify({ ...order, stop: order.stop?.cover.title });
     if (order.stop === null && order.say.length === 0 && lastTold.get(tab.id) === key) return;
-    if (order.cover) await silence(state, tab);
+    if (order.cover) await silence(state, tab, order.game);
     if (await tell(tab, order)) { heard.add(tab.id); lastTold.set(tab.id, key); }
     if (!order.cover) await giveSoundBack(state, tab);
   }));
@@ -77,13 +80,14 @@
 }
 
 /** A cover hides a page and does not quieten it. Frames keep their own videos, and a floating one would stay above everything. */
-async function silence(state: State, tab: OpenTab): Promise<void> {
+async function silence(state: State, tab: OpenTab, game: boolean): Promise<void> {
   if (!tab.muted) {
     // Written down first: stopped between the two, we would never know that the silence was ours.
     if (!state.data.muted.includes(tab.id)) { state.data.muted.push(tab.id); await state.save(); }
     await chrome.tabs.update(tab.id, { muted: true, autoDiscardable: false }).catch(() => undefined);
   }
-  if (tab.busy) await within(chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: hold, injectImmediately: true }), 2000);
+  // Not a game: the muted tab is enough, and a paused stream does not start again by itself.
+  if (tab.busy && !game) await within(chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: hold, injectImmediately: true }), 2000);
 }
 async function giveSoundBack(state: State, tab: OpenTab): Promise<void> {
   if (!state.data.muted.includes(tab.id)) return;
--- a/extension/src/enforce/page/curtain.ts
+++ b/extension/src/enforce/page/curtain.ts
@@ -3,7 +3,7 @@
 import type { Typed } from './typed.ts';
 
 const name = 'leftajar-cover';
-/** Keys, taps and wheels that must not reach a page behind the curtain. A controller cannot be stopped: that is why games are left. */
+/** Keys, taps and wheels that must not reach a page behind the curtain. A controller cannot be stopped: it presses blind, on a game that cannot be seen or heard. */
 const touches = ['keydown', 'keyup', 'keypress', 'beforeinput', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend', 'wheel', 'paste', 'drop'];
 
 /** Drawn over a page that must stop. The page stays underneath exactly as it was. */
@@ -12,6 +12,9 @@
   /** A modal dialog of ours holding the box: the page's own dialog would otherwise keep the child from pressing our buttons. */
   #made: { frame: HTMLDialogElement; style: string; host: HTMLElement } | null = null;
   #madeInert = false;
+  /** A game is silenced and runs on. A paused stream would still be paused when the curtain lifts, with nothing to press. */
+  #game = false;
+  readonly #silenced = new Set<HTMLMediaElement>();
   readonly #typed: Typed;
   readonly #act: (what: Act) => Promise<string>;
   constructor(typed: Typed, act: (what: Act) => Promise<string>, signal: AbortSignal) {
@@ -31,9 +34,10 @@
     signal.addEventListener('abort', () => { clearInterval(mend); });
   }
 
-  draw(cover: Cover): void {
+  draw(cover: Cover, game = this.#game): void {
     const same = JSON.stringify(cover) === JSON.stringify(this.#cover) && this.#whole();
     this.#cover = cover;
+    this.#game = game;
     this.#hold();
     if (same) return; // do not wipe what the child is reading
     this.#remove();
@@ -50,7 +54,7 @@
     card.setAttribute('aria-label', cover.title);
     const status = statusLine();
     const words = this.#typed.words();
-    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), el('p', 'This page is still here underneath, just as you left it.', 'margin:.4rem 0'));
+    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), el('p', 'This page is still here underneath. Do not close it.', 'margin:.4rem 0'));
     for (const b of cover.buttons) card.append(button(buttonWords[b], () => this.#act({ what: 'press', button: b }), status));
     if (cover.ask) { const what = cover.ask; card.append(button(what === 'time' ? 'Ask for 15 more minutes' : 'Ask for this site', () => this.#act({ what: 'ask', for: what, words: null }), status)); }
     card.append(status);
@@ -69,6 +73,8 @@
     if (this.#madeInert && document.body) document.body.inert = false;
     this.#madeInert = false;
     this.#cover = null;
+    this.#silenced.forEach((m) => { m.muted = false; });
+    this.#silenced.clear();
     this.#remove();
   }
 
@@ -96,7 +102,9 @@
   }
   #hold(): void {
     if (document.body && !document.body.inert) { document.body.inert = true; this.#madeInert = true; }
-    document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => { if (!m.paused) m.pause(); });
+    document.querySelectorAll<HTMLMediaElement>('video, audio').forEach((m) => {
+      if (!this.#game) { if (!m.paused) m.pause(); } else if (!m.muted) { m.muted = true; this.#silenced.add(m); }
+    });
     if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => undefined);
     (globalThis as { documentPictureInPicture?: { window: Window | null } }).documentPictureInPicture?.window?.close();
     if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
--- a/extension/src/enforce/page/main.ts
+++ b/extension/src/enforce/page/main.ts
@@ -50,11 +50,11 @@
     for (const say of next.say) corner.say(say);
   }
 
-  /** Nothing a child made is ever thrown away: a page is left only if it was never open, or is on the parents' list of games and holds no typed words. */
+  /** Nothing a child made is ever thrown away: a page that was open is covered and kept, a game too. */
   function shut(cover: Cover, game: boolean): void {
     corner.show(null);
-    curtain.draw(cover);
-    if (leaving || typed.holdsWords() || (wasOpen && !game)) return;
+    curtain.draw(cover, game);
+    if (leaving || typed.holdsWords() || wasOpen) return;
     leaving = true;
     location.replace(away + '#' + location.href);
     setTimeout(() => { leaving = false; }, 3000); // it did not go: the curtain stays
--- a/extension/src/enforce/words.ts
+++ b/extension/src/enforce/words.ts
@@ -10,13 +10,14 @@
 /** opened: homework only because a parent opened it for a while. */
 export function warning(secondsLeft: number, why: WarnedOf, opened = false): string {
   const left = 'About ' + minutes(secondsLeft);
+  const next = secondsLeft <= 6 * 60 ? ' Save now.' : ' Find a place to stop.';
   if (opened && why !== 'laptop-closed') return left + ' until this page stops being open as homework. Finish what you are doing.';
   switch (why) {
-    case 'no-time-left': return left + ' of fun left today.';
+    case 'no-time-left': return left + ' of fun left today.' + next;
     case 'trust-ends': return left + ' of free time left. After that this page uses fun time.';
     case 'laptop-closed': return left + ' until the laptop closes. Finish what you are writing.';
-    case 'fun-closed': case 'stopped': return left + ' until fun closes.';
-    case 'ask': case 'closed': return left + ' until this site closes.';
+    case 'fun-closed': case 'stopped': return left + ' until fun closes.' + next;
+    case 'ask': case 'closed': return left + ' until this site closes.' + next;
   }
 }
 /** "16:00", "16:00 tomorrow", "09:00 on Saturday". The time at home, not the laptop's. */
--- a/extension/test/enforce/shutting.test.ts
+++ b/extension/test/enforce/shutting.test.ts
@@ -14,7 +14,7 @@
   // It holds its own deadline, so it stops with our worker dead.
   expect(told(tab)?.stop?.inMs).toBe(12 * 60_000);
   await laptop.pass(11.5 * 60);
-  expect(said(tab)).toEqual(['About 10 min of fun left today.', 'About 3 min of fun left today.']);
+  expect(said(tab)).toEqual(['About 10 min of fun left today. Find a place to stop.', 'About 3 min of fun left today. Save now.']);
   await laptop.pass(31);
   expect(told(tab)).toMatchObject({ cover: { title: "Today's fun time is used up", ask: 'time' }, game: true });
   expect(tab.mutedInfo.muted).toBe(true);
@@ -42,7 +42,7 @@
   const tab = laptop.chrome.open(hamsters);
   laptop.time = Date.parse('2026-12-08T18:55:00Z');
   await laptop.boot();
-  expect(said(tab)).toEqual(['About 5 min until fun closes.']);
+  expect(said(tab)).toEqual(['About 5 min until fun closes. Save now.']);
   await laptop.act({ what: 'press', button: 'for-school' }, tab);
   expect(told(tab)).toMatchObject({ cover: null, stop: null });
   await laptop.pass(600);
@@ -142,7 +142,7 @@
   await laptop.pass(30);
   await spent();
   expect(told(tab)?.cover).toBeNull();
-  expect(said(tab).at(-1)).toBe('About 2 min until fun closes.');
+  expect(said(tab).at(-1)).toBe('About 2 min until fun closes. Save now.');
   expect(laptop.chrome.routed('https://games.example/')).toBe(notOpen('https://games.example/')); // nothing new opens
   await laptop.pass(130);
   expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
@@ -164,3 +164,17 @@
   expect(await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } }, tab)).toBe('ignored');
   expect(await laptop.chrome.send({ kind: 'join' })).toBe('ignored'); // 0.1's own, for its own listener
 });
+
+test('the strip counts to whatever comes first', async () => {
+  const laptop = new Laptop();
+  laptop.time = Date.parse('2026-12-08T18:55:00Z');
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  expect(told(tab)?.strip?.time).toBe('Stops in 5 min');
+});
+test('a parent stop in five minutes shows on the strip', async () => {
+  const laptop = new Laptop({ rules: [juniper], orders: [{ id: 'o', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'stop-fun', from: '2026-12-08T17:05:00Z', to: '2026-12-08T18:00:00Z' } }] });
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  expect(told(tab)?.strip?.time).toBe('Stops in 5 min');
+});
```

## Sources

1. W3C Gamepad, working draft of 19 November 2026: https://www.w3.org/TR/gamepad/ (opened 23 December, read through a summary; the summary was of a shortened copy).
2. University of Washington, 5 May 2016: https://www.washington.edu/news/2016/05/05/two-minute-warnings-make-kids-screen-time-tantrums-worse/ (opened 23 December, read through a summary).
