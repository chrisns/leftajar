# The parent's page for a 30 second look

23 December 2026. For 0.1, with the order for 0.2 and 0.3 in section 7. Built and measured on a copy of **the joined 0.1** (`leftajar/` as it stood on 23 December), not on the older frozen code.
**PROVEN**: run on copies, in headless Chromium against the pretend or the real server code. **DOCUMENTED**: linked. **GUESS**: not checked. **No real phone or Safari was used, and no parent has been timed.**

## 1. The answer

**Keep the joined page's layout. Change what it says, so that it needs as little as possible to keep working.** The joined page already raises an alarm when home goes quiet, survives one child's day failing and puts faults above the picture. Most of that is owed to earlier fixes and is kept as it is. What is left:

1. **A time, not an age.** "Last heard from 16:42", not "just now". An age is true only while the page keeps running. A time stays true on a page that has stopped, and in a screenshot.
2. **Say when home answered, always.** Not only when it fails.
3. **Show what has arrived.** How the laptops are is drawn before the pictures are asked for. If every day is refused, the page says that, not "Cannot reach home".
4. **The day in four lines on each card:** minutes in front at each site. Today the first screen names one site per child, and then one child's strips.

```
 Home answered  Tue 22 Dec, 16:42
+---------------------+---------------------+
| Juniper             | Rowan               |
| Last heard from     | Last heard from     |
| 16:42               | 16:06               |
| [latest picture]    | [latest picture]    |
| Taken 16:41         | Taken 15:45         |
| Lava castle         | Kart Cup            |
| blockgames.example  | streamgames.example |
| Minutes in front    | Minutes in front    |
| videos.example   14 | streamgames...   46 |
| docs.google.com  13 | timestables...   23 |
| blockgames...     9 | videos.example   21 |
| 1 more site       5 | 1 more site       7 |
+---------------------+---------------------+
 Day before        Tue 22 Dec        Day after
```

## 2. How the 30 seconds go

| Seconds | Question | Where |
|---|---|---|
| 0 to 3 | Can I believe this page? | The top line: a time close to the phone's own clock. Or the red alarm |
| 3 to 10 | Is it working for each child? | A red line under the name, or none. "Last heard from" |
| 10 to 20 | What is each child looking at? | The picture, when it was taken, its name and site |
| 20 to 30 | What sort of day has it been? | Minutes in front at each site. Homework or not is the parent's to judge |

Anything longer is a different job: tap the picture, or scroll to the strips. From the top line to the foot of both cards is 52 words and numbers. At 238 words a minute (the figure `tune/9.md` uses, a prose speed, so a GUESS for a glance) that is about 13 seconds, which leaves the rest for two pictures.

## 3. Exact words, in every state

**Top line, one of three:**

| When | Words |
|---|---|
| Home answered the last question | Home answered **Tue 22 Dec, 16:42** |
| A refresh was missed and the next is slow (joined rule, new words) | Checking. This is how things were on **Tue 22 Dec, 16:42**. |
| It failed, or 20 seconds passed | Red: Cannot reach home. This is how things were on **Tue 22 Dec, 16:42**. [Try again] |

Under it, only if phone and home differ by over 5 minutes: "This phone's clock and home's are 60 minutes apart. The times here are home's." It does not say which is wrong, because it cannot know.

**Each card, in this order. An ordinary card has only the starred lines.**

| | Line | When |
|---|---|---|
| 1* | Name | |
| 2 | Red: Pictures could not be read. (These may be old.) [Try again] | This child's day failed (joined) |
| 3 | Red: Pictures are not working | The laptop or server says so (joined) |
| 4* | Last heard from **16:06**, or **Sat 19 Dec, 20:15** / Not heard from yet / No laptop joined | |
| 5 | 212 minutes of pictures still to arrive | Joined rule |
| 6 | If the laptop has been used at home since, something is wrong. | Silent over two days (joined) |
| 7* | Picture, **Taken 16:41**, page name, site, and "In front: ..." if something else was | |
| | or: Pictures not loaded yet / No pictures had arrived by 16:42 / No pictures on Mon 21 Dec | Not read / none here yet / the day held is older |
| | in the box: This picture could not be opened | Refused, or 60 seconds passed. Now stays up while it is tried again |
| 8* | Minutes in front: three most, then "2 more sites" and their total | Counted exactly as the strips count: only the page in front, nothing while outside Chrome |

**A time without a date belongs to the date in the top line.** Any other day is named. So midnight changes nothing already on show.

**If the script never starts:** "This page has not started. If this stays, reload it." The joined page is blank.

## 4. What is left out, and where it is

| Left out | Why | Where |
|---|---|---|
| "All is well", a tick, green, a score | A picture a minute cannot know that | Nowhere |
| "On now", or any remark that a laptop is on with no new picture | A visit to a help site looks exactly like that. And away from home Wi-Fi a laptop can be on and unheard | Two times, without comment |
| Homework or fun beside a site | Context decides, not the site | The strips now, context work later. One place, `mostSeen()` |
| Minutes not pictured, lost or outside Chrome | They invite the wrong question, and could point at help | The strips, in the same words for all |
| Marked words, or "nothing found" | It misses some, so a zero would mislead | 0.3 search |
| Version, joining, last picture | Jobs for another day | Under "Laptops" at the foot |
| "just now", "36 min ago", "Yesterday" on the cards | They go false by themselves | Times with dates |

## 5. Evidence

One script (section 10) breaks things and reads what a parent would see. PROVEN, both columns, same script, same machine.

| Broken | Joined 0.1 | With this patch |
|---|---|---|
| Page stops dead, read 3 hours later | **3 false statements:** "just now", "36 min ago", "Today" | **0** |
| Days hang, but home says Rowan's pictures are failing | **Not shown.** Says "Cannot reach home" | Shown |
| Home refuses every day (as with no room to write), and says Rowan's pictures are failing | **Not shown.** Says "Cannot reach home" | Shown |
| Picture never comes, looked at after 65 s | Empty box, no words | Words, and they stay |
| Script never starts | Blank | Says so |
| Home's clock an hour slow | Silent | Says so |
| Of 6 sites used today, named without scrolling | 4 | 5, the sixth counted in "1 more site" |
| Home hangs, page open / page woken | Alarm after 80 s / 20 s | The same |
| One child's day fails, at opening or later | Said on that card; the other is unharmed | The same |
| Next morning, home out of reach | Nothing false (it redraws) | Nothing false |
| Past midnight, days refused | Last picture kept, marked "Yesterday" | Kept, with its date |
| Alarm comes and goes | Strip keeps its place | The same |
| Pictures never answered (real HTTP server) | No false alarm | The same |
| On, with an old picture | No remark | No remark |

**Two faults in the server, on the joined code as it is (PROVEN, `resilience.test.ts`):**

- **One damaged minute hides a whole day.** I spoiled 1 stored minute of 5. The joined server refuses the day ("Something went wrong"). With the patch: 4 minutes, and one "Did not work" minute in its place. I did not find this in the fix queue.
- **A server with no room to write still says how the laptops are.** Opening a day writes to the record first, so it is refused, and that rule stays. The overview writes nothing and answers. The joined page throws that answer away (row 3 above).

**Nothing else broke:** with the patch on, both type checks pass, 122 unit tests in `parent` and `server` pass, all 70 parent and child browser checks pass, and the real-server check passes. Several expected words in the browser and unit tests changed with the words on the page, and two checks changed what they expect: when every day fails, each card now says so (it was "Cannot reach home"), so one of them now allows two alarms. Read those lines before trusting "pass". After a last change to two numbers in the style sheet I re-ran the browser checks and the script, not the rest.

**Why a stopped page matters, and how much.** Chrome may freeze a page out of view, and then "JavaScript timers and fetch callbacks don't run" ([Chrome, page lifecycle](https://developer.chrome.com/docs/web-platform/page-lifecycle-api), updated 16 October 2026, DOCUMENTED). A time limit made with `AbortSignal.timeout` is paused too while a page is kept for the Back button ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static), 1 September 2026, DOCUMENTED). **Be fair:** the joined page redraws the moment it is woken, so in the ordinary case its ages are put right at once. The difference is in what is seen before or without that: a screenshot sent to another parent, the still picture a phone may show while switching apps (GUESS), and a page whose script has stopped.

## 6. What it costs, and what it gives up

| Cost | |
|---|---|
| Code | `parent/src`: 79 lines in, 48 out. `server/src`: 15 in, 5 out. Plus the test changes |
| To run | No extra calls, nothing new to host |
| Room | Cards end at 384 of 664 points (844 less an assumed 180 for browser bars, GUESS); the joined cards end at 248. **The first strip moves down** |
| Joining | Applies cleanly to that copy. **The join was still being written:** later the same day 2 of 12 pieces of `parent-page.ts` no longer applied and need joining by hand. The rest applied |

**Gives up, plainly:**

- **"36 min ago" is quicker than "16:06".** The parent does the sum, with home's time just above. If the timing test fails here, add the age in brackets only while home is answering.
- **"Today" is friendlier than "Tue 22 Dec".** Only the parent's date bar changes. The open picture and the child's page still say "Today", and the strips still say "No pictures yet today".
- **The site list counts only the page in front.** Homework beside a film shows as whichever was in front. This is already a known gap in the strips. Putting totals on the first screen makes it matter more. "In front" is the only warning on the card.
- **A site is a rough guide.** `docs.google.com 13` may be an essay or a chat. The strips show which.
- **Two laptops at once count twice** in the minutes, as in the strips.
- **More words than `tune/9.md` wants** for a three second look. This is designed for thirty.
- **More site names are in view** on a phone lying on a table.
- **The clock line will rarely matter.** Drop it if anything must go.
- **It cannot tell a shut lid, a laptop away from home and a dead extension apart.** All read "Last heard from 16:06".
- **A long site name breaks mid-word** in the narrow column. The pretend household's longest just fits.
- **It cannot make anybody look.**

**Not worth doing:** a shorter limit than 20 seconds for the alarm (more false alarms on a weak signal for 10 seconds gained); a page drawn whole by the server with no script (it cannot say "Cannot reach home" itself, and is a second page to keep true); keeping the last pictures on the phone (old news, and the children's pictures in one more place); live updates (pictures come once a minute).

## 7. 0.2 and 0.3

Order, top to bottom: **1.** a child who has told you something (0.3). **2.** What a child has asked for. **3.** The cards: name, faults, last heard, picture, fun left, buttons, **then** minutes.

- **The minutes go last** because they arrive last. Nothing that comes late may sit above a button, or "Give 15 min" moves under a thumb.
- "Asked 4 min ago" becomes "asked at 16:38". A sent order says "Sent 16:42", then "On the laptop 16:43", never "Done".
- Not built or tried. The patch is for 0.1 only.

## 8. How to prove it

1. In a copy of `leftajar/` as it then stood: `patch -p1 < file`, save section 10 as `parent/test/faults.ts`, then run `node parent/test/faults.ts new`. **Expect one BAD line**, "5 of 6" sites, which is by design. On an unpatched copy: nine BAD lines, over seven of the sixteen cases.
2. `node scripts/typecheck.mjs parent server`, `npx vitest run parent server --maxWorkers=1`, `node parent/test/browser.ts`, `node parent/test/with-server.ts`. `server/test/resilience.test.ts` on the unpatched server: the damaged minute fails, the other passes.
3. **Away from home,** on a parent's phone. Page open, lock it, walk out of range, wait ten minutes, unlock. "Checking" then the alarm within 20 seconds, and no moment when the top line is untrue.
4. **Thirty seconds, a parent.** Six screens: ordinary, one child unread, failing, home out of reach, silent since Saturday, on with an old picture. Cover it after 30 seconds and ask: "Can you trust this? Is it working for each child? What did each do most today? Would you do anything?" **Pass: 22 of 24 right for each parent, nobody says a child is "fine", and nobody remarks on the old picture.** Run the joined page the same way. If it does as well, do not apply the patch for the words' sake: keep only the server fix and the two "Cannot reach home" faults (rows 2 and 3 of the table).
5. **After a week,** ask each parent when they last scrolled past the cards. If it was every time, the cards are missing something.

## 9. The patch

From the top of the copy: `patch -p1 < file`. The pretend household has a fixed date, so `practice-parent.ts` will show the clocks line. That is correct.

```diff
--- a/parent/README.md
+++ b/parent/README.md
@@ -28,3 +28,4 @@
 - Both pages take their words for a gap from `src/words.ts`. Every page left out gets the same ones, in a strip, in a break and inside a minute.
 - Pictures are joined by page address and time, never because they look alike. Every one can be reached.
-- Times are the household's, and "now" is the server's. The phone's clock is used only to count how long ago that was.
+- Times are the household's. The parent's page gives each as a time of day, with its date if it is not the one at the top. It never says "just now" or "today": those go false by themselves when a page, a phone or the server stops.
+- The phone's clock is used to turn the day over past midnight, and to say that it and home's are more than five minutes apart.
--- a/parent/src/day.ts
+++ b/parent/src/day.ts
@@ -64,10 +64,10 @@
 
 /** One pair of buttons for every child shown. Moves only between days that hold something. */
-export function dateBar(views: DayView[], shown: DayView): Html {
+export function dateBar(views: DayView[], shown: DayView, name = sayDay): Html {
   const { localDate, today } = shown;
   const all = [...new Set([today, localDate, ...views.flatMap((v) => v.days)])].sort();
   const at = all.indexOf(localDate);
   const [before, after] = [all[at - 1], all[at + 1]];
-  return html`<nav class="date" data-key="date" aria-label="Day"><button data-do="date" data-date="${before}" ${!before && 'disabled'}>Day before</button><h2 aria-live="polite">${sayDay(localDate, today)}</h2>
+  return html`<nav class="date" data-key="date" aria-label="Day"><button data-do="date" data-date="${before}" ${!before && 'disabled'}>Day before</button><h2 aria-live="polite">${name(localDate, today)}</h2>
     <button data-do="date" data-date="${after === today ? '' : after}" ${!after && 'disabled'}>Day after</button></nav>`;
 }
--- a/parent/src/html.ts
+++ b/parent/src/html.ts
@@ -46,5 +46,5 @@
 
 /** What pictures.ts put on an image stays until the image is of something else. */
-const loaded = ['src', 'data-state'];
+const loaded = ['src', 'data-state', 'data-again'];
 
 function patchAttributes(from: Element, to: Element): void {
--- a/parent/src/page.html
+++ b/parent/src/page.html
@@ -11,5 +11,5 @@
 <style>{{style}}</style>
 </head>
-<body><div id="app"></div><noscript>This page needs JavaScript.</noscript>
+<body><div id="app"><p class="loading">This page has not started. If this stays, reload it.</p></div><noscript>This page needs JavaScript.</noscript>
 <script type="module">{{script}}</script>
 </body>
--- a/parent/src/parent-page.ts
+++ b/parent/src/parent-page.ts
@@ -3,6 +3,6 @@
 import { html, show, type Html } from './html.ts';
 import { createPictures, picture, type LoadPicture } from './pictures.ts';
-import { inFrontOf, latestMinute, siteOf } from './strips.ts';
-import { clock, sayDay, sayWhen } from './times.ts';
+import { inFrontOf, latestMinute, mostSeen, siteOf } from './strips.ts';
+import { clock, shortDate, stamp } from './times.ts';
 import { createViewer, type Viewer } from './viewer.ts';
 import { count, gapWords, pageBroke } from './words.ts';
@@ -12,4 +12,5 @@
 type State = {
   overview: Overview; /** The phone's clock when the overview came, only to count on from serverTime. performance.now() can stop while a phone sleeps. */ fetched: number;
+  /** By how much home's clock and this phone's differed when it last answered. */ apart: number;
   /** null follows today, past midnight as well. */
   date: string | null;
@@ -24,4 +25,6 @@
 const freshMs = 150_000;
 const twoDaysMs = 48 * 3_600_000;
+const apartMs = 5 * 60_000;
+const apartFrom = ({ serverTime }: Overview): number => Date.parse(serverTime) - Date.now();
 /** Never "none" for a day that has not been read. */
 const notLoaded = 'Pictures not loaded yet';
@@ -97,5 +100,5 @@
     const pictures = createPictures(options.loadPicture);
     const viewer: Viewer = createViewer(root, pictures);
-    const state: State = { overview, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() };
+    const state: State = { overview, fetched: Date.now(), apart: apartFrom(overview), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() };
     const ending = new AbortController();
     const { signal } = ending;
@@ -127,4 +130,8 @@
       try {
         const latest = first ? overview : await call('overview', {}, signal);
+        if (mine !== turn || signal.aborted) return;
+        // How the laptops are needs neither the pictures nor a write on home's disk, so it is shown at once.
+        Object.assign(state, { overview: latest, lost: false, checking: false }, first ? {} : { fetched: Date.now(), apart: apartFrom(latest) });
+        draw();
         const unread = new Set<string>();
         let fault: unknown;
@@ -143,13 +150,12 @@
         if (mine !== turn || signal.aborted) return; // another day was asked for meanwhile
         const [came] = days.values();
-        if (unread.size > 0) {
-          if (!came) throw fault;
-          console.error(fault);
-        }
-        /** What was there before stands in for a day that failed, but only under its own date. It goes last: what came knows best what today is. */
+        // Home has answered, so a day that will not come is said on its child's card, not called "Cannot reach home".
+        if (unread.size > 0) console.error(fault);
+        // Taken from a day where one came: working it out here would call a fault of this page's "Cannot reach home".
+        const answered = came?.today ?? dateOf(Date.parse(latest.serverTime), zoneOf(state));
+        /** What was there before stands in for a day that failed, but only under its own date. It goes last: what came knows best what today is. The cards date what they show, so theirs stays past midnight. */
         const fill = (fresh: Map<string, DayView>, old: Map<string, DayView>, localDate: string | undefined) =>
           new Map([...fresh, ...[...old].filter(([childId, day]) => unread.has(childId) && !fresh.has(childId) && day.localDate === localDate)]);
-        Object.assign(state, { overview: latest, lost: false, checking: false, moving: false, unread, days: fill(days, state.days, came?.localDate), todays: fill(todays ?? days, state.todays, came?.today) });
-        if (!first) state.fetched = Date.now();
+        Object.assign(state, { moving: false, unread, days: fill(days, state.days, came?.localDate ?? date ?? answered), todays: new Map([...[...state.todays].filter(([childId]) => unread.has(childId)), ...(todays ?? days)]) });
         for (const day of [...days.values(), ...(todays?.values() ?? [])]) viewer.refresh(day);
       } catch (error) {
@@ -230,27 +236,23 @@
 const zoneOf = ({ days }: State): string => [...days.values()][0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
 
-/** The server's time, counted on by the phone's clock. */
+/** The server's time, counted on by the phone's clock. Only for turning the day over: nothing shown is an age. */
 const nowOf = ({ overview, fetched }: State): number => Date.parse(overview.serverTime) + Date.now() - fetched;
 const dateOf = (ms: number, zone: string): string => localDate(new Date(ms).toISOString(), zone);
-/** "21:00", or "21:00 (Yesterday)" once that day is over. */
-const clockAndDay = (instant: string, today: string, zone: string): string => {
-  const date = localDate(instant, zone);
-  return clock(instant, zone) + (date === today ? '' : ` (${sayDay(date, today)})`);
-};
-
 /** The whole page once signed in. Exported for its test. */
 export function home(state: State): Html {
-  const { overview, days, lost, checking, moving } = state;
-  const now = nowOf(state);
+  const { overview, days, lost, checking, moving, apart } = state;
   const zone = zoneOf(state);
+  const heading = dateOf(Date.parse(overview.serverTime), zone);
   const views = [...days.values()];
   const shown = views[0];
-  const asOf = clockAndDay(overview.serverTime, dateOf(now, zone), zone);
+  const at = html`<time>${shortDate(heading)}, ${stamp(overview.serverTime, heading, zone)}</time>`;
   return html`<main>
-    ${lost ? html`<p class="alarm" role="alert">Cannot reach home. This is how things were at ${asOf}. <button data-do="again">Try again</button></p>`
-      : checking && html`<p class="checking" role="status">Checking. This is how things were at ${asOf}.</p>`}
+    ${lost ? html`<p class="alarm" role="alert" data-key="answer">Cannot reach home. This is how things were on ${at}. <button data-do="again">Try again</button></p>`
+      : checking ? html`<p class="checking" role="status" data-key="answer">Checking. This is how things were on ${at}.</p>`
+      : html`<p class="answer" data-key="answer">Home answered ${at}</p>`}
+    ${Math.abs(apart) > apartMs && html`<p class="answer" data-key="apart">This phone's clock and home's are ${count(Math.round(Math.abs(apart) / 60_000), 'minute')} apart. The times here are home's.</p>`}
     ${overview.children.length === 0 && html`<p class="nothing">No children yet. They are added on the server at home.</p>`}
-    <div class="now" data-key="now">${overview.children.map((child) => nowCard(child, state, now, zone))}</div>
-    ${shown && html`${dateBar(views, shown)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
+    <div class="now" data-key="now">${overview.children.map((child) => nowCard(child, state, heading, zone))}</div>
+    ${shown && html`${dateBar(views, shown, shortDate)}<div class="days" aria-busy="${String(moving)}">${overview.children.map(({ childId, name }) => {
       const day = days.get(childId);
       return html`<section class="day" data-key="${childId}" aria-label="${name}"><h2>${name}</h2>${day ? drawDay(day, { owner: childId, showAll: state.showAll.has(childId) }) : html`<p class="nothing">${notLoaded}</p>`}</section>`;
@@ -258,5 +260,5 @@
     <section class="laptops" aria-label="Laptops"><h2>Laptops</h2>
       ${overview.children.map((child) => html`<div data-key="${child.childId}"><h3>${child.name}</h3>
-        ${child.laptops.map((laptop) => laptopLine(laptop, offered(child, overview), now, zone))}
+        ${child.laptops.map((laptop) => laptopLine(laptop, offered(child, overview), heading, zone))}
         <button class="quiet" data-do="join" data-owner="${child.childId}">${child.laptops.length > 0 ? 'Join another laptop' : 'Join a laptop'}</button></div>`)}
     </section>
@@ -265,11 +267,13 @@
 
 /**
- * The first thing seen: every child, side by side, as they are now. It never says that all is well: a picture a minute
- * cannot know. And it never remarks that a laptop is awake with no new picture: that is how a visit to a help site looks.
+ * The first thing seen. Every word must still be true if this page stops here and is read tomorrow. It never says that
+ * all is well: a picture a minute cannot know. And it never remarks that a laptop is on with no new picture: that is how a
+ * visit to a help site looks.
  */
-function nowCard(child: Child, { overview, todays, unread }: State, now: number, zone: string): Html {
+function nowCard(child: Child, { overview, todays, unread }: State, heading: string, zone: string): Html {
   const day = todays.get(child.childId);
   const last = day && latestMinute(day);
-  const taken = last && clockAndDay(last.minute.at, day.today, zone);
+  const taken = last && stamp(last.minute.at, heading, zone);
+  const sites = day ? mostSeen(day) : [];
   const other = last && inFrontOf(last.minute);
   const laptopId = last && day.laptops.find((l) => l.minutes.some((m) => m.id === last.key))?.deviceId;
@@ -284,5 +288,5 @@
     ${unread.has(child.childId) && html`<p class="alarm" role="alert">Pictures could not be read.${day && ' These may be old.'} <button data-do="again">Try again</button></p>`}
     ${failing && html`<p class="alarm">Pictures are not working</p>`}
-    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${sayWhen(heard, now, zone)}</b>` : 'Not heard from yet'}</p>
+    <p class="heard">${child.laptops.length === 0 ? 'No laptop joined' : heard ? html`Last heard from <b>${stamp(heard, heading, zone)}</b>` : 'Not heard from yet'}</p>
     ${behind && html`<p class="heard">${count(behind.waiting, 'minute')} of pictures still to arrive</p>`}
     ${longSilent && html`<p class="heard">If the laptop has been used at home since, something is wrong.</p>`}
@@ -290,5 +294,7 @@
       ? html`<button class="latest" data-key="latest" data-do="open" data-today data-where="${child.childId}/${laptopId}" data-stop="${last.key}" aria-label="${child.name}'s latest picture, ${taken}${other && '. In front: ' + gapWords(other).short}">
           ${picture(last.main.picture.id, 'full')}<span><time>Taken ${taken}</time><b>${last.main.page.title || siteOf(last.main.page.url)}</b><small>${siteOf(last.main.page.url)}</small>${other && html`<small>In front: ${gapWords(other).short}</small>`}</span></button>`
-      : html`<p class="none">${day && day.localDate === day.today ? 'No pictures yet today' : notLoaded}</p>`}</section>`;
+      : html`<p class="none">${!day ? notLoaded : day.localDate === heading ? `No pictures had arrived by ${stamp(overview.serverTime, heading, zone)}` : `No pictures on ${shortDate(day.localDate)}`}</p>`}
+    ${sites.length > 0 && html`<p class="most-title">Minutes in front${day && day.localDate !== heading && `, ${shortDate(day.localDate)}`}</p><dl class="most">${sites.slice(0, 3).map(({ site, minutes }) => html`<dt>${site}</dt><dd>${minutes}</dd>`)}
+      ${sites.length > 3 && html`<dt>${count(sites.length - 3, 'more site')}</dt><dd>${sites.slice(3).reduce((sum, { minutes }) => sum + minutes, 0)}</dd>`}</dl>`}</section>`;
 }
 
@@ -296,11 +302,11 @@
 const offered = (child: Child, { newestVersion }: Overview): string | null => (child.newestVersion === undefined ? newestVersion : child.newestVersion);
 
-function laptopLine(laptop: LaptopView, newestVersion: string | null, now: number, zone: string): Html {
+function laptopLine(laptop: LaptopView, newestVersion: string | null, heading: string, zone: string): Html {
   const { lastHeardAt, lastPictureAt, version, waiting } = laptop;
   const old = newestVersion !== null && isNewer(newestVersion, version);
   return html`<div class="laptop" data-key="${laptop.deviceId}"><h4>${laptop.name}</h4>
     ${laptop.picturesFailing && html`<p class="alarm">Pictures have not worked for at least ten minutes. Try restarting the laptop. If it goes on, see "A bad version" in INSTALL.md.</p>`}
-    <dl><dt>Last heard from</dt><dd>${lastHeardAt ? sayWhen(lastHeardAt, now, zone) : 'not yet'}</dd>
-      <dt>Last picture</dt><dd>${lastPictureAt ? sayWhen(lastPictureAt, now, zone) : 'none yet'}</dd>
+    <dl><dt>Last heard from</dt><dd>${lastHeardAt ? stamp(lastHeardAt, heading, zone) : 'not yet'}</dd>
+      <dt>Last picture</dt><dd>${lastPictureAt ? stamp(lastPictureAt, heading, zone) : 'none yet'}</dd>
       <dt>Version</dt><dd>${version}${newestVersion && (old ? `, not the newest (${newestVersion}). Once this laptop is offered it, Chrome can take about 5 hours to fetch it. Signing out and in can be quicker.` : ', the newest')}</dd>
       ${/* The minute just taken is always still queued when a laptop reports, so one means it is up to date. */ waiting > 1 && html`<dt>Still to arrive</dt><dd>${count(waiting, 'minute')} of pictures</dd>`}</dl>
--- a/parent/src/pictures.ts
+++ b/parent/src/pictures.ts
@@ -43,10 +43,12 @@
     const moved = (): boolean => img.dataset.picture !== key; // it is of something else by now
     if (moved()) return;
-    if (!src) { img.dataset.state = problem; return; }
+    /** data-again keeps the words up while a failed picture is tried again. */
+    const failed = (): void => { img.dataset.state = 'failed'; img.dataset.again = ''; };
+    if (!src) { if (problem === 'failed') failed(); else { delete img.dataset.again; img.dataset.state = problem; } return; }
     // It has arrived, but only the browser can say whether it is a picture. A load that is given up on fires neither.
-    img.onload = () => { if (!moved()) img.dataset.state = 'shown'; };
+    img.onload = () => { if (!moved()) { delete img.dataset.again; img.dataset.state = 'shown'; } };
     img.onerror = () => {
       if (kept.get(key) === asked) { kept.delete(key); URL.revokeObjectURL(src); } // so that trying again asks home again
-      if (!moved()) img.dataset.state = 'failed';
+      if (!moved()) failed();
     };
     img.src = src;
--- a/parent/src/strips.ts
+++ b/parent/src/strips.ts
@@ -99,4 +99,18 @@
 }
 
+/**
+ * Minutes at each site in front, most first, counted as the strips count them: a minute with something else in front is
+ * left out. It never says homework or fun, which a site cannot tell.
+ */
+export function mostSeen(day: DayView): { site: string; minutes: number }[] {
+  const sites = new Map<string, number>();
+  for (const m of day.laptops.flatMap((l) => l.minutes)) {
+    const front = inFrontOf(m) ? undefined : seenIn(m).find((w) => w.source.front);
+    const site = front && siteOf(front.page.url);
+    if (site) sites.set(site, (sites.get(site) ?? 0) + 1);
+  }
+  return [...sites].map(([site, minutes]) => ({ site, minutes })).sort((a, b) => b.minutes - a.minutes);
+}
+
 export function latestMinute(day: DayView): MinuteStop | null {
   const minutes = day.laptops.flatMap(stopsOf).filter((s) => s.kind === 'minute');
--- a/parent/src/style.css
+++ b/parent/src/style.css
@@ -61,4 +61,10 @@
 .latest time { display: block; font-size: .875rem; font-weight: 600; }
 .latest small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
+.answer { font-size: .8125rem; color: var(--soft); margin: 0 4px 8px; }
+.answer time { color: var(--ink); font-weight: 600; }
+.most-title { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); font-size: .8125rem; color: var(--soft); }
+.most { display: grid; grid-template-columns: 1fr auto; gap: 2px 4px; font-size: .75rem; }
+.most dt { overflow-wrap: anywhere; }
+.most dd { margin: 0; text-align: right; font-variant-numeric: tabular-nums; }
 .none { color: var(--soft); font-size: .875rem; padding: 16px 0; }
 
@@ -68,5 +74,5 @@
 .shot:has([data-state=shown]) { background: none; }
 .shot em { display: none; position: absolute; inset: 0; place-content: center; text-align: center; padding: 4px; font-size: .75rem; line-height: 1.25; font-style: normal; font-weight: 500; color: var(--ink); }
-.shot img[data-state=gone] + em, .shot img[data-state=failed] + em { display: grid; }
+.shot img[data-state=gone] + em, .shot img[data-state=failed] + em, .shot img[data-again] + em { display: grid; }
 
 /* One day */
--- a/parent/src/times.ts
+++ b/parent/src/times.ts
@@ -27,10 +27,13 @@
 }
 
-/** "just now", "12 min ago", "at 14:05" or "Yesterday at 14:05". now is the server's: a phone's clock may be wrong. */
-export function sayWhen(instant: string, now: number, timeZone: string): string {
-  const age = now - Date.parse(instant);
-  if (age < 150_000) return 'just now';
-  if (age < 3_600_000) return Math.floor(age / 60_000) + ' min ago';
-  const [then, today] = [localDate(instant, timeZone), localDate(new Date(now).toISOString(), timeZone)];
-  return (then === today ? '' : sayDay(then, today) + ' ') + 'at ' + clock(instant, timeZone);
+/** "Tue 22 Dec". */
+export const shortDate = (date: string): string =>
+  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(noon(date)).replace(',', '');
+/**
+ * "16:06", or "Sat 19 Dec, 20:15" if it was on another day than `heading`, the date at the top of the page. Never "just
+ * now" or "yesterday": those go false by themselves on a page that has stopped, and in a picture of one.
+ */
+export function stamp(instant: string, heading: string, timeZone: string): string {
+  const date = localDate(instant, timeZone);
+  return (date === heading ? '' : shortDate(date) + ', ') + clock(instant, timeZone);
 }
--- a/server/src/day-view.ts
+++ b/server/src/day-view.ts
@@ -21,5 +21,6 @@
   const shown = { from: Math.max(bounds.from, keptSince(core) + 1), to: bounds.to };
   const laptops = (shown.from < shown.to ? laptopsOf(core, childId) : []) // A day past keeping has nothing, not a backwards gap.
-    .map((laptop) => ({ laptop, minutes: minutesIn(core, laptop, shown), gaps: gapsIn(core, laptop, shown) }))
+    .map((laptop) => ({ laptop, ...minutesIn(core, laptop, shown), gaps: gapsIn(core, laptop, shown) }))
+    .map(({ laptop, minutes, damaged, gaps: known }) => ({ laptop, minutes, gaps: [...known, ...damaged] }))
     .map(({ laptop, minutes, gaps }) => ({
       deviceId: laptop.id, name: laptop.name, minutes, inUse: laptop.removed_at === null && date === today,
@@ -32,8 +33,17 @@
 }
 
-function minutesIn(core: Core, laptop: LaptopRow, { from, to }: Span): Minute[] {
-  return all<{ id: string; sealed: Uint8Array }>(core.db,
-    'SELECT id, sealed FROM minutes WHERE child_id = ? AND laptop_id = ? AND at >= ? AND at < ? ORDER BY at, id', laptop.child_id, laptop.id, from, to)
-    .map(({ id, sealed }) => ({ ...JSON.parse(core.seal.open(sealed, aboutMinute(laptop.id, id)).toString()) as Omit<Minute, 'id'>, id }));
+/** A minute that cannot be read is a gap of ours. It must not take the rest of the day with it. */
+function minutesIn(core: Core, laptop: LaptopRow, { from, to }: Span): { minutes: Minute[]; damaged: Stretch[] } {
+  const minutes: Minute[] = [];
+  const damaged: Stretch[] = [];
+  for (const { id, at, sealed } of all<{ id: string; at: number; sealed: Uint8Array }>(core.db,
+    'SELECT id, at, sealed FROM minutes WHERE child_id = ? AND laptop_id = ? AND at >= ? AND at < ? ORDER BY at, id', laptop.child_id, laptop.id, from, to)) {
+    try { minutes.push({ ...JSON.parse(core.seal.open(sealed, aboutMinute(laptop.id, id)).toString()) as Omit<Minute, 'id'>, id }); }
+    catch {
+      console.error('One stored minute could not be read'); // nothing of the child's in the log
+      damaged.push({ from: at, to: at + minuteMs, reason: 'failed' });
+    }
+  }
+  return { minutes, damaged };
 }
 
--- a/parent/test/browser.ts
+++ b/parent/test/browser.ts
@@ -112,6 +112,6 @@
     assert.ok(box && box.y + box.height < phone.height, child + ' is not on the first screen');
   }
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
-  await page.getByRole('region', { name: 'Rowan now' }).getByText('Last heard from 36 min ago').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from 16:42').waitFor();
+  await page.getByRole('region', { name: 'Rowan now' }).getByText('Last heard from 16:06').waitFor();
   await page.getByText('0.0.9, not the newest (0.1.0)').waitFor();
   await page.getByText('3 minutes of pictures').waitFor();
@@ -401,14 +401,14 @@
 await check('days before and after', {}, async (page) => {
   await button(page, 'Day before').click();
-  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
+  await page.getByRole('heading', { name: 'Mon 21 Dec' }).waitFor();
   await day(page, 'Rowan').getByText('No pictures on this day.').waitFor();
   await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
   await audit(page);
   await button(page, 'Day before').click();
-  await page.getByRole('heading', { name: 'Saturday 19 December' }).waitFor();
+  await page.getByRole('heading', { name: 'Sat 19 Dec' }).waitFor();
   assert.ok(await button(page, 'Day before').isDisabled());
   await button(page, 'Day after').click();
   await button(page, 'Day after').click();
-  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
+  await page.getByRole('heading', { name: 'Tue 22 Dec' }).waitFor();
 });
 await check('more strips when asked', {}, async (page) => {
@@ -573,5 +573,5 @@
   home.down = true;
   await button(page, 'Day before').click();
-  await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
+  await page.getByText(/Cannot reach home. This is how things were on Tue 22 Dec, 16:42/).waitFor();
   await page.getByRole('region', { name: 'Juniper now' }).getByText('Lava castle').waitFor();
   await page.evaluate(() => { scrollTo(0, 0); });
@@ -580,5 +580,5 @@
   home.down = false;
   await button(page, 'Try again').click();
-  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
+  await page.getByRole('heading', { name: 'Mon 21 Dec' }).waitFor();
   assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
 });
@@ -590,8 +590,8 @@
   await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 3 * 3_600_000; document.dispatchEvent(new Event('visibilitychange')); });
   assert.equal(await page.getByText('just now').count(), 0);
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from at 16:42').waitFor();
-  await page.getByText('Checking. This is how things were at 16:42.').waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from 16:42').waitFor();
+  await page.getByText('Checking. This is how things were on Tue 22 Dec, 16:42.').waitFor();
   await audit(page);
-  await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor({ timeout: 25_000 });
+  await page.getByText(/Cannot reach home. This is how things were on Tue 22 Dec, 16:42/).waitFor({ timeout: 25_000 });
   assert.equal(await film.evaluate((f) => f.scrollLeft), 200, 'the strip lost its place');
 });
@@ -614,11 +614,11 @@
   const { mend } = hang(home);
   await page.clock.runFor(60_000 + 21_000); // the next refresh, and its limit
-  await page.getByText(/Cannot reach home. This is how things were at 16:42/).waitFor();
+  await page.getByText(/Cannot reach home. This is how things were on Tue 22 Dec, 16:42/).waitFor();
   await page.clock.runFor(180_000);
-  await page.getByRole('region', { name: 'Juniper now' }).getByText(/Last heard from [45] min ago/).waitFor();
+  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from 16:42').waitFor();
   mend();
   await page.clock.runFor(40_000); // just past the next refresh. Any further and its limit runs out before a real answer can come
   await page.getByText(/Cannot reach home/).waitFor({ state: 'hidden' });
-  await page.getByRole('region', { name: 'Juniper now' }).getByText('Last heard from just now').waitFor();
+  await page.getByText('Home answered Tue 22 Dec, 16:42').waitFor();
   assert.equal(await film.evaluate((f) => f.scrollLeft), 200, 'the strip lost its place');
 });
@@ -676,5 +676,5 @@
 await check('awake with no new picture gets no remark: a help site looks the same', { before: (home) => { home.overview.children[1]!.laptops[0]!.lastHeardAt = now; } }, async (page) => {
   const card = await page.getByRole('region', { name: 'Rowan now' }).innerText();
-  assert.deepEqual(card.split('\n').map((l) => l.trim()).filter(Boolean), ['Rowan', 'Last heard from', 'just now', 'Taken 15:45', 'Kart Cup', 'streamgames.example']);
+  assert.deepEqual(card.split('\n').map((l) => l.trim()).filter(Boolean), ['Rowan', 'Last heard from', '16:42', 'Taken 15:45', 'Kart Cup', 'streamgames.example', 'Minutes in front', 'streamgames.example', '46', 'timestables.example', '23', 'videos.example', '21', '1 more site', '7']);
 });
 /** The server answers for one child's day, and not for the other's. */
@@ -729,5 +729,5 @@
   await audit(page);
   await button(page, 'Day before').click();
-  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
+  await page.getByRole('heading', { name: 'Mon 21 Dec' }).waitFor();
   await day(page, 'Juniper').getByText('Pictures not loaded yet').waitFor();
   assert.equal(await day(page, 'Juniper').locator('.strip').count(), 0, "today's strips are under Yesterday");
@@ -738,6 +738,7 @@
   await dayFails(page, 'rowan');
   await reload(page);
-  await page.getByText(/Cannot reach home/).waitFor();
+  await page.getByText('Pictures could not be read.').nth(1).waitFor();
   assert.equal(await page.getByText('Pictures not loaded yet').count(), 2);
+  assert.equal(await page.getByText(/Cannot reach home/).count(), 0, 'home did answer');
 });
 await check('signed out between two days', already, async (page) => {
@@ -751,6 +752,6 @@
 }, async (page, home) => {
   const juniper = page.getByRole('region', { name: 'Juniper now' });
-  await juniper.getByText('just now').waitFor();
-  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
+  await juniper.getByText('Last heard from 21:00').waitFor();
+  await page.getByRole('heading', { name: 'Tue 22 Dec' }).waitFor();
   await button(page, /^16:41, Lava castle/).click(); // left open for the night
   await viewer(page).getByText('Today').waitFor();
@@ -764,11 +765,11 @@
   });
   assert.deepEqual(words.match(/.*(\btoday\b|just now).*/gi), null); // even before home fails to answer
-  await page.getByText('Cannot reach home. This is how things were at 21:00 (Yesterday).').waitFor();
+  await page.getByText('Cannot reach home. This is how things were on Tue 22 Dec, 21:00.').waitFor();
   await viewer(page).getByText('Yesterday').waitFor();
   await button(page, 'Close').click();
-  await page.getByRole('heading', { name: 'Yesterday' }).waitFor();
-  await juniper.getByText('Last heard from Yesterday at 21:00').waitFor();
-  await juniper.getByText('16:41 (Yesterday)').waitFor();
-  await page.getByRole('button', { name: "Juniper's latest picture, 16:41 (Yesterday)" }).waitFor();
+  await page.getByRole('heading', { name: 'Tue 22 Dec' }).waitFor();
+  await juniper.getByText('Last heard from 21:00').waitFor();
+  await juniper.getByText('Taken 16:41').waitFor();
+  await page.getByRole('button', { name: "Juniper's latest picture, 16:41" }).waitFor();
   assert.deepEqual((await page.locator('body').innerText()).match(/.*(\btoday\b|just now).*/gi), null);
   await page.evaluate(() => { scrollTo(0, 0); });
@@ -778,5 +779,5 @@
   home.down = false;
   await button(page, 'Day after').click();
-  await page.getByRole('heading', { name: 'Today', exact: true }).waitFor();
+  await page.getByRole('heading', { name: 'Tue 22 Dec' }).waitFor();
   assert.equal(await page.getByText(/Cannot reach home/).count(), 0);
 });
@@ -787,9 +788,9 @@
 };
 await check('the phone slept past midnight on a day with no pictures', { before: bare, expect: /502/ }, async (page, home) => {
-  await page.getByText('No pictures yet today').first().waitFor();
+  await page.getByText('No pictures had arrived by 16:42').first().waitFor();
   home.down = true;
   await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 15 * 3_600_000; document.dispatchEvent(new Event('visibilitychange')); });
-  await page.getByText('Cannot reach home. This is how things were at 16:42 (Yesterday).').waitFor();
-  assert.equal(await page.getByText('Pictures not loaded yet').count(), 2);
+  await page.getByText('Cannot reach home. This is how things were on Tue 22 Dec, 16:42.').waitFor();
+  assert.equal(await page.getByText('No pictures had arrived by 16:42').count(), 2);
   assert.equal(await page.getByText('No pictures on this day.').count(), 2);
   assert.equal(await page.getByText(/yet today/).count(), 0);
@@ -835,5 +836,5 @@
     await page.route(days, (route) => route.fulfill({ status: 502 }));
     await page.reload();
-    await page.getByRole('alert').waitFor();
+    await page.getByRole('alert').first().waitFor(); // on the parent's page, now one for each child
     const under = page.locator(child ? '.told a' : '.laptops button').first();
     await under.focus();
--- a/parent/test/pages.test.ts
+++ b/parent/test/pages.test.ts
@@ -5,5 +5,5 @@
 import { home as drawHome } from '../src/parent-page.ts';
 import { rowsOf, siteOf, stopsOf, latestMinute, picturesIn, type Row } from '../src/strips.ts';
-import { clock, duration, sayDay, sayWhen } from '../src/times.ts';
+import { clock, duration, sayDay, shortDate, stamp } from '../src/times.ts';
 import { desktop, minuteView } from '../src/viewer.ts';
 import { gapWords, notice } from '../src/words.ts';
@@ -120,5 +120,5 @@
     const [child] = overview.children;
     const children = [{ ...child!, laptops: [{ ...child!.laptops[0]!, version: running }] }];
-    const { text } = drawHome({ overview: { ...overview, newestVersion, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() });
+    const { text } = drawHome({ overview: { ...overview, newestVersion, children }, fetched: Date.now(), apart: 0, date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() });
     return /<dt>Version<\/dt><dd>(.*?)<\/dd>/.exec(text)?.[1];
   };
@@ -152,6 +152,6 @@
   expect(clock('2027-06-07T23:02:00Z', timeZone)).toBe('00:02');
   // A computer on London time gets those right with the zone ignored. No machine can be in both of these.
-  const now = Date.parse('2026-12-22T16:42:00Z');
-  expect(['Pacific/Auckland', 'America/Los_Angeles'].map((zone) => sayWhen('2026-12-22T09:05:00Z', now, zone))).toEqual(['Yesterday at 22:05', 'at 01:05']);
+  expect(['Pacific/Auckland', 'America/Los_Angeles'].map((zone) => stamp('2026-12-22T09:05:00Z', '2026-12-22', zone))).toEqual(['22:05', '01:05']);
+  expect(stamp('2026-12-22T09:05:00Z', '2026-12-23', 'Pacific/Auckland')).toBe('Tue 22 Dec, 22:05');
   expect([sayDay(today, today), sayDay('2026-12-21', today), sayDay('2026-12-19', today)]).toEqual(['Today', 'Yesterday', 'Saturday 19 December']);
   expect([1, 60, 90, 485].map((m) => duration(m * 60_000))).toEqual(['1 min', '1 h', '1 h 30 min', '8 h 5 min']);
@@ -163,8 +163,8 @@
   expect(read('../../INSTALL.md').split('\n')).toContain('## ' + title);
 });
-test('how long since a laptop was heard from', () => {
-  const now = Date.parse('2026-12-22T16:42:00Z');
-  const said = ['2026-12-22T16:41:00Z', '2026-12-22T16:43:00Z', '2026-12-22T16:30:00Z', '2026-12-22T09:05:00Z', '2026-12-21T20:15:00Z', '2026-12-18T20:15:00Z'].map((t) => sayWhen(t, now, timeZone));
-  expect(said).toEqual(['just now', 'just now', '12 min ago', 'at 09:05', 'Yesterday at 20:15', 'Friday 18 December at 20:15']);
+test('a time is never an age, and any day but the one at the top is named', () => {
+  const said = ['2026-12-22T16:41:00Z', '2026-12-22T09:05:00Z', '2026-12-21T20:15:00Z', '2026-12-18T20:15:00Z'].map((t) => stamp(t, today, timeZone));
+  expect(said).toEqual(['16:41', '09:05', 'Mon 21 Dec, 20:15', 'Fri 18 Dec, 20:15']);
+  expect(shortDate('2027-06-07')).toBe('Mon 7 Jun');
 });
 test("a laptop's version is measured against its own child's, not the newest that any child has", () => {
@@ -172,5 +172,5 @@
   const said = (newest: string, ...own: (string | null | undefined)[]) => {
     const children = overview.children.map((c, i) => ({ ...c, newestVersion: own[i] }));
-    const { text } = drawHome({ overview: { ...overview, newestVersion: newest, children }, fetched: Date.now(), date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() });
+    const { text } = drawHome({ overview: { ...overview, newestVersion: newest, children }, fetched: Date.now(), apart: 0, date: null, days: new Map(), todays: new Map(), showAll: new Set(), lost: false, checking: false, moving: false, unread: new Set() });
     return [...text.matchAll(/<dt>Version<\/dt><dd>([^<]*)</g)].map((m) => m[1]);
   };
--- a/parent/test/with-server.ts
+++ b/parent/test/with-server.ts
@@ -73,5 +73,5 @@
   await page.getByRole('button', { name: 'Done' }).click();
   await page.getByRole('region', { name: 'Juniper now' }).getByText('Types of volcano').waitFor();
-  await page.getByText('Last heard from just now').first().waitFor();
+  await page.getByText('Last heard from').first().waitFor();
   await page.getByText('Not pictured').first().waitFor();
   console.log('ok    joined a laptop with the code on the page, and its pictures arrived');
--- /dev/null
+++ b/server/test/resilience.test.ts
@@ -0,0 +1,38 @@
+import { DatabaseSync } from 'node:sqlite';
+import { join } from 'node:path';
+import { expect, test } from 'vitest';
+import { openDatabase, run } from '../src/db.ts';
+import { beat, minute, minuteAt, setUp, start } from './helpers.ts';
+
+test('one damaged minute takes one minute, not the day', async () => {
+  const { dataDir, laptop, parent, clock, onInternalError } = await setUp();
+  const { call } = await laptop();
+  for (let i = 0; i < 5; i += 1) await call('sendMinute', minuteAt(start + i * minute));
+  clock.now = start + 5 * minute;
+  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
+  run(db, 'UPDATE minutes SET sealed = zeroblob(length(sealed)) WHERE at = ?', start + 2 * minute);
+  db.close();
+  const answer = await (await parent()).call('day', { childId: 'juniper', localDate: null }).catch((e: Error) => e);
+  console.log('DAMAGED MINUTE:', answer instanceof Error ? 'whole day refused: ' + answer.message : answer.laptops[0]!.minutes.length + ' of 5 minutes, gaps ' + JSON.stringify(answer.laptops[0]!.gaps));
+  onInternalError.mockClear();
+  expect(answer).not.toBeInstanceOf(Error);
+  if (answer instanceof Error) return;
+  expect(answer.laptops[0]!.minutes).toHaveLength(4);
+  expect(answer.laptops[0]!.gaps).toEqual([{ from: new Date(start + 2 * minute).toISOString(), to: new Date(start + 3 * minute).toISOString(), reason: 'failed' }]);
+});
+
+test('when home cannot write, it can still say how the laptops are', async () => {
+  const { dataDir, laptop, parent, onInternalError } = await setUp();
+  const { call } = await laptop();
+  await call('heartbeat', beat());
+  const signedIn = await parent();
+  const db = new DatabaseSync(join(dataDir, 'leftajar.sqlite'));
+  db.exec("CREATE TRIGGER full BEFORE INSERT ON record BEGIN SELECT RAISE(FAIL, 'database or disk is full'); END");
+  db.close();
+  const day = await signedIn.call('day', { childId: 'juniper', localDate: null }).then(() => 'answered', (e: Error) => 'refused: ' + e.message);
+  const list = await signedIn.call('overview', {}).then((o) => 'answered, heard from ' + o.children[0]!.laptops[0]!.lastHeardAt, (e: Error) => 'refused: ' + e.message);
+  console.log('NO ROOM TO WRITE: day', day, '; overview', list);
+  onInternalError.mockClear();
+  expect(day).toMatch(/^refused/); // written down first: a decision already made
+  expect(list).toMatch(/^answered/);
+});
```

## 10. The script that breaks things

`parent/test/faults.ts`. It reads only what is on screen, so it runs on any version. Another screen that uses `role="alert"` and regions named "Juniper now" can be tried with it unchanged.

```ts
// What can a parent read on the first screen when something has failed? Same script, any build.
import { chromium, type Page } from 'playwright';
import { buildPages } from '../scripts/build.ts';
import { now, pretendHousehold, today, minutes, type Pretend } from './household.ts';
import { serve } from './serve.ts';

const which = process.argv[2]!;
const only = process.argv[3];
const screen = { width: 390, height: 664 }; // a phone 844 high, less the browser's own bars
const pages = await buildPages();
const browser = await chromium.launch();
const never = (): Promise<never> => new Promise(() => undefined);
let wrong = 0;

/** Every word that can be seen without scrolling. */
const words = (page: Page): Promise<string[]> => page.evaluate(() => {
  const out: string[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = n.nodeValue!.trim();
    if (!text || n.parentElement!.closest('script, style, noscript')) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.left < innerWidth && getComputedStyle(n.parentElement!).display !== 'none') out.push(text);
  }
  return out;
});
/** Words that go false by themselves as time passes. */
const relative = (seen: string[]): string[] => seen.filter((t) => /just now|min ago|pictures yet today|^Today$|^Yesterday$|Yesterday at/i.test(t));
const alarms = (page: Page): Promise<number> => page.locator('[role=alert]:visible').count();
const card = (page: Page, name: string) => page.getByRole('region', { name: name + ' now' });
const opened = (page: Page, name: string): Promise<boolean> => card(page, name).locator('img[data-state=shown]').count().then((n) => n > 0);

type Say = (good: boolean, what: string) => void;
async function fault(name: string, work: (page: Page, home: Pretend, say: Say, start: () => Promise<void>, origin: string) => Promise<void>, before: (home: Pretend) => void = () => undefined): Promise<void> {
  if (only && !name.includes(only)) return;
  const home = pretendHousehold();
  home.signedIn = true;
  before(home);
  const { origin, close } = await serve(pages, home.fetch);
  const context = await browser.newContext({ viewport: screen, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB' });
  await context.addCookies([{ name: 'session', value: 'practice', url: origin }]);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.clock.install({ time: now });
  const say: Say = (good, what) => { if (!good) wrong += 1; console.log(`${which}  ${good ? 'ok  ' : 'BAD '} ${name}: ${what}`); };
  const start = async (): Promise<void> => { await page.goto(origin); await page.getByRole('navigation', { name: 'Day' }).waitFor(); await page.waitForTimeout(400); };
  try { await work(page, home, say, start, origin); } catch (e) { say(false, 'could not finish: ' + (e as Error).message.split('\n')[0]); }
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await context.close(); close();
}
/** Runs the page's own clock on, a second at a time, until an alarm shows. */
async function secondsToAlarm(page: Page, most: number): Promise<number | null> {
  for (let s = 0; s <= most; s += 1) { if (await alarms(page) > 0) return s; await page.clock.runFor(1000); await page.waitForTimeout(15); }
  return null;
}
const wake = (page: Page): Promise<void> => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });

await fault('0 all is ordinary', async (page, _, say, start) => {
  await start();
  const seen = await words(page);
  await page.screenshot({ path: `${import.meta.dirname}/../shots/look-${which}.png` });
  const bold = seen.join(' ').split(/\s+/).length;
  say(await alarms(page) === 0, `${bold} words without scrolling: ${seen.join(' | ')}`);
  const bottom = await page.evaluate(() => Math.round(Math.max(...[...document.querySelectorAll('.card')].map((c) => c.getBoundingClientRect().bottom))));
  say(bottom <= screen.height, `both cards end at ${bottom} of ${screen.height}`);
  const all = (await Promise.all(['docs.google.com', 'volcanofacts.example', 'videos.example', 'blockgames.example', 'streamgames.example', 'timestables.example'].map(async (s) => [s, seen.some((t) => t.includes(s))] as const)));
  say(all.every(([, y]) => y), 'sites used today that can be seen without scrolling: ' + all.filter(([, y]) => y).length + ' of ' + all.length);
});
await fault('1 the page stops dead and is read three hours later', async (page, _, say, start) => {
  await start();
  const bad = relative(await words(page));
  say(bad.length === 0, bad.length + ' statements are now false: ' + JSON.stringify(bad));
});
await fault('2 home hangs while the page is open', async (page, _, say, start) => {
  await start();
  await page.route('**/api/**', never);
  const s = await secondsToAlarm(page, 185);
  say(s !== null, s === null ? 'no alarm in three minutes' : `alarm after ${s} s`);
});
await fault('3 home hangs and the page is woken', async (page, _, say, start) => {
  await start();
  await page.route('**/api/**', never);
  await page.clock.runFor(3000);
  await wake(page);
  const s = await secondsToAlarm(page, 185);
  say(s !== null, s === null ? 'no alarm in three minutes' : `alarm after ${s} s`);
});
await fault('4 the days hang, the list does not', async (page, home, say, start) => {
  await start();
  await page.route('**/api/day', never);
  home.overview.serverTime = '2026-12-22T17:42:20Z';
  home.overview.children[1]!.laptops[0]!.picturesFailing = true;
  await page.clock.runFor(61_000); await page.waitForTimeout(300);
  for (let i = 0; i < 25; i += 1) { await page.clock.runFor(1000); await page.waitForTimeout(10); }
  const seen = (await words(page)).join(' | ');
  say(/Pictures are not working/.test(seen), 'home said that Rowan\'s pictures are failing. On show: ' + /Pictures are not working/.test(seen));
  say(!/Cannot reach home/.test(seen), 'home answered. The page says it cannot be reached: ' + /Cannot reach home/.test(seen));
});
const rowanFails = async (page: Page): Promise<void> => { await page.route('**/api/day', async (route) => { if (route.request().postData()!.includes('rowan')) await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }); else await route.continue(); }); };
await fault('5 one child cannot be read, from the start', async (page, _, say, start, origin) => {
  await rowanFails(page);
  await page.goto(origin); await page.waitForTimeout(1200);
  say(await opened(page, 'Juniper'), 'the other child\'s picture is there: ' + await opened(page, 'Juniper'));
  const seen = (await words(page)).join(' | ');
  say(!/Cannot reach home/.test(seen), 'home did answer. The page says it cannot be reached: ' + /Cannot reach home/.test(seen));
  say(!/No pictures/i.test((await card(page, 'Rowan').innerText())), 'the unread child\'s card says: ' + (await card(page, 'Rowan').innerText()).replace(/\s*\n\s*/g, ' | '));
});
await fault('6 one child cannot be read any more', async (page, home, say, start) => {
  await start();
  await rowanFails(page);
  home.overview.serverTime = '2026-12-22T16:43:20Z';
  home.days.juniper![today]![0]!.minutes.push(...minutes('16:42', 1, ['race']));
  await page.clock.runFor(61_000); await page.waitForTimeout(500);
  say(/Kart Cup/.test(await card(page, 'Juniper').innerText()), 'the other child\'s newest picture arrived: ' + /Kart Cup/.test(await card(page, 'Juniper').innerText()));
  say(await opened(page, 'Rowan'), 'their last good picture is kept: ' + await opened(page, 'Rowan'));
});
await fault('7 the latest picture never comes', async (page, _, say, start) => {
  await page.route('**/picture/**/full', never); await page.route('**/api/picture/**', never);
  await start();
  for (let i = 0; i < 65; i += 1) { await page.clock.runFor(1000); await page.waitForTimeout(5); }
  const said = await card(page, 'Juniper').getByText('This picture could not be opened').isVisible();
  say(said, 'after a minute the empty box says why: ' + said);
});
await fault('8 the script never starts', async (page, _, say, __, origin) => {
  await page.route(origin + '/', async (route) => { const r = await route.fetch(); await route.fulfill({ response: r, body: (await r.text()).replace(/<script type="module">[\s\S]*<\/script>/, '<script type="module">throw 1</script>') }); });
  await page.goto(origin); await page.waitForTimeout(300);
  const seen = await words(page);
  say(seen.length > 0, 'on show: ' + JSON.stringify(seen));
});
await fault('9 home\'s clock is an hour slow', async (page, home, say, start) => {
  home.overview.serverTime = '2026-12-22T15:42:20Z';
  await start();
  const seen = (await words(page)).join(' | ');
  say(/apart/.test(seen), 'the page says the clocks differ: ' + /apart/.test(seen));
});
await fault('10 next morning, home out of reach', async (page, home, say, start) => {
  await start();
  home.down = true;
  // The phone slept: its clock moved, its timers and performance.now() did not.
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 15 * 3_600_000; });
  await wake(page); await page.waitForTimeout(600);
  // It is now the next day, so "Yesterday at" is true once the page has been drawn again.
  const bad = relative(await words(page)).filter((t) => !/yesterday/i.test(t));
  say(bad.length === 0, bad.length + ' statements are false: ' + JSON.stringify(bad));
});
await fault('11 home goes and comes back', async (page, home, say, start) => {
  await start();
  const film = page.locator('.film').first();
  await film.evaluate((f) => { f.scrollLeft = 200; });
  home.down = true;
  await page.clock.runFor(61_000); await page.waitForTimeout(300);
  const alarmed = await alarms(page) > 0;
  home.down = false;
  await page.clock.runFor(61_000); await page.waitForTimeout(400);
  say(alarmed && await alarms(page) === 0, 'the alarm came and went');
  const at = await film.evaluate((f) => f.scrollLeft);
  say(at === 200, 'the strip was at 200 and is now at ' + at);
});
await fault('12 on, with an old picture: a help site looks like this', async (page, _, say, start) => {
  await start();
  const said = (await card(page, 'Rowan').innerText()).replace(/\s*\n\s*/g, ' | ');
  say(!/alarm|stopped|no new|not pictured|old|since/i.test(said), 'the card makes no remark: ' + said);
}, (home) => { home.overview.children[1]!.laptops[0]!.lastHeardAt = now; });
await fault('13 past midnight, home answers but no day can be read: nothing of yesterday is left undated', async (page, home, say, start) => {
  await start();
  home.overview.serverTime = '2026-12-23T07:42:20Z';
  await page.route('**/api/day', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
  await page.evaluate(() => { const real = Date.now.bind(Date); Date.now = () => real() + 15 * 3_600_000; }); // the phone's clock as well
  await page.clock.runFor(61_000); await page.waitForTimeout(500);
  const said = (await card(page, 'Juniper').innerText()).replace(/\s*\n\s*/g, ' | ');
  const undated = /Lava castle/.test(said) && !/Tue 22 Dec, 16:41|16:41 \(Yesterday\)/.test(said);
  say(!undated, 'the card says: ' + said);
});
await fault('14 home answers, but never gives a picture', async (page, _, say, start) => {
  await start();
  let alarmed = 0;
  for (let i = 0; i < 180; i += 1) { await page.clock.runFor(1000); await page.waitForTimeout(15); if (await page.getByText('Cannot reach home').count() > 0) alarmed += 1; }
  say(alarmed === 0, 'seconds of a false "Cannot reach home" in three minutes: ' + alarmed);
}, (home) => { const answer = home.fetch; home.fetch = (request) => (request.url.includes('/api/picture/') ? never() : answer(request)); });
await fault('15 home answers, but refuses every day, as with no room to write', async (page, home, say, start) => {
  await start();
  await page.route('**/api/day', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
  home.overview.serverTime = '2026-12-22T16:43:20Z';
  home.overview.children[1]!.laptops[0]!.picturesFailing = true;
  await page.clock.runFor(61_000); await page.waitForTimeout(500);
  const seen = (await words(page)).join(' | ');
  say(/Pictures are not working/.test(seen), 'home said that Rowan\'s pictures are failing. On show: ' + /Pictures are not working/.test(seen));
  say(!/Cannot reach home/.test(seen), 'home answered. The page says it cannot be reached: ' + /Cannot reach home/.test(seen));
});
await browser.close();
console.log(`${which}: ${wrong} BAD`);
```
