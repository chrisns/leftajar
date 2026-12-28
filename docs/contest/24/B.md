# Growing up: from close oversight to none

23 December 2026. Children are made up: Juniper and Rowan.

**PROVEN** = a test was run here, with the project's pretend Chrome or the real server code. **READ** = seen in our code, not run. **DOCUMENTED** = a vendor or official page says so. **GUESS** = judgement. Code means `leftajar/` (0.1) unless said. Nothing was tried on a real Chromebook.

## In short

1. Two dates for each child, chosen by the parents years ahead. **Pictures stop** on 1 September before Year 9. **Leftajar comes off** by 31 August before Year 11.
2. **The laptop holds the first date itself.** On the day nobody has to remember, and no server or network is needed.
3. Home may bring the day nearer at any time. It can move it later only by joining the laptop again, which the child sees.
4. **Today no date exists, and no server setting or command stops pictures.** A laptop that the server has forgotten goes on taking them (PROVEN, existing test `keeps pictures when the server forgets it`). Taking a child out of `household.json` does the same (READ, `identifyLaptop`). A date on the fridge depends on an Admin console click years from now.
5. The cost is about 90 lines of code and 150 of tests, one line for each child, and no money. The patch is at the end. It does not cover time limits or some wording.

## 1. The steps

All stages and ages are a suggestion (GUESS). No study gives a right age. Nothing moves a child on by itself except the picture date a parent typed.

| Stage | When | Pictures | Who looks | Copied messages (0.3) | Time and sites (0.2) | What makes it happen |
|---|---|---|---|---|---|---|
| 1 Close | Up to the end of Year 5 | One a minute, kept 7 days | Either parent | Off | Parents set them | Today's settings |
| 2 Practise | Year 6 | The same | Either parent, and the child sees who | Only for a named worry | Child plans their own fun time | Parents. "Who looked" is not built (`redteam/13.md`, Fix 4) |
| 3 Together | Years 7 and 8 | The same | Once a week, together | Off | More open sites, a short shut list | A promise between people |
| 4 No pictures | From 1 September before Year 9 | **None** | Nobody | None | Bedtime and a loose fun limit | **The laptop** |
| 5 Nothing | By 31 August before Year 11 | None | Nobody | None | **None** | A parent removes the Google row |
| 6 Theirs | Leaving school | None | Nobody | None | None | Own account. Old accounts never deleted |

- Change nothing else in the first half term of a new school. Loosen one thing at a time, bedtime last.
- Never tie a step to marks or behaviour. Getting round a limit is a reason to talk, not to go back.
- Keep 7 days (decided). No thinning on the way down: a picture a minute stays until it stops.
- **Why before Year 11:** every child is still 15. Parents' exemption from the controlling or coercive behaviour offence covers children under 16 only (DOCUMENTED, [s76(3)](https://www.legislation.gov.uk/ukpga/2015/9/section/76), read 23 December 2026). This is not legal advice, and says nothing about whether watching before 16 is right.
- **Family Link on an old account,** if a child has one, is a separate matter. A child needs a parent's approval to stop supervision until 18, and at 13 the settings stay unless they act (DOCUMENTED, [Google](https://support.google.com/families/answer/7106787?hl=en-GB), read 23 December 2026). A promise to offer, if the parents agree: "When you ask at 16, we say yes."
- **Phones** are outside these dates. Leftajar does not picture them.

## 2. Dates

Year 9 pupils are 13 to 14 (DOCUMENTED, [national curriculum](https://www.gov.uk/national-curriculum), read 23 December 2026). A parent picks the row.

| Year now (2026 to 2027) | Pictures stop (type this) | Leftajar off by (calendar) |
|---|---|---|
| Reception | 1 September 2035 | 31 August 2037 |
| 1 | 1 September 2034 | 31 August 2036 |
| 2 | 1 September 2033 | 31 August 2035 |
| 3 | 1 September 2032 | 31 August 2034 |
| 4 | 1 September 2031 | 31 August 2033 |
| 5 | 1 September 2030 | 31 August 2032 |
| 6 | 1 September 2029 | 31 August 2031 |

In `household.json`, for each child: `"picturesStop": "2036-09-01"`. Pictures stop at midnight UTC that day (1 am in summer).

Type it **the day you tell the child**, not the year it falls due. Every laptop then has years to hear it.

## 3. The promises

| Promise, as said to the child | Kept by | Can still break if |
|---|---|---|
| "Pictures stop on 1 September 2036. Open My pictures and it tells you the date." | The laptop, then the server | Whoever runs the server or Google Admin changes the code. No code binds its owner |
| "We will not move it later behind your back." | The date itself moves later only with a fresh join | As above. Also a home clock that reads behind can restart pictures (section 8) |
| "If we ever need to look again, you will be there when we join it, we will say why, and it ends within four weeks." | The join screen is needed | **Four weeks is our word only.** The code does not cap it |
| "A sign shows whenever pictures are on." | Built already. The [ICO standard](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/) asks online services for an obvious sign (DOCUMENTED, read 23 December 2026) | |
| "Each picture goes after 7 days." | The server's clean-up, and the laptop's own for unsent ones | **The server is switched off:** its pictures then stay on disk (READ, `clean-up.ts`). So leave it running eight days past the date, and check the last week is empty |
| "Help sites are never pictured." | Built already | |
| "Nothing gets stricter by itself." | The date only ever stops pictures | |

If "Keep this" is built (`design-v3.md`), a kept picture has its own review date, which can fall after the stop. Tell the child.

## 4. Exact behaviour

1. The server sends `picturesEnd` with each join and each minute's check-in: a time, or null.
2. The laptop keeps the **earliest** it has been sent. Null, or no field (old server), removes nothing.
3. Once a minute, before any picture: if the laptop's corrected clock has reached the date, it is **over**, and stays over. No picture, no gap, no restart loop.
4. When over, it still checks in, sends what was waiting from before, and takes updates. The sign shows pictures off, and My pictures says "Pictures are off, as promised."
5. Only a server answer can clear "over": its time must be before the date, and not more than ten minutes older than any it gave before. This repairs a laptop clock that ran ahead.
6. **Joining again** replaces the date with the server's. Joining is refused until the server has forgotten the laptop (`remove-laptop`), so the child's laptop says "Home has forgotten this laptop" first.
7. The server takes any minute from after the date and **keeps nothing of it**. It answers as normal, so an old laptop does not hold the picture and retry.

## 5. When things fail

Pictures carrying on after the promised day is the failure that matters. "Today" assumes the parents meant to stop but the Google row is still there.

| What goes wrong | Today | With the patch | Evidence with the patch |
|---|---|---|---|
| The parents forget | Pictures go on | Stop | PROVEN, first test |
| Server off or gone on the day, worker killed every minute | On | Stop | PROVEN, first test |
| Laptop away from home | On | Stop, if it heard the date once | PROVEN, first test |
| `remove-laptop`, or child taken out of the file | On | Stop | PROVEN for a forgotten laptop. READ that leaving the file does the same |
| Clock put back after the day, server away | | Stay off | PROVEN |
| Server restored, rolled back, or date edited later | | Date kept | PROVEN, three cases |
| Server's clock goes back over ten minutes, once the laptop has heard home say the day has come | | Stay off | PROVEN, the all-runs test |
| Laptop joined after the day | On | No picture at all | PROVEN |
| Extension rolled back to an old version | On | **Pictures are still taken**; the server keeps none | PROVEN for the server, READ for the laptop |
| Google row removed, then added back | Fresh install | Not joined. Needs a code, and the past date then applies | DOCUMENTED and READ, below |
| Parents differ and one types a later date | | Earlier date stays on each laptop that heard it | PROVEN |

"All-runs test": once true time has confirmed the day, every run of up to four more events (any laptop clock; any server answer that is after the day, or from a clock that went back). Over 300,000 runs, none turns pictures on.

**Removing the row is still the real end.** Chrome uninstalls an extension taken off the forced list (DOCUMENTED, [Chromium policy text](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml)), and its local storage is cleared when it is removed (DOCUMENTED, [Chrome storage](https://developer.chrome.com/docs/extensions/reference/api/storage)). Both read 23 December 2026. Unsent pictures go too (`redteam/22.md`, read from source there). That policy text is for the force list; `INSTALL.md` uses `ExtensionSettings` with `force_installed`, for which the removal is as `redteam/22.md` reports, not seen by us. It is the last row of the Chromebook test below. Until then the laptop still checks in once a minute, so "off" means no pictures, not no contact. If 0.2's limits are not wanted after stage 4, remove the row that week.

## 6. Going back, and leaving

**Going back (a named worry, never after 15):** tell the child why. Set a date at most four weeks ahead. `remove-laptop`. Join again with them. If the row was already removed, add it back first. Do not build a separate "go back" feature.

**Leftajar off (stage 5):** follow `future/retire-the-product/PLAN.md`, "Steps on the day". Keep the managed account for their documents, and say: "This account still belongs to the family. We can reset it. We will not open it without telling you."

## 7. How to prove it

On a clone of `leftajar/` with the patch:

```
npx vitest run extension/test/ending.test.ts server/test/ending.test.ts extension/test/worker.test.ts --maxWorkers=1
node scripts/typecheck.mjs contract extension server
```

Results, 23 December 2026, Node on a desktop computer:

- The three files above plus `setup`, `minutes` and `update` tests: **6 files, 124 tests passed**.
- Typecheck of `contract`, `extension` and `server`: **all ok**.
- With the one line in `worker.ts` that calls `passed(...)` removed, **3 of the 11 laptop tests fail** (server dead, clock ran ahead, laptop forgotten).
- With `Math.min` removed from `ending.ts`, so that home's latest date wins, **2 of the 11 fail** (date edited later, all-runs).
- Not tested: the date line added to My pictures, the changed words on the setup page, and the tab icon. They are typechecked only.

**Still to prove, on a real Chromebook with a pretend child** (about an hour over two days, GUESS):

| Do | Pass |
|---|---|
| Set the date to tomorrow. Open My pictures | It names the date |
| Turn the server off before midnight, look after 1 am | My pictures says off. No new picture waiting |
| Restart, then set the clock back by hand, if Chrome allows | Still off |
| Start the server | What waited from before arrives. Nothing from after |
| Remove the row, then add it back | It asks for a code. No picture before one is typed |

## 8. What it costs and what it gives up

- **It overturns two earlier rulings:** no self-destruct timer, and no software that decides when to end. Parents still decide; the laptop only keeps their decision. It never loosens or tightens anything else. If the parents prefer the old ruling, use the two calendars and the Admin row, and accept the "Today" column.
- **A laptop that has not reached the server since the date was typed does not know it.**
- **A laptop clock set forward while offline stops pictures early,** until the server answers. Those minutes are lost, with no gap note. A child could use this. Whether a child can set the clock on a managed Chromebook is not known (GUESS).
- **A home clock that reads behind can restart pictures,** if the laptop stopped by its own clock and has never heard home say the day has come. The laptop cannot tell a slow home from its own clock running fast, and believes home. A laptop started offline with a slow clock also goes on until home answers (READ, `ending.ts`).
- **A server clock far in the future ends pictures for good** on laptops that hear it. Joining again repairs it.
- **A typo matters.** A past year stops pictures at once. A late one is caught only by reading the date on My pictures. An earlier correction arrives by itself; a later one means joining each laptop again.
- **The second date is not enforced.** It rests on a parent. So do time limits: with the server gone, 0.2's last limits stay on (reported in `retire-the-product/PLAN.md`). Before 0.2 reaches a real child, gate limits on the laptop with the same test. Not built.
- **Wording is unfinished.** The child's own page still says "takes a picture once a minute" after the date, and the parent page shows blanks, not "Pictures are off". Both must change before the first date falls.
- **Release order:** server first, then the household line. An older server refuses to start with the line in (READ, `household.ts`). Remove it before rolling back; laptops keep the date.
- **The patch is against 0.1.** The 0.2 code is a separate folder and needs the same change joined in.
- **Parents stop seeing as some risks rise.** Sexual blackmail reports fall mostly on boys of 14 to 17 (reported 22 December from the Internet Watch Foundation, not reopened). Teach, before Year 9: you are not in trouble, stop replying, do not pay, use Report Remove.

## Questions for the parents

1. Which school year is each child in?
2. Do you agree that the pictures end, and on these dates?
3. May the laptop keep the date itself, or must a person always press the button?

## Appendix: the patch

Against `leftajar/`. Save the block to a file, copy that folder to somewhere **outside any git repository** (inside one, `git apply` can skip files without saying), and run `git apply -p1` in the copy.

```diff
diff --git a/contract/src/laptop.ts b/contract/src/laptop.ts
--- a/contract/src/laptop.ts
+++ b/contract/src/laptop.ts
@@ -25,4 +25,6 @@ export const PairReply = z.object({
   serverTime: Instant.optional(),
   timeZone: ShortText.optional(),
+  /** The first moment with no pictures for this child. Missing from an older server, which is not the same as null. */
+  picturesEnd: Instant.nullable().optional(),
 });
 export type PairReply = z.infer<typeof PairReply>;
@@ -147,4 +149,5 @@ export const HeartbeatReply = z.object({
   /** The household's, so that the child's page has the right times when the server cannot be reached. */
   timeZone: ShortText.optional(),
+  picturesEnd: Instant.nullable().optional(),
 });
 export type HeartbeatReply = z.infer<typeof HeartbeatReply>;
diff --git a/extension/src/day.ts b/extension/src/day.ts
--- a/extension/src/day.ts
+++ b/extension/src/day.ts
@@ -2,4 +2,6 @@ import { createClient, fetchPicture, localDate, type Call, type DayView, type Mi
 import { startChildPage } from '@leftajar/parent';
 import { connection } from './address.ts';
+import { el } from './dom.ts';
+import { longDay } from './ending.ts';
 import { DatabaseShelf } from './shelf-database.ts';
 import { ourFetch } from './small.ts';
@@ -15,4 +17,6 @@ async function start(): Promise<void> {
   const client = createClient(link);
   const call: Call = (name, input) => client(name, input, AbortSignal.timeout(20_000));
+  const { end, over } = saved.ending;
+  if (end !== null) document.getElementById('app')!.before(el('p', over ? 'Pictures are off, as promised.' : `Pictures stop for good on ${longDay(end)}.`, 'card'));
   /** Pictures still on this laptop, by id. */
   const here = new Map<string, { full: string; small: string | null }>();
diff --git b/extension/src/ending.ts b/extension/src/ending.ts
new file mode 100644
--- /dev/null
+++ b/extension/src/ending.ts
@@ -0,0 +1,28 @@
+/**
+ * The promised last day of pictures. Home says when, years ahead, and the laptop holds it, so that nothing has to work on
+ * the day. The only thing that moves it later is joining again, which the child sees.
+ */
+export type Ending = {
+  /** The first moment with no pictures. null: none promised. */
+  end: number | null;
+  over: boolean;
+  /** The latest time home has ever given. */
+  homeSeen: number;
+};
+export const none: Ending = { end: null, over: false, homeSeen: 0 };
+/** How far back home's clock may step and still be believed. */
+const slack = 600_000;
+/** The day as the child reads it. */
+export const longDay = (ms: number): string => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
+
+/** Home has answered. told is undefined from a home too old to say, and null from one with no date. Neither removes one. */
+export function heard(was: Ending, homeTime: number, told: number | null | undefined): Ending {
+  const end = told == null ? was.end : Math.min(told, was.end ?? told);
+  // Home overrules a laptop clock that ran ahead, unless home's own clock has gone back.
+  const fresh = homeTime >= was.homeSeen - slack;
+  const over = end !== null && (homeTime >= end || (was.over && !fresh));
+  return { end, over, homeSeen: Math.max(was.homeSeen, homeTime) };
+}
+/** Once a minute, with the best time we have. Once over, only heard() can undo it. */
+export const passed = (was: Ending, now: number): Ending =>
+  was.over || was.end === null || now < was.end ? was : { ...was, over: true };
diff --git a/extension/src/send.ts b/extension/src/send.ts
--- a/extension/src/send.ts
+++ b/extension/src/send.ts
@@ -1,4 +1,5 @@
 import { ApiError, createClient, routes, type Call, type Gap } from '@leftajar/contract';
 import { connection } from './address.ts';
+import { heard } from './ending.ts';
 import type { Shelf } from './shelf.ts';
 import { within } from './small.ts';
@@ -55,4 +56,5 @@ export async function heartbeat(link: Link): Promise<string | null> {
     if (Math.abs(offset - d.clockOffsetMs) > 2000) d.clockOffsetMs = Math.round(offset);
     d.keptDays = reply.keptDays;
+    d.ending = heard(d.ending, Date.parse(reply.serverTime), reply.picturesEnd == null ? reply.picturesEnd : Date.parse(reply.picturesEnd));
     if (reply.timeZone) d.timeZone = reply.timeZone;
   });
diff --git a/extension/src/setup.ts b/extension/src/setup.ts
--- a/extension/src/setup.ts
+++ b/extension/src/setup.ts
@@ -18,5 +18,5 @@ async function show(): Promise<void> {
   } else {
     const forgotten = saved.joined ? [
-      el('p', 'Home has forgotten this laptop. It is not your fault. It still takes pictures. Please get a grown-up.', 'card'),
+      el('p', 'Home has forgotten this laptop. It is not your fault. ' + (saved.ending.over ? 'Pictures are off, as promised.' : 'It still takes pictures. Please get a grown-up.'), 'card'),
       button('My pictures and Childline', () => { location.href = 'day.html'; }),
       el('p', `For a grown-up: the server no longer knows this laptop. Join it again with a new code for ${saved.joined.childName}. Pictures not yet sent are then kept. A code for another child deletes them.`)] : [];
diff --git a/extension/src/sign.ts b/extension/src/sign.ts
--- a/extension/src/sign.ts
+++ b/extension/src/sign.ts
@@ -1,2 +1,3 @@
+import { longDay } from './ending.ts';
 import { lookAt } from './page.ts';
 import { failing } from './send.ts';
@@ -8,8 +9,11 @@ const icon = (name: 'on' | 'off'): Record<string, string> => ({ 16: `/icons/${na
 export const signs = {
   on: 'Pictures are on. Click to see them.',
+  over: 'Pictures are off, as promised. Click to see what is left.',
   off: 'No pictures of this page.',
   bad: 'Leftajar has a problem. Pictures may still be taken. It is not your fault. You can tell a grown-up.',
   new: 'Leftajar is not set up yet. A grown-up can click here.',
   forgotten: 'Pictures are on, but home has forgotten this laptop. A grown-up can click here.',
+  /** The child can check the promise any day. */
+  until: (end: number): string => `Pictures are on until ${longDay(end)}. Click to see them.`,
 } as const;
 
@@ -17,8 +21,9 @@ export const signs = {
 export async function showState(state: State): Promise<void> {
   const { data } = state;
-  const title = !data.joined ? signs.new : failing(state) ? signs.bad : data.refused ? signs.forgotten : signs.on;
+  const until = data.ending.end === null ? signs.on : signs.until(data.ending.end);
+  const title = !data.joined ? signs.new : data.ending.over ? signs.over : failing(state) ? signs.bad : data.refused ? signs.forgotten : until;
   try {
     await within(Promise.all([
-      chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on ? '' : '!' }),
+      chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === until || title === signs.over ? '' : '!' }),
       chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }),
     ]), 2000);
@@ -26,9 +31,9 @@ export async function showState(state: State): Promise<void> {
 }
 /** If we cannot tell, it says pictures are on. */
-export async function showTab(tabId: number, now: number, ours: readonly string[]): Promise<void> {
+export async function showTab(tabId: number, now: number, ours: readonly string[], over = false): Promise<void> {
   try {
     const tab = await chrome.tabs.get(tabId);
     if (!tab.active) return;
-    const off = (await lookAt(tab, now, ours)).verdict.may === 'no';
+    const off = over || (await lookAt(tab, now, ours)).verdict.may === 'no';
     await draw(tabId, off);
   } catch { /* The tab has gone. */ }
diff --git a/extension/src/state.ts b/extension/src/state.ts
--- a/extension/src/state.ts
+++ b/extension/src/state.ts
@@ -1,4 +1,5 @@
 import { Gap, Id } from '@leftajar/contract';
 import * as z from 'zod';
+import { none } from './ending.ts';
 import type { Span } from './gaps.ts';
 import { newId, within, words } from './small.ts';
@@ -26,4 +27,6 @@ const Saved = z.object({
   /** The household's, for the child's own page when the server cannot be reached. */
   timeZone: z.string().nullable().catch(null),
+  /** The promised last day. See ending.ts. */
+  ending: z.object({ end: Millis.nullable(), over: z.boolean(), homeSeen: Millis }).catch(none),
   /** When the last minute began, by this laptop's clock. */
   lastMinute: Millis.nullable().catch(null),
diff --git a/extension/src/worker.ts b/extension/src/worker.ts
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -1,4 +1,5 @@
 import { ApiError, createClient, PairingCode, tidyCode, type GapReason } from '@leftajar/contract';
 import { managedSettings, tidyOrigin } from './address.ts';
+import { heard, none, passed } from './ending.ts';
 import { addGap, explain, shelveGaps, signOfLife } from './gaps.ts';
 import type { JoinMessage, JoinReply } from './messages.ts';
@@ -124,5 +125,11 @@ export function startWorker(deps: Deps): { settled: () => Promise<void>; stop: (
     await checkClock(worker);
     await dropOld(worker);
-    if (picturing && Math.abs(deps.now() - picturing.at) < stuckMs) {
+    await state.change((d) => { d.ending = passed(d.ending, deps.now() + d.clockOffsetMs); });
+    if (state.data.ending.over) {
+      // No picture and no gap. Home is still spoken to: what waits goes, updates arrive, and home can correct a wrong clock.
+      silent = 0;
+      await remember({ minute: null });
+      await state.change((d) => { Object.assign(d, { failedInARow: 0, blindMinutes: 0 }); });
+    } else if (picturing && Math.abs(deps.now() - picturing.at) < stuckMs) {
       // The alarm can also follow close on the minute taken at joining, and then nothing was missed.
       if (deps.now() - picturing.at >= tooSoonMs) {
@@ -267,4 +274,9 @@ export function startWorker(deps: Deps): { settled: () => Promise<void>; stop: (
       if (reply.serverTime) d.clockOffsetMs = Math.abs(offset) > 2000 ? Math.round(offset) : 0;
       if (!samePlace) Object.assign(d, { lastMinute: null, openGap: null, gapsToShelve: [] });
+      // Joining is done with the child there, so it is the one thing that may set a later day. An older home says nothing.
+      const kept = old?.childId === reply.childId ? d.ending : none;
+      const fresh = reply.picturesEnd === undefined ? kept : none;
+      const home = reply.serverTime ? Date.parse(reply.serverTime) : 0;
+      d.ending = heard(fresh, home, reply.picturesEnd == null ? reply.picturesEnd : Date.parse(reply.picturesEnd));
     });
     if (!samePlace) await remember({ minute: null });
@@ -307,6 +319,6 @@ export function startWorker(deps: Deps): { settled: () => Promise<void>; stop: (
   chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => { if (frameId === 0) pageChanged(tabId, deps.now()); });
   chrome.tabs.onRemoved.addListener(tabGone);
-  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
-  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
+  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), state.data.ending.over)); });
+  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), state.data.ending.over)); });
   chrome.runtime.onMessage.addListener((message: JoinMessage, sender, reply: (answer: JoinReply) => void) => {
     // Only our own pages. A page on the web has no way in, and no script of ours in a web page sends anything.
diff --git b/extension/test/ending.test.ts b/extension/test/ending.test.ts
new file mode 100644
--- /dev/null
+++ b/extension/test/ending.test.ts
@@ -0,0 +1,121 @@
+import { expect, it } from 'vitest';
+import { heard, none, passed, type Ending } from '../src/ending.ts';
+import { signs } from '../src/sign.ts';
+import { homework, Laptop } from './laptop.ts';
+
+/** Ten minutes after the laptop's clock starts. A made-up child, a short promise. */
+const end = Date.parse('2026-12-08T17:10:00Z');
+const iso = (ms: number): string => new Date(ms).toISOString();
+
+async function promised(at = end): Promise<Laptop> {
+  const l = new Laptop();
+  l.server.picturesEnd = iso(at);
+  await l.joined();
+  l.chrome.open(homework);
+  return l;
+}
+const taken = (l: Laptop): number => l.chrome.captures.length;
+/** Pictures taken while this much time passes. */
+async function during(l: Laptop, minutes: number, how: { kill?: boolean } = {}): Promise<number> {
+  const before = taken(l);
+  await l.pass(minutes, how);
+  return taken(l) - before;
+}
+
+it('stops on the day with home dead, the worker killed every minute, and queued pictures kept', async () => {
+  const l = await promised();
+  expect([l.chrome.title, l.chrome.badge]).toEqual(['Pictures are on until 8 December 2026. Click to see them.', '']);
+  l.online = false;
+  expect(await during(l, 20, { kill: true })).toBeGreaterThan(5);
+  expect(await during(l, 30, { kill: true })).toBe(0);
+  expect([l.chrome.title, l.chrome.badge]).toEqual([signs.over, '']);
+  expect(l.shelf.minutes.size).toBeGreaterThan(5);
+  expect(l.chrome.reloads).toBe(0);
+  l.online = true;
+  await l.pass(5);
+  expect(l.shelf.minutes.size).toBe(0);
+  expect(Math.max(...l.server.minutes.map((m) => Date.parse(m.at)))).toBeLessThan(end);
+  expect([...l.server.gaps.values()].filter((g) => Date.parse(g.from) >= end)).toEqual([]);
+});
+
+it('does not start again when the clock is put back after the day, with home away', async () => {
+  const l = await promised();
+  await l.pass(20);
+  l.online = false;
+  l.wrongBy = -86_400_000;
+  expect(await during(l, 10)).toBe(0);
+});
+
+it('lets home overrule a laptop clock that ran ahead', async () => {
+  const l = await promised(end + 86_400_000);
+  await l.pass(2);
+  l.online = false;
+  l.wrongBy = 2 * 86_400_000;
+  l.chrome.alarm!.scheduledTime = l.now();
+  await l.ring();
+  expect(l.saved.ending.over).toBe(true);
+  l.online = true;
+  await l.pass(2);
+  expect(await during(l, 3)).toBeGreaterThan(0);
+});
+
+it.each([['restored with no date', null], ['rolled back and too old to say', undefined], ['edited to a later day', iso(end + 365 * 86_400_000)]])(
+  'keeps the day when home is %s', async (_, told) => {
+    const l = await promised();
+    await l.pass(2);
+    l.server.picturesEnd = told;
+    await l.pass(20);
+    expect(await during(l, 5)).toBe(0);
+  });
+
+it('takes an earlier day from home at once', async () => {
+  const l = await promised(end + 365 * 86_400_000);
+  await l.pass(2);
+  l.server.picturesEnd = iso(end);
+  await l.pass(20);
+  expect(await during(l, 5)).toBe(0);
+});
+
+it('stops on the day even when home has forgotten the laptop', async () => {
+  const l = await promised();
+  await l.pass(2);
+  l.server.places[0]!.token = 'gone';
+  await l.pass(20);
+  expect(await during(l, 5)).toBe(0);
+});
+
+it('takes no picture at all on a laptop joined after the day', async () => {
+  const l = await promised(Date.parse('2026-12-01T00:00:00Z'));
+  await l.pass(10);
+  expect(taken(l)).toBe(0);
+});
+
+it('starts again only by joining again, with a later day', async () => {
+  const l = await promised();
+  await l.pass(20);
+  l.server.picturesEnd = iso(end + 28 * 86_400_000);
+  l.server.places[0]!.token = 'gone';
+  l.server.codes.set('NEWC2345', 'juniper');
+  expect(await during(l, 3)).toBe(0);
+  expect(await l.chrome.join({ code: 'NEWC2345' })).toEqual({ ok: true });
+  await l.worker.settled();
+  expect(await during(l, 3)).toBeGreaterThan(0);
+});
+
+it('never turns pictures back on once true time has confirmed the day, in any run of six events', () => {
+  const T = 100 * 86_400_000;
+  type E = (e: Ending) => Ending;
+  const events: E[] = [
+    ...[T - 1, T + 1, 0, T + 10 * 86_400_000].map((now): E => (e) => passed(e, now)), // any laptop clock, right or wrong
+    // Home after the day: any answer, and a clock that is right or has gone back.
+    ...[T + 1, T + 3 * 86_400_000, 0, T - 11 * 60_000].flatMap((t) => [T, T + 9e12, T - 5, null, undefined].map((told): E => (e) => heard(e, t, told))),
+  ];
+  let runs = 0;
+  const walk = (e: Ending, left: number): void => {
+    runs += 1;
+    expect.soft(e.over).toBe(true);
+    if (left > 0 && e.over) for (const event of events) walk(event(e), left - 1);
+  };
+  walk(heard(heard(none, T - 10, T), T, T), 4);
+  expect(runs).toBeGreaterThan(300_000);
+});
diff --git a/extension/test/server.ts b/extension/test/server.ts
--- a/extension/test/server.ts
+++ b/extension/test/server.ts
@@ -7,4 +7,6 @@ export class TestServer {
   newestVersion: string | null = null;
   keptDays = 7;
+  /** undefined is a server too old to say. */
+  picturesEnd: string | null | undefined;
   codes = new Map([['ABCD2345', 'juniper'], ['WXYZ6789', 'rowan']]);
   /** Each place: a laptop belonging to one child. */
@@ -46,9 +48,9 @@ export class TestServer {
         if (!place) { place = { installId: input.installId, childId, deviceId: 'laptop-' + (this.places.length + 1), token: '' }; this.places.push(place); }
         place.token = crypto.randomUUID() + crypto.randomUUID();
-        return { deviceId: place.deviceId, token: place.token, childName: childId === 'juniper' ? 'Juniper' : 'Rowan', childId, keptDays: this.keptDays, serverTime: new Date(this.now()).toISOString(), timeZone: 'Europe/London' };
+        return { deviceId: place.deviceId, token: place.token, childName: childId === 'juniper' ? 'Juniper' : 'Rowan', childId, picturesEnd: this.picturesEnd, keptDays: this.keptDays, serverTime: new Date(this.now()).toISOString(), timeZone: 'Europe/London' };
       },
       heartbeat: async (input) => {
         this.heartbeats.push(input);
-        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: 'Europe/London' };
+        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: 'Europe/London', picturesEnd: this.picturesEnd };
       },
       sendMinute: async (input, { caller }) => {
diff --git a/server/src/core.ts b/server/src/core.ts
--- a/server/src/core.ts
+++ b/server/src/core.ts
@@ -18,4 +18,10 @@ export const iso = (milliseconds: number): string => new Date(milliseconds).toIS
 export const keptSince = (core: Core): number => core.now() - core.household.keptDays * dayMs;
 
+/** The first moment with no pictures for this child, or null. */
+export function picturesEnd(core: Core, childId: string): number | null {
+  const day = core.household.children.find((c) => c.childId === childId)?.picturesStop;
+  return day === undefined ? null : Date.parse(day + 'T00:00:00Z');
+}
+
 export type Did = 'signed-in' | 'made-code' | 'joined-laptop' | 'removed-laptop' | 'forgot-pictures' | 'opened-day' | 'opened-full' | 'opened-small';
 /** 'server' is somebody at the server itself, whose name we cannot know. */
diff --git a/server/src/handlers.ts b/server/src/handlers.ts
--- a/server/src/handlers.ts
+++ b/server/src/handlers.ts
@@ -1,5 +1,5 @@
 import { statfs } from 'node:fs/promises';
 import { ApiError, type Caller, type Handlers, type PictureSize } from '@leftajar/contract';
-import { iso, keptSince, record, recordLook, type Core } from './core.ts';
+import { iso, keptSince, picturesEnd, record, recordLook, type Core } from './core.ts';
 import { dayView } from './day-view.ts';
 import { get } from './db.ts';
@@ -17,5 +17,6 @@ export function createHandlers(core: Core, newestVersion: (childId: string | nul
     async heartbeat(beat, { caller }) {
       heardFrom(core, caller, beat);
-      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays, timeZone: core.household.timeZone };
+      const end = picturesEnd(core, caller.childId);
+      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays, timeZone: core.household.timeZone, picturesEnd: end === null ? null : iso(end) };
     },
     async sendMinute(minute, { caller, request }) { await saveMinute(core, caller, minute, new URL(request.url).origin); return {}; },
diff --git a/server/src/household.ts b/server/src/household.ts
--- a/server/src/household.ts
+++ b/server/src/household.ts
@@ -15,4 +15,6 @@ export type Household = {
     /** The folder of releases this child's laptops follow, the same one as in their policy. */
     updates: string;
+    /** The promised first day with no pictures, such as 2036-09-01, from midnight UTC. */
+    picturesStop?: string;
   }[];
 };
@@ -39,7 +41,8 @@ export function parseHousehold(value: unknown): Household {
   });
   const children = list(file['children'], 'children').map((item) => {
-    const { childId, name, updates } = object(item, 'Household: a child', ['childId', 'name', 'updates']);
+    const { childId, name, updates, picturesStop } = object(item, 'Household: a child', ['childId', 'name', 'updates'], ['picturesStop']);
     if (typeof updates !== 'string' || !isChannel(updates)) throw new Error('Household: updates must be a folder such as child-1');
-    return { childId: checked(Id, childId, 'a childId'), name: checked(ShortText, name, "a child's name"), updates };
+    if (picturesStop !== undefined && !isDay(picturesStop)) throw new Error('Household: picturesStop must be a day such as 2036-09-01');
+    return { childId: checked(Id, childId, 'a childId'), name: checked(ShortText, name, "a child's name"), updates, ...(picturesStop !== undefined && { picturesStop }) };
   });
   unique(parents.map((p) => p.name.toLowerCase()), 'Two parents share a name');
@@ -48,7 +51,11 @@ export function parseHousehold(value: unknown): Household {
 }
 
-function object(value: unknown, what: string, keys: string[]): Record<string, unknown> {
+/** A real day. 30 February is not one. */
+const isDay = (day: unknown): day is string => typeof day === 'string' && /^20[2-5]\d-\d\d-\d\d$/.test(day)
+  && new Date(Date.parse(day + 'T00:00:00Z') || 0).toISOString().startsWith(day);
+
+function object(value: unknown, what: string, keys: string[], optional: string[] = []): Record<string, unknown> {
   if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${what} is not an object`);
-  const strange = Object.keys(value).filter((key) => !keys.includes(key));
+  const strange = Object.keys(value).filter((key) => !keys.includes(key) && !optional.includes(key));
   const missing = keys.filter((key) => !(key in value));
   if (strange.length > 0 || missing.length > 0) throw new Error(`${what} needs exactly: ${keys.join(', ')}`);
diff --git a/server/src/laptops.ts b/server/src/laptops.ts
--- a/server/src/laptops.ts
+++ b/server/src/laptops.ts
@@ -1,4 +1,4 @@
 import { ApiError, type Input, type Laptop, type LaptopView, type Output } from '@leftajar/contract';
-import { iso, minuteMs, record, type Core, type Who } from './core.ts';
+import { iso, minuteMs, picturesEnd, record, type Core, type Who } from './core.ts';
 import { all, get, run, transaction } from './db.ts';
 import { hash, newCode, newToken } from './secrets.ts';
@@ -63,5 +63,6 @@ function join(core: Core, input: Input<'pair'>): Output<'pair'> | null {
     RETURNING id`, placeOf(input.installId, child.childId), input.installId, child.childId, input.laptopName, hash(token), core.now(), input.version)!;
   record(core, { kind: 'laptop', name: id }, 'joined-laptop', child.childId, null);
-  return { deviceId: id, token, childName: child.name, childId: child.childId, keptDays: household.keptDays, serverTime: iso(core.now()), timeZone: household.timeZone };
+  const end = picturesEnd(core, child.childId);
+  return { deviceId: id, token, childName: child.name, childId: child.childId, keptDays: household.keptDays, serverTime: iso(core.now()), timeZone: household.timeZone, picturesEnd: end === null ? null : iso(end) };
 }
 
diff --git a/server/src/minutes.ts b/server/src/minutes.ts
--- a/server/src/minutes.ts
+++ b/server/src/minutes.ts
@@ -1,4 +1,4 @@
 import { ApiError, describePage, type Gap, type Laptop, type Minute, type MinuteUpload, type PictureUpload } from '@leftajar/contract';
-import { dayMs, iso, keptSince, minuteMs, type Core } from './core.ts';
+import { dayMs, iso, keptSince, minuteMs, picturesEnd, type Core } from './core.ts';
 import { get, run, transaction } from './db.ts';
 import { removePictures, syncNames, writePicture } from './picture-files.ts';
@@ -22,4 +22,6 @@ export async function saveMinute(core: Core, laptop: Laptop, minute: MinuteUploa
   if (at > core.now() + clockSlackMs) throw new ApiError('conflict', 'That minute has not happened yet'); // one of the two clocks is wrong, and will be put right
   if (at <= keptSince(core) || seen(core, laptop, minute.id)) return;
+  // Past the promised day, from a laptop that has not heard of it or is too old to know. Taken, so it goes, and not kept.
+  if (at >= (picturesEnd(core, laptop.childId) ?? Infinity)) return;
 
   // Our own pages may show another child. The laptop leaves them out as well.
diff --git b/server/test/ending.test.ts b/server/test/ending.test.ts
new file mode 100644
--- /dev/null
+++ b/server/test/ending.test.ts
@@ -0,0 +1,23 @@
+import { expect, it } from 'vitest';
+import { parseHousehold } from '../src/index.ts';
+import { beat, household, minute, minuteAt, setUp, start } from './helpers.ts';
+
+const [juniper, rowan] = household.children;
+const promised = { ...household, children: [{ ...juniper!, picturesStop: '2026-12-08' }, rowan!] };
+
+it('tells each child its own day, and keeps nothing from after it, without refusing the laptop', async () => {
+  const s = await setUp({ household: promised });
+  const [a, b] = [await s.laptop('juniper'), await s.laptop('rowan')];
+  expect([a.picturesEnd, b.picturesEnd]).toEqual(['2026-12-08T00:00:00.000Z', null]);
+  expect((await a.call('heartbeat', beat())).picturesEnd).toBe('2026-12-08T00:00:00.000Z');
+  await a.call('sendMinute', minuteAt(start - minute));
+  await b.call('sendMinute', minuteAt(start - minute));
+  const today = async (child: string) => (await (await s.parent()).call('day', { childId: child, localDate: null })).laptops.flatMap((l) => l.minutes).length;
+  expect([await today('juniper'), await today('rowan')]).toEqual([0, 1]);
+});
+
+it('refuses a day that is not one', () => {
+  for (const bad of ['2036-13-01', '2036-02-30', '1 September 2036', 7]) {
+    expect(() => parseHousehold({ ...household, children: [{ ...juniper!, picturesStop: bad }] })).toThrow('picturesStop must be a day');
+  }
+});
```
