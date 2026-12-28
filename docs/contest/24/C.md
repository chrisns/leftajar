# Growing up: from close oversight to none

23 December 2026. Steps, dates and promises. Code paths are from the top of the repository. Marks: **PROVEN** (run or read by me in our code today), **DOCUMENTED** (a source I opened today says so, or a named note here does), **GUESS** (judgement). Web pages were read through a summarising tool, so check wording before relying on it. No child was asked. Not legal or parenting advice.

## In short

- **One date for each child, told to them as soon as the parents agree it:** the pictures stop on the first day of Year 9.
- **Three steps before it,** none of them earned. A child never has to be good to get their privacy.
- **The date is kept by the laptop, not by a parent's memory.** One optional line in the household file. The patch is at the end: 113 added lines of code and 157 of tests, against an earlier copy of 0.1. Build it only once the parents agree the date.
- **Before the date, parents keep** the same pictures, two looks a week and the same limits. From Year 7 they give up one thing: looking without the child, unless there is a named worry.
- **It costs £0.** No new service, no database change, no standing chore.

This keeps the project's earlier rulings on Year 9, 7 days, two looks, "messages off" and one owner for the notice. **It departs from one:** an earlier ruling holds back any pictures off switch until there is a real need for one, and `future/growing-up/PLAN.md` says build nothing now and decide in Year 8. A dated stop is such a switch. I propose it anyway, because a promise the child can see is worth more to them than one made later. To keep to the ruling, write the date on a card and build nothing.

## The steps

School years are England's. The date is **the first 1 September after the day the child turns 13**, which is the first day of Year 9. A parent works it out once and types only the date, so no birthday is stored.

| Stage | Pictures | Who looks | What changes for the child | Parents' job |
|---|---|---|---|---|
| Up to the end of Year 5 | On, 7 days | Either parent, twice a week, once with the child | Hears the date. Sees every picture they see | Agree the date. Read the promises out |
| Year 6 | On, 7 days | The same | Sees **who looked** (names only). Plans their own fun time on paper | Type in the child's plan |
| Years 7 and 8 | On, 7 days | **With the child.** Alone only for a named worry, told the same day | Nothing is looked at behind their back | Teach the three things below in Year 7 |
| Summer before Year 9 | On, 7 days | The same | Practises the two things that stay: asking, and telling | Teach them again. Decide what stays (below) |
| **First day of Year 9** | **Off** | Nobody. The last week goes as its days run out | Privacy | Nothing has to be done that day |
| Year 9 to the 16th birthday | Off | Nobody | Keeps only the limits the parents chose to keep | Loosen them each September |
| **16th birthday: none** | Off | Nobody | No limits, no Leftajar. Documents copied to an account of their own | Remove Leftajar, help copy, delete no old account |
| Going back (before 16 only) | 4 weeks at most | With the child | Told first, with the reason and the end date | See "Going back" |

The three things to teach: you will not be in trouble; stop replying and do not pay; Report Remove can help take a picture down.

**Sooner is always allowed.** Each September ask: "Did a picture change anything we did this year?" If not, or if nobody has looked for a month, bring the date forward. The child may ask for that too, and gets an answer.

**Every child** gets the same rule, so the same school stage, not the same day. Tell them so.

Keeping 7 days (not 8 in Years 7 and 8) is the ruling and the kinder choice. It means the two looks a week stay: with one, a look a day late loses a day.

Copied messages (0.3) are off for every child at every stage until the legal question is answered, as already decided.

**What is left after "none".** Pictures are gone 7 days after the last one. The record of who looked goes after 90 days (`server/src/clean-up.ts`, PROVEN by reading). The server's list of laptops is never cleared by that file, so whoever runs it deletes the database when every child is done. A managed account probably cannot be turned into a personal one, so the way out is a new account and a copy (reported in `future/growing-up/research.md`, not rechecked; try it a term early).

## The promises

Read these to each child. The last column says honestly what holds each one up.

| # | Said to the child | Held up by |
|---|---|---|
| 1 | "The pictures stop on Monday, 1 September 2036." (their own date) | The patch: laptop and server |
| 2 | "If anyone moves that day, your page tells you, and shows the old day." | The patch: the laptop remembers the soonest date it has heard |
| 3 | "The day can always come sooner." | The patch: any earlier date is taken within a minute or so |
| 4 | "You see the same pictures we see." | Today's code: one view for both (`server/src/day-view.ts`) PROVEN by reading |
| 5 | "You will see who has looked." | **Not built.** `swarm/redteam/13.md`, Fix 4. Names only, because the record counts page refreshes (FIX-QUEUE S6) |
| 6 | "Looking something up because you were curious or worried never gets you in trouble." | Parents only |
| 7 | "Ask to change anything. You get an answer, with a reason, within a week." | Parents only |
| 8 | "We never watch in secret. If pictures ever come back, we tell you first and say when they end." | The sign and your page. The four week limit is paper |
| 9 | "Help sites like Childline are never pictured." | Today's code |

The child promises nothing. Do not add the date to the notice: it is full and has one owner. It goes at the top of the child's own page, where the patch puts it.

## Exact behaviour of the date

`household.json`, per child, optional: `"picturesEnd": "2036-09-01"`. Change it and restart the server.

**Run** means a test exercised it. **Read** means it is in the patch and type checks, but no test drew or triggered it.

| Case | What happens | Known by |
|---|---|---|
| No date | As today: the existing tests pass | Run |
| Before the day | Child's page: "Pictures stop on Monday, 1 September 2036." | Words run, page read |
| From 00:00 on the day, household time | The laptop takes no picture and notes no gap. The sign says "Pictures are off, as promised" | Run |
| Same, the sign on each tab | No page is looked at to choose it | Read |
| Away from home | Still stops: the laptop holds the date | Run |
| Pictures taken before the day, not yet sent | Still sent, kept their 7 days | Read |
| The server, as a second guard | Accepts and drops any minute or gap dated on or after the day, so an old extension cannot keep the queue stuck or add pictures | Run |
| Silence after the day | Not shown as "No word" | Run |
| An empty day, after | Reads "Pictures are off, as promised" | Read |
| Clock set years ahead | Does not stop early: the laptop's clock counts only if home was heard within 90 days before the date | Run |
| Home says nothing about a date (older server) | The laptop keeps the one it has | Run |
| A different child joins the laptop | The last child's date is dropped | Run |
| Date moved later | Pictures start again within a minute or so | Run |
| Same, the child's page | Says the day was moved and shows the old one | Words run, page read |
| Date removed | As moved later | Read |

**What it does not do.** After the day the laptop still calls home each minute it is awake, so the parent page still shows "Last heard from": parents can still see when it is in use. A laptop still on the old extension goes on taking pictures and saying they are on; the server drops them. Within the last 90 days a child could set the clock forward offline and skip some pictures until home is next heard. If the clock is set back after the day, to a time before it and less than 7 days ago, the laptop takes pictures and the server keeps them, until home is next heard and the clock is put right. The setup page still reads as before. An open page changes when next opened. A new or wiped laptop forgets the old day. A date typed too early by mistake is remembered on that laptop as "the old day": say so to the child.

## The day itself, and after

The date does the stopping. Then choose, in the summer before:

- **Keep Leftajar** for 0.2 limits, pictures off. The laptop still says when it was last heard from. By reading the frozen 0.2 (`leftajar-next/trial`): comment copying sits inside `takeMinute`, which the patch, once ported there, no longer calls after the day, and limits live apart in `extension/src/enforce/`. Not run.
- **Or take it off** (no code): set up the unit first, then move the account into it (`swarm/redteam/22.md`; Chrome then removes Leftajar and any unsent pictures). Google's own SafeSearch and adult-site filter can be set in that unit (`topics/blocking.md`; not tried, and no guide sets the filter yet), and private windows blocked (`swarm/redteam/22.md`). The limits end.

**Do not use `remove-laptop` as the stop. It does not stop pictures.** The server forgets the laptop, and the laptop goes on taking one a minute and keeping them. PROVEN: test below. The newer state of `leftajar/` has the same path, and its own sign says pictures are on. The same follows from deleting the child from the household file (by reading).

## Going back

- Only for a worry from a short list the parents wrote down while calm, such as threats, a stranger making contact, or signs of self-harm.
- The parents agree. The child is told first, with the reason and the end date.
- Type a new date at most four weeks ahead. **It ends by itself:** that is the same date rule. If Leftajar was taken off, move the account back and join again.
- Never from the child's 16th birthday. Until then, a parent has an exemption from the controlling or coercive behaviour offence; from 16 it goes (England and Wales: Serious Crime Act 2015, section 76(3), [1]). DOCUMENTED. That does not make looking an offence, but it is the right outer line.
- Never because software suggested it, and never in secret. If telling the child could put them in danger, ring the NSPCC or police instead.

## Why these choices

- UN guidance on children online says watching should not be routine or unknown to the child, and should fit their growing abilities (paragraphs 75 and 76, [2]). A picture a minute is routine, so it needs an end. DOCUMENTED for the text (read on a copy), GUESS for the reading.
- The UK privacy regulator asks for an obvious sign whenever a child is watched, at every age [3]. DOCUMENTED. It is written for online services, not homes.
- **No age is proven.** `future/growing-up/research.md` found no study of anything like this. I did not repeat that search. A known date is chosen because it is fairer than "when we think you're ready". GUESS.
- **Why code for something years off?** A date a child can see on their own page is worth more than a sentence said once. Without it, the stop is an admin job someone must remember, maybe a different someone, years later. GUESS. If the parents would rather write it on a card on the wall, do that: it is free, and promises 4, 6, 7 and 9 need no new code.

## What it gives up

- **One serious harm is rising, and seems to fall mostly after the stop.** Under-18 reports of sexual blackmail to Report Remove: 151 in 2024, then 394 confirmed in 2025 and 462 confirmed by the end of June 2026, 441 of those last ones boys ([4], 9 October 2026). DOCUMENTED. That page gives no ages. That most are boys of 14 to 17 is as reported in `future/growing-up/research.md`, not rechecked. Much is likely on phones, which we do not picture (GUESS). Teaching is the answer, and it may not be enough.
- Parents will miss unkindness and trouble at secondary school that pictures would have shown.
- A parent who runs the server can still edit the file. The child sees it, but cannot stop it.
- The patch does **not** apply cleanly to the newer state of `leftajar/`, which was still being changed (checked with `git apply --check`). Add it after that join, by hand.
- **Undo:** remove `picturesEnd` from the file before going back to an older server, which refuses unknown keys and will not start (`household.ts`, PROVEN by reading). A laptop keeps the date it last heard; a rolled back extension ignores it.

## Cost

| Item | Cost |
|---|---|
| Money | £0 |
| Code | 113 lines and 157 of tests, one release, no database step |
| Parents | 30 minutes to agree the date and read the promises. A few minutes each September. At 16, an evening to copy documents (GUESS) |
| Child | Nothing |

## How to prove it

**Done today, in a scratch copy:**

| What | Result |
|---|---|
| `leftajar/` unchanged, plus the small test below: after the server forgets the laptop, ten more minutes | **Ten more pictures taken and kept.** 1 of 1 passed. PROVEN |
| Patched: all `contract`, `extension`, `server` and `parent` tests, 12 of them new | 15 files, **164 of 164 passed**, with `--maxWorkers=1 --testTimeout=60000`. PROVEN |
| Patched: `node scripts/typecheck.mjs` | Every project ok. PROVEN |

At the usual 15 s limit an earlier run on a busy desktop computer had three failures: one was a wrong comma in my own test, and two were in the existing `server/test/access.test.ts` (the one whose message I saw was a timeout). All passed in the run above. I did not run them on the unchanged code. Not run: the browser checks, a build, a real Chromebook.

**Still to do, pretend child, real Chromebook** (none of this has been tried on one):

| Do | Pass | If it fails |
|---|---|---|
| Set the date to tomorrow. Join. Take the laptop off the home network overnight | Next morning: sign says off, no new picture on the laptop or later on the server | Do not promise the date in words that say the laptop keeps it |
| Set the date a day later | Child's page shows the move | Drop promise 2 until fixed |
| Before 0.2 reaches a child: date passed, fun limit on | The limit still counts and covers, and no comment is copied | Take Leftajar off at Year 9 instead |

## Questions for the parents

1. What is each child's date? Do not tell a child before the parents agree.
2. Do the pictures end at all? If not, say that to the child instead of any date.
3. At Year 9: limits kept, or Leftajar off? *Suggested: off, decide in Year 8.*
4. May the child see who looked, from the start? *Suggested: yes.*
5. What are your named worries?

## Sources

All opened 23 December 2026.

1. https://www.legislation.gov.uk/ukpga/2015/9/section/76
2. UN General Comment 25, 2021, on a copy (the UN page refused): https://www.childrens-rights.digital/background/detail/material/1731
3. ICO, children's code, standard 11: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
4. Internet Watch Foundation, 9 October 2026: https://www.iwf.org.uk/news-media/news/record-number-of-uk-under-18s-facing-sextortion-online-as-experts-say-no-time-to-lose-on-nudity-blockers-for-teens-phones/

## The patch

Against an earlier copy of 0.1. Apply from `leftajar/` with `git apply` (checked: it applies, and gives the tree the tests ran on).

```diff
diff --color -ruN -U1 -x node_modules -x dist leftajar/contract/src/laptop.ts p/contract/src/laptop.ts
--- a/contract/src/laptop.ts
+++ b/contract/src/laptop.ts
@@ -2,3 +2,3 @@
 import { Page } from './address.ts';
-import { Count, Id, Instant, ShortText } from './primitives.ts';
+import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
 import { Version } from './version.ts';
@@ -26,2 +26,4 @@
   timeZone: ShortText.optional(),
+  /** The day pictures stop for this child. null: no day. Missing: an older server, which says nothing. */
+  picturesEnd: LocalDate.nullable().optional(),
 });
@@ -146,2 +148,3 @@
   timeZone: ShortText.optional(),
+  picturesEnd: LocalDate.nullable().optional(),
 });
diff --color -ruN -U1 -x node_modules -x dist leftajar/contract/src/views.ts p/contract/src/views.ts
--- a/contract/src/views.ts
+++ b/contract/src/views.ts
@@ -11,2 +11,3 @@
   timeZone: z.string(), keptDays: Count,
+  picturesEnd: LocalDate.nullable().optional(),
   /** Apart, because two laptops can be on at once. Oldest first within each. */
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/src/day.ts p/extension/src/day.ts
--- a/extension/src/day.ts
+++ b/extension/src/day.ts
@@ -1,4 +1,5 @@
 import { createClient, fetchPicture, localDate, type Call, type DayView, type Minute } from '@leftajar/contract';
-import { startChildPage } from '@leftajar/parent';
+import { promiseWords, startChildPage } from '@leftajar/parent';
 import { connection } from './address.ts';
+import { over } from './promise.ts';
 import { DatabaseShelf } from './shelf-database.ts';
@@ -20,3 +21,3 @@
   async function whenAway(wanted: string | null): Promise<DayView | null> {
-    const { keptDays } = saved;
+    const { keptDays, picturesEnd } = saved;
     const shelf = new DatabaseShelf();
@@ -38,7 +39,8 @@
     const gaps = unsent.filter((g) => Date.parse(g.to) > Date.parse(oldest.at) && localDate(g.from, timeZone) === shown).map(({ from, to, reason }) => ({ from, to, reason }));
-    return { childName, localDate: shown, today, days, timeZone, keptDays, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }] };
+    return { childName, localDate: shown, today, days, timeZone, keptDays, picturesEnd, laptops: [{ deviceId, name: 'This laptop', minutes, gaps }] };
   }
 
+  const done = over(saved, Date.now());
   startChildPage({
-    root: document.getElementById('app')!, call, whenAway,
+    root: document.getElementById('app')!, call, whenAway, over: done, banner: promiseWords(saved.picturesEnd, saved.soonestEnd, done),
     loadPicture: async (id, size) => {
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/src/promise.ts p/extension/src/promise.ts
--- a/extension/src/promise.ts
+++ b/extension/src/promise.ts
@@ -0,0 +1,19 @@
+import { localDate } from '@leftajar/contract';
+import type { Saved } from './state.ts';
+
+/** This laptop's own clock may bring the day only if home was heard from in the 90 days before it. */
+const nearMs = 90 * 86_400_000;
+
+/** True from the first minute of the promised day. It needs no network, so it holds away from home. */
+export function over({ picturesEnd, heardOn, timeZone, clockOffsetMs }: Saved, now: number): boolean {
+  if (picturesEnd === null || heardOn === null || timeZone === null) return false;
+  return localDate(new Date(now + clockOffsetMs).toISOString(), timeZone) >= picturesEnd && Date.parse(picturesEnd) - Date.parse(heardOn) <= nearMs;
+}
+
+/** What home says about the day. Saying nothing, as an older server does, changes nothing. */
+export function hear(d: Saved, end: string | null | undefined, serverTime: string): void {
+  d.heardOn = serverTime.slice(0, 10);
+  if (end === undefined) return;
+  d.picturesEnd = end;
+  if (end !== null && (d.soonestEnd === null || end < d.soonestEnd)) d.soonestEnd = end;
+}
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/src/send.ts p/extension/src/send.ts
--- a/extension/src/send.ts
+++ b/extension/src/send.ts
@@ -2,2 +2,3 @@
 import { connection } from './address.ts';
+import { hear } from './promise.ts';
 import type { Shelf } from './shelf.ts';
@@ -46,2 +47,3 @@
   await state.change((d) => {
+    hear(d, reply.picturesEnd, reply.serverTime);
     // Small differences are the network. Following them would make minutes overlap.
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/src/sign.ts p/extension/src/sign.ts
--- a/extension/src/sign.ts
+++ b/extension/src/sign.ts
@@ -1,2 +1,3 @@
 import { lookAt } from './page.ts';
+import { over } from './promise.ts';
 import { failing } from './send.ts';
@@ -11,2 +12,3 @@
   new: 'Leftajar is not set up yet. A grown-up can click here.',
+  done: 'Pictures are off, as promised.',
 } as const;
@@ -14,7 +16,7 @@
 /** For the whole browser. A tab that is never pictured has its own, below. */
-export async function showState(state: State): Promise<void> {
+export async function showState(state: State, now: number): Promise<void> {
   const { data } = state;
-  const title = !data.joined ? signs.new : data.refused || failing(state) ? signs.bad : signs.on;
+  const title = !data.joined ? signs.new : over(data, now) ? signs.done : data.refused || failing(state) ? signs.bad : signs.on;
   await Promise.all([
-    chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on ? '' : '!' }),
+    chrome.action.setTitle({ title }), chrome.action.setBadgeText({ text: title === signs.on || title === signs.done ? '' : '!' }),
     chrome.action.setBadgeBackgroundColor({ color: '#b3261e' }),
@@ -23,3 +25,3 @@
 /** If we cannot tell, it says pictures are on. */
-export async function showTab(tabId: number, now: number, ours: readonly string[]): Promise<void> {
+export async function showTab(tabId: number, now: number, ours: readonly string[], done: boolean): Promise<void> {
   try {
@@ -27,6 +29,7 @@
     if (!tab.active) return;
-    const off = (await lookAt(tab, now, ours)).verdict.may === 'no';
+    // After the promised day no page is looked at, not even to choose a sign.
+    const off = done || (await lookAt(tab, now, ours)).verdict.may === 'no';
     await chrome.action.setIcon({ tabId, path: icon(off ? 'off' : 'on') });
     // An empty title goes back to the one for the whole browser.
-    await chrome.action.setTitle({ tabId, title: off ? signs.off : '' });
+    await chrome.action.setTitle({ tabId, title: off && !done ? signs.off : '' });
   } catch { /* The tab has gone. */ }
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/src/state.ts p/extension/src/state.ts
--- a/extension/src/state.ts
+++ b/extension/src/state.ts
@@ -28,2 +28,8 @@
   timeZone: z.string().nullable().catch(null),
+  /** The day pictures stop, as home last said it. */
+  picturesEnd: z.string().nullable().catch(null),
+  /** The soonest day ever said. Kept here, so the child is told if the day moves away. */
+  soonestEnd: z.string().nullable().catch(null),
+  /** The server's date when last heard. */
+  heardOn: z.string().nullable().catch(null),
   /** When the last minute began, by this laptop's clock. */
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/src/worker.ts p/extension/src/worker.ts
--- a/extension/src/worker.ts
+++ b/extension/src/worker.ts
@@ -6,2 +6,3 @@
 import { pageChanged, tabGone, tabTurned } from './page.ts';
+import { hear, over } from './promise.ts';
 import { heartbeat, sendWaiting, type Link } from './send.ts';
@@ -62,3 +63,3 @@
     await keepTime(state);
-    await showState(state);
+    await showState(state, deps.now());
     return { state, stamp, problem, shelf: deps.shelf, fetch: deps.fetch, now: deps.now, deps };
@@ -100,3 +101,3 @@
     }
-    await showState(state);
+    await showState(state, deps.now());
     try {
@@ -112,3 +113,3 @@
     }
-    await showState(state);
+    await showState(state, deps.now());
     await restartIfQuiet(worker);
@@ -133,2 +134,9 @@
     if (!joined || (last !== null && at >= last && at - last < tooSoonMs)) return;
+    // The promised day: take nothing, note nothing. Older pictures still go home, and the heartbeat still goes.
+    if (over(state.data, at)) {
+      await shelveGaps(worker);
+      await remember({ minute: null });
+      await state.change((d) => { Object.assign(d, { lastMinute: null, openGap: null, failedInARow: 0 }); });
+      return;
+    }
     const { deviceId } = joined;
@@ -204,2 +212,5 @@
       if (reply.serverTime) d.clockOffsetMs = Math.abs(offset) > 2000 ? Math.round(offset) : 0;
+      // Another child's day is not this one's.
+      if (old && old.childId !== reply.childId) Object.assign(d, { picturesEnd: null, soonestEnd: null });
+      hear(d, reply.picturesEnd, reply.serverTime ?? new Date(deps.now()).toISOString());
       if (!samePlace) Object.assign(d, { lastMinute: null, openGap: null, gapsToShelve: [] });
@@ -213,3 +224,3 @@
     } catch (error) { problem('Clearing what was waiting before: ' + words(error)); }
-    await showState(state);
+    await showState(state, deps.now());
     run('First minute', everyMinute);
@@ -245,4 +256,4 @@
   chrome.tabs.onRemoved.addListener(tabGone);
-  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
-  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data))); });
+  chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { tabTurned(windowId); run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), over(state.data, deps.now()))); });
+  chrome.tabs.onUpdated.addListener((tabId, change) => { if (change.status || change.url) run('Sign', ({ state }) => showTab(tabId, deps.now(), ours(state.data), over(state.data, deps.now()))); });
   chrome.runtime.onMessage.addListener((message: JoinMessage, sender, reply: (answer: JoinReply) => void) => {
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/test/promise.test.ts p/extension/test/promise.test.ts
--- a/extension/test/promise.test.ts
+++ b/extension/test/promise.test.ts
@@ -0,0 +1,94 @@
+import { expect, it } from 'vitest';
+import { signs } from '../src/sign.ts';
+import { homework, Laptop } from './laptop.ts';
+
+const hours = 60;
+
+/** 17:00 on 8 December 2026 in London. The day is the 10th. */
+async function promised(end = '2026-12-10'): Promise<Laptop> {
+  const l = new Laptop();
+  l.server.picturesEnd = end;
+  await l.joined();
+  l.chrome.open(homework);
+  return l;
+}
+
+it('takes pictures up to the last minute before the day, then none, and notes no gap', async () => {
+  const l = await promised();
+  await l.sleep(30 * hours + 57); // 9 December, 23:57
+  const before = l.chrome.captures.length;
+  await l.pass(2);
+  expect(l.chrome.captures.length).toBe(before + 2);
+  l.server.gaps.clear();
+  await l.pass(2);
+  const atMidnight = l.chrome.captures.length;
+  await l.pass(10);
+  expect(l.chrome.captures.length).toBe(atMidnight);
+  expect(l.shelf.minutes.size).toBe(0);
+  expect(l.gaps).toEqual([]);
+  expect(l.chrome.title).toBe(signs.done);
+  expect(l.server.heartbeats.length).toBeGreaterThan(10);
+});
+
+it('holds the day away from home', async () => {
+  const l = await promised();
+  l.online = false;
+  await l.sleep(40 * hours);
+  const before = l.chrome.captures.length;
+  await l.pass(10);
+  expect(l.chrome.captures.length).toBe(before);
+});
+
+it('does not let a clock set years ahead stop pictures early', async () => {
+  const l = await promised('2036-09-01');
+  l.online = false;
+  l.wrongBy = 6 * 365 * 86_400_000;
+  l.chrome.alarm!.scheduledTime = l.now();
+  const before = l.chrome.captures.length;
+  await l.pass(3);
+  expect(l.chrome.captures.length).toBeGreaterThanOrEqual(before + 3);
+});
+
+it('keeps the day when an older server says nothing about it', async () => {
+  const l = await promised();
+  l.server.picturesEnd = undefined;
+  await l.pass(2);
+  await l.sleep(40 * hours);
+  const before = l.chrome.captures.length;
+  await l.pass(5);
+  expect(l.chrome.captures.length).toBe(before);
+});
+
+it('starts again if a grown-up moves the day, and remembers the day first said', async () => {
+  const l = await promised();
+  await l.sleep(40 * hours);
+  l.server.picturesEnd = '2027-01-07';
+  await l.pass(1);
+  const before = l.chrome.captures.length;
+  await l.pass(3);
+  expect(l.chrome.captures.length).toBe(before + 3);
+  expect(l.saved.soonestEnd).toBe('2026-12-10');
+  expect(l.chrome.title).toBe(signs.on);
+});
+
+it("does not give one child's day to the next child on the laptop", async () => {
+  const l = await promised();
+  l.server.places = [];
+  await l.pass(1);
+  l.server.picturesEnd = undefined;
+  l.server.codes.set('NEWC2345', 'rowan');
+  expect(await l.chrome.join({ code: 'NEWC2345' })).toEqual({ ok: true });
+  await l.worker.settled();
+  expect(l.saved).toMatchObject({ picturesEnd: null, soonestEnd: null });
+});
+
+it('stops within a minute or so when a grown-up brings the day forward to today', async () => {
+  const l = await promised('2036-09-01');
+  await l.pass(2);
+  l.server.picturesEnd = '2026-12-08';
+  await l.pass(1);
+  const before = l.chrome.captures.length;
+  await l.pass(5);
+  expect(l.chrome.captures.length).toBe(before);
+  expect(l.chrome.title).toBe(signs.done);
+});
diff --color -ruN -U1 -x node_modules -x dist leftajar/extension/test/server.ts p/extension/test/server.ts
--- a/extension/test/server.ts
+++ b/extension/test/server.ts
@@ -8,2 +8,4 @@
   keptDays = 7;
+  /** undefined: an older server, which says nothing about a day. */
+  picturesEnd: string | null | undefined = undefined;
   codes = new Map([['ABCD2345', 'juniper'], ['WXYZ6789', 'rowan']]);
@@ -47,3 +49,3 @@
         place.token = crypto.randomUUID() + crypto.randomUUID();
-        return { deviceId: place.deviceId, token: place.token, childName: childId === 'juniper' ? 'Juniper' : 'Rowan', childId, keptDays: this.keptDays, serverTime: new Date(this.now()).toISOString(), timeZone: 'Europe/London' };
+        return { deviceId: place.deviceId, token: place.token, childName: childId === 'juniper' ? 'Juniper' : 'Rowan', childId, keptDays: this.keptDays, serverTime: new Date(this.now()).toISOString(), timeZone: 'Europe/London', ...(this.picturesEnd === undefined ? {} : { picturesEnd: this.picturesEnd }) };
       },
@@ -51,3 +53,3 @@
         this.heartbeats.push(input);
-        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: 'Europe/London' };
+        return { serverTime: new Date(this.now()).toISOString(), newestVersion: this.newestVersion, keptDays: this.keptDays, timeZone: 'Europe/London', ...(this.picturesEnd === undefined ? {} : { picturesEnd: this.picturesEnd }) };
       },
diff --color -ruN -U1 -x node_modules -x dist leftajar/parent/src/child-page.ts p/parent/src/child-page.ts
--- a/parent/src/child-page.ts
+++ b/parent/src/child-page.ts
@@ -9,2 +9,4 @@
   root: HTMLElement; call: Call; loadPicture: LoadPicture; banner?: string;
+  /** The promised day has come: nothing on the page may still say that pictures are being taken. */
+  over?: boolean;
   /** What there is to show when home does not answer: pictures not sent yet. null means today, as in the contract. */
@@ -14,3 +16,3 @@
 /** The child's own day: the same strips, words and pictures that a parent gets. The extension puts it in its own page. */
-export function startChildPage({ root, call, loadPicture, banner, whenAway }: ChildPage): void {
+export function startChildPage({ root, call, loadPicture, banner, over, whenAway }: ChildPage): void {
   const page = document.createElement('div');
@@ -34,3 +36,3 @@
       <header class="hello"><h1>${day ? `${day.childName}'s pictures` : 'My pictures'}</h1>
-        <p>Your laptop takes a picture each minute while you use it. Your grown-ups can see them. These are the same ones.</p></header>
+        <p>${over ? 'Any older pictures here go when their days are up.' : 'Your laptop takes a picture each minute while you use it. Your grown-ups can see them. These are the same ones.'}</p></header>
       ${problem && html`<p class="alarm" role="alert">${problem} <button data-do="again">Try again</button></p>`}
@@ -39,3 +41,3 @@
       <section class="told"><h2>What this laptop does</h2><ul>
-        ${[...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.'].map((line) => html`<li>${line}</li>`)}</ul>
+        ${(over ? ['No pictures are taken now.'] : [...notice(day?.keptDays ?? null), 'A gap does not mean you did anything wrong.']).map((line) => html`<li>${line}</li>`)}</ul>
         <p>Want to talk to someone else? Call Childline on <b>0800 1111</b>. It is free.</p>
diff --color -ruN -U1 -x node_modules -x dist leftajar/parent/src/day.ts p/parent/src/day.ts
--- a/parent/src/day.ts
+++ b/parent/src/day.ts
@@ -14,3 +14,4 @@
   const some = day.laptops.some((l) => l.minutes.length > 0);
-  return html`${!some && html`<p class="nothing">No pictures ${day.localDate === day.today ? 'yet today' : 'on this day'}.</p>`}
+  const over = Boolean(day.picturesEnd) && day.localDate >= day.picturesEnd!;
+  return html`${!some && html`<p class="nothing">${over ? 'Pictures are off, as promised.' : `No pictures ${day.localDate === day.today ? 'yet today' : 'on this day'}.`}</p>`}
     ${day.laptops.map((laptop) => {
diff --color -ruN -U1 -x node_modules -x dist leftajar/parent/src/index.ts p/parent/src/index.ts
--- a/parent/src/index.ts
+++ b/parent/src/index.ts
@@ -2,2 +2,2 @@
 export { startParentPage, type ParentPage } from './parent-page.ts';
-export { gapWords, notice, type Words } from './words.ts';
+export { gapWords, notice, promiseWords, type Words } from './words.ts';
diff --color -ruN -U1 -x node_modules -x dist leftajar/parent/src/words.ts p/parent/src/words.ts
--- a/parent/src/words.ts
+++ b/parent/src/words.ts
@@ -32,2 +32,10 @@
 
+/** The promise, in the child's words. soonest: the first day this laptop was ever told, if that has since moved away. */
+export function promiseWords(end: string | null, soonest: string | null, over: boolean): string {
+  const say = (date: string): string => new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(date));
+  const now = over ? 'Pictures are off, as promised. No new ones are taken.' : end === null ? '' : `Pictures stop on ${say(end)}.`;
+  const moved = soonest !== null && (end === null || end > soonest) ? `A grown-up moved the day. It was ${say(soonest)}.` : '';
+  return [now, moved].filter(Boolean).join(' ');
+}
+
 /** When the page itself breaks. Leaving the last thing up would look like a quiet day. */
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/src/core.ts p/server/src/core.ts
--- a/server/src/core.ts
+++ b/server/src/core.ts
@@ -1 +1,2 @@
+import { localDate } from '@leftajar/contract';
 import type { Db } from './db.ts';
@@ -14,2 +15,10 @@
 export const keptSince = (core: Core): number => core.now() - core.household.keptDays * dayMs;
+
+export const picturesEndOf = (core: Core, childId: string): string | null =>
+  core.household.children.find((c) => c.childId === childId)?.picturesEnd ?? null;
+/** True from the first minute of the promised day, by the household's clock. */
+export function isOver(core: Core, childId: string, at: number): boolean {
+  const end = picturesEndOf(core, childId);
+  return end !== null && localDate(iso(at), core.household.timeZone) >= end;
+}
 
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/src/day-view.ts p/server/src/day-view.ts
--- a/server/src/day-view.ts
+++ b/server/src/day-view.ts
@@ -1,3 +1,3 @@
 import { localDate, Minute, type DayView, type GapReason, type ShownGap } from '@leftajar/contract';
-import { iso, keptSince, minuteMs, type Core } from './core.ts';
+import { iso, keptSince, minuteMs, picturesEndOf, type Core } from './core.ts';
 import { all, get } from './db.ts';
@@ -21,2 +21,5 @@
   const shown = { from: Math.max(bounds.from, keptSince(core) + 1), to: bounds.to };
+  const picturesEnd = picturesEndOf(core, childId);
+  // Silence after the promised day is the promise being kept, not a laptop gone quiet.
+  const until = picturesEnd === null ? Infinity : dayBounds(picturesEnd, timeZone).from;
   const laptops = laptopsOf(core, childId)
@@ -25,3 +28,3 @@
       deviceId: laptop.id, name: laptop.name, minutes, inUse: laptop.removed_at === null && date === today,
-      gaps: [...gaps, ...silences(core, laptop, shown, minutes, gaps)].sort((a, b) => a.from - b.from)
+      gaps: [...gaps, ...silences(core, laptop, { from: shown.from, to: Math.min(shown.to, until) }, minutes, gaps)].sort((a, b) => a.from - b.from)
         .map(({ from, to, reason }) => ({ from: iso(from), to: iso(to), reason })),
@@ -30,3 +33,3 @@
     .map(({ inUse, ...laptop }) => laptop);
-  return { childName: childNamed(core, childId), localDate: date, today, days: daysHeld(core, childId, today), timeZone, keptDays, laptops };
+  return { childName: childNamed(core, childId), localDate: date, today, days: daysHeld(core, childId, today), timeZone, keptDays, picturesEnd, laptops };
 }
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/src/handlers.ts p/server/src/handlers.ts
--- a/server/src/handlers.ts
+++ b/server/src/handlers.ts
@@ -1,3 +1,3 @@
 import { ApiError, type Caller, type Handlers, type PictureSize } from '@leftajar/contract';
-import { iso, keptSince, record, type Core } from './core.ts';
+import { iso, keptSince, picturesEndOf, record, type Core } from './core.ts';
 import { dayView } from './day-view.ts';
@@ -17,3 +17,3 @@
       heardFrom(core, caller, beat);
-      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays, timeZone: core.household.timeZone };
+      return { serverTime: iso(core.now()), newestVersion: await newestVersion(caller.childId), keptDays: core.household.keptDays, timeZone: core.household.timeZone, picturesEnd: picturesEndOf(core, caller.childId) };
     },
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/src/household.ts p/server/src/household.ts
--- a/server/src/household.ts
+++ b/server/src/household.ts
@@ -1,2 +1,2 @@
-import { Id, ShortText } from '@leftajar/contract';
+import { Id, LocalDate, ShortText } from '@leftajar/contract';
 import { isChannel } from './release.ts';
@@ -15,2 +15,4 @@
     updates: string | null;
+    /** The promised day, such as 2036-09-01. From its first minute no picture is kept. Left out: no day yet. */
+    picturesEnd?: string;
   }[];
@@ -33,5 +35,9 @@
   const children = list(file['children'], 'children').map((item) => {
-    const { childId, name, updates } = object(item, 'Household: a child', ['childId', 'name', 'updates']);
+    const { childId, name, updates, picturesEnd } = object(item, 'Household: a child', ['childId', 'name', 'updates'], ['picturesEnd']);
+    if (picturesEnd !== undefined && !LocalDate.safeParse(picturesEnd).success) throw new Error('Household: picturesEnd must be a date such as 2036-09-01');
     if (updates !== null && (typeof updates !== 'string' || !isChannel(updates))) throw new Error('Household: updates must be a folder such as child-1, or null');
-    return { childId: checked(Id, childId, 'a childId'), name: checked(ShortText, name, "a child's name"), updates };
+    return {
+      childId: checked(Id, childId, 'a childId'), name: checked(ShortText, name, "a child's name"), updates,
+      ...(picturesEnd === undefined ? {} : { picturesEnd: picturesEnd as string }),
+    };
   });
@@ -42,5 +48,5 @@
 
-function object(value: unknown, what: string, keys: string[]): Record<string, unknown> {
+function object(value: unknown, what: string, keys: string[], may: string[] = []): Record<string, unknown> {
   if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${what} is not an object`);
-  const strange = Object.keys(value).filter((key) => !keys.includes(key));
+  const strange = Object.keys(value).filter((key) => !keys.includes(key) && !may.includes(key));
   const missing = keys.filter((key) => !(key in value));
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/src/laptops.ts p/server/src/laptops.ts
--- a/server/src/laptops.ts
+++ b/server/src/laptops.ts
@@ -49,3 +49,3 @@
   record(core, { kind: 'laptop', name: id }, 'joined-laptop', child.childId, null);
-  return { deviceId: id, token, childName: child.name, childId: child.childId, keptDays: household.keptDays, serverTime: iso(core.now()), timeZone: household.timeZone };
+  return { deviceId: id, token, childName: child.name, childId: child.childId, keptDays: household.keptDays, serverTime: iso(core.now()), timeZone: household.timeZone, picturesEnd: child.picturesEnd ?? null };
 }
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/src/minutes.ts p/server/src/minutes.ts
--- a/server/src/minutes.ts
+++ b/server/src/minutes.ts
@@ -1,3 +1,3 @@
 import { ApiError, describePage, type Gap, type Laptop, type Minute, type MinuteUpload, type PictureUpload } from '@leftajar/contract';
-import { dayMs, iso, keptSince, minuteMs, type Core } from './core.ts';
+import { dayMs, iso, isOver, keptSince, minuteMs, type Core } from './core.ts';
 import { get, run, transaction } from './db.ts';
@@ -21,2 +21,4 @@
   if (at <= keptSince(core) || seen(core, laptop, minute.id)) return;
+  // The promise, kept here too: an old laptop may go on sending. Accepted and dropped, so it stops asking.
+  if (isOver(core, laptop.childId, at)) return;
 
@@ -86,3 +88,3 @@
       const to = Math.min(Date.parse(gap.to), core.now() + clockSlackMs);
-      if (to <= from || to <= keptSince(core)) continue;
+      if (to <= from || to <= keptSince(core) || isOver(core, laptop.childId, from)) continue;
       run(core.db, `INSERT INTO gaps (laptop_id, id, child_id, from_at, to_at, reason) VALUES (?, ?, ?, ?, ?, ?)
diff --color -ruN -U1 -x node_modules -x dist leftajar/server/test/promise.test.ts p/server/test/promise.test.ts
--- a/server/test/promise.test.ts
+++ b/server/test/promise.test.ts
@@ -0,0 +1,59 @@
+import { expect, it } from 'vitest';
+import { promiseWords } from '../../parent/src/words.ts';
+import { parseHousehold } from '../src/household.ts';
+import { beat, day, gap, household, minute, minuteAt, pictureFiles, setUp, start } from './helpers.ts';
+
+const hours = 60 * minute;
+/** Juniper's day is 10 December. Rowan has none. The clock starts at 17:00 on the 8th. */
+const promised = { ...household, children: household.children.map((c) => (c.childId === 'juniper' ? { ...c, picturesEnd: '2026-12-10' } : c)) };
+
+it('reads a day for one child and refuses a bad one', () => {
+  const file = (picturesEnd?: string) => ({ ...household, children: [{ childId: 'juniper', name: 'Juniper', updates: null, ...(picturesEnd ? { picturesEnd } : {}) }] });
+  expect(parseHousehold(file('2036-09-01')).children[0]!.picturesEnd).toBe('2036-09-01');
+  expect(parseHousehold(file()).children[0]).not.toHaveProperty('picturesEnd');
+  expect(() => parseHousehold(file('September 2036'))).toThrow('picturesEnd');
+});
+
+it('keeps the last minute before the day and drops the first minute of it, saying yes to both', async () => {
+  const { laptop, clock, dataDir } = await setUp({ household: promised });
+  const child = await laptop();
+  const midnight = Date.parse('2026-12-10T00:00:00Z');
+  clock.now = midnight + 5 * minute;
+  expect(await child.call('sendMinute', minuteAt(midnight - minute))).toEqual({});
+  expect(await child.call('sendMinute', minuteAt(midnight))).toEqual({});
+  await child.call('sendGaps', { gaps: [gap(midnight + minute, midnight + 2 * minute)] });
+  expect(pictureFiles(dataDir)).toHaveLength(2); // one minute: a full picture and a small one
+  const view = await child.call('myDay', { localDate: '2026-12-10' });
+  expect(view.picturesEnd).toBe('2026-12-10');
+  expect(view.laptops.flatMap((l) => [...l.minutes, ...l.gaps])).toEqual([]);
+});
+
+it('tells each laptop its own child day, and leaves the other child alone', async () => {
+  const { laptop, clock, dataDir } = await setUp({ household: promised });
+  const juniper = await laptop('juniper');
+  const rowan = await laptop('rowan');
+  expect(juniper.picturesEnd).toBe('2026-12-10');
+  expect((await juniper.call('heartbeat', beat())).picturesEnd).toBe('2026-12-10');
+  expect((await rowan.call('heartbeat', beat())).picturesEnd).toBeNull();
+  clock.now = start + 2 * day;
+  await rowan.call('sendMinute', minuteAt(clock.now - minute));
+  expect(pictureFiles(dataDir)).toHaveLength(2);
+});
+
+it('does not call the silence after the day a fault', async () => {
+  const { laptop, clock } = await setUp({ household: promised });
+  const child = await laptop();
+  clock.now = start + 2 * day; // 17:00 on the 10th, and the laptop has said nothing since
+  const theDay = await child.call('myDay', { localDate: '2026-12-10' });
+  expect(theDay.laptops.flatMap((l) => l.gaps)).toEqual([]);
+  const dayBefore = await child.call('myDay', { localDate: '2026-12-09' });
+  expect(dayBefore.laptops.flatMap((l) => l.gaps).map((g) => g.to)).toEqual(['2026-12-10T00:00:00.000Z']);
+});
+
+it('tells the child the day, and says so if it was moved away', () => {
+  expect(promiseWords('2036-09-01', '2036-09-01', false)).toBe('Pictures stop on Monday, 1 September 2036.');
+  expect(promiseWords('2037-09-01', '2036-09-01', false)).toContain('A grown-up moved the day. It was Monday, 1 September 2036.');
+  expect(promiseWords(null, '2036-09-01', false)).toBe('A grown-up moved the day. It was Monday, 1 September 2036.');
+  expect(promiseWords('2030-09-01', '2030-09-01', true)).toBe('Pictures are off, as promised. No new ones are taken.');
+  expect(promiseWords(null, null, false)).toBe('');
+});
```

The test that shows `remove-laptop` is no stop, as `extension/test/removed.test.ts` on the unchanged code:

```ts
import { expect, it } from 'vitest';
import { homework, Laptop } from './laptop.ts';

it('after a parent removes the laptop on the server, it still takes a picture every minute', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(homework);
  await l.pass(2);
  l.server.places = []; // what admin.mjs remove-laptop does: the token stops working
  await l.pass(1);
  const taken = l.chrome.captures.length;
  await l.pass(10);
  expect(l.saved.refused).toBe(true);
  expect(l.chrome.captures.length - taken).toBe(10);
  expect(l.shelf.minutes.size).toBeGreaterThanOrEqual(10);
});
```
