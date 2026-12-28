# The parent screen for a 30 second look

Marks: **PROVEN** (ran here, or read in our code where it says so), **DOCUMENTED** (source linked), **GUESS**. Base: `leftajar-next/trial`, the joined build, 23 December 2026. Figures come from the made-up household in `parent/test`, with no real server or children. The patch is at the end.

## 1. The answer

A parent has 30 seconds and a phone. The first screen answers four questions and nothing else:

1. Does a child need me?
2. Is something broken?
3. What was on each laptop at the last picture?
4. How much fun is left, and can I change it now?

Everything about **how the day went** is one tap away, on purpose.

## 2. Exact behaviour

Top to bottom. A line that has nothing to say takes no room.

1. "Cannot reach home" (as now).
2. **A child has asked for a grown-up:** "Juniper has something to tell you. Go and find them. Listen first. They pressed 12 min ago." One button, "I am going to them". It never says what about. One tap marks all that child's waiting calls as seen.
3. **Questions** (more time, a site), as now.
4. **One card per child, side by side:**
   - Name.
   - Only faults: "Pictures are not working", "No laptop joined", "Not heard from yet", "Nothing since Saturday ... something is wrong" (after two silent days), "N minutes of pictures still to arrive" (more than 10, from a laptop that is awake).
   - The newest picture today, small. "Taken 16:41". The page title, or the site if it has none. "Outside Chrome was in use" if it was. "1 more window" if there were others.
   - Time of fun left, when fun shuts, "Give 15 min", "..." and "Stop fun".
5. Orders still on their way (as now).
6. Two buttons: "Look through today" and "Limits, sites and laptops".

Rules behind it:

- **Loading the page opens nobody's day.** The overview carries one newest picture per child. Days and notes are fetched only after a tap, and so are full pictures, unless no small one was made.
- **The pictures are put away** after 2 minutes, or when the phone leaves the page (`visibilitychange`, which MDN says fires when a phone user switches app: DOCUMENTED, [page dated 26 October 2026](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event)). "See the newest picture" brings them back. An open page is not a live view. This covers the cards only, not a day you have opened.
- **No "Last heard from" on the card.** "Just now" beside an old picture is what a visit to a help site looks like. A silent laptop is still reported after two days. "Counted up to" now waits 2 hours, not 5 minutes, for the same reason.
- **It never says all is well.** No tick, no score, no colour for "fine". A picture a minute cannot know.
- The child's page gains: "When they open their page, they see your newest picture, small. To see more, they have to press."

The words for silence, "Taken" and "still to arrive" come from the judged note `docs/swarm/tune/9.md` (T9.1). So does its rule that a child's call must reach the top of this screen. What differs here: T9.1 keeps "Last heard from" and keeps the day underneath.

## 3. Left out, and where it went

| Gone from the first screen | Where now | Taps |
|---|---|---|
| Every strip and picture of the day, the date bar | Look through today | 1 |
| "To look at", messages, marked words, search | Look through today | 1 |
| Last heard from, versions, joining a laptop | Limits, sites and laptops | 1 |
| Limits, site list, words list, sign out | Limits, sites and laptops | 1 |
| "Open a site" button on each card | Limits, sites and laptops | 1 (a child's own request still shows at the top) |
| "Homework at any time." | With the limits | 1 |
| Site address line under the picture | The full picture | 1 |

Not built: a day summary, a homework or own-interest total, a count of things to look at, any new setting. A summary would be a judgement, and the decision on what counts as school work is not settled.

## 4. Measured

Same script on both copies, Chromium at 390 x 844 with made-up pictures. **PROVEN** for this household only.

| | Before | After |
|---|---|---|
| Height, no questions waiting | 4,669 px (5.5 screens) | 844 px (1 screen) |
| Words on the page | 825 | 47 (82 with two questions) |
| Buttons | 142 | 10 (15 with two questions) |
| Pictures drawn | 110 | 2 |
| Replies and pictures on load, two 8 hour days | 537 kB | 10 kB |
| Calls for a child's day or notes, page left open an hour | 240 | 0 |
| Lines in the record from that hour | 300 | 1 here, a few at most with real pictures, then none |
| 320 x 640: cards end at | 594 px | 438 px |
| Text twice the size: second child's picture ends at | 1,304 px | 963 px (still off the first screen) |
| A child's call for a grown-up, first screen | not shown | top, at 12 px |
| Laptop shut, and laptop on a page we never picture (21 min) | cards differ | cards identical |

The old first screen already held both pictures (they ended at 234 px of 844). The gain is not squeezing more in. It is that the other four and a half screens, and the fetching and record-writing that came with them, now wait to be asked for.

"Lines in the record" counts the calls for which the real server writes a line: day, notes and picture (read in `server/src/handlers.ts` and `server/src/control/notes.ts`). It matters because a record full of the page refreshing itself cannot show when a parent really looked.

**The cards, word for word:**

```
Juniper                         Rowan
[picture]                       [picture]
Taken 16:41                     Taken 15:45
Lava castle                     Kart Cup
1 h 37 min                      0 min
of fun left                     of fun left
Fun shuts at 20:00              All used
[Give 15 min] [...]             [Give 15 min] [...]
[Stop fun]                      [Stop fun]
         [Look through today]
         [Limits, sites and laptops]
```

A child calling, at the top: "Juniper has something to tell you. Go and find them. Listen first. They pressed 12 min ago." One tap cleared two waiting calls.

An app in front with a second window: "Taken 16:41 / Lava castle / Outside Chrome was in use / 1 more window".

Silent since Saturday: "Nothing since Saturday 19 December at 20:15. If the laptop has been used at home since, something is wrong. / No pictures yet today / 2 h of fun left / ... / Counted up to Saturday 19 December at 20:15".

## 5. Cost

- Server: one query (on the `minutes_by_time` index) and one decrypt per child for each overview, once a minute while a page is open. No new table, no new route. **PROVEN** read; the time on a home server is not measured.
- Contract: `overview` gains `timeZone` and, per child, `latest`. The parent page and server ship together. The extension never calls `overview` (read).
- Pictures on load: a small picture is at most 60,000 base64 characters (`limits.small`, about 45 kB). Where the laptop could not make one, the card fetches the full picture, up to 4,000,000 characters, and the record says `opened-full` for a page load. The old card fetched the full picture every time. **PROVEN** read.
- Code: 140 lines added and 47 removed in product code; 158 added and 9 removed in tests and test scripts.
- **Existing tests that had to change.** One server test failed because of the product change: `migration.test.ts` expects the new server's overview to equal 0.1's, and it now has two more fields. The patch narrows that expectation to leave out `latest` and `timeZone`. The browser scripts and `prove.ts` assumed the day and the settings were open on load, so they gain the two taps, and one first-screen check now looks for "Taken" instead of "Last heard from".

## 6. How to prove it

In a copy of `leftajar-next/trial` with the patch applied (`patch -p1`):

```
npm run typecheck -- contract server parent
npx vitest run server/test/first-look.test.ts server/test/access.test.ts server/test/updates.test.ts server/test/control/migration.test.ts contract/test/contract.test.ts contract/test/wire.test.ts --maxWorkers=1
npx vitest run parent/test --maxWorkers=1
node parent/test/measure.ts after
node parent/test/browser.ts
node parent/test/control-browser.ts
node parent/test/mended-browser.ts
node proof/scripts/prove.ts
```

All run here on 23 December, one at a time (**PROVEN**):

| Run | Result |
|---|---|
| Type check: contract, server, parent | clean |
| Six server and contract test files (those that read the overview, plus the wire test) | 45 tests. First run 44 passed, 1 failed (`migration.test.ts`, above). That file then passed 6 of 6 with the narrowed expectation |
| `parent/test` unit tests | 46 of 46 |
| `browser.ts` | 30 of 30 |
| `control-browser.ts` | every job passed (38) |
| `mended-browser.ts` | 26 jobs: 24 passed in the full run; the other two reload the page, needed the settings tap added, and then passed when run one at a time |
| `prove.ts`: built servers, the signed extension 0.3.0, a real browser, real minutes | all passed in 8 minutes, including "nothing anywhere names the help site or a query" |

The whole suite was not run, and nothing under `extension/` changed. `first-look.test.ts` uses the real server code and shows: no picture before the first minute; the newest wins; a minute on a help site changes nothing on this screen; reading the overview writes nothing in the record; yesterday's picture is not today's. No test on its own covers the two card labels or the call card: `measure.ts` shows them and does not assert.

The "Before" column in section 4 comes from `measure.ts` run on an unpatched copy on 22 December: copy that one file from the patch into `parent/test/` of a clean copy and run `node parent/test/measure.ts before`. It writes its JSON and pictures into the folder above the copy.

**Then on a real phone, with a parent (GUESS until done).** Show them six prepared screens for 30 seconds each: ordinary; a child calling; a question waiting; pictures failing; silent since Saturday; an app in front. Ask what they would do. Pass: the right action on all six for each parent tried, and nobody says a child is "fine" because of the page. If a parent opens "Look through today" every single time, the first screen has failed them and the day's summary is the next thing to try.

## 7. What it gives up

- **A page left in view for over 2 minutes** needs a tap to show the picture again.
- **A picture with no small version** is fetched full size on load and is recorded as opened in full.
- "I am going to them" shares its sender with that child's "Give 15 min". If the tap fails, the card stays and the reason shows under the fun time. While an earlier press for that child is unconfirmed, the tap does nothing until "Try again" is pressed.
- **One picture is one moment.** A child can have the good tab up. An unkind comment an hour ago is not on this screen, and neither is a marked word found in a document: both wait behind "Look through today".
- **Last night is two taps away.** After midnight the card says "No pictures yet today".
- **No "is the laptop on now".** "Last heard from" is one tap and a scroll away, so this hides nothing for good. It only stops the card remarking on it.
- **The fun number can be 2 hours old without saying so,** for a laptop used away from home. A button pressed then still shows "Not on the laptop yet".
- **"Shut" and "on a page we never picture" read the same** on the first screen: shown for 21 minutes. It is not secrecy: settings shows the last word from the laptop.
- A search shows its words as the title, as today. The picture shows them anyway.
- **Nothing sends a child's call yet.** The server takes and keeps it, but no page or extension code calls `raiseFlag` (searched). The card has only been seen with made-up data. One parent's tap clears it for both.
- If the limits have not been read since the page was opened, calls and questions are missing too, and the card says "Time left could not be read just now".
- With text twice the size the second child's picture runs off the first screen (963 px of 844). With two questions waiting the cards end at 676 px.
- The overview now carries the newest title and address each minute, and the record notes the picture being fetched, not that.
- A server that hangs still gives no "Cannot reach home" (known, P1 in the fix queue). Not fixed here.
- The patch is for the joined build. The 0.1 page has no questions, calls or fun time; the same card would need its own, smaller patch, which is not written.
- The card shows one window, the one in front. The whole screen is one tap on the picture.
- Not tried on a real phone, a real Chromebook or a running server.

## 8. Patch

Apply in `leftajar-next/trial` with `patch -p1`. Applied to a fresh copy here and compared with the tested tree: identical (**PROVEN**).

````diff
diff --color -ruN a/contract/src/views.ts b/contract/src/views.ts
--- a/contract/src/views.ts
+++ b/contract/src/views.ts
@@ -1,5 +1,6 @@
 import * as z from 'zod';
-import { Minute, ShownGap } from './laptop.ts';
+import { Page } from './address.ts';
+import { Minute, PictureRef, ShownGap } from './laptop.ts';
 import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
 import { Version } from './version.ts';
 
@@ -24,8 +25,16 @@
 });
 export type LaptopView = z.infer<typeof LaptopView>;
 
+/** The newest picture today, and no more of the day than that. So the first screen can be drawn without opening anybody's day. */
+export const Latest = z.object({
+  deviceId: Id, minuteId: Id, at: Instant, picture: PictureRef, page: Page,
+  /** No Chrome window was in use, so the picture shows what was behind. */ otherApp: z.boolean(),
+  /** Other windows open in that minute, pictured or not. */ more: Count,
+});
+export type Latest = z.infer<typeof Latest>;
+
 export const Overview = z.object({
-  serverTime: Instant, newestVersion: Version.nullable(),
-  children: z.array(z.object({ childId: Id, name: ShortText, laptops: z.array(LaptopView) })),
+  serverTime: Instant, newestVersion: Version.nullable(), timeZone: z.string().optional(),
+  children: z.array(z.object({ childId: Id, name: ShortText, laptops: z.array(LaptopView), latest: Latest.nullable().optional() })),
 });
 export type Overview = z.infer<typeof Overview>;
diff --color -ruN a/parent/src/cards.ts b/parent/src/cards.ts
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -36,19 +36,17 @@
   }
   const { big, small, lines } = funWords(fun, timeZone);
   const heard = control.laptops.filter((l) => l.canObey).map((l) => l.lastCheckIn).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
-  const stale = heard && Date.parse(at) - Date.parse(heard) > 5 * 60_000;
+  const stale = heard && Date.parse(at) - Date.parse(heard) > 2 * 3_600_000; // not sooner: its absence beside an old picture would say "awake, and not pictured"
   // The number already has the press in it, so say here, beside it, that the laptop does not.
   const unheard = rulesUnheard(control) || (control.takenBack ?? []).length > 0 || control.orders.some(({ order, laptops }) => order.what !== null && !('to' in order.what && Date.parse(order.what.to) <= Date.parse(at)) && laptops.some((l) => l.arrival === 'waiting'));
   return html`<div class="time"><p class="big">${big}</p><p class="small">${small}</p>
-    ${lines.map((l) => html`<p>${l}</p>`)}<p>${homeworkWords(fun.plan)}</p>
-    ${stale && html`<p>Counted up to ${Date.parse(at) - Date.parse(heard) < 12 * 3_600_000 ? clockAt(heard, timeZone) : sayWhen(heard, Date.parse(at), timeZone)}</p>`}
+    ${lines.map((l) => html`<p>${l}</p>`)}${stale && html`<p>Counted up to ${Date.parse(at) - Date.parse(heard) < 12 * 3_600_000 ? clockAt(heard, timeZone) : sayWhen(heard, Date.parse(at), timeZone)}</p>`}
     ${tooOld(child)}${control.laptops.filter((l) => l.rulesRefused).map((l) => html`<p class="alarm">${nameOf(child, l.deviceId)} did not take the new limits: ${l.rulesRefused}. It keeps the old ones.</p>`)}
     ${sender?.why && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="press-again" data-owner="${childId}">Try again</button>`}</p>`}
     ${unheard && html`<p class="unheard">Not on the laptop yet</p>`}
     <div class="buttons">${giveButton(childId, name, control, at, sender)}
       ${fun.stop ? html`<button data-do="start" data-owner="${childId}" ${held(sender)}>${fun.now === 'stopped' ? 'Start fun again' : 'Do not stop'}</button>`
-        : html`<button data-do="stop" data-owner="${childId}" aria-label="Stop fun for ${name}">Stop fun</button>`}
-      <button class="quiet" data-do="open-site" data-owner="${childId}" aria-label="Open a site for ${name}">Open a site</button></div></div>`;
+        : html`<button data-do="stop" data-owner="${childId}" aria-label="Stop fun for ${name}">Stop fun</button>`}</div></div>`;
 }
 /** While one press is on its way, or may be lost, the next would be ignored. So it cannot be tapped. */
 const held = (sender: Sender | undefined): string | false => (sender?.state === 'busy' || sender?.state === 'lost') && 'disabled';
diff --color -ruN a/parent/src/child-page.ts b/parent/src/child-page.ts
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -43,7 +43,7 @@
       ${day && html`${dateBar([day], day)}<section class="day" aria-label="My day">${time?.look()}${drawDay(day, { owner: 'me', showAll, ...(time ? { under: time.under } : {}) })}</section>${drawKey()}`}
       ${time?.rules()}
       <section class="told"><h2>What this laptop does</h2><ul>
-        ${[...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
+        ${[...notice(day?.keptDays ?? null), 'When they open their page, they see your newest picture, small. To see more, they have to press.', 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
         <p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free.</p>
         <a class="button" href="https://www.childline.org.uk/" target="_blank" rel="noopener noreferrer">Go to Childline</a></section></main>`);
     pictures.fillIn(page);
diff --color -ruN a/parent/src/control.ts b/parent/src/control.ts
--- a/parent/src/control.ts
+++ b/parent/src/control.ts
@@ -17,6 +17,7 @@
 import { searchSheet } from './sheets/search.ts';
 import { wordsSheet } from './sheets/words.ts';
 import { drawTold } from './told.ts';
+import { sayWhen } from './times.ts';
 
 const minute = 60_000;
 const whole = (ms: number): number => Math.floor(ms / minute) * minute;
@@ -31,6 +32,13 @@
   changed: () => void; signedOut: () => void;
 };
 
+/** A child has asked for a grown-up. It goes above everything, and does not say what about: the phone may be lying on a table. */
+const drawCalls = (children: readonly ShownChild[], now: string, timeZone: string): Html[] => children.flatMap(({ childId, name, control }) => {
+  const [first] = control.unseenFlags.filter((f) => f.raised.who === 'child');
+  return first ? [html`<div class="alarm" role="alert" data-key="call-${childId}"><b>${name} has something to tell you.</b> Go and find them. Listen first. They pressed ${sayWhen(first.at, Date.parse(now), timeZone)}.
+    <button data-do="saw-flag" data-owner="${childId}">I am going to them</button></div>`] : [];
+});
+
 /** What 0.2 adds to a parent's page. The page asks this for pieces to draw, and hands it the taps it does not know. */
 export function createControl(options: ControlOptions) {
   const { call, signal } = options;
@@ -132,7 +140,7 @@
   return {
     /** With each of 0.1's own refreshes. Never throws: the pictures must not wait for this, or fail with it. */
     async refresh(): Promise<void> { try { await refreshControl(); await refreshNotes(); } catch (error) { failed(error); } sheets.draw(); },
-    asks: (): Html | false => state !== 'old' && html`${notice !== null && html`<p class="alarm" role="alert">${notice} <button data-do="seen">OK</button></p>`}${drawAsks(children, at(), options.timeZone(), senders)}`,
+    asks: (): Html | false => state !== 'old' && html`${drawCalls(children, at(), options.timeZone())}${notice !== null && html`<p class="alarm" role="alert">${notice} <button data-do="seen">OK</button></p>`}${drawAsks(children, at(), options.timeZone(), senders)}`,
     time(childId: string): Html | false {
       if (state === 'old' || state === 'asking') return false;
       const child = children.find((c) => c.childId === childId);
@@ -156,7 +164,8 @@
     },
     rules: (): Html | false => children.length > 0 && html`<section class="rules" aria-label="Limits and sites"><h2>Limits and sites</h2>
       ${children.map(({ childId, name, control }) => html`<div data-key="${childId}"><h3>${name}</h3>${drawRules(control)}
-        <button class="quiet" data-do="limits" data-owner="${childId}">${control.rules.length > 0 ? `Change ${name}'s limits` : `Set ${name}'s limits`}</button></div>`)}
+        <button class="quiet" data-do="limits" data-owner="${childId}">${control.rules.length > 0 ? `Change ${name}'s limits` : `Set ${name}'s limits`}</button>
+        <button class="quiet" data-do="open-site" data-owner="${childId}" aria-label="Open a site for ${name}">Open a site</button></div>`)}
       <div data-key="sites"><h3>Homework and other sites</h3><p>Homework sites never use fun time.</p><button class="quiet" data-do="sites">See and change the list</button></div>
       <div data-key="words"><h3>Words to point out</h3><p>In messages on Google documents. Nothing is sent to anybody.</p><button class="quiet" data-do="words">See and change the words</button></div></section>`,
     /** true if the tap was one of ours. */
@@ -166,6 +175,12 @@
       if (notice !== null) { notice = null; options.changed(); }
       switch (pressed.dataset.do) {
         case 'seen': return true;
+        case 'saw-flag': {
+          // Every one this child has raised, or the card would come straight back.
+          const mine = host.child(owner).control.unseenFlags.filter((f) => f.raised.who === 'child');
+          void senderOf(owner).start(mine.map((f) => () => host.call('sawFlag', { childId: owner, flagId: f.id }))).then(() => host.refresh());
+          return true;
+        }
         case 'give-15': { const id = newId(); give(owner, owner, 15, undefined, () => host.call('press', { childId: owner, id, press: { kind: 'give', minutes: 15 } })); return true; }
         case 'give': sheets.open(giveSheet(host, owner)); return true;
         case 'stop': sheets.open(stopSheet(host, owner)); return true;
diff --color -ruN a/parent/src/parent-page.ts b/parent/src/parent-page.ts
--- a/parent/src/parent-page.ts
+++ b/parent/src/parent-page.ts
@@ -3,7 +3,7 @@
 import { dateBar, drawDay, drawKey, findInStrip } from './day.ts';
 import { html, show, type Html } from './html.ts';
 import { createPictures, picture, type LoadPicture } from './pictures.ts';
-import { latestMinute, siteOf } from './strips.ts';
+import { siteOf } from './strips.ts';
 import { clock, sayWhen } from './times.ts';
 import { createViewer, type Viewer } from './viewer.ts';
 import { count, pageBroke } from './words.ts';
@@ -14,14 +14,21 @@
   overview: Overview; /** This page's own clock when the overview came, to count on from serverTime. */ fetched: number;
   /** null follows today, past midnight as well. */
   date: string | null;
-  days: Map<string, DayView>; todays: Map<string, DayView>;
+  days: Map<string, DayView>;
   showAll: Set<string>; lost: boolean; moving: boolean; control: Control | null;
+  /** Has somebody asked for the day, or for the settings? Until then neither is fetched or drawn. */
+  looking: boolean; setting: boolean;
+  /** The pictures on the cards are put away after this, by the phone's clock. */
+  glanceUntil: number;
   /** The limits have been asked for once. What sits below them waits, or it would jump from under a thumb. */
   settled: boolean;
 };
 /** Only to tell this parent's own answers from the other's. */
 const nameKey = 'leftajar-name';
 const everyMinute = 60_000;
+/** A glance, not a live view. */
+const glanceMs = 2 * everyMinute;
+const twoDaysMs = 48 * 3_600_000;
 
 export function startParentPage(options: ParentPage): void {
   const { root, call, banner } = options;
@@ -75,7 +82,15 @@
   function signedIn(overview: Overview): void {
     const pictures = createPictures(options.loadPicture);
     const viewer: Viewer = createViewer(root, pictures);
-    const state: State = { overview, fetched: performance.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, moving: false, control: null, settled: false };
+    const state: State = { overview, fetched: performance.now(), date: null, days: new Map(), showAll: new Set(), lost: false, moving: false, control: null, settled: false, looking: false, setting: false, glanceUntil: Date.now() + glanceMs };
+    let putAway: ReturnType<typeof setTimeout> | undefined;
+    const glance = (): void => {
+      state.glanceUntil = Date.now() + glanceMs;
+      clearTimeout(putAway);
+      putAway = setTimeout(() => { draw(); }, glanceMs + 50);
+    };
+    /** Whose newest picture is open large, so that new minutes reach it. */
+    let near: string | null = null;
     const ending = new AbortController();
     const { signal } = ending;
     let turn = 0;
@@ -84,7 +99,7 @@
       day: (childId) => state.days.get(childId), look: (day, laptopId, key) => { viewer.open(day, laptopId, key); },
       fillIn: (drawn) => { pictures.fillIn(drawn); }, changed: () => { draw(); }, signedOut: () => { signIn('You have been signed out. Sign in again.'); },
     });
-    stop = () => { ending.abort(); clearInterval(timer); viewer.remove(); pictures.forget(); if (joining.open) joining.close(); stop = () => undefined; };
+    stop = () => { ending.abort(); clearInterval(timer); clearTimeout(putAway); viewer.remove(); pictures.forget(); if (joining.open) joining.close(); stop = () => undefined; };
 
     const draw = (): void => {
       try { show(page, html`${bannerLine}${home(state)}`); pictures.fillIn(page); }
@@ -95,15 +110,13 @@
       const { date } = state;
       try {
         const latest = first ? overview : await call('overview', {}, signal);
-        const read = (localDate: string | null) => Promise.all(latest.children.map(({ childId }) => call('day', { childId, localDate }, signal)));
-        // Today as well, for the latest picture at the top.
-        const [days, todays] = await Promise.all([read(date), date ? read(null) : []]);
+        // Nobody's day is opened unless somebody asked for it: the server notes down each one.
+        const days = state.looking ? await Promise.all(latest.children.map(({ childId }) => call('day', { childId, localDate: date }, signal))) : [];
+        const open = near !== null && root.querySelector('.viewer[open]') ? await call('day', { childId: near, localDate: null }, signal) : null;
         if (mine !== turn) return; // another day was asked for meanwhile
-        Object.assign(state, { overview: latest, lost: false, moving: false, days: new Map(latest.children.map((c, i) => [c.childId, days[i]!])) });
+        Object.assign(state, { overview: latest, lost: false, moving: false, days: new Map(days.map((day, i) => [latest.children[i]!.childId, day])) });
         if (!first) state.fetched = performance.now();
-        const fresh = date ? todays : days;
-        state.todays = new Map(latest.children.map((c, i) => [c.childId, fresh[i]!]));
-        for (const day of [...days, ...todays]) viewer.refresh(day);
+        for (const day of open ? [open] : days) viewer.refresh(day);
         // The pictures are shown first, and do not wait for this.
         void control.refresh().then(() => { state.settled = true; if (mine === turn) draw(); });
       } catch (error) {
@@ -115,7 +128,12 @@
       draw();
     }
     const timer = setInterval(() => { if (!document.hidden) void refresh(); }, everyMinute);
-    document.addEventListener('visibilitychange', () => { if (!document.hidden) void refresh(); }, { signal });
+    document.addEventListener('visibilitychange', () => {
+      if (document.hidden) { state.glanceUntil = 0; draw(); return; }
+      glance();
+      void refresh();
+    }, { signal });
+    glance();
     draw();
     void refresh(true);
 
@@ -126,10 +144,15 @@
       switch (pressed.dataset.do) {
         case 'open': {
           const [childId, laptopId] = where.split('/') as [string, string];
-          const day = (pressed.dataset.today === undefined ? state.days : state.todays).get(childId);
+          if (pressed.dataset.today !== undefined) { void openNewest(childId, laptopId, key); break; }
+          const day = state.days.get(childId);
+          near = null;
           if (day) viewer.open(day, laptopId, key);
           break;
         }
+        case 'glance': glance(); draw(); void refresh(); break;
+        case 'look': Object.assign(state, { looking: !state.looking, date: null, days: new Map() }); draw(); if (state.looking) void refresh(); break;
+        case 'setting': state.setting = !state.setting; draw(); break;
         case 'find': findInStrip(pressed); break;
         case 'more': state.showAll.add(owner); draw(); break;
         case 'date': state.date = date || null; state.moving = true; state.showAll.clear(); draw(); void refresh(); break;
@@ -139,6 +162,20 @@
       }
     }, { signal });
 
+    /** Only now is the child's day opened, and noted down as opened. */
+    async function openNewest(childId: string, laptopId: string, key: string): Promise<void> {
+      try {
+        const day = await call('day', { childId, localDate: null }, signal);
+        near = childId;
+        viewer.open(day, laptopId, key);
+      } catch (error) {
+        if (signal.aborted) return;
+        if (error instanceof ApiError && error.code === 'unauthorised') { signIn('You have been signed out. Sign in again.'); return; }
+        state.lost = true;
+        draw();
+      }
+    }
+
     async function join(childId: string): Promise<void> {
       const child = state.overview.children.find((c) => c.childId === childId);
       if (!child) return;
@@ -160,7 +197,7 @@
 }
 
 /** Every day comes with the household's. Before the first arrives, the phone's own will do. */
-const zoneOf = ({ days }: State): string => [...days.values()][0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
+const zoneOf = ({ overview }: State): string => overview.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
 
 const nowOf = ({ overview, fetched }: State): number => Date.parse(overview.serverTime) + performance.now() - fetched;
 
@@ -174,34 +211,45 @@
     ${lost && html`<p class="alarm" role="alert">Cannot reach home. This is how things were at ${clock(overview.serverTime, zone)}. <button data-do="again">Try again</button></p>`}
     ${overview.children.length === 0 && html`<p class="nothing">No children yet. They are added on the server at home.</p>`}
     ${control?.asks()}
-    <div class="now">${overview.children.map((child) => nowCard(child, state, now, zone))}</div>
+    <div class="now">${overview.children.map((child) => nowCard(child, state, zone))}</div>
     ${control?.orders()}
+    <button class="quiet wide more" data-key="look" data-do="look" aria-expanded="${String(state.looking)}">${state.looking ? 'Close the day' : 'Look through today'}</button>
+    ${state.looking && !shown && !lost && html`<p class="loading short">One moment</p>`}
     ${shown && html`${dateBar(views, shown)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
       const day = days.get(childId);
       return html`<section class="day" data-key="${childId}" aria-label="${name}"><h2>${name}</h2>${control?.look(childId)}${day && drawDay(day, { owner: childId, showAll: state.showAll.has(childId), ...(control ? { under: control.under(childId) } : {}) })}</section>`;
-    })}</div>${drawKey()}`}
-    ${control?.rules()}
-    ${settled && html`<section class="laptops" aria-label="Laptops"><h2>Laptops</h2>
+    })}</div>${drawKey()}<p class="soft kept">Pictures are kept for ${count(shown.keptDays, 'day')}, then deleted. The children can see the same ones.</p>`}
+    <button class="quiet wide more" data-key="setting" data-do="setting" aria-expanded="${String(state.setting)}">${state.setting ? 'Close settings' : 'Limits, sites and laptops'}</button>
+    ${state.setting && control?.rules()}
+    ${state.setting && settled && html`<section class="laptops" aria-label="Laptops"><h2>Laptops</h2>
       ${overview.children.map((child) => html`<div data-key="${child.childId}"><h3>${child.name}</h3>
         ${child.laptops.map((laptop) => laptopLine(laptop, overview, now, zone))}
         <button class="quiet" data-do="join" data-owner="${child.childId}">${child.laptops.length > 0 ? 'Join another laptop' : 'Join a laptop'}</button></div>`)}
     </section>`}
-    <footer>${shown && html`<p>Pictures are kept for ${count(shown.keptDays, 'day')}, then deleted. The children can see the same ones.</p>`}<button class="quiet" data-do="sign-out">Sign out</button></footer></main>`;
+    ${state.setting && html`<footer><button class="quiet" data-do="sign-out">Sign out</button></footer>`}</main>`;
 }
 
-/** The first thing seen: every child, side by side, as they are now. */
-function nowCard(child: Child, { todays, control }: State, now: number, zone: string): Html {
-  const day = todays.get(child.childId);
-  const last = day && latestMinute(day);
-  const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
-  const heard = child.laptops.map((l) => l.lastHeardAt).filter((t) => t !== null).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1);
-  return html`<section class="card" data-key="${child.childId}" aria-label="${child.name} now"><h1>${child.name}</h1>
-    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p>
-    ${last && laptopId
-      ? html`<button class="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${clock(last.minute.at, zone)}">
-          ${picture(last.main.picture.id, 'full')}<span><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small><small>${clock(last.minute.at, zone)}</small></span></button>`
-      : html`<p class="none">No pictures yet today</p>`}
-    ${child.laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}${control?.time(child.childId)}</section>`;
+/**
+ * The first thing seen: every child, side by side. One time only, that of the picture. The last word from the laptop is
+ * not here on purpose: "heard just now" beside an old picture is what a visit to a help site looks like.
+ * It never says that all is well. A picture a minute cannot know.
+ */
+function nowCard(child: Child, { overview, control, glanceUntil }: State, zone: string): Html {
+  const { latest, laptops, name, childId } = child;
+  const silentMs = (l: LaptopView): number => (l.lastHeardAt === null ? Infinity : Date.parse(overview.serverTime) - Date.parse(l.lastHeardAt));
+  const heard = laptops.filter((l) => l.lastHeardAt !== null).sort((a, b) => silentMs(a) - silentMs(b))[0];
+  const say = laptops.length === 0 ? 'No laptop joined' : !heard ? 'Not heard from yet'
+    : silentMs(heard) > twoDaysMs ? `Nothing since ${sayWhen(heard.lastHeardAt!, Date.parse(overview.serverTime), zone).replace(/^Y/, 'y')}. If the laptop has been used at home since, something is wrong.` : null;
+  const behind = laptops.find((l) => l.waiting > 10 && silentMs(l) < 150_000);
+  return html`<section class="card" data-key="${childId}" aria-label="${name} now"><h1>${name}</h1>
+    ${laptops.some((l) => l.picturesFailing) && html`<p class="alarm">Pictures are not working</p>`}
+    ${say && html`<p class="heard">${say}</p>`}
+    ${behind && html`<p class="heard">${count(behind.waiting, 'minute')} of pictures still to arrive</p>`}
+    ${!latest ? html`<p class="none" data-key="none">No pictures yet today</p>`
+      : Date.now() > glanceUntil ? html`<button class="away" data-key="away" data-do="glance" aria-label="See ${name}'s newest picture">See the newest picture</button>`
+        : html`<button class="latest" data-key="latest" data-do="open" data-today data-where="${childId}/${latest.deviceId}" data-stop="${latest.minuteId}" aria-label="${name}'s newest picture, ${clock(latest.at, zone)}">
+          ${picture(latest.picture.id, latest.picture.hasSmall ? 'small' : 'full')}<span><time>Taken ${clock(latest.at, zone)}</time><b>${latest.page.title || siteOf(latest.page.url)}</b>
+            ${latest.otherApp && html`<small>Outside Chrome was in use</small>`}${latest.more > 0 && html`<small>${count(latest.more, 'more window')}</small>`}</span></button>`}${control?.time(childId)}</section>`;
 }
 
 function laptopLine(laptop: LaptopView, { newestVersion }: Output<'overview'>, now: number, zone: string): Html {
diff --color -ruN a/parent/src/style.css b/parent/src/style.css
--- a/parent/src/style.css
+++ b/parent/src/style.css
@@ -279,3 +279,14 @@
 .look p small { display: inline; }
 .look .listed, .not-read { font-weight: 600; } .look li .listed { color: var(--ink); }
 .not-read, .searched { font-size: .875rem; }
+
+/* The first screen, and what waits behind a tap */
+.latest time { display: block; font-size: .8125rem; font-weight: 650; }
+.latest span small { white-space: normal; font-size: .8125rem; font-weight: 600; color: var(--ink); }
+.away { width: 100%; aspect-ratio: 2 / 1; border-radius: 8px; font-size: .875rem; margin-bottom: 42px; }
+.card > .heard { margin-top: 2px; }
+.card h1 { margin-bottom: 6px; }
+.more { margin-top: 12px; }
+.more + .rules, .more + .laptops { margin-top: 12px; }
+.loading.short { padding: 24px 12px; }
+.kept { margin-top: 12px; }
diff --color -ruN a/parent/test/browser.ts b/parent/test/browser.ts
--- a/parent/test/browser.ts
+++ b/parent/test/browser.ts
@@ -49,6 +49,10 @@
   await page.getByLabel('Your name').fill('Alex');
   await page.getByLabel('Passphrase').fill('any words');
   await button(page, 'Sign in').click();
+  await page.getByRole('region', { name: 'Juniper now' }).waitFor();
+  // The day and the settings wait behind a tap each. The jobs below use both.
+  await button(page, 'Look through today').click();
+  await button(page, 'Limits, sites and laptops').click();
   await page.getByRole('navigation', { name: 'Day' }).waitFor();
 }
 const day = (page: Page, child: string) => page.getByRole('region', { name: child, exact: true });
@@ -110,8 +114,8 @@
     const box = await page.getByRole('region', { name: child + ' now' }).boundingBox();
     assert.ok(box && box.y + box.height < phone.height, child + ' is not on the first screen');
   }
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
-  await page.getByRole('region', { name: 'Rowan now' }).getByText('Last heard from 36 min ago').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Taken 16:41').waitFor();
+  await page.getByRole('region', { name: 'Rowan now' }).getByText('Taken 15:45').waitFor();
   await page.getByText('0.0.9, 0.1.0 is on its way').waitFor();
   await page.getByText('3 minutes of pictures').waitFor();
   await audit(page);
@@ -255,6 +259,7 @@
 await check('a minute later: new pictures, same place', {}, async (page, home) => {
   await page.clock.install();
   await page.reload();
+  await button(page, 'Look through today').click();
   await page.getByRole('navigation', { name: 'Day' }).waitFor();
   await loaded(page);
   const film = day(page, 'Juniper').locator('.film').first();
diff --color -ruN a/parent/test/control-browser.ts b/parent/test/control-browser.ts
--- a/parent/test/control-browser.ts
+++ b/parent/test/control-browser.ts
@@ -53,6 +53,10 @@
   await page.getByLabel('Your name').fill('Alex');
   await page.getByLabel('Passphrase').fill('any words');
   await button(page, 'Sign in').click();
+  await page.getByRole('region', { name: 'Juniper now' }).waitFor();
+  // The day and the settings wait behind a tap each. The jobs below use both.
+  await button(page, 'Look through today').click();
+  await button(page, 'Limits, sites and laptops').click();
   await page.getByRole('region', { name: 'Limits and sites' }).or(page.getByText('Version').first()).first().waitFor();
 }
 const card = (page: Page, child: string) => page.getByRole('region', { name: child + ' now' });
diff --color -ruN a/parent/test/control-household.ts b/parent/test/control-household.ts
--- a/parent/test/control-household.ts
+++ b/parent/test/control-household.ts
@@ -14,7 +14,7 @@
 export const timeZone = 'Europe/London';
 type Child = {
   rules: Rules[]; orders: Order[]; asks: { ask: Ask; deviceId: string; answer: AskAnswer | null }[];
-  claims: DayNotes['claims']; answers: Answer[]; corrections: Correction[]; suggestions: DayNotes['suggestions'];
+  flags: ChildControl['unseenFlags']; claims: DayNotes['claims']; answers: Answer[]; corrections: Correction[]; suggestions: DayNotes['suggestions'];
   /** What find/ would say. */ found: Partial<DayNotes>;
 };
 export type Pretend = Older & {
@@ -28,7 +28,7 @@
 
 export function pretendHousehold(): Pretend {
   const base = older();
-  const kid = (rules: Rules, childId: string): Child => ({ rules: [{ ...structuredClone(rules), childId }], orders: [], asks: [], claims: [], answers: [], corrections: [], suggestions: [], found: {} });
+  const kid = (rules: Rules, childId: string): Child => ({ rules: [{ ...structuredClone(rules), childId }], orders: [], asks: [], flags: [], claims: [], answers: [], corrections: [], suggestions: [], found: {} });
   for (const child of base.overview.children) for (const laptop of child.laptops) laptop.version = '0.2.0';
   base.overview.newestVersion = '0.2.0';
   const at = (time: string): string => `${today}T${time}:00Z`;
@@ -65,7 +65,7 @@
     const child = find(childId);
     const laptops = base.overview.children.find((c) => c.childId === childId)!.laptops;
     return {
-      childId, day, rules: child.rules, used: usedBy(childId), asks: child.asks, unseenFlags: [],
+      childId, day, rules: child.rules, used: usedBy(childId), asks: child.asks, unseenFlags: child.flags,
       orders: child.orders.map((order) => ({ order, laptops: laptops.map((l) => ({ deviceId: l.deviceId, arrival: arrival(l.version, canObey(l.version) && (home.done.has(order.id) || (home.hears && home.done.add(order.id))) ? { id: order.id, at: now, result: 'done' as const } : null, order.what.kind !== 'give' && order.what.kind !== 'correct' && Date.parse(order.what.to) <= Date.parse(now)) })) })),
       laptops: laptops.map((l) => ({ deviceId: l.deviceId, canObey: canObey(l.version), rulesVersion: canObey(l.version) ? child.rules.at(-1)?.version ?? 0 : 0, rulesRefused: null, lastCheckIn: canObey(l.version) ? l.lastHeardAt : null })),
     };
@@ -85,7 +85,7 @@
   const handlers: AddedHandlers = {
     checkIn: notMade, myRules: notMade, sendCounted: notMade, sendPageWords: notMade, raiseFlag: notMade, saveWords: async (next) => { words = next; return {}; },
     search: async ({ childId, words: asked }, { caller }) => { const { found } = find(childId); found.searches = [...found.searches ?? [], { by: caller.name, at: now, words: asked }]; return { found: [{ pictureId: 'p1', localDate: today, foundIn: 'message', line: 'Linden Example: ' + asked }], more: false, notRead: 3 }; },
-    flagPicture: notMade, sawFlag: notMade,
+    flagPicture: notMade, sawFlag: async ({ childId, flagId }) => { const child = find(childId); child.flags = child.flags.filter((f) => f.id !== flagId); return {}; },
     control: async () => ({ serverTime: now, children: Object.keys(kids).map(control), maySearch: home.maySearch }),
     notes: async ({ childId, localDate }) => notes(childId, localDate),
     myNotes: async ({ localDate }, { caller }) => notes(caller.childId, localDate),
diff --color -ruN a/parent/test/household.ts b/parent/test/household.ts
--- a/parent/test/household.ts
+++ b/parent/test/household.ts
@@ -3,6 +3,7 @@
 import {
   added, ApiError, createFetchHandler, localDate, type AddedHandlers, type Caller, type DayView, type FetchHandler, type Minute, type Overview, type ShownGap,
 } from '@leftajar/contract';
+import { latestMinute } from '../src/strips.ts';
 
 export const timeZone = 'Europe/London';
 export const now = '2026-12-22T16:42:20Z';
@@ -104,7 +105,11 @@
         return { name };
       },
       signOut: async () => { home.signedIn = false; return {}; },
-      overview: async () => home.overview,
+      overview: async () => ({ ...home.overview, timeZone: home.timeZone, children: home.overview.children.map((c) => {
+        const last = latestMinute(day(c.childId, null));
+        const laptop = last && day(c.childId, null).laptops.find((l) => l.minutes.some((m) => m.id === last.key));
+        return { ...c, latest: last && laptop ? { deviceId: laptop.deviceId, minuteId: last.key, at: last.minute.at, picture: last.main.picture, page: last.main.page, otherApp: last.minute.otherAppInFront, more: last.minute.windows.length - 1 } : null };
+      }) }),
       day: async ({ childId, localDate: date }) => day(childId, date),
       myDay: async ({ localDate: date }, { caller }) => day(caller.childId, date),
       makePairingCode: async () => ({ code: 'KTRM4827', expiresAt: '2026-12-22T16:52:20Z' }),
diff --color -ruN a/parent/test/measure.ts b/parent/test/measure.ts
--- /dev/null
+++ b/parent/test/measure.ts
@@ -0,0 +1,87 @@
+// node parent/test/measure.ts <label>. Same script in both copies.
+import { writeFileSync } from 'node:fs';
+import { chromium, type Page } from 'playwright';
+import { buildPages } from '../scripts/build.ts';
+import { gap, minutes, pretendHousehold, today, type Pretend } from './control-household.ts';
+import { withLaptop } from './control-laptop.ts';
+import { serve } from './serve.ts';
+const label = process.argv[2]!;
+const out: Record<string, unknown> = {};
+const pages = await buildPages();
+const browser = await chromium.launch();
+async function on(name: string, set: { size?: { width: number; height: number }; clock?: boolean; big?: boolean; before?: (h: Pretend) => void }, work: (page: Page, home: Pretend, got: { path: string; bytes: number }[]) => Promise<unknown>): Promise<void> {
+  const home = pretendHousehold();
+  set.before?.(home);
+  const { origin, close } = await serve(pages, withLaptop(home));
+  const context = await browser.newContext({ viewport: set.size ?? { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB' });
+  const page = await context.newPage();
+  page.setDefaultTimeout(15000);
+  const got: { path: string; bytes: number }[] = [];
+  const errors: string[] = [];
+  page.on('pageerror', (e) => { errors.push(e.message); });
+  page.on('response', (r) => { void r.body().then((b) => { got.push({ path: new URL(r.url()).pathname, bytes: b.length }); }, () => undefined); });
+  if (set.clock) await page.clock.install();
+  try {
+    await page.goto(origin + '/');
+    if (set.big) await page.addStyleTag({ content: 'html { font-size: 32px !important }' });
+    await page.getByLabel('Your name').fill('Alex'); await page.getByLabel('Passphrase').fill('any words');
+    got.length = 0;
+    await page.getByRole('button', { name: 'Sign in' }).click();
+    await page.getByRole('region', { name: 'Juniper now' }).waitFor();
+    if (set.clock) await page.clock.runFor(3000);
+    await page.waitForTimeout(900);
+    out[name] = await work(page, home, got);
+    if (errors.length) out[name + ' ERRORS'] = errors;
+  } catch (e) { out[name] = 'FAILED ' + (e as Error).message.slice(0, 600); await page.screenshot({ path: import.meta.dirname + '/../../../' + label + '-failed.png' }); }
+  await context.close(); close();
+}
+const shot = (page: Page, name: string, fullPage = false) => page.screenshot({ path: import.meta.dirname + '/../../../' + label + '-' + name + '.png', fullPage });
+const kinds = (got: { path: string; bytes: number }[]) => { const o: Record<string, { n: number; kb: number }> = {}; for (const g of got) { const k = /\/full$/.test(g.path) ? 'full pictures' : /\/small$/.test(g.path) ? 'small pictures' : g.path.replace('/api/', ''); o[k] ??= { n: 0, kb: 0 }; o[k].n += 1; o[k].kb += g.bytes / 1024; } for (const v of Object.values(o)) v.kb = Math.round(v.kb * 10) / 10; return o; };
+const sizes = (page: Page) => page.evaluate(() => { const words = (limit: number) => { let n = 0; const w = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const r = document.createRange(); r.selectNode(w.currentNode); const b = r.getBoundingClientRect(); if (b.width && b.height && b.bottom <= limit && !(w.currentNode.parentElement!.closest('em'))) n += w.currentNode.nodeValue!.trim().split(/\s+/).filter(Boolean).length; } return n; };
+  const seen = [...document.querySelectorAll<HTMLElement>('main button, main summary, main a')]; return { height: document.documentElement.scrollHeight, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1), wordsAll: words(1e9), wordsFirst844: words(844), buttonsAll: seen.length, buttonsFirst844: seen.filter((b) => b.getBoundingClientRect().bottom <= 844).length, picturesDrawn: document.querySelectorAll('main img').length, sideways: document.documentElement.scrollWidth > innerWidth,
+  small: seen.filter((b) => { const r = b.getBoundingClientRect(); return r.height && (r.height < 43.5 || r.width < 43.5); }).map((b) => b.textContent!.trim().slice(0, 30)),
+  bottoms: Object.fromEntries([...document.querySelectorAll('.card')].map((c) => [c.querySelector('h1')!.textContent, { picture: Math.round(c.querySelector('.latest, .away, .none')!.getBoundingClientRect().bottom), end: Math.round(c.getBoundingClientRect().bottom) }])) }; });
+const card = (page: Page) => page.getByRole('region', { name: 'Juniper now' }).innerText();
+const noAsks = (h: Pretend) => { for (const k of Object.values(h.kids)) k.asks = []; };
+await on('open, two asks', {}, async (page, _h, got) => { const r = { ...await sizes(page), fetched: kinds(got) }; await shot(page, 'asks'); await shot(page, 'asks-full', true); return r; });
+await on('open, no asks', { before: noAsks }, async (page, _h, got) => { const r = { ...await sizes(page), fetched: kinds(got) }; await shot(page, 'quiet'); return r; });
+await on('320 wide', { before: noAsks, size: { width: 320, height: 640 } }, async (page) => { const r = await sizes(page); await shot(page, 'small'); return r; });
+await on('big text', { before: noAsks, big: true }, async (page) => { const r = await sizes(page); await shot(page, 'big'); return r; });
+// Two eight hour days, the size of the replies the first screen needs.
+await on('heavy day', { before: (h) => { noAsks(h); for (const [k, d] of [['juniper', 'juniper-laptop'], ['rowan', 'rowan-laptop']] as const) h.days[k]![today] = [{ deviceId: d, name: k, minutes: minutes('08:40', 480, ['doc', 'volcano', 'game', 'film']), gaps: [] }]; } }, async (page, _h, got) => ({ kb: Math.round(got.reduce((s, g) => s + g.bytes, 0) / 1024), fetched: kinds(got), ...(await sizes(page)) }));
+// Left open for an hour while Juniper plays.
+await on('open for an hour', { clock: true, before: noAsks }, async (page, home, got) => {
+  got.length = 0;
+  const start = Date.parse(home.overview.serverTime);
+  for (let i = 1; i <= 60; i += 1) {
+    const at = new Date(start + i * 60_000).toISOString().replace('.000', '');
+    home.overview.serverTime = at;
+    const laptop = home.overview.children[0]!.laptops[0]!; laptop.lastHeardAt = at; laptop.lastPictureAt = at;
+    home.days['juniper']![today]![0]!.minutes.push(...minutes(at.slice(11, 16), 1, ['game']));
+    await page.clock.runFor(60_000);
+    await page.waitForTimeout(60);
+  }
+  await page.waitForTimeout(300);
+  const k = kinds(got); await shot(page, 'hour');
+  return { fetched: k, linesInTheRecord: ['day', 'notes', 'full pictures', 'small pictures'].reduce((s, n) => s + (k[n]?.n ?? 0), 0), card: await card(page) };
+});
+// Shut at 16:21, or awake on a page we never picture since 16:21. The first screen, word for word.
+const cut = (h: Pretend, awake: boolean) => { noAsks(h); const l = h.days['juniper']![today]![0]!; l.minutes = [...l.minutes.filter((m) => m.at < today + 'T16:04'), ...minutes('16:04', 17, ['doc', 'game'])]; l.gaps = [gap(awake ? 'not-pictured' : 'no-word', '16:21', 21)]; const v = h.overview.children[0]!.laptops[0]!; v.lastPictureAt = today + 'T16:20:02Z'; if (!awake) v.lastHeardAt = today + 'T16:21:05Z'; };
+const said: string[] = [];
+for (const awake of [false, true]) await on(awake ? 'awake, not pictured' : 'shut', { before: (h) => { cut(h, awake); } }, async (page) => { const t = await card(page); said.push(t); await shot(page, awake ? 'awake' : 'shut'); return t; });
+out['shut and not pictured read the same'] = said[0] === said[1];
+// A search on show.
+await on('a search', { before: (h) => { noAsks(h); const m = h.days['juniper']![today]![0]!.minutes.at(-1)!; const w = m.windows[0]!; if (w.pictured) w.page = { url: 'https://www.google.com/search', title: 'why does everyone hate me - Google Search' }; } }, async (page) => card(page));
+await on('a tap opens it full size', { before: noAsks }, async (page, _h, got) => { got.length = 0; await page.getByRole('button', { name: /^Juniper's (latest|newest) picture/ }).click(); await page.locator('.viewer[open]').waitFor(); await page.waitForTimeout(500); await shot(page, 'viewer'); return { fetched: kinds(got), text: (await page.locator('.viewer').innerText()).slice(0, 120) }; });
+if (label === 'after') {
+  await on('look through', { before: noAsks }, async (page) => { await page.getByRole('button', { name: 'Look through today' }).click(); await page.getByRole('region', { name: 'Juniper', exact: true }).waitFor(); await page.waitForTimeout(500); const r = await sizes(page); await shot(page, 'look', true); await page.getByRole('button', { name: 'Close the day' }).click(); await page.waitForTimeout(200); return { open: { screens: r.screens, buttons: r.buttonsAll, small: r.small }, shutAgain: (await sizes(page)).screens }; });
+  await on('settings', { before: noAsks }, async (page) => { await page.getByRole('button', { name: 'Limits, sites and laptops' }).click(); await page.getByRole('heading', { name: 'Laptops' }).waitFor(); await shot(page, 'settings', true); return { small: (await sizes(page)).small, hasOpenSite: await page.getByRole('button', { name: 'Open a site for Juniper' }).count(), version: await page.getByText('Last heard from').count() }; });
+  await on('silent since Saturday, and failing', { before: (h) => { noAsks(h); for (const l of h.overview.children[0]!.laptops) { l.lastHeardAt = '2026-12-19T20:15:00Z'; } h.days['juniper']![today] = []; h.overview.children[1]!.laptops[0]!.picturesFailing = true; } }, async (page) => { await shot(page, 'faults'); return { juniper: await card(page), rowan: await page.getByRole('region', { name: 'Rowan now' }).innerText() }; });
+  const call = (h: Pretend) => { noAsks(h); h.kids['juniper']!.flags.push({ id: 'flag-1', deviceId: 'juniper-laptop', at: today + 'T16:30:00Z', pictureId: null, raised: { who: 'child', what: 'someone-was-horrible' }, seen: null }, { id: 'flag-2', deviceId: 'juniper-laptop', at: today + 'T16:35:00Z', pictureId: null, raised: { who: 'child', what: 'something-else' }, seen: null }); };
+  await on('a child asks for a grown-up', { before: call }, async (page) => { const box = page.locator('[data-key="call-juniper"]'); const said = await box.innerText(); const top = Math.round((await box.boundingBox())!.y); await shot(page, 'call'); await page.getByRole('button', { name: 'I am going to them' }).click(); await page.waitForTimeout(900); return { said, top, leftAfterOneTap: await box.count() }; });
+  await on('an app in front and a second window', { before: (h) => { noAsks(h); const m = h.days['juniper']![today]![0]!.minutes.at(-1)!; m.otherAppInFront = true; m.windows.push({ pictured: false, source: { ...m.windows[0]!.source, front: false } }); } }, async (page) => card(page));
+  await on('give 15 still one tap', { before: noAsks }, async (page, home) => { await page.getByRole('button', { name: 'Give Juniper 15 min' }).click(); await page.waitForTimeout(800); return { pressed: home.said.filter((s) => s.name === 'press').length, card: await card(page) }; });
+}
+await browser.close();
+writeFileSync(import.meta.dirname + '/../../../' + label + '.json', JSON.stringify(out, null, 1));
+console.log(JSON.stringify(out, null, 1));
diff --color -ruN a/parent/test/mended-browser.ts b/parent/test/mended-browser.ts
--- a/parent/test/mended-browser.ts
+++ b/parent/test/mended-browser.ts
@@ -59,6 +59,9 @@
     await page.goto(origin + '/');
     await page.getByLabel('Your name').fill(name); await page.getByLabel('Passphrase').fill(passphrase);
     await page.getByRole('button', { name: 'Sign in' }).click();
+    // The day and the settings wait behind a tap each. These jobs use both.
+    await page.getByRole('button', { name: 'Look through today' }).click();
+    await page.getByRole('button', { name: 'Limits, sites and laptops' }).click();
     await page.getByRole('region', { name: 'Limits and sites' }).waitFor();
     await page.waitForTimeout(300);
     return page;
@@ -184,7 +187,7 @@
   await h.alex('saveWords', { marked: ['smelly', 'loser', 'go away', 'nobody likes you'], topics: ['volcanoes'] });
   const p = await h.open('Alex'); // then a reload in which one read fails
   await p.route('**/api/notes', (r) => r.abort());
-  await p.reload(); await btn(p, 'See and change the words').waitFor(); await btn(p, 'See and change the words').click();
+  await p.reload(); await btn(p, 'Limits, sites and laptops').click(); await btn(p, 'See and change the words').waitFor(); await btn(p, 'See and change the words').click();
   say('sheet:', (await sheet(p).innerText()).replace(/\n+/g, ' | ').slice(0, 330));
   await sheet(p).getByText(/could not be read/).waitFor();
   assert.equal(await sheet(p).getByRole('button', { name: /^(Add|Start with)/ }).count(), 0);
@@ -286,6 +289,7 @@
   const p = await h.open('Alex');
   await p.route('**/api/control', async (r) => { await new Promise((d) => { setTimeout(d, 1500); }); await r.continue(); });
   await p.reload();
+  await btn(p, 'Limits, sites and laptops').click();
   const join = btn(p, 'Join another laptop');
   await join.waitFor();
   const place = () => join.evaluate((b) => b.getBoundingClientRect().top + scrollY);
diff --color -ruN a/proof/scripts/prove.ts b/proof/scripts/prove.ts
--- a/proof/scripts/prove.ts
+++ b/proof/scripts/prove.ts
@@ -73,6 +73,9 @@
   const asParent = <T>(name: string, input: object): Promise<T> => phone.evaluate(async ([to, body]) =>
     (await fetch(to!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body! })).json(), ['/api/' + name, JSON.stringify(input)]) as Promise<T>;
   const today = (): Promise<DayView> => asParent<DayView>('day', { childId: 'pretend', localDate: null });
+  /** Both wait behind a tap, and a reload shuts them again. */
+  const theDay = (): Promise<void> => phone.getByRole('button', { name: 'Look through today' }).click();
+  const settings = (): Promise<void> => phone.getByRole('button', { name: 'Limits, sites and laptops' }).click();
   const shot = async (name: string): Promise<void> => { if (keep) await phone.screenshot({ path: path(keep, name + '.png') }); };
 
   laptop = await openBrowser(laptopFiles, path(work, 'profile'));
@@ -89,6 +92,7 @@
     await phone.getByLabel('Your name').fill('Alex');
     await phone.getByLabel('Passphrase').fill(passphrase);
     await phone.getByRole('button', { name: 'Sign in' }).click();
+    await settings();
     await phone.getByRole('button', { name: 'Join a laptop' }).click();
     await join(context, { origin }, await phone.locator('.code').innerText());
     await phone.getByRole('button', { name: 'Done' }).click();
@@ -114,6 +118,7 @@
   await step('a picture arrives by itself and is on the parent page', async () => {
     await until('it arrives', 20, async () => (await minutes()).length > 0);
     await phone.reload();
+    await theDay();
     await phone.getByRole('button', { name: clock(first) + ', Page at docs.example' }).waitFor();
   });
   await step('two windows side by side are both pictured', async () => {
@@ -198,6 +203,7 @@
     await mine.goto(home + 'day.html');
     await mine.getByRole('navigation', { name: 'Day' }).waitFor();
     await phone.reload();
+    await theDay();
     await phone.getByRole('navigation', { name: 'Day' }).waitFor();
     const words = '.day .rows';
     const [parents, childs] = await until('the same minutes on both', 10, async () => {
@@ -221,6 +227,7 @@
   cpSync(releases.of(next), live, { recursive: true });
   await step('a new release needs no restart: the laptop is told, and asks Chrome', async () => {
     await phone.reload();
+    await settings();
     await phone.getByText(`${current}, ${next} is on its way`).waitFor();
     await nextMinute();
     const asked = await until('it asks', 20, () => onLaptop(async () => ((await chrome.storage.session.get('updateAsked')) as { updateAsked?: { version: string } }).updateAsked?.version ?? null));
@@ -237,6 +244,7 @@
     const after = (await today()).laptops;
     assert.deepEqual(after.map((l) => l.deviceId), before.map((l) => l.deviceId));
     await phone.reload();
+    await settings();
     await phone.getByText(next + ', the newest').waitFor();
     assert.equal(await phone.getByText('Still to arrive').count(), 0);
     await phone.locator('.laptops').scrollIntoViewIfNeeded();
diff --color -ruN a/server/src/day-view.ts b/server/src/day-view.ts
--- a/server/src/day-view.ts
+++ b/server/src/day-view.ts
@@ -1,4 +1,4 @@
-import { localDate, Minute, type DayView, type GapReason, type ShownGap } from '@leftajar/contract';
+import { localDate, Minute, type DayView, type GapReason, type Latest, type ShownGap } from '@leftajar/contract';
 import { iso, keptSince, minuteMs, type Core } from './core.ts';
 import { all, get } from './db.ts';
 import { addDays, dayBounds, type Span } from './days.ts';
@@ -29,6 +29,18 @@
     .filter(({ minutes, gaps, inUse }) => inUse || minutes.length > 0 || gaps.length > 0)
     .map(({ inUse, ...laptop }) => laptop);
   return { childName: childNamed(core, childId), localDate: date, today, days: daysHeld(core, childId, today), timeZone, keptDays, laptops };
+}
+
+/** Today's newest picture. Reads one minute, not the day. A minute with no picture is never stored: saveMinute makes it a gap. */
+export function latestPicture(core: Core, childId: string): Latest | null {
+  const { from, to } = dayBounds(localDate(iso(core.now()), core.household.timeZone), core.household.timeZone);
+  const row = get<{ id: string; laptop_id: string; at: number; sealed: Uint8Array }>(core.db,
+    'SELECT id, laptop_id, at, sealed FROM minutes WHERE child_id = ? AND at >= ? AND at < ? ORDER BY at DESC, id DESC LIMIT 1', childId, Math.max(from, keptSince(core) + 1), to);
+  if (!row) return null;
+  const { windows, otherAppInFront } = JSON.parse(core.seal.open(row.sealed, aboutMinute(row.laptop_id, row.id)).toString()) as Omit<Minute, 'id'>;
+  const seen = windows.filter((w) => w.pictured);
+  const main = seen.find((w) => w.source.front) ?? seen[0];
+  return main ? { deviceId: row.laptop_id, minuteId: row.id, at: iso(row.at), picture: main.picture, page: main.page, otherApp: otherAppInFront, more: windows.length - 1 } : null;
 }
 
 function minutesIn(core: Core, laptop: LaptopRow, { from, to }: Span): Minute[] {
diff --color -ruN a/server/src/handlers.ts b/server/src/handlers.ts
--- a/server/src/handlers.ts
+++ b/server/src/handlers.ts
@@ -1,6 +1,6 @@
 import { ApiError, type AddedHandlers, type Caller, type Handlers, type PictureSize } from '@leftajar/contract';
 import { iso, keptSince, record, type Core } from './core.ts';
-import { dayView } from './day-view.ts';
+import { dayView, latestPicture } from './day-view.ts';
 import { get } from './db.ts';
 import { childNamed, createPairing, heardFrom, laptopViews, makeCode } from './laptops.ts';
 import { saveGaps, saveMinute } from './minutes.ts';
@@ -27,8 +27,8 @@
     },
 
     overview: async () => ({
-      serverTime: iso(core.now()), newestVersion: await newestVersion(null),
-      children: core.household.children.map(({ childId, name }) => ({ childId, name, laptops: laptopViews(core, childId) })),
+      serverTime: iso(core.now()), newestVersion: await newestVersion(null), timeZone: core.household.timeZone,
+      children: core.household.children.map(({ childId, name }) => ({ childId, name, laptops: laptopViews(core, childId), latest: latestPicture(core, childId) })),
     }),
     makePairingCode: async ({ childId }, { caller }) => makeCode(core, caller.name, childId),
     async day({ childId, localDate }, { caller }) {
diff --color -ruN a/server/test/control/migration.test.ts b/server/test/control/migration.test.ts
--- a/server/test/control/migration.test.ts
+++ b/server/test/control/migration.test.ts
@@ -55,7 +55,10 @@
   // Both ways of opening it must promise the same.
   expect([get(db, 'PRAGMA secure_delete'), get(db, 'PRAGMA foreign_keys'), get(db, 'PRAGMA synchronous')]).toEqual([{ secure_delete: 1 }, { foreign_keys: 1 }, { synchronous: 2 }]);
   db.close();
-  expect(await old.seen(now)).toEqual(old.before); // The same cookie and token, and the same laptops, days, pictures and gaps.
+  const after = await old.seen(now);
+  // A 0.1 server sends neither of these.
+  const { timeZone: _, children, ...overview } = after.overview;
+  expect({ ...after, overview: { ...overview, children: children.map(({ latest: __, ...child }) => child) } }).toEqual(old.before); // The same cookie and token, and the same laptops, days, pictures and gaps.
   for (const id of ['held-1', 'held-299', 'two-days-ago', 'before-handing-on']) {
     const reply = await now.withCookie(old.alex.cookie).get(picturePath(id, 'full'));
     expect(Buffer.from(await reply.arrayBuffer()).equals(pixels('PIXELWORDS ')), id).toBe(true);
diff --color -ruN a/server/test/first-look.test.ts b/server/test/first-look.test.ts
--- /dev/null
+++ b/server/test/first-look.test.ts
@@ -0,0 +1,33 @@
+import { expect, test } from 'vitest';
+import { picturePath } from '@leftajar/contract';
+import { all, openDatabase } from '../src/db.ts';
+import { join } from 'node:path';
+import { gap, minute, minuteAt, setUp, shown, start, unseen } from './helpers.ts';
+
+const rows = (dataDir: string) => { const db = openDatabase(join(dataDir, 'leftajar.sqlite')); const r = all<{ who: string; did: string }>(db, "SELECT who, did FROM record WHERE who_kind = 'parent' AND did LIKE 'opened-%' ORDER BY seq").map((x) => x.who + ' ' + x.did); db.close(); return r; };
+
+test('the first screen has the newest picture, and opens nobody\'s day', async () => {
+  const { parent, laptop, clock, dataDir } = await setUp();
+  const child = await laptop('juniper');
+  const alex = await parent('Alex');
+  const newest = async () => (await alex.call('overview', {})).children.map((c) => c.latest);
+  expect(await newest()).toEqual([null, null]);
+  const last = minuteAt(start - 5 * minute, [unseen(1), shown('https://docs.example/poster', 'Poster', 'x ', 2)]);
+  await child.call('sendMinute', last);
+  await child.call('sendMinute', minuteAt(start - 9 * minute));
+  const [juniper, rowan] = await newest();
+  expect(rowan).toBeNull();
+  expect(juniper).toMatchObject({ deviceId: child.deviceId, minuteId: last.id, page: { title: 'Poster' }, picture: { hasSmall: true } });
+  // A help page after it changes nothing at all here.
+  await child.call('sendMinute', minuteAt(start - 2 * minute, [shown('https://www.childline.org.uk/get-support/', 'Get support', 'x ', 1)]));
+  await child.call('sendGaps', { gaps: [gap(start - minute, start, 'not-pictured')] });
+  expect((await newest())[0]).toEqual(juniper);
+  expect(rows(dataDir)).toEqual([]);
+  expect((await alex.get(picturePath(juniper!.picture.id, 'small'))).status).toBe(200);
+  expect(rows(dataDir)).toEqual(['Alex opened-small']);
+  await alex.call('day', { childId: 'juniper', localDate: null });
+  expect(rows(dataDir)).toEqual(['Alex opened-small', 'Alex opened-day']);
+  // Tomorrow it is not today's.
+  clock.now += 86_400_000;
+  expect((await newest())[0]).toBeNull();
+});
````
