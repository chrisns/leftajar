# Asking for more time or a site: from the tap to the answer

23 December 2026. Contest 6.

**The rule: a question is a saved record, not a message.** Nothing the child needs to know lives only in a pop-up, a timer or memory. It is saved before the child is told so, sent until home has it, and every screen is drawn from the record. Silence is never a yes or a no.

The answer is a small change to 0.2, not a new system: one saved field, no new message on the wire, no permission, no server table. The patch is at the end.

**PROVEN** = a test ran here (stand-in Chrome with the real server in the same process, or Chromium on a desktop computer). **DOCUMENTED** = the vendor says so. **GUESS** = my reasoning. None of it has run on a real Chromebook or a parent's phone.

## The short list

| Today (`leftajar-next/trial` with `two-NE5.patch`) | With the patch |
|---|---|
| Home refuses a question and the child reads "Your grown-ups have it" | "Home could not take it. Go and ask a grown-up." |
| A fault in sending counted minutes holds every question back | Questions go first, on their own |
| With pages that will not answer, a tap is answered after 12 s; the button gives up at 4 s and says it failed | Answered after 6 s; the button waits 20 s |
| Home keeps offering "Give 15" for a question the laptop has closed | One rule at both ends |
| The covered page says "The answer will pop up here", also when nothing was sent, and keeps the button | The page says where the question is, and the button goes while it waits |
| A yes to more time, heard the next day, pops up as if the minutes were there | No pop-up |

Already sound, so keep it: kept while home is off, survives a dead worker, a lost reply never makes two cards, a lost answer comes again, an answer given while asleep shows on waking (rows 1, 2, 3, 7, 8 below passed before any change).

## What happens, step by step

1. **Tap.** One tap on the covered page asks for 15 minutes or for that page. "My time" offers 5 to 30 minutes and a few words. A help site is never shut, so it cannot be asked for.
2. **Save, then say so.** The record goes to the laptop's disk, then the button says "Saved. Look here for the answer." If saving fails, the child sees an error and nothing is claimed (by reading, not tested).
3. **Send.** At once, then at every talk with home (at most about 30 s apart) until home takes it. Same id every time, so never two cards.
4. **At home.** The card is on the parent page: at once when they open it, within 60 s if it is already open (`parent-page.ts`, `everyMinute`). **Nothing rings.**
5. **Answer.** "Give 15", "Other", "No" with a line, or for a site: look, then 1 hour, Today or Always. The first answer wins; the second parent is told. A yes and what it gives are saved in one step.
6. **Back to the laptop.** At once if the laptop was touched in the last 2 minutes (it holds a line open); otherwise within about 30 s; if asleep, on waking.
7. **Closing.** A time question closes at 04:00, a site question after 7 days. Then the child may ask again.

The prototype on a ChromiumOS test machine had the question at the server within 1 s and the page open within 1 s of the yes (`docs/vm-prototype-run.md`). That was earlier code, not this.

## What the child reads

One function, `askLine`, writes these for the covered page and our own page; the covered page puts "You asked for more time:" or "You asked for this site:" in front. "My time" keeps its own words, with the same states. The two "Yes" rows are the covered page: our own page shows the yes for the rest of the day.

| Saved state | Words | Ask button on the covered page |
|---|---|---|
| Not taken by home yet | saved here, but it has not reached home yet. Ring or go and ask. | Hidden |
| Home has it | on the grown-ups' page at home. No answer yet. You can go and ask, too. | Hidden |
| No | Alex said not this time. After tea | Back. No waiting period |
| Yes, in the last 2 minutes, page still shut | Alex said yes. If this page stays shut, tell them. | Back |
| Yes, older | No line | Back |
| Closed, home had it | nobody answered, and nobody said no. You can ask again, or go and find them. | Back |
| Closed, home never had it | it did not reach your grown-ups in time. You can ask again, or go and find them. | Back |
| Home refused it | home could not take it. Go and ask a grown-up. | Back |

It never says a parent has seen it, because we do not know that.

## When nobody answers

This is the likely case: nothing rings.

- The child is told from the first minute that they can go and ask. That is the real fallback, and it needs no computer.
- At closing, both of the child's pages say nobody answered and nobody said no (`two-NE5.patch`, separate work, which this builds on).
- **New:** the parent page drops the card at the same moment, by the same function (`isOpen`), so no week of stale "Give 15" buttons.
- A parent who answers from a screen left open is still obeyed, and the child is told (NE5's last test still passes unchanged).
- Nothing is ever given or refused by software.

## When things fail

Run as `extension/test/enforce/ask-fails.test.ts` (at the end).

| Row | What fails | What the design does | Before | After |
|---|---|---|---|---|
| 1 | Home off at the tap | Kept, said so, sent on return | pass | pass |
| 2 | The worker dies before sending, and at each timer after | Read from disk, sent | pass | pass |
| 3 | The reply to the question is lost | Sent again, one card | pass | pass |
| 4 | Home loses the row after taking it | Waiting questions are said again every 10 minutes | **fail** | pass |
| 5 | The counted-minutes call keeps failing | Questions go before it | **fail** | pass |
| 6 | Home refuses the question | Marked refused, never "home has it" | **fail** | pass |
| 7 | The reply carrying the answer is lost | Answers repeat for 7 days | pass | pass |
| 8 | Laptop asleep when answered | Shown on waking | pass | pass |
| 9 | Nobody answers | Card leaves at home; child reads why | **fail** | pass |
| 10 | Pages that never answer the worker | Reply does not wait for its own look; the button waits 20 s | **fail** (12,031 ms) | pass (6,008 ms) |
| 11 | The covered page does not say where the question is | The line is part of the cover, so a "no" is not behind it | **fail** | pass |
| 12 | A yes to time heard a day later | No pop-up for spent minutes | **fail** | pass |
| 13 | Home takes it but the page says it has not | Look again as soon as it is taken | fail (no line at all) | pass |
| 14 | An old yes left on a page shut again | Dropped after 2 minutes | pass (no line) | pass |
| 15 | Asked with the clock a day ahead, home off | Read as today, as home already reads it | pass | pass |

Rows 13 to 15 guard against faults **in my own first patch**: each was seen to fail on that draft, then mended.

Two rows are weaker than they look:

- **Row 4 is narrow.** If the whole database is wiped the laptop's pairing goes too, and saying it again does not help. It helps with a restore that keeps the pairing, or a future bug that drops a row. It costs about six lines. Drop it if you want fewer parts.
- **Row 5 has no trigger I know of today.** It removes a dependency; it does not mend a seen fault.

**Row 10 rests on an assumption:** that a page showing an alert or stuck in a loop never answers Chrome. The stand-in does exactly that; a real Chromebook has not been tried (GUESS).

## The parent's end

No change beyond closed questions leaving. One thing I would add next and have **not** built: the page asks for questions only after it has read every child's day, so one failed day hides the cards. `tune/15.md` change B (T15.1) already describes the mend.

## No ring

Build none for this. A push, or a ring from a home automation system if a household has one, adds a key, a second program or a way out to the internet, and another thing that fails silently. It is already decided to count questions for two weeks first (`docs/swarm/tune/15.md` section 6).

## What it costs

- **Money:** none.
- **Patch:** 13 source files in the extension, contract, server and child page; one optional stored field (`refused`); no wire change, no permission.
- **Traffic:** each waiting question is said again at most every 10 minutes, and once after the worker restarts.
- **Apply:** `two-NE5.patch` first, then the patch below, then the new test file. Other queued patches (T15.1, NC2, NC4) touch `asks.ts` too; expect a hand join there.

## How to prove it

Run here:

| What | Result |
|---|---|
| `vitest run extension/test server/test/control contract/test parent/test`, patched | 29 files, 323 tests passed |
| The 15 rows, patched | 15 passed |
| The 15 rows, unchanged code (with `two-NE5.patch`) | 7 passed, 8 failed |
| Row 10, time to answer the tap | 12,031 ms before, 6,008 ms after |
| `npm run typecheck -- contract server extension parent proof` | all ok |
| `node parent/test/control-browser.ts child` (Chromium) | 11 checks ok |
| `node extension/scripts/enforce-browser.ts` (Chromium, real server) | 27 passed, 0 failed |

The last check shows nothing else broke on covered pages, but **it never draws the new line**. That line has been tested only against the stand-in, not seen in a browser.

Still needed before a child relies on it:

| Test | Pass mark |
|---|---|
| Chromebook or ChromeOS VM: tap with Wi-Fi off, restart the laptop, Wi-Fi on | One card at home; the cover told the truth at each step |
| The same: alert open in another window, then tap "Ask" | No "did not answer"; page asked for is on the card |
| The same: read the new line on a covered page, and a "no" with a note | Both readable, at 1366 by 768 |
| Laptop untouched for 5 minutes, parent says yes (10 tries) | Open within 35 s, 10 of 10 |
| Two phones at one table: both answer, ten times each | Each parent can say what happened without asking the other |
| Watch one child, once | They can say whether a grown-up has answered |

## What it gives up, and where it is weak

- **Nobody is called.** A question can sit unseen until it closes.
- **Home network only.** Away from home nobody can ask or answer; the child reads "ring or go and ask".
- **"Home has it" is not "a parent has seen it".** There is no read receipt.
- **A wrong clock the other way.** Asked with the clock set *back* a day while home is off, the question is judged closed and never sent, and the child reads that it did not arrive in time. Today it would be sent. Rare, and it says to go and ask.
- **Site questions rely on pictures being kept 7 days or more.** With fewer, home can drop one the laptop still shows as waiting.
- **A dead worker is now reported after 20 s, not 4 s,** for every button on a covered page or strip.
- **Our own "not open" page still shows its button** while a question waits; pressing it says "You have asked already".
- **A second laptop** does not show the answer to a question asked on the first.
- **Not mended:** one wish can still bring 30 minutes if a parent presses "Give" on the child's card and the other later answers the question (`docs/knowledge/15.md`).
- Three older tests change on purpose (the words while waiting, "Saved" for "Asked"), and one browser check's sentence.

## Platform facts

| Claim | Mark | Source, read 23 December 2026 |
|---|---|---|
| Chrome stops an idle extension worker after 30 s, and one whose fetch takes over 30 s to answer. So memory is not a place to keep a question, and a held line must be under 30 s (ours is 25) | DOCUMENTED | https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle (no date shown in what I read) |
| Alarms do not wake a sleeping device; missed ones fire on waking | DOCUMENTED | https://developer.chrome.com/docs/extensions/reference/api/alarms (the same) |
| `storage.local` is cleared when the extension is removed; `unlimitedStorage`, which we hold, lifts its size limit | DOCUMENTED | https://developer.chrome.com/docs/extensions/reference/api/storage (the same) |
| Alarms stop after the clock is put back | Known, in `must-fix.md`. Not mended here | |

## The patch

On `leftajar-next/trial` with `docs/swarm/patches/two-NE5.patch` applied. `patch -p1`.

```diff
--- a/contract/src/asks.ts
+++ b/contract/src/asks.ts
@@ -1,6 +1,7 @@
 import * as z from 'zod';
 import { Site, SiteKind } from './sites.ts';
 import { Id, Instant, ShortText } from './primitives.ts';
+import { playDay } from './times.ts';
 import { isHelpSite } from './private.ts';
 import { reportableUrl } from './address.ts';
 
@@ -18,6 +19,16 @@
 ]);
 export type Ask = z.infer<typeof Ask>;
 
+/**
+ * How long a question stays live: more time until the day of play ends, a site for a week. One rule for the laptop and
+ * home. After it, nobody is offered a button; a parent who answers from an old screen is still heard.
+ */
+export function isOpen(kind: Ask['kind'], at: number, now: number, zone: string): boolean {
+  // Dated ahead of us by a clock that was put forward: read as now, which is what home does when it saves it.
+  const then = Math.min(at, now);
+  return kind === 'time' ? playDay(new Date(then).toISOString(), zone) === playDay(new Date(now).toISOString(), zone) : now - then < 7 * 24 * 60 * 60_000;
+}
+
 /** First answer wins; the second gets 'conflict'. Silence is never a no: an ask waits. */
 export const AskAnswerInput = z.object({
   askId: Id, says: z.enum(['yes', 'no']), note: ShortText.nullable(),
--- a/server/src/control/asks.ts
+++ b/server/src/control/asks.ts
@@ -1,6 +1,6 @@
 import { createHash } from 'node:crypto';
 import { decide } from '@leftajar/rules';
-import { addDays, ApiError, covers, type Ask, type AskAnswer, type AskAnswerInput, type ChildControl, type Laptop } from '@leftajar/contract';
+import { addDays, ApiError, covers, isOpen, type Ask, type AskAnswer, type AskAnswerInput, type ChildControl, type Laptop } from '@leftajar/contract';
 import { addNew, ordersNow } from './orders.ts';
 import { addSite, mustBeOpenable, noRules, rulesOn } from './rules.ts';
 import { close, dayNow, endOfDay, open, parent, type ControlCore } from './shared.ts';
@@ -80,12 +80,13 @@
 export const recentAnswers = (core: ControlCore, childId: string): AskAnswer[] =>
   all<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE child_id = ? AND at > ? ORDER BY at, rowid', childId, core.now() - answerDays * dayMs).map((r) => answerFrom(core, r).answer);
 
-/** For a parent: every one still waiting, oldest first, then today's answered ones. */
+/** For a parent: every one still open, oldest first, then today's answered ones. */
 export function asksToShow(core: ControlCore, childId: string): ChildControl['asks'] {
   const dayBegan = endOfDay(addDays(dayNow(core), -1), core.household.timeZone);
   const answers = new Map(all<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE child_id = ?', childId).map((r) => [r.ask_id, r]));
   const asks = all<Row>(core.db, 'SELECT * FROM asks WHERE child_id = ? AND at > ? ORDER BY at, rowid', childId, keptSince(core))
-    .map((row) => ({ row, answered: answers.get(row.id) })).filter(({ answered }) => !answered || answered.at >= dayBegan);
+    .map((row) => ({ row, answered: answers.get(row.id), ask: open<Ask>(core, row.sealed, aboutAsk(row.id)) }))
+    .filter(({ row, ask, answered }) => (answered ? answered.at >= dayBegan : isOpen(ask.kind, row.at, core.now(), core.household.timeZone)));
   return [...asks.filter((a) => !a.answered), ...asks.filter((a) => a.answered)]
-    .map(({ row, answered }) => ({ ask: open<Ask>(core, row.sealed, aboutAsk(row.id)), deviceId: row.laptop_id, answer: answered ? answerFrom(core, answered).answer : null }));
+    .map(({ row, ask, answered }) => ({ ask, deviceId: row.laptop_id, answer: answered ? answerFrom(core, answered).answer : null }));
 }
--- a/extension/src/enforce/state.ts
+++ b/extension/src/enforce/state.ts
@@ -12,7 +12,7 @@
   lastUsed: z.number(), funMs: z.number(), unsent: z.boolean(),
 });
 export type Claimed = z.infer<typeof Claimed>;
-const Asked = z.object({ ask: Ask, unsent: z.boolean(), answer: AskAnswer.nullable() });
+const Asked = z.object({ ask: Ask, unsent: z.boolean(), answer: AskAnswer.nullable(), /** Home said it cannot take it. Never "home has it". */ refused: z.boolean().optional() });
 export type Asked = z.infer<typeof Asked>;
 const News = z.object({ id: z.string(), at: z.number(), text: z.string(), said: z.boolean() });
 
--- a/extension/src/enforce/my-time.ts
+++ b/extension/src/enforce/my-time.ts
@@ -1,14 +1,14 @@
-import { isHelpSite, playDay, type Ask, type Claim } from '@leftajar/contract';
+import { isHelpSite, isOpen, playDay, reportableUrl, type Ask, type Claim } from '@leftajar/contract';
 import { usedNow } from '@leftajar/rules';
 import type { MyTime } from './messages.ts';
 import type { Asked, Data } from './state.ts';
+import { askLine } from './words.ts';
 
 const day = 24 * 60 * 60_000;
 const week = 7 * day;
 /** Still waiting for a grown-up. More minutes are asked for today; a site is forgotten at home after a week. Then the child may ask again. */
-export function isWaiting({ ask, answer }: Asked, now: number, zone: string): boolean {
-  if (answer !== null) return false;
-  return ask.kind === 'time' ? playDay(ask.at, zone) === playDay(new Date(now).toISOString(), zone) : now - Date.parse(ask.at) < week;
+export function isWaiting({ ask, answer, refused }: Asked, now: number, zone: string): boolean {
+  return answer === null && !refused && isOpen(ask.kind, Date.parse(ask.at), now, zone);
 }
 /** What both of the child's pages show: all that is waiting, today's answers, and for two days or so what nobody answered. */
 export function asksToShow(data: Data, now: number, zone: string): (Asked & { lapsed: boolean })[] {
@@ -17,13 +17,23 @@
   const over = all.filter((a) => (a.answer ? playDay(a.answer.at, zone) === today : a.lapsed && now - Date.parse(a.ask.at) < (a.ask.kind === 'time' ? 3 * day : week + 2 * day))).slice(-5);
   return all.filter((a) => (a.answer === null && !a.lapsed) || over.includes(a));
 }
+/** The covered page's own question, if there is one worth saying: what it says, and whether to offer the button. */
+export function aboutCover(data: Data, cover: 'time' | 'site', url: string, now: number): { line: string; waiting: boolean } | null {
+  const zone = data.rules[0]?.timeZone ?? 'Europe/London';
+  const page = reportableUrl(url);
+  const mine = asksToShow(data, now, zone).filter(({ ask }) => ask.kind === cover && (ask.kind === 'time' || ask.url === page)).at(-1);
+  // A yes is worth saying on a shut page only while it may still be arriving. Later, the page has shut again for its own reason.
+  if (!mine || (mine.answer?.says === 'yes' && now - Date.parse(mine.answer.at) > 2 * 60_000)) return null;
+  const still = mine.answer?.says === 'yes' ? ' If this page stays shut, tell them.' : '';
+  return { line: (cover === 'time' ? 'You asked for more time: ' : 'You asked for this site: ') + askLine(mine, mine.lapsed) + still, waiting: isWaiting(mine, now, zone) };
+}
 /** For the child's own page. parent/ draws it with the words a grown-up sees. */
 export function myTime(data: Data, now: number): MyTime {
   const at = new Date(now).toISOString();
   const zone = data.rules[0]?.timeZone;
   return {
     at, day: playDay(at, zone ?? 'Europe/London'), rules: data.rules, orders: data.orders, used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
-    asks: asksToShow(data, now, zone ?? 'Europe/London').map(({ ask, unsent, answer, lapsed }) => ({ ask, sent: !unsent, answer, lapsed })),
+    asks: asksToShow(data, now, zone ?? 'Europe/London').map(({ ask, unsent, answer, lapsed, refused }) => ({ ask, sent: !unsent && !refused, answer, lapsed, refused: refused === true })),
   };
 }
 
--- a/extension/src/enforce/words.ts
+++ b/extension/src/enforce/words.ts
@@ -38,5 +38,12 @@
   }
 }
 export const asked = (ask: Ask): string => (ask.kind === 'time' ? `${ask.minutes} more minutes` : new URL(ask.url).hostname.replace(/^www\./, ''));
+/** Where a question has got to, from what is saved. The covered page and our own page both say this. */
+export function askLine({ unsent, answer, refused }: { unsent: boolean; answer: { says: 'yes' | 'no'; by: string; note: string | null } | null; refused?: boolean | undefined }, lapsed: boolean): string {
+  if (refused) return 'home could not take it. Go and ask a grown-up.';
+  if (answer) return `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}`;
+  if (lapsed) return lapsedWords(!unsent);
+  return unsent ? 'saved here, but it has not reached home yet. Ring or go and ask.' : 'on the grown-ups\' page at home. No answer yet. You can go and ask, too.';
+}
 /** Silence is never a no, and an ask that never left this laptop was not ignored. Follows "15 more minutes: ". */
 export const lapsedWords = (sent: boolean): string => (sent ? 'nobody answered, and nobody said no.' : 'it did not reach your grown-ups in time.') + ' You can ask again, or go and find them.';
--- a/extension/src/enforce/view.ts
+++ b/extension/src/enforce/view.ts
@@ -5,7 +5,7 @@
 import type { View } from './messages.ts';
 import type { State } from './state.ts';
 import { coverFor } from './cover-words.ts';
-import { asked, lapsedWords, minutes, whenAt } from './words.ts';
+import { asked, askLine, minutes, whenAt } from './words.ts';
 
 /** What our own page shows. It works this out alone, from what is saved, when our worker does not answer. */
 export function viewOf(state: State, now: number, decide: Decide, url: string | null): View {
@@ -22,7 +22,7 @@
     url, cover: about?.shut ? coverFor(about.shut, about.buttons) : null, opens: opens && whenAt(opens, at, zone),
     fun: pot?.question ? minutes(pot.funLeft) : null, trust: pot?.question ? minutes(pot.trustLeft) : null,
     asks: asksToShow(data, now, zone)
-      .map(({ ask, unsent, answer, lapsed }) => ({ text: asked(ask), answer: lapsed ? lapsedWords(!unsent) : answer && `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}` })),
+      .map((a) => ({ text: asked(a.ask), answer: askLine(a, a.lapsed) })),
     news: data.news.filter((n) => !n.id.startsWith('ask-')).slice(-5).map((n) => n.text), trouble: data.trouble,
   };
 }
--- a/extension/src/enforce/messages.ts
+++ b/extension/src/enforce/messages.ts
@@ -1,7 +1,7 @@
 import type { Ask, AskAnswer, Button, Claim, Order, Rules, Used } from '@leftajar/contract';
 
 /** What is drawn over a page that must stop. */
-export type Cover = { title: string; body: string; ask: 'time' | 'site' | null; buttons: Button[]; /** Our own fault: a page still inside the time it was given carries on. */ fault: boolean };
+export type Cover = { title: string; body: string; ask: 'time' | 'site' | null; /** Where the child's question about this has got to. */ line?: string; buttons: Button[]; /** Our own fault: a page still inside the time it was given carries on. */ fault: boolean };
 /** The small strip in the corner of a page that could be either, or that uses fun time. */
 export type Strip = { time: string; buttons: Button[]; claim: { button: Button; words: string | null } | null };
 export type Say = { id: string; text: string };
@@ -30,7 +30,7 @@
 /** From the child's own page of pictures. Its asks and claims come with their ids, so either may be sent again. */
 export type Mine = { what: 'my-time' } | { what: 'keep-ask'; ask: Ask } | { what: 'keep-claim'; claim: Claim };
 /** What this laptop holds. `used` has the minutes not sent yet. */
-export type MyTime = { at: string; day: string; rules: Rules[]; orders: Order[]; used: Used | null; asks: { ask: Ask; sent: boolean; answer: AskAnswer | null; /** Nobody answered in time, so it may be asked again. */ lapsed: boolean }[] };
+export type MyTime = { at: string; day: string; rules: Rules[]; orders: Order[]; used: Used | null; asks: { ask: Ask; sent: boolean; answer: AskAnswer | null; /** Nobody answered in time, so it may be asked again. */ lapsed: boolean; refused: boolean }[] };
 export type Reply = { ok: true; value: unknown } | { ok: false; message: string };
 
 export type View = {
--- a/extension/src/enforce/link.ts
+++ b/extension/src/enforce/link.ts
@@ -2,6 +2,7 @@
 import { heard, notAfter, timeOf, type Reading } from '@leftajar/rules';
 import { plain } from './small.ts';
 import type { Data, State } from './state.ts';
+import { isWaiting } from './my-time.ts';
 import { news } from './words.ts';
 
 export type Line = { call: Call; deviceId: string };
@@ -13,6 +14,8 @@
   read: () => Reading;
   /** Has home told us the time since the clock was last in doubt? Nothing dated goes home before that. */
   sure: { now: boolean };
+  /** When each question was last taken by home, by the steady clock. Memory only: a new worker sends each once more. */
+  askedAt: Map<string, number>;
   /** Something new came from home: look at once. */
   look: () => void;
   /** Another child's laptop now. */
@@ -32,9 +35,10 @@
     // A minute dated in the future is refused or lands on another day, and what is sent is dropped here. So first the time.
     // What comes with it is acted on now: the last check-in below may be held open for half a minute.
     if (!tools.sure.now) { await checkIn(tools, line, 0); tools.look(); }
+    // First, and it never throws: a fault in counting must not hold a child's question, nor the other way about.
+    await sendAsks(tools, line);
     await sendCounted(tools, line);
     await sendClaims(tools, line);
-    await sendAsks(tools, line);
     await checkIn(tools, line, waitSeconds);
     return 'told';
   } catch (error) {
@@ -97,15 +101,28 @@
   await tools.change((s) => { if (still(s, line)) for (const c of s.data.claims) if (sent.has(JSON.stringify(c.claim))) c.unsent = false; });
 }
 
+/** How often a question home has taken is sent again while it waits. The same id, so never two. It mends a home that lost it. */
+const sayAgainMs = 10 * 60_000;
 export async function sendAsks(tools: Tools, given?: Line): Promise<void> {
   const line = given ?? await tools.line();
   if (!line) return;
-  for (const { ask } of await tools.change((s) => s.data.asks.filter((a) => a.unsent))) {
+  const due = await tools.change((s) => {
+    if (!still(s, line)) return [];
+    const now = s.data.clock ? timeOf({ ...tools.read(), offsetMs: s.data.clock.offsetMs }) : timeOf({ ...tools.read(), offsetMs: 0 });
+    const zone = s.data.rules[0]?.timeZone ?? 'Europe/London';
+    // A closed one is not sent: it would reach home as if it were new.
+    return s.data.asks.filter((a) => isWaiting(a, now, zone) && (a.unsent || tools.read().steady - (tools.askedAt.get(a.ask.id) ?? -Infinity) >= sayAgainMs)).map((a) => a.ask);
+  });
+  for (const ask of due) {
+    let refused = false;
     try { await line.call('ask', ask, AbortSignal.timeout(20_000)); } catch (error) {
-      if (!malformed(error) && !(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'conflict'))) throw error;
-      if (malformed(error)) await tools.change((s) => { s.data.trouble = 'A question could not be sent: ' + plain(error); });
+      // Away, or home is at fault: try at the next talk, and let everything else go on meanwhile.
+      if (!malformed(error) && !(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'conflict'))) { if (error instanceof ApiError) continue; return; }
+      refused = true;
+      await tools.change((s) => { s.data.trouble = 'A question could not be sent: ' + plain(error); });
     }
-    await tools.change((s) => { const mine = still(s, line) && s.data.asks.find((a) => a.ask.id === ask.id); if (mine) mine.unsent = false; });
+    if (!refused) tools.askedAt.set(ask.id, tools.read().steady);
+    await tools.change((s) => { const mine = still(s, line) && s.data.asks.find((a) => a.ask.id === ask.id); if (!mine) return; mine.unsent = false; if (refused) mine.refused = true; });
   }
 }
 
@@ -137,6 +154,8 @@
       const asked = data.asks.find((a) => a.ask.id === answer.askId);
       if (!asked || asked.answer) continue;
       asked.answer = answer;
+      // Minutes given on an earlier day are gone, so a yes to them is not popped up now.
+      if (asked.ask.kind === 'time' && answer.says === 'yes' && playDay(answer.at, data.rules[0]?.timeZone ?? 'Europe/London') !== playDay(iso(serverNow), data.rules[0]?.timeZone ?? 'Europe/London')) continue;
       addNews(data, 'ask-' + answer.askId, serverNow, `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.` + (answer.note ? ' ' + answer.note : ''));
     }
     return reply.rulesVersion > said.rulesVersion && reply.rulesVersion !== data.refusedVersion;
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -124,7 +124,7 @@
       const j = judged.get(tab.id)!;
       const until = noticeFor(data, tab, j, now, passed);
       if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
-      return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until)] as const;
+      return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until, data)] as const;
     }));
     const heard = await deliver(s, seen, wanted(judge, seen, orders), pagesTold);
     for (const n of data.news) if (!n.said && [...heard].some((id) => say.get(id)?.some((x) => x.id === n.id))) n.said = true;
@@ -220,7 +220,7 @@
     await review(s); // takes the last child's rules out of Chrome too
   });
   const tools = {
-    line: deps.line, read, becomes, sure, look: lookSoon,
+    line: deps.line, read, becomes, sure, askedAt: new Map<string, number>(), look: lookSoon,
     change: <T>(edit: (s: State) => T): Promise<T> => queue(edit),
   };
   function talkSoon(): void {
@@ -263,9 +263,10 @@
         break;
       case 'finish': if (j.claim) finish(j.claim, now); said = 'Finished.'; break;
       case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
-      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Asked. The answer will pop up here.'; break;
+      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).then(lookSoon)); said = 'Saved. Look here for the answer.'; break;
     }
-    await review(s);
+    // A question is answered for once it is on disk, which the queue does as this job ends. The look can follow.
+    if (what.what === 'ask') lookSoon(); else await review(s);
     return said;
   }
   function ask({ data }: State, url: string, title: string, what: Extract<Act, { what: 'ask' }>, at: number): void {
@@ -285,7 +286,7 @@
     const j = judge.of(url);
     const { grace } = s.data;
     const kept = grace?.tab === tab.id && grace?.url === url && now < grace.until ? grace.until : null;
-    return forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept);
+    return forPage(judge, { url, showing: tab.active }, j, now, s.data.clock!.offsetMs, [], kept, s.data);
   }
   async function fromPage(message: FromPage, sender: chrome.runtime.MessageSender): Promise<unknown> {
     const { tab } = sender;
@@ -304,7 +305,7 @@
     if (what.what === 'keep-ask' || what.what === 'keep-claim') {
       await queue((s) => { if (what.what === 'keep-ask') keepAsk(s.data, Ask.parse(what.ask), timeOf(s.data.clock ?? { ...read(), offsetMs: 0 })); else keepClaim(s.data, Claim.parse(what.claim)); });
       // Saved is enough for the child. It goes home now if it can, and otherwise with the next talk.
-      background((what.what === 'keep-ask' ? sendAsks(tools) : sendClaims(tools)).catch(() => undefined));
+      background((what.what === 'keep-ask' ? sendAsks(tools).then(lookSoon) : sendClaims(tools)).catch(() => undefined));
       return null;
     }
     return queue((s) => act(s, url ?? 'about:blank', '', what));
--- a/extension/src/enforce/deliver.ts
+++ b/extension/src/enforce/deliver.ts
@@ -6,7 +6,8 @@
 import type { ForPage, Say, Strip } from './messages.ts';
 import { notOpen } from './network-name.ts';
 import { within } from './small.ts';
-import type { State } from './state.ts';
+import type { Data, State } from './state.ts';
+import { aboutCover } from './my-time.ts';
 import { coverFor } from './cover-words.ts';
 import { minutes, warning } from './words.ts';
 
@@ -22,17 +23,23 @@
 const buttonsMatter = (site: Judged['site'], alone: boolean): boolean => site === 'either' || (site === 'play' && alone);
 
 /** What one page is told. graceUntil: it was open and in use, and something far away shut it with no warning. */
-export function forPage(judge: Judge, tab: { url: string; showing: boolean }, judged: Judged, now: number, offsetMs: number, say: Say[], graceUntil: number | null): ForPage {
+export function forPage(judge: Judge, tab: { url: string; showing: boolean }, judged: Judged, now: number, offsetMs: number, say: Say[], graceUntil: number | null, data: Data): ForPage {
+  /** The cover, and the child's question about it. While one waits there is no button to ask it twice. */
+  const covering = (why: Parameters<typeof coverFor>[0], buttons?: Parameters<typeof coverFor>[1]) => {
+    const cover = coverFor(why, buttons);
+    const about = cover.ask ? aboutCover(data, cover.ask, tab.url, now) : null;
+    return about ? { ...cover, line: about.line, ask: about.waiting ? null : cover.ask } : cover;
+  };
   const until = graceUntil ?? (judged.deadline === null ? null : Date.parse(judged.deadline));
   const why = (judged.shut === 'fault' ? null : judged.shut) ?? (judged.question && until !== null && graceUntil === null ? stopsAt(judged.question)?.why : null) ?? 'fun-closed';
   const inMs = until === null ? 0 : Math.max(0, until - now);
   return {
     kind: 'leftajar-page', say,
-    cover: judged.shut && graceUntil === null ? coverFor(judged.shut, judged.buttons) : null,
+    cover: judged.shut && graceUntil === null ? covering(judged.shut, judged.buttons) : null,
     // Only a site the parents themselves put down as a game. One that is merely on no list may hold a drawing.
     game: closest(judge.sites, tab.url)?.kind === 'just-play' && !judge.heldWork(tab.url),
     stop: until === null ? null : {
-      inMs, at: until - offsetMs, cover: coverFor(why, []),
+      inMs, at: until - offsetMs, cover: covering(why, []),
       warnings: (judge.rules?.warnAt ?? []).filter((m) => m * 60_000 < inMs)
         .map((m) => ({ id: `warn-${m}-${why}`, inMs: inMs - m * 60_000, text: warning(m * 60, why) })),
     },
--- a/extension/src/enforce/page/main.ts
+++ b/extension/src/enforce/page/main.ts
@@ -31,7 +31,8 @@
     chrome.runtime.sendMessage<FromPage, Reply | undefined>({ kind: 'leftajar-page', do: what }).then((r) => { if (!r) throw new Error('No answer'); if (!r.ok) throw new Error(r.message); return r.value; }),
     new Promise<never>((_, fail) => { setTimeout(() => { fail(new Error('Leftajar did not answer. Try again in a moment.')); }, ms); }),
   ]);
-  const act = (what: Exclude<FromPage['do'], { what: 'hello' | 'here' }>): Promise<string> => ask(what).then(String);
+  // A press may wait behind two looks at slow pages. Saying it failed when it did not is worse than waiting.
+  const act = (what: Exclude<FromPage['do'], { what: 'hello' | 'here' }>): Promise<string> => ask(what, 20_000).then(String);
   keepToOurselves(signal); // first of all, and before we listen for typing ourselves: words to us are not work on the page
   const curtain = new Curtain(typed, act, signal);
   const corner = new Corner(act, signal);
--- a/extension/src/enforce/page/curtain.ts
+++ b/extension/src/enforce/page/curtain.ts
@@ -50,7 +50,7 @@
     card.setAttribute('aria-label', cover.title);
     const status = statusLine();
     const words = this.#typed.words();
-    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), el('p', 'This page is still here underneath, just as you left it.', 'margin:.4rem 0'));
+    card.append(el('h1', cover.title, 'font-size:1.8rem;line-height:1.2;margin:0 0 .6rem'), el('p', cover.body, 'margin:.4rem 0'), ...(cover.line ? [el('p', cover.line, 'margin:.8rem 0;font-weight:600')] : []), el('p', 'This page is still here underneath, just as you left it.', 'margin:.4rem 0'));
     for (const b of cover.buttons) card.append(button(buttonWords[b], () => this.#act({ what: 'press', button: b }), status));
     if (cover.ask) { const what = cover.ask; card.append(button(what === 'time' ? 'Ask for 15 more minutes' : 'Ask for this site', () => this.#act({ what: 'ask', for: what, words: null }), status)); }
     card.append(status);
--- a/parent/src/child-now.ts
+++ b/parent/src/child-now.ts
@@ -15,7 +15,7 @@
 import { readSite } from './typed-site.ts';
 
 /** What this laptop holds, so the child can see it with home out of reach. `used` includes minutes not sent yet. */
-export type ChildNow = Held & { /** By the server's clock. */ at: string; asks: readonly { ask: Ask; /** Has home got it? */ sent: boolean; answer: AskAnswer | null; /** Nobody answered in time, so it may be asked again. */ lapsed?: boolean }[] };
+export type ChildNow = Held & { /** By the server's clock. */ at: string; asks: readonly { ask: Ask; /** Has home got it? */ sent: boolean; answer: AskAnswer | null; /** Nobody answered in time, so it may be asked again. */ lapsed?: boolean; /** Home said it cannot take it. */ refused?: boolean }[] };
 /** enforce/ hands these over. The page never calls checkIn: only the laptop's worker may say which rules it holds. */
 export type MyControls = {
   /** Only this laptop's own time can be spoken of here: a claim does not say which laptop. */
@@ -177,10 +177,11 @@
 
 /** What a grown-up decided and what is still being asked, by name, because a person decided it. */
 function told(now: ChildNow, at: string, timeZone: string): Html | false {
-  const asks = now.asks.map(({ ask, sent, answer, lapsed }) => {
+  const asks = now.asks.map(({ ask, sent, answer, lapsed, refused }) => {
     const what = ask.kind === 'time' ? askWhat(ask.minutes) : new URL(ask.url).hostname.replace(/^www\./, '');
-    const said = lapsed ? (sent ? 'Nobody answered, and nobody said no.' : 'It did not reach your grown-ups in time.') + ' You can ask again, or go and find them.'
-      : !answer ? (sent ? 'Your grown-ups have it. No answer yet? Go and ask them.' : 'Not sent yet. It goes when this laptop is back in touch with home. You can go and ask.')
+    const said = refused ? 'Home could not take it. Go and ask a grown-up.'
+      : lapsed ? (sent ? 'Nobody answered, and nobody said no.' : 'It did not reach your grown-ups in time.') + ' You can ask again, or go and find them.'
+      : !answer ? (sent ? 'It is on their page at home. No answer yet? Go and ask them.' : 'Not sent yet. It goes when this laptop is back in touch with home. You can go and ask.')
       : `${answer.by} said ${answer.says}.${answer.note ? ` “${answer.note}”` : ''}`;
     return html`<li data-key="${ask.id}"><p><b>You asked for ${what}</b> <small>${lapsed ? sayWhen(ask.at, Date.parse(at), timeZone) : clockAt(ask.at, timeZone)}</small></p><p>${said}</p></li>`;
   });
--- a/extension/test/enforce/home.test.ts
+++ b/extension/test/enforce/home.test.ts
@@ -162,11 +162,11 @@
   await laptop.boot();
   const { ask, myTime, myAnswers } = childPages(laptop);
   expect((await ask('monday')).ok).toBe(true);
-  expect(await myAnswers()).toEqual([null]);
+  expect(await myAnswers()).toEqual(["on the grown-ups' page at home. No answer yet. You can go and ask, too."]);
   await laptop.sleep(day);
   expect((await ask('tuesday')).ok).toBe(true);
   expect(await myTime()).toMatchObject([{ ask: { id: 'monday' }, lapsed: true, answer: null }, { ask: { id: 'tuesday' }, lapsed: false }]);
-  expect(await myAnswers()).toEqual([nobody, null]);
+  expect(await myAnswers()).toEqual([nobody, "on the grown-ups' page at home. No answer yet. You can go and ask, too."]);
   await laptop.sleep(2 * day); // not for ever: it would only say again and again that nobody came
   expect((await myTime()).map((a) => a.ask.id)).toEqual(['tuesday']);
 });
@@ -179,7 +179,7 @@
   await ask('away');
   await laptop.sleep(day);
   expect((await ask('again')).ok).toBe(true);
-  expect(await myAnswers()).toEqual(['it did not reach your grown-ups in time. You can ask again, or go and find them.', null]);
+  expect(await myAnswers()).toEqual(['it did not reach your grown-ups in time. You can ask again, or go and find them.', 'saved here, but it has not reached home yet. Ring or go and ask.']);
 });
 test('the day turns at 04:00, so asking again after midnight is still the same ask', async () => {
   const { laptop, alex } = await joined();
--- a/extension/test/enforce/mended.test.ts
+++ b/extension/test/enforce/mended.test.ts
@@ -265,12 +265,12 @@
   const tab = l.chrome.open(cloudgame);
   await l.look();
   const ask = () => l.act({ what: 'ask', for: 'time', words: null }, tab);
-  expect(await ask()).toContain('Asked');
+  expect(await ask()).toContain('Saved');
   expect(await ask()).toContain('already');
   await l.sleep(8 * 24 * 60);
   await l.pass(60);
   await home.family.cleanUp();
-  expect(await ask()).toContain('Asked');
+  expect(await ask()).toContain('Saved');
 });
 test.each([['ask', false], ['ask', true], ['press', false], ['press', true]] as const)('a crafted address in one %s does not keep a stop away (worker killed: %s)', async (how, kill) => {
   const { l, alex, control } = await online(undefined, { ...draftOf(exampleRules.juniper), unlisted: 'ask' });
--- a/parent/test/control-browser.ts
+++ b/parent/test/control-browser.ts
@@ -463,7 +463,7 @@
   const [old, away, fresh] = await asks.allInnerTexts();
   assert.match(old!, /yesterday at 17:01[^]*Nobody answered, and nobody said no\. You can ask again, or go and find them\./i);
   assert.match(away!, /It did not reach your grown-ups in time\. You can ask again, or go and find them\./);
-  assert.match(fresh!, /Your grown-ups have it\. No answer yet\?/);
+  assert.match(fresh!, /It is on their page at home\. No answer yet\?/);
   await shot(page, 'child-nobody-answered');
   await audit(page);
 });
```

## The new test file

```diff
--- /dev/null
+++ b/extension/test/enforce/ask-fails.test.ts
@@ -0,0 +1,216 @@
+import { DatabaseSync } from 'node:sqlite';
+import { readdirSync } from 'node:fs';
+import { join } from 'node:path';
+import { exampleRules } from '@leftajar/contract/example';
+import { ApiError } from '@leftajar/contract';
+import { expect, onTestFinished, test } from 'vitest';
+import { draftOf, openHome } from './home.ts';
+import { Laptop, cloudgame, said } from './laptop.ts';
+
+// One row for each thing that can fail between the tap and the answer.
+const juniper = draftOf(exampleRules.juniper);
+async function joined() {
+  const laptop = new Laptop({});
+  const home = await openHome(() => laptop.time);
+  onTestFinished(async () => { await home.close(); });
+  const place = await home.join();
+  /** Which call of the laptop's fails, and how. */
+  const broken: { name: string; error: Error | null } = { name: '', error: null };
+  const call = ((name: string, input: never, signal?: AbortSignal) => (name === broken.name && broken.error ? Promise.reject(broken.error) : (place.call as never as (...a: unknown[]) => Promise<unknown>)(name, input, signal))) as typeof place.call;
+  laptop.line = async () => ({ ...place, call });
+  const alex = await home.parent();
+  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
+  const control = async () => (await alex('control', {})).children[0]!;
+  return { laptop, home, alex, control, broken };
+}
+const tap = async (laptop: Laptop, id = 'q1') => {
+  const reply = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'keep-ask', ask: { id, at: new Date(laptop.time).toISOString(), words: null, kind: 'time', minutes: 15 } } });
+  await laptop.enforcer.settled();
+  return reply;
+};
+const childSees = async (laptop: Laptop) => {
+  const reply = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'my-time' } });
+  return (reply as { value: { asks: { sent: boolean; refused?: boolean; answer: { says: string } | null }[] } }).value.asks;
+};
+const ids = async (control: () => Promise<{ asks: { ask: { id: string } }[] }>) => (await control()).asks.map((a) => a.ask.id);
+
+test('1 home is off at the tap: kept, said so, and it arrives once', async () => {
+  const { laptop, home, control } = await joined();
+  await laptop.boot();
+  home.net.online = false;
+  await tap(laptop);
+  expect(await childSees(laptop)).toMatchObject([{ sent: false }]);
+  home.net.online = true;
+  await laptop.pass(90);
+  expect(await ids(control)).toEqual(['q1']);
+  expect(await childSees(laptop)).toMatchObject([{ sent: true }]);
+});
+test('2 the worker dies at every step before it is sent: it still arrives', async () => {
+  const { laptop, home, control } = await joined();
+  await laptop.boot();
+  home.net.online = false;
+  await tap(laptop);
+  laptop.chrome.killWorker();
+  home.net.online = true;
+  await laptop.boot();
+  await laptop.pass(90, { kill: true });
+  expect(await ids(control)).toEqual(['q1']);
+});
+test('3 the reply to the question is lost: sent again, one card', async () => {
+  const { laptop, home, control } = await joined();
+  await laptop.boot();
+  home.net.loseNextReply = 'ask';
+  await tap(laptop);
+  await laptop.pass(90);
+  expect(await ids(control)).toEqual(['q1']);
+  expect(await childSees(laptop)).toMatchObject([{ sent: true }]);
+});
+test('4 home loses its copy after saying it had it: it comes back', async () => {
+  const { laptop, home, control } = await joined();
+  await laptop.boot();
+  await tap(laptop);
+  await laptop.pass(30);
+  expect(await ids(control)).toEqual(['q1']);
+  const file = readdirSync(home.dataDir).find((f) => /\.(db|sqlite)$/.test(f))!;
+  const db = new DatabaseSync(join(home.dataDir, file));
+  db.exec('DELETE FROM asks');
+  db.close();
+  expect(await ids(control)).toEqual([]);
+  await laptop.pass(11 * 60);
+  expect(await ids(control)).toEqual(['q1']);
+});
+test('5 the route for counted minutes is broken: the question still goes', async () => {
+  const { laptop, home, control, broken } = await joined();
+  laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await laptop.pass(30);
+  broken.name = 'sendCounted';
+  broken.error = new ApiError('internal', 'broken');
+  home.net.online = false;
+  await laptop.pass(180);
+  await tap(laptop);
+  home.net.online = true;
+  await laptop.pass(180);
+  expect(await ids(control)).toEqual(['q1']);
+});
+test('6 home refuses it: the child is never told a grown-up has it', async () => {
+  const { laptop, control, broken } = await joined();
+  await laptop.boot();
+  broken.name = 'ask';
+  broken.error = new ApiError('bad-request', 'no');
+  await tap(laptop);
+  await laptop.pass(30);
+  expect(await ids(control)).toEqual([]);
+  expect(await childSees(laptop)).toMatchObject([{ sent: false, refused: true }]);
+});
+test('7 the reply carrying the answer is lost: the next one brings it', async () => {
+  const { laptop, home, alex } = await joined();
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await tap(laptop);
+  await laptop.pass(30);
+  await alex('answerAsk', { askId: 'q1', says: 'no', note: 'After tea', minutes: null, open: null });
+  home.net.loseNextReply = 'checkIn';
+  await laptop.pass(90);
+  expect(await childSees(laptop)).toMatchObject([{ answer: { says: 'no' } }]);
+  expect(said(tab)).toContain('Alex said not this time. After tea');
+});
+test('8 asleep while it is answered: seen on waking', async () => {
+  const { laptop, alex } = await joined();
+  await laptop.boot();
+  await tap(laptop);
+  await laptop.pass(30);
+  await alex('answerAsk', { askId: 'q1', says: 'yes', note: null, minutes: 15, open: null });
+  await laptop.sleep(120);
+  expect(await childSees(laptop)).toMatchObject([{ answer: { says: 'yes' } }]);
+});
+test('9 nobody answers: next day no live card at home, and the child reads that nobody did', async () => {
+  const { laptop, control } = await joined();
+  await laptop.boot();
+  await tap(laptop);
+  await laptop.pass(30);
+  expect(await ids(control)).toEqual(['q1']);
+  await laptop.sleep(24 * 60);
+  expect(await ids(control)).toEqual([]);
+  expect(await childSees(laptop)).toMatchObject([{ sent: true, lapsed: true, answer: null }]);
+});
+test('10 a page that never answers does not make the tap look failed', async () => {
+  const { laptop } = await joined();
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await laptop.pass(30);
+  const send = laptop.chrome.api.tabs.sendMessage;
+  laptop.chrome.api.tabs.sendMessage = (async (id: number, message: never) => (id === tab.id ? new Promise<never>(() => undefined) : send(id, message))) as typeof send;
+  laptop.chrome.api.scripting.executeScript = (async () => new Promise<never>(() => undefined)) as never;
+  const other = laptop.chrome.open('https://example.org/');
+  const began = performance.now();
+  const reply = await laptop.chrome.send({ kind: 'leftajar-page', do: { what: 'ask', for: 'time', words: null } }, other);
+  const took = performance.now() - began;
+  console.log('tap answered after ms', Math.round(took), JSON.stringify(reply));
+  expect(took).toBeLessThan(8000);
+  await laptop.enforcer.settled();
+}, 60_000);
+
+test('11 the covered page says where the question is, and a no is on it, not behind it', async () => {
+  const { laptop, home, alex } = await joined();
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await laptop.pass(61 * 60);
+  const cover = () => tab.page.heard.at(-1)?.cover as { ask: string | null; line?: string } | null | undefined;
+  expect(cover()).toMatchObject({ ask: 'time' });
+  home.net.online = false;
+  await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
+  expect(cover()).toMatchObject({ ask: null, line: 'You asked for more time: saved here, but it has not reached home yet. Ring or go and ask.' });
+  home.net.online = true;
+  await laptop.pass(90);
+  expect(cover()).toMatchObject({ ask: null, line: "You asked for more time: on the grown-ups' page at home. No answer yet. You can go and ask, too." });
+  const askId = (await alex('control', {})).children[0]!.asks[0]!.ask.id;
+  await alex('answerAsk', { askId, says: 'no', note: 'After tea', minutes: null, open: null });
+  await laptop.pass(60);
+  expect(cover()).toMatchObject({ ask: 'time', line: 'You asked for more time: Alex said not this time. After tea' });
+});
+test('12 a yes to more time, heard the next day, does not pop up as if the minutes were there', async () => {
+  const { laptop, home, alex } = await joined();
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await tap(laptop);
+  await laptop.pass(30);
+  home.net.online = false;
+  await alex('answerAsk', { askId: 'q1', says: 'yes', note: null, minutes: 15, open: null });
+  await laptop.sleep(24 * 60);
+  home.net.online = true;
+  await laptop.pass(90);
+  expect(said(tab).join(' ')).not.toContain('said yes');
+});
+
+test('13 with home there, the covered page says so at once, not at the next half minute', async () => {
+  const { laptop } = await joined();
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await laptop.pass(61 * 60);
+  await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
+  expect((tab.page.heard.at(-1)?.cover as { line?: string }).line).toContain("on the grown-ups' page");
+});
+test('14 an old yes is not left on a page that has shut again', async () => {
+  const { laptop, alex } = await joined();
+  const tab = laptop.chrome.open(cloudgame);
+  await laptop.boot();
+  await laptop.pass(61 * 60);
+  await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
+  const askId = (await alex('control', {})).children[0]!.asks[0]!.ask.id;
+  await alex('answerAsk', { askId, says: 'yes', note: null, minutes: 15, open: null });
+  await laptop.pass(20 * 60);
+  const cover = tab.page.heard.at(-1)?.cover as { ask: string | null; line?: string };
+  expect(cover.ask).toBe('time');
+  expect(cover.line).toBeUndefined();
+});
+test('15 asked with the clock a day ahead and home away: it still goes once home is back', async () => {
+  const { laptop, home, control } = await joined();
+  await laptop.boot();
+  home.net.online = false;
+  await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'keep-ask', ask: { id: 'q1', at: new Date(laptop.time + 24 * 3600_000).toISOString(), words: null, kind: 'time', minutes: 15 } } });
+  await laptop.enforcer.settled();
+  home.net.online = true;
+  await laptop.pass(90);
+  expect(await ids(control)).toEqual(['q1']);
+});
```
