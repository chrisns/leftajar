# Asking for more time or a site: from tap to answer

23 December 2026. Against `leftajar-next/trial` (0.2 and 0.3 joined). Tried on a clone, which is thrown away: the whole change is the patch at the end. **Nothing here has run on a Chromebook or a real phone.**

**PROVEN** = run here. **DOCUMENTED** = read in our source or papers, not run. **GUESS** = reasoning.

## The answer

**Keep what is built. Make one rule: a question is for the day it was asked, which turns at 04:00, on the laptop, at home and on the parent page.** Nobody answering is just that day ending, and the child is told so. Then six small mends and one box removed.

| | |
|---|---|
| Product code | 66 lines added, 59 removed, 14 files |
| New routes, tables, permissions, packages, stored fields, notices | None |
| Removed | "Ask for a site" typed by hand on the child's page |

## Tap to answer: what happens

| Step | Exactly |
|---|---|
| **Tap** | On a shut page: "Ask for 15 more minutes" or "Ask for this site". On the child's page: "Ask for more time" (5, 10, 15 or 30, and why if they like). That button is gone while a time question waits, so it cannot be refused |
| **Saved** | "Saved for your grown-ups. Go and tell them too." True with home on or off |
| **Sent** | At once. With home out of reach it is kept and sent at the next contact, **that day only**. A help site is never asked for |
| **Parents see** | A card: "Give 15 min", "Other", "No"; or "Look and answer", "No". A "no" already given today for the same thing is on the card. The page looks again every minute and when picked up. Nothing rings |
| **Answered** | The first answer wins, and the second parent is told. While a time question is on a parent's screen, "Give 15 min" under the child's name **is** its answer |
| **Child hears** | A note pops up, over our cover too: in a second or so while the laptop is in use, else at its next half-minute tick (DOCUMENTED). A yes opens the page. Their lists say who said what |
| **Nobody answers** | At 04:00 the card goes. The child's lists say "Nobody answered, and nobody said no. You can ask again." |
| **Never reached home** | It is not sent late. "It did not reach your grown-ups in time. You can ask again." |
| **Listed** | The child's last six from the past week, so Friday's question is still there on Monday |
| **Limits** | One time question waiting. Five site questions, which never block a time question |

## Faults in what is built, and what mends each

Each row was seen failing on unchanged code unless it says DOCUMENTED.

| # | Exact steps | What happens now | Mend |
|---|---|---|---|
| **1** | A page stays covered (unlisted site). The child taps Ask. A parent says no | **The "no" is drawn under our own cover.** The child reads "The answer will pop up here" and it never does. `tune/17.md` suspected this from reading and said it "has not been seen". It now has been (below) | The cover lets each new note stay above it (`curtain.ts`, `corner.ts`, `box.ts`) |
| **2** | Ask at 17:00. Open the parent page next morning | The card is still there with a live "Give 15 min", which gives **today's** minutes (that part DOCUMENTED). It stays for all the kept days | Server shows and accepts today's only |
| **3** | `keptDays` 14. Answer a question. Wait 8 days, clean up | It is listed again as unanswered and can be answered again (`FIX-QUEUE.md` NC4, known) | The same date test |
| **4** | Ask. Nobody answers. Next day look at "What you asked for" | The question has vanished without a word | "Nobody answered" |
| **5** | Ask for five sites, then for more time | "A lot of questions are waiting already" (NE5, the part still open) | The limit counts sites only |
| **6** | Home out of reach. Tap Ask | "Asked. The answer will pop up here." Nothing was sent | New words |
| **7** | Ask. A parent says yes. Lid shut until tomorrow | "Alex said yes." pops up, with no minutes behind it (that part DOCUMENTED) | No pop-up for an earlier day's time answer |
| **8** | A time question is on show. Tap "Give Rowan 15 min" under the child's name instead of on the card | The question stays up. The other parent's yes later gives a second 15 (that part DOCUMENTED) | That button answers the question |
| **9** | No limits set. Open "My time" on the "not open" page (DOCUMENTED) | It offers "Ask for 15 more minutes". A yes is refused for want of rules, and the parent reads "This has been answered already" | No button where there are no limits |

The typed site box goes because a shut page has its own button with the exact address, and an open page needs no question. NP2 (a half-typed help name kept and shown again) goes with it, since nothing keeps or shows a typed address now (DOCUMENTED; one already stored stays unseen until the next words are typed or sent).

**Where the new rule changes an earlier paper:** `spec/4-promise.md` table 10 and `TEST-PLAN.md` U47 let a site question wait 7 days. Here it ends at 04:00 like the other.

## Evidence

All PROVEN here on 23 December 2026. Headless Chromium 151, a pretend Chrome for the extension, the real server code.

| Check | Unchanged code | With the patch |
|---|---|---|
| New tests (6 laptop to server, 2 server) | 8 of 8 failed | All pass |
| Laptop tests and the two server ask files | | 92 of 92 |
| Those, with all server control, parent and contract tests | Smaller set: 179 of 179 | 244 of 244 (see note) |
| Parent and child pages in a browser (`control-browser.ts`) | All passed before | Every check passed (see note) |
| New browser checks for row 8 and the "said no" line | Both failed | Both pass |
| Extension end to end (`enforce-browser.ts`) | Not run | 27 passed, 0 failed, including a parent's note above a full-screen game |
| Type check, all packages | | Clean |

**Note.** The 244 and the page checks ran before two last small changes, both in the extension (no late send; each note exempt once). The 92, the end-to-end run, the type check and the cover test ran after them. With the late-send line taken out, its test fails: the child reads "Nobody answered".

**Checks I rewrote, because they held the old behaviour:** the server test "an ask waits for days", two browser checks (the typed site box, the words "No answer yet? Go and ask them."), and one word in `mended.test.ts`.

**The cover test** (script at the end). A cover, then a parent's "no":

```
before  top layer, bottom to top: note, cover.  Screen the same as with no note at all: true
after   top layer, bottom to top: cover, note.  Screen the same as with no note at all: false
```

The note was in the page both times, so a test that looks for its words passes while the child sees nothing.

**Not run:** the release, proof, rules and find tests, `mended-browser.ts`, the evening script, and anything on real hardware.

**To repeat**, in a patched copy:

```
npx vitest run server/test/control extension/test/enforce parent/test contract --maxWorkers=2
node parent/test/control-browser.ts
node extension/scripts/enforce-browser.ts
npm run typecheck
```

## What it gives up

- **A question nobody looks at by 04:00 is gone from the parent page, and no parent is told they missed it.** A site asked for at 21:00 and looked for at breakfast is lost. The child reads that nobody answered and taps again. If parents would rather keep site questions a second day, that is a second clock again, and two clocks caused rows 2 to 4.
- **No typed site question.** While fun is stopped or the laptop is closed for the night, the cover has no button, so no site can be asked for then. Before, it could be typed on the child's page.
- **A "no" over a cover lasts 12 seconds.** A child who was looking away sees the cover unchanged, and has to look at their list. If the cover is redrawn meanwhile, it hides the note again (DOCUMENTED).
- **A page that goes looking for our note could restyle it** and draw over the cover until the note goes, 12 seconds at most. The page underneath stays unusable, because the cover is a modal box (DOCUMENTED).
- **Two gifts can still happen:** the second parent taps "Give 15 min" before their page has shown a question up to a minute old, and the first parent then answers it from a page that has not seen the gift. The card's own look-first step narrows this and does not close it (DOCUMENTED).
- **If the other parent has just answered, "Give 15 min" under the name gives nothing and says who answered.** A second tap gives. That is one tap more than today, on purpose.
- **A card tapped in the minute after 04:00** disappears, gives nothing and says nothing (DOCUMENTED).
- **A yes to a site heard the next day still pops up "said yes"**, though "just today" has ended (DOCUMENTED).
- **Nothing rings a phone.** Answering works only with the parent page open, on the home network.

## Not worth doing

Phone notices for questions (count them for two weeks first). A wait after a "no". A list of missed questions for parents. A chat. Software answering.

## What it takes to adopt

- Put the two patch blocks below into one file, product first, and apply it in `leftajar-next/trial/` with `patch -p1`. A dry run on an unchanged copy was clean (PROVEN).
- **Use it instead of `two-NE5.patch`** (same lines of `my-time.ts`, `view.ts`, `child-now.ts`). It covers NC4. NC2 is still wanted and touches the same function in `asks.ts`: join by hand. `tune/17.md` part A mends row 1 another way: keep one of the two. I did not try any of these together.
- **Still to do by hand, on a test Chromebook:** (a) stay on an unlisted page, ask, say no on a phone: is the note readable over the cover? (b) ask, say yes, time the page opening, once while typing and once after 3 minutes still. (c) two phones, one table: card on one, "Give 15 min" under the name on the other, both orders.

## Patch: product code

```diff
--- a/contract/src/asks.ts
+++ b/contract/src/asks.ts
@@ -18,7 +18,7 @@
 ]);
 export type Ask = z.infer<typeof Ask>;
 
-/** First answer wins; the second gets 'conflict'. Silence is never a no: an ask waits. */
+/** First answer wins; the second gets 'conflict'. Silence is never a no: an ask ends, unanswered, at 04:00. */
 export const AskAnswerInput = z.object({
   askId: Id, says: z.enum(['yes', 'no']), note: ShortText.nullable(),
   /** A yes needs one of these. The server makes the order or changes the rules. */
--- a/extension/src/enforce/my-time.ts
+++ b/extension/src/enforce/my-time.ts
@@ -4,11 +4,13 @@
 import type { Asked, Data } from './state.ts';
 
 const week = 7 * 24 * 60 * 60_000;
-/** Still waiting for a grown-up. More minutes are asked for today; a site is forgotten at home after a week. Then the child may ask again. */
+/** A question is for the day it was asked, which turns at 04:00. After that nobody is waited for, here or at home. */
 export function isWaiting({ ask, answer }: Asked, now: number, zone: string): boolean {
-  if (answer !== null) return false;
-  return ask.kind === 'time' ? playDay(ask.at, zone) === playDay(new Date(now).toISOString(), zone) : now - Date.parse(ask.at) < week;
+  return answer === null && playDay(ask.at, zone) === playDay(new Date(now).toISOString(), zone);
 }
+/** What the child is shown, by both doors: the last week's, so that a Friday's question is still there on Monday. */
+export const shownAsks = (data: Data, now: number, zone: string): (Asked & { lapsed: boolean })[] =>
+  data.asks.filter((a) => now - Date.parse(a.ask.at) < week).slice(-6).map((a) => ({ ...a, lapsed: a.answer === null && !isWaiting(a, now, zone) }));
 /** For the child's own page. parent/ draws it with the words a grown-up sees. */
 export function myTime(data: Data, now: number): MyTime {
   const at = new Date(now).toISOString();
@@ -16,7 +18,7 @@
   const day = playDay(at, zone ?? 'Europe/London');
   return {
     at, day, rules: data.rules, orders: data.orders, used: zone ? usedNow(now, zone, data.used, data.notes, data.unsent) : null,
-    asks: data.asks.filter((a) => (a.answer ? playDay(a.answer.at, zone ?? 'Europe/London') === day : isWaiting(a, now, zone ?? 'Europe/London'))).slice(-5).map(({ ask, unsent, answer }) => ({ ask, sent: !unsent, answer })),
+    asks: shownAsks(data, now, zone ?? 'Europe/London').map(({ ask, unsent, answer, lapsed }) => ({ ask, sent: !unsent, answer, lapsed })),
   };
 }
 
@@ -27,7 +29,7 @@
   if (ask.kind === 'site' && isHelpSite(ask.url)) throw new Error('That page cannot be asked for.');
   const open = data.asks.filter((a) => isWaiting(a, now, data.rules[0]?.timeZone ?? 'Europe/London'));
   if (open.some(({ ask: a }) => (a.kind === 'time' ? ask.kind === 'time' : ask.kind === 'site' && a.url === ask.url))) throw new Error('You have asked already. It is waiting for an answer.');
-  if (open.length >= mostAsks) throw new Error('A lot of questions are waiting already.');
+  if (ask.kind === 'site' && open.filter((a) => a.ask.kind === 'site').length >= mostAsks) throw new Error('A lot of questions are waiting already.');
   data.asks = [...data.asks, { ask, unsent: true, answer: null }].slice(-30);
 }
 /** Said after the time it speaks of. It is finished from the start, so it changes no count. */
--- a/extension/src/enforce/messages.ts
+++ b/extension/src/enforce/messages.ts
@@ -30,7 +30,7 @@
 /** From the child's own page of pictures. Its asks and claims come with their ids, so either may be sent again. */
 export type Mine = { what: 'my-time' } | { what: 'keep-ask'; ask: Ask } | { what: 'keep-claim'; claim: Claim };
 /** What this laptop holds. `used` has the minutes not sent yet. */
-export type MyTime = { at: string; day: string; rules: Rules[]; orders: Order[]; used: Used | null; asks: { ask: Ask; sent: boolean; answer: AskAnswer | null }[] };
+export type MyTime = { at: string; day: string; rules: Rules[]; orders: Order[]; used: Used | null; asks: { ask: Ask; sent: boolean; answer: AskAnswer | null; lapsed: boolean }[] };
 export type Reply = { ok: true; value: unknown } | { ok: false; message: string };
 
 export type View = {
--- a/extension/src/enforce/view.ts
+++ b/extension/src/enforce/view.ts
@@ -1,7 +1,7 @@
 import { playDay, type Decide } from '@leftajar/contract';
 import { opensAt } from '@leftajar/rules';
 import { judgeAt } from './judge.ts';
-import { isWaiting } from './my-time.ts';
+import { shownAsks } from './my-time.ts';
 import type { View } from './messages.ts';
 import type { State } from './state.ts';
 import { coverFor } from './cover-words.ts';
@@ -21,8 +21,12 @@
   return {
     url, cover: about?.shut ? coverFor(about.shut, about.buttons) : null, opens: opens && whenAt(opens, at, zone),
     fun: pot?.question ? minutes(pot.funLeft) : null, trust: pot?.question ? minutes(pot.trustLeft) : null,
-    asks: data.asks.filter((a) => (a.answer ? playDay(a.answer.at, zone) === playDay(at, zone) : isWaiting(a, now, zone))).slice(-5)
-      .map(({ ask, answer }) => ({ text: asked(ask), answer: answer && `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}` })),
+    asks: shownAsks(data, now, zone).map(({ ask, unsent, answer, lapsed }) => ({
+      text: asked(ask) + (playDay(ask.at, zone) === playDay(at, zone) ? '' : ', ' + whenAt(ask.at, at, zone)),
+      answer: answer ? `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.${answer.note ? ' ' + answer.note : ''}`
+        : lapsed ? (unsent ? 'It did not reach your grown-ups in time. You can ask again.' : 'Nobody answered, and nobody said no. You can ask again.')
+          : unsent ? 'not sent yet. Go and tell them.' : null,
+    })),
     news: data.news.filter((n) => !n.id.startsWith('ask-')).slice(-5).map((n) => n.text), trouble: data.trouble,
   };
 }
--- a/extension/src/enforce/our-page.ts
+++ b/extension/src/enforce/our-page.ts
@@ -56,7 +56,7 @@
   drawn = key;
 
   const status = statusLine();
-  const wants = v.cover?.ask ?? (wanted ? null : 'time');
+  const wants = v.cover?.ask ?? (wanted || v.fun === null ? null : 'time');
   const why = document.createElement('input');
   why.placeholder = 'Say why, if you like';
   why.setAttribute('aria-label', 'Say why, if you like');
--- a/extension/src/enforce/link.ts
+++ b/extension/src/enforce/link.ts
@@ -1,5 +1,6 @@
 import { ApiError, playDay, whatIsWrongWith, type Call, type Order, type Output } from '@leftajar/contract';
 import { heard, notAfter, timeOf, type Reading } from '@leftajar/rules';
+import { isWaiting } from './my-time.ts';
 import { plain } from './small.ts';
 import type { Data, State } from './state.ts';
 import { news } from './words.ts';
@@ -100,7 +101,12 @@
 export async function sendAsks(tools: Tools, given?: Line): Promise<void> {
   const line = given ?? await tools.line();
   if (!line) return;
-  for (const { ask } of await tools.change((s) => s.data.asks.filter((a) => a.unsent))) {
+  // One whose day ended before it could be sent stays here: nobody is waited for, and the child reads that it never arrived.
+  const due = (s: State): Data['asks'] => {
+    const now = timeOf({ ...tools.read(), offsetMs: s.data.clock?.offsetMs ?? 0 });
+    return s.data.asks.filter((a) => a.unsent && isWaiting(a, now, s.data.rules[0]?.timeZone ?? 'Europe/London'));
+  };
+  for (const { ask } of await tools.change(due)) {
     try { await line.call('ask', ask, AbortSignal.timeout(20_000)); } catch (error) {
       if (!malformed(error) && !(error instanceof ApiError && (error.code === 'bad-request' || error.code === 'conflict'))) throw error;
       if (malformed(error)) await tools.change((s) => { s.data.trouble = 'A question could not be sent: ' + plain(error); });
@@ -137,6 +143,9 @@
       const asked = data.asks.find((a) => a.ask.id === answer.askId);
       if (!asked || asked.answer) continue;
       asked.answer = answer;
+      // A yes about time is for its own day. Heard later it brings no minutes, so it must not pop up as if it did.
+      const zone = data.rules[0]?.timeZone ?? 'Europe/London';
+      if (asked.ask.kind === 'time' && playDay(answer.at, zone) !== playDay(iso(serverNow), zone)) continue;
       addNews(data, 'ask-' + answer.askId, serverNow, `${answer.by} said ${answer.says === 'yes' ? 'yes' : 'not this time'}.` + (answer.note ? ' ' + answer.note : ''));
     }
     return reply.rulesVersion > said.rulesVersion && reply.rulesVersion !== data.refusedVersion;
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -263,7 +263,7 @@
         break;
       case 'finish': if (j.claim) finish(j.claim, now); said = 'Finished.'; break;
       case 'words': if (j.claim) sayWhatFor(j.claim, what.words); said = 'Thank you.'; break;
-      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Asked. The answer will pop up here.'; break;
+      case 'ask': ask(s, url, title, what, now); background(sendAsks(tools).catch(() => undefined)); said = 'Saved for your grown-ups. Go and tell them too.'; break;
     }
     await review(s);
     return said;
--- a/extension/src/enforce/page/box.ts
+++ b/extension/src/enforce/page/box.ts
@@ -1,5 +1,7 @@
 export const hardened = (css: string): string => ('all:initial;' + css).replaceAll(';', '!important;') + '!important';
 const ours = new WeakSet<EventTarget>();
+/** A new note pops up over the cover, and the cover lets it: once each, so that a page cannot reuse one to hide the cover. */
+export const notes = new WeakSet<EventTarget>();
 /**
  * What a child types into a box of ours is not for the page to hear. Called before the page has run, so ours is the first listener on the
  * window and nothing after it is told. The typing itself still happens. On a page that was open before we were, its own may come first.
--- a/extension/src/enforce/page/corner.ts
+++ b/extension/src/enforce/page/corner.ts
@@ -1,5 +1,5 @@
 import type { Act, Say, Strip } from '../messages.ts';
-import { box, button, buttonWords, el, statusLine } from './box.ts';
+import { box, button, buttonWords, el, notes, statusLine } from './box.ts';
 
 const noteMs = 12_000;
 /** The small strip with the time left and the buttons, and the notes that pop up above everything, a full-screen game included. */
@@ -27,6 +27,7 @@
     line.setAttribute('role', 'status');
     root.append(line);
     document.documentElement.append(host);
+    notes.add(host);
     host.showPopover();
     this.#notes.set(id, host);
     setTimeout(() => { host.remove(); this.#notes.delete(id); }, noteMs);
--- a/extension/src/enforce/page/curtain.ts
+++ b/extension/src/enforce/page/curtain.ts
@@ -1,5 +1,5 @@
 import type { Act, Cover } from '../messages.ts';
-import { box, button, buttonWords, el, hardened, statusLine } from './box.ts';
+import { box, button, buttonWords, el, hardened, notes, statusLine } from './box.ts';
 import type { Typed } from './typed.ts';
 
 const name = 'leftajar-cover';
@@ -26,7 +26,7 @@
     document.addEventListener('enterpictureinpicture', () => { if (this.#cover) this.#hold(); }, { capture: true, signal });
     document.addEventListener('fullscreenchange', () => { if (this.#cover) { this.#hold(); this.#raise(); } }, { signal });
     // Whatever the page opens above it, it goes above that. A page that takes it away or hides it gets it back within a quarter of a second.
-    document.addEventListener('toggle', (event) => { if (this.#cover && event.target !== this.#made?.frame && (event as ToggleEvent).newState === 'open') this.#raise(); }, { capture: true, signal });
+    document.addEventListener('toggle', (event) => { if (this.#cover && event.target !== this.#made?.frame && !notes.delete(event.target!) && (event as ToggleEvent).newState === 'open') this.#raise(); }, { capture: true, signal });
     const mend = setInterval(() => { if (this.#cover) this.#mend(); }, 250);
     signal.addEventListener('abort', () => { clearInterval(mend); });
   }
--- a/server/src/control/asks.ts
+++ b/server/src/control/asks.ts
@@ -41,6 +41,8 @@
       if (before.by_parent === by && first.print === printOf(input)) return { childId: row.child_id, answer: first.answer };
       throw new ApiError('conflict', `${before.by_parent} has already said ${first.answer.says}`);
     }
+    // Also stops an answered question being answered again once its answer has been cleared away.
+    if (row.at < dayBegan(core)) throw new ApiError('bad-request', 'That question was from before today. Nothing was changed');
     if (input.says === 'yes') sayYes(core, by, row.child_id, open<Ask>(core, row.sealed, aboutAsk(row.id)), input);
     const answer: AnswerRow = { ask_id: row.id, child_id: row.child_id, by_parent: by, at: core.now(), sealed: close(core, { says: input.says, note: input.note, print: printOf(input) } satisfies KeptAnswer, aboutAnswer(row.id)) };
     run(core.db, 'INSERT INTO ask_answers (ask_id, child_id, by_parent, at, sealed) VALUES (?, ?, ?, ?, ?)', answer.ask_id, answer.child_id, by, answer.at, answer.sealed);
@@ -80,12 +82,14 @@
 export const recentAnswers = (core: ControlCore, childId: string): AskAnswer[] =>
   all<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE child_id = ? AND at > ? ORDER BY at, rowid', childId, core.now() - answerDays * dayMs).map((r) => answerFrom(core, r).answer);
 
-/** For a parent: every one still waiting, oldest first, then today's answered ones. */
+/** 04:00 this morning. A question from before it is over. */
+const dayBegan = (core: ControlCore): number => endOfDay(addDays(dayNow(core), -1), core.household.timeZone);
+
+/** For a parent: today's only, those still waiting first, oldest first. */
 export function asksToShow(core: ControlCore, childId: string): ChildControl['asks'] {
-  const dayBegan = endOfDay(addDays(dayNow(core), -1), core.household.timeZone);
   const answers = new Map(all<AnswerRow>(core.db, 'SELECT * FROM ask_answers WHERE child_id = ?', childId).map((r) => [r.ask_id, r]));
-  const asks = all<Row>(core.db, 'SELECT * FROM asks WHERE child_id = ? AND at > ? ORDER BY at, rowid', childId, keptSince(core))
-    .map((row) => ({ row, answered: answers.get(row.id) })).filter(({ answered }) => !answered || answered.at >= dayBegan);
+  const asks = all<Row>(core.db, 'SELECT * FROM asks WHERE child_id = ? AND at >= ? ORDER BY at, rowid', childId, dayBegan(core))
+    .map((row) => ({ row, answered: answers.get(row.id) }));
   return [...asks.filter((a) => !a.answered), ...asks.filter((a) => a.answered)]
     .map(({ row, answered }) => ({ ask: open<Ask>(core, row.sealed, aboutAsk(row.id)), deviceId: row.laptop_id, answer: answered ? answerFrom(core, answered).answer : null }));
 }
--- a/parent/src/control.ts
+++ b/parent/src/control.ts
@@ -119,6 +119,8 @@
     const fun = funNow(held, time);
     return fun !== null && (justGiven(child.control, time) || fun.now === 'stopped' || withMore(held, fun, minutes, time) > fun.room);
   }
+  /** The question about time on this page. Minutes given from the child's card answer it, or a yes from the other phone gives them twice. */
+  const timeAsked = (childId: string): string | undefined => host.child(childId).control.asks.findLast((a) => a.answer === null && a.ask.kind === 'time')?.ask.id;
   /** Asks home first how things are: the other parent may have tapped a moment ago. */
   function give(id: string, childId: string, minutes: number, askId: string | undefined, step: Step): void {
     let look = false;
@@ -166,8 +168,14 @@
       if (notice !== null) { notice = null; options.changed(); }
       switch (pressed.dataset.do) {
         case 'seen': return true;
-        case 'give-15': { const id = newId(); give(owner, owner, 15, undefined, () => host.call('press', { childId: owner, id, press: { kind: 'give', minutes: 15 } })); return true; }
-        case 'give': sheets.open(giveSheet(host, owner)); return true;
+        case 'give-15': {
+          const [id, askId] = [newId(), timeAsked(owner)];
+          give(askId ?? owner, owner, 15, askId, askId
+            ? () => host.call('answerAsk', { askId, says: 'yes', note: null, minutes: 15, open: null })
+            : () => host.call('press', { childId: owner, id, press: { kind: 'give', minutes: 15 } }));
+          return true;
+        }
+        case 'give': { const askId = timeAsked(owner); sheets.open(giveSheet(host, owner, askId ? { askId } : {})); return true; }
         case 'stop': sheets.open(stopSheet(host, owner)); return true;
         case 'start': {
           // Every stop still to come or running, or one would be left behind.
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -91,11 +91,12 @@
   return waiting.length > 0 && html`<section class="asks" aria-label="Asked for">${waiting.map(({ child, ask }) => {
     const sender = senders.get(ask.id);
     const busy = sender?.state === 'busy' && 'disabled';
+    const no = child.control.asks.findLast(({ ask: a, answer }) => answer?.says === 'no' && (a.kind === 'time' ? ask.kind === 'time' : ask.kind === 'site' && a.url === ask.url))?.answer;
     const what = ask.kind === 'time' ? askWhat(ask.minutes) : siteWords({ domain: new URL(ask.url).hostname.replace(/^www\./, ''), path: null });
     const yes = ask.kind === 'time' ? html`<button class="main" data-do="yes" data-ask="${ask.id}" ${busy}>${busy ? 'Sending' : 'Give ' + minutesOf(ask.minutes)}</button><button data-do="yes-but" data-ask="${ask.id}" aria-label="Another amount for ${child.name}" ${busy}>Other</button>`
       : html`<button class="main" data-do="yes-but" data-ask="${ask.id}">Look and answer</button>`;
     return html`<div class="asking" data-key="${ask.id}"><p><b>${child.name}</b> asks for <b>${what}</b> <small>${sayWhen(ask.at, Date.parse(at), timeZone)}</small></p>
-      ${ask.words && html`<p class="quote">“${ask.words}”</p>`}<div class="buttons">${yes}<button class="quiet" data-do="no" data-ask="${ask.id}" aria-label="Say no to ${child.name}" ${busy}>No</button></div>
+      ${ask.words && html`<p class="quote">“${ask.words}”</p>`}${no && html`<p class="soft">${no.by} said no at ${clockAt(no.at, timeZone)}.</p>`}<div class="buttons">${yes}<button class="quiet" data-do="no" data-ask="${ask.id}" aria-label="Say no to ${child.name}" ${busy}>No</button></div>
       ${sender?.why && html`<p class="alarm" role="alert">${sender.why} ${sender.state === 'lost' && html`<button data-do="ask-again" data-ask="${ask.id}">Try again</button>`}</p>`}</div>`;
   })}</section>`;
 }
--- a/parent/src/child-now.ts
+++ b/parent/src/child-now.ts
@@ -1,4 +1,4 @@
-import { clockAt, reportableUrl, type Ask, type AskAnswer, type Call, type Claim, type DayNotes, type DayView } from '@leftajar/contract';
+import { clockAt, type Ask, type AskAnswer, type Call, type Claim, type DayNotes, type DayView } from '@leftajar/contract';
 import { drawRules, funWords } from './cards.ts';
 import type { Strip } from './day.ts';
 import { funNow, type Held } from './fun.ts';
@@ -6,15 +6,14 @@
 import { askWhat, buttonWords, homeworkWords, orderWords, siteWords } from './say.ts';
 import { createSender, newId } from './sender.ts';
 import { chips, createSheets, field, type Sheet } from './sheet.ts';
-import { createPicker } from './sheets/pick-site.ts';
 import { partsOf } from './sheets/session.ts';
 import { stopsOf, type MinuteStop } from './strips.ts';
 import { drawLook } from './look.ts';
 import { drawTold } from './told.ts';
-import { readSite } from './typed-site.ts';
+import { sayWhen } from './times.ts';
 
 /** What this laptop holds, so the child can see it with home out of reach. `used` includes minutes not sent yet. */
-export type ChildNow = Held & { /** By the server's clock. */ at: string; asks: readonly { ask: Ask; /** Has home got it? */ sent: boolean; answer: AskAnswer | null }[] };
+export type ChildNow = Held & { /** By the server's clock. */ at: string; asks: readonly { ask: Ask; /** Has home got it? */ sent: boolean; answer: AskAnswer | null; /** Its day ended with no answer. */ lapsed?: boolean }[] };
 /** enforce/ hands these over. The page never calls checkIn: only the laptop's worker may say which rules it holds. */
 export type MyControls = {
   /** Only this laptop's own time can be spoken of here: a claim does not say which laptop. */
@@ -29,12 +28,12 @@
 const iso = (ms: number): string => new Date(ms).toISOString();
 const whole = (ms: number): number => Math.floor(ms / minute) * minute;
 
-/** Words half typed outlive a closed sheet, a reload and an update of ours. Never an address of a help site. */
+/** Words half typed outlive a closed sheet, a reload and an update of ours. */
 const store = 'leftajar-half-typed';
-type Half = { /** Whose: a laptop that joins for another child gets another id. */ deviceId: string; words: string; site: string };
+type Half = { /** Whose: a laptop that joins for another child gets another id. */ deviceId: string; words: string };
 /** What a brother or sister left half typed is removed, never shown. */
 function readHalf(deviceId: string): Half {
-  const none = { deviceId, words: '', site: '' };
+  const none = { deviceId, words: '' };
   let kept: Partial<Half>;
   try { kept = JSON.parse(localStorage.getItem(store) ?? '{}') as Partial<Half>; } catch { return none; }
   // Kept by a version before 0.3, which did not say whose: this child was the one here then.
@@ -42,10 +41,7 @@
   localStorage.removeItem(store);
   return none;
 }
-function keepHalf(half: Half): void {
-  const typed = readSite(half.site);
-  localStorage.setItem(store, JSON.stringify({ ...half, site: 'help' in typed ? '' : half.site }));
-}
+const keepHalf = (half: Half): void => { localStorage.setItem(store, JSON.stringify({ deviceId: half.deviceId, words: half.words })); };
 
 export function createChildNow({ root, controls, call, day, date, changed }: Options) {
   const sheets = createSheets(root);
@@ -89,26 +85,6 @@
       sender: sending,
     };
   }
-  function askSite(): Sheet {
-    const sending = sender();
-    const half = readHalf(controls.deviceId);
-    const picker = createPicker(half.site, true);
-    const help = (): boolean => 'help' in readSite(half.site);
-    return {
-      title: () => 'Ask for a site',
-      body: () => html`${help() ? html`${field('site', 'Address', half.site, { mode: 'url', max: 2000 })}<p class="heads-up">You do not need to ask. That one is always open, and it is not noted.</p>` : picker.draw(false)}
-        ${field('words', 'Why? You can leave this empty', half.words, { hint: 'It is for my poster' })}`,
-      main: () => ({ words: 'Ask', off: help() || picker.chosen() === null }),
-      tap: (_, value) => { picker.tap(value); },
-      typed: (name, value) => { if (name === 'site') { half.site = value; picker.typed(value); } else half.words = value; keepHalf(half); },
-      press() {
-        const site = picker.chosen()!;
-        return send(sending, { id: newId(), at: at(), words: half.words.trim() || null, kind: 'site', title: '', url: reportableUrl('https://' + siteWords(site))! });
-      },
-      after: asked,
-      sender: sending,
-    };
-  }
   const send = (sending: ReturnType<typeof sender>, ask: Ask): Promise<boolean> => sending.start([() => controls.ask(ask)]);
   const asked = async (done: boolean): Promise<void> => { if (done) localStorage.removeItem(store); await refresh(); };
   /** After the time it speaks of, so it changes no count. A grown-up may give minutes back because of it. */
@@ -149,7 +125,7 @@
       const { big, small, lines } = funWords(fun, zone());
       return html`<section class="card my-time" aria-label="My time"><div><p class="big">${big}</p><p class="small">${small}</p></div>
         <div>${lines.map((l) => html`<p>${l}</p>`)}<p>${homeworkWords(fun.plan)} It never uses your fun time.</p></div>
-        <div class="buttons"><button class="main" data-do="ask-time">Ask for more time</button><button data-do="ask-site">Ask for a site</button></div>
+        ${!now.asks.some(({ ask, answer, lapsed }) => ask.kind === 'time' && !answer && !lapsed) && html`<div class="buttons"><button class="main" data-do="ask-time">Ask for more time</button></div>`}
         ${told(now, at(), zone())}</section>`;
     },
     under: (strip: Strip, deviceId: string): Html | false => {
@@ -165,7 +141,6 @@
       const { laptop = '', from = '', to = '' } = pressed.dataset;
       switch (pressed.dataset.do) {
         case 'ask-time': sheets.open(askTime()); return true;
-        case 'ask-site': sheets.open(askSite()); return true;
         case 'what': sheets.open(sayWhat(laptop, Date.parse(from), Date.parse(to))); return true;
         case 'look-rest': showRest = true; changed(); return true;
         default: return false;
@@ -176,11 +151,12 @@
 
 /** What a grown-up decided and what is still being asked, by name, because a person decided it. */
 function told(now: ChildNow, at: string, timeZone: string): Html | false {
-  const asks = now.asks.map(({ ask, sent, answer }) => {
+  const asks = now.asks.map(({ ask, sent, answer, lapsed }) => {
     const what = ask.kind === 'time' ? askWhat(ask.minutes) : new URL(ask.url).hostname.replace(/^www\./, '');
-    const said = !answer ? (sent ? 'Your grown-ups have it. No answer yet? Go and ask them.' : 'Not sent yet. It goes when this laptop is back in touch with home. You can go and ask.')
+    const said = !answer ? (lapsed ? (sent ? 'Nobody answered, and nobody said no. You can ask again.' : 'It did not reach your grown-ups in time. You can ask again.')
+        : sent ? 'It is waiting for your grown-ups. Go and tell them too.' : 'Not sent yet. It goes when this laptop is back in touch with home. You can go and ask.')
       : `${answer.by} said ${answer.says}.${answer.note ? ` “${answer.note}”` : ''}`;
-    return html`<li data-key="${ask.id}"><p><b>You asked for ${what}</b> <small>${clockAt(ask.at, timeZone)}</small></p><p>${said}</p></li>`;
+    return html`<li data-key="${ask.id}"><p><b>You asked for ${what}</b> <small>${sayWhen(ask.at, Date.parse(at), timeZone)}</small></p><p>${said}</p></li>`;
   });
   const orders = [...now.orders].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map((o) => html`<li data-key="${o.id}"><p><b>${orderWords(o, timeZone, at)}</b> <small>${o.by}, ${clockAt(o.at, timeZone)}</small></p></li>`);
   return asks.length + orders.length > 0 && html`<ul class="orders">${asks}${orders}</ul>`;
```

## Patch: tests

```diff
--- /dev/null
+++ b/extension/test/enforce/ask.test.ts
@@ -0,0 +1,84 @@
+import { expect, onTestFinished, test } from 'vitest';
+import { exampleRules } from '@leftajar/contract/example';
+import { draftOf, openHome } from './home.ts';
+import { Laptop, cloudgame, said } from './laptop.ts';
+
+const hour = 60; // laptop.sleep() is in minutes
+async function online() {
+  const l = new Laptop({});
+  const home = await openHome(() => l.time);
+  onTestFinished(() => home.close());
+  const alex = await home.parent();
+  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(exampleRules.juniper) });
+  const place = await home.join();
+  l.line = async () => place;
+  await l.boot();
+  await l.pass(30);
+  const send = async (url: string | null, what: object) => {
+    const reply = await l.chrome.send({ kind: 'leftajar-ours', url, do: what } as never) as { ok: boolean; value?: any; message?: string };
+    await l.enforcer.settled();
+    return reply;
+  };
+  const askTime = () => send(null, { what: 'ask', for: 'time', words: null });
+  const askSite = (url: string) => send(url, { what: 'ask', for: 'site', words: null });
+  const view = async () => (await send(null, { what: 'view' })).value.asks as { text: string; answer: string | null }[];
+  const control = async () => (await alex('control', {})).children[0]!;
+  return { l, home, alex, send, askTime, askSite, view, control };
+}
+
+test('nobody answers: next morning the card has gone, the child reads it, and may ask again', async () => {
+  const { l, askTime, view, control } = await online();
+  await askTime();
+  expect((await control()).asks).toHaveLength(1);
+  await l.sleep(14 * hour); // 07:01 the next day
+  await l.pass(60);
+  expect((await control()).asks).toEqual([]);
+  expect((await view())[0]?.answer).toBe('Nobody answered, and nobody said no. You can ask again.');
+  expect((await askTime()).ok).toBe(true);
+});
+test('a site question ends the same way, on the same morning', async () => {
+  const { l, askSite, view, control } = await online();
+  await askSite('https://hamsters.example/');
+  await l.sleep(14 * hour);
+  await l.pass(60);
+  expect((await control()).asks).toEqual([]);
+  expect((await view())[0]?.answer).toBe('Nobody answered, and nobody said no. You can ask again.');
+  expect((await askSite('https://hamsters.example/')).ok).toBe(true);
+});
+test('a question that never reached home does not say nobody answered it', async () => {
+  const { l, home, askTime, view, control } = await online();
+  home.net.online = false;
+  await askTime();
+  await l.sleep(14 * hour);
+  await l.pass(60);
+  expect((await view())[0]?.answer).toBe('It did not reach your grown-ups in time. You can ask again.');
+  home.net.online = true;
+  await l.pass(90);
+  expect((await control()).asks).toEqual([]);
+  // Sent late, it would be marked as sent and then read "Nobody answered", about people who never saw it.
+  expect((await view())[0]?.answer).toBe('It did not reach your grown-ups in time. You can ask again.');
+});
+test('five site questions never stop a question about time', async () => {
+  const { askTime, askSite } = await online();
+  for (const n of [1, 2, 3, 4, 5]) expect((await askSite(`https://site${n}.example/`)).ok).toBe(true);
+  expect((await askSite('https://site6.example/')).ok).toBe(false);
+  expect((await askTime()).ok).toBe(true);
+});
+test('the answer to the button says what is true with home on or off', async () => {
+  const { home, askTime } = await online();
+  home.net.online = false;
+  expect((await askTime()).value).toBe('Saved for your grown-ups. Go and tell them too.');
+});
+test('a yes heard the next day does not pop up as if the minutes were there, and is still listed', async () => {
+  const { l, alex, askTime, view, control } = await online();
+  const tab = l.chrome.open(cloudgame);
+  await l.look();
+  await askTime();
+  const { ask } = (await control()).asks[0]!;
+  await alex('answerAsk', { askId: ask.id, says: 'yes', note: null, minutes: 15, open: null }).catch((e: unknown) => e);
+  // The lid is shut before the laptop hears it, and opened next morning.
+  await l.sleep(14 * hour);
+  await l.pass(60);
+  expect(said(tab).filter((t) => /said yes/.test(t))).toEqual([]);
+  expect((await view())[0]?.answer).toBe('Alex said yes.');
+});
--- /dev/null
+++ b/server/test/control/ask-today.test.ts
@@ -0,0 +1,26 @@
+import { expect, test } from 'vitest';
+import { at, checking, day, failsAs, household, ready, start } from './helpers.ts';
+
+const time = { kind: 'time' as const, id: 'ask-1', at: at('16:59'), words: null, minutes: 15 };
+const yes = { askId: 'ask-1', says: 'yes' as const, note: null, minutes: 15, open: null };
+
+test('after 04:00 the question is gone from the parent page, and an old tap gives nothing', async () => {
+  const { alex, blue, clock, control } = await ready();
+  await blue.call('ask', time);
+  clock.now = Date.parse(at('03:59', '2026-12-09'));
+  expect((await control()).asks).toHaveLength(1);
+  clock.now = Date.parse(at('04:00', '2026-12-09'));
+  expect((await control()).asks).toEqual([]);
+  await expect(alex.call('answerAsk', yes)).rejects.toEqual(failsAs('bad-request', 'from before today'));
+  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
+});
+test('an answered question never comes back to be answered again, however long pictures are kept', async () => {
+  const { alex, sam, blue, clock, control, family } = await ready({ household: { ...household, keptDays: 14 } });
+  await blue.call('ask', time);
+  await alex.call('answerAsk', yes);
+  clock.now = start + 8 * day;
+  await family.cleanUp();
+  expect((await control()).asks).toEqual([]);
+  await expect(sam.call('answerAsk', yes)).rejects.toEqual(failsAs('bad-request', 'from before today'));
+  expect((await blue.call('checkIn', checking())).orders).toEqual([]);
+});
--- a/extension/test/enforce/mended.test.ts
+++ b/extension/test/enforce/mended.test.ts
@@ -265,12 +265,12 @@
   const tab = l.chrome.open(cloudgame);
   await l.look();
   const ask = () => l.act({ what: 'ask', for: 'time', words: null }, tab);
-  expect(await ask()).toContain('Asked');
+  expect(await ask()).toContain('Saved for your grown-ups');
   expect(await ask()).toContain('already');
   await l.sleep(8 * 24 * 60);
   await l.pass(60);
   await home.family.cleanUp();
-  expect(await ask()).toContain('Asked');
+  expect(await ask()).toContain('Saved for your grown-ups');
 });
 test.each([['ask', false], ['ask', true], ['press', false], ['press', true]] as const)('a crafted address in one %s does not keep a stop away (worker killed: %s)', async (how, kill) => {
   const { l, alex, control } = await online(undefined, { ...draftOf(exampleRules.juniper), unlisted: 'ask' });
--- a/server/test/control/asks.test.ts
+++ b/server/test/control/asks.test.ts
@@ -65,21 +65,17 @@
   expect(await blue.call('checkIn', checking())).toMatchObject({ orders: [], rulesVersion: 1 });
 });
 
-test('an ask waits for days without becoming a no, then goes; an answer is told for a week', async () => {
+test('an ask is for its day and never becomes a no; an answer is told for a week', async () => {
   const { alex, blue, clock, control, dataDir, family } = await ready();
   await blue.call('ask', time);
   await blue.call('ask', site);
   for (const words of ['new.example', 'for my poster', 'nearly at the end']) expect(everything(dataDir).includes(words), words).toBe(false);
-  clock.now = start + 3 * day;
   await alex.call('answerAsk', yes({ says: 'no', note: 'not tonight' }));
   expect((await control()).asks.map((a) => a.answer?.says)).toEqual([undefined, 'no']);
-  clock.now += day;
-  expect((await control()).asks).toHaveLength(1); // Yesterday's answered one is gone from the list.
-  clock.now = start + 7 * day;
-  await family.cleanUp();
-  expect((await control()).asks).toEqual([]);
+  clock.now = start + day;
+  expect((await control()).asks).toEqual([]); // Yesterday's are gone, answered or not.
   expect((await blue.call('checkIn', checking())).askAnswers).toHaveLength(1);
-  clock.now = start + 10 * day;
+  clock.now = start + 8 * day;
   await family.cleanUp();
   expect((await blue.call('checkIn', checking())).askAnswers).toEqual([]);
 });
--- a/parent/test/control-browser.ts
+++ b/parent/test/control-browser.ts
@@ -440,7 +440,7 @@
   await audit(page);
   await sheet(page).getByRole('button', { name: 'Ask for 15 min' }).click();
   await gone(page);
-  await page.getByText(/No answer yet\? Go and ask them/).waitFor();
+  await page.getByText(/It is waiting for your grown-ups/).waitFor();
   const [asked] = home.kids['juniper']!.asks;
   assert.equal(asked!.ask.words, 'One more level');
   asked!.answer = { askId: asked!.ask.id, says: 'no', note: 'After tea', by: 'Sam', at: '2026-12-22T16:42:00Z' };
@@ -461,19 +461,39 @@
   assert.equal(await typed(), 'nearly done');
   assert.match(await page.evaluate(() => localStorage.getItem('leftajar-half-typed')!), /"deviceId":"juniper-laptop"/);
 });
-await check('the child asks for a site, and a help site is never asked for or kept', { child: true, size: desktop }, async (page, home) => {
-  await button(page, 'Ask for a site').click();
-  await sheet(page).getByLabel('Address').fill('www.childline.org.uk');
-  await sheet(page).getByText(/You do not need to ask/).waitFor();
-  assert.ok(await sheet(page).getByRole('button', { name: 'Ask', exact: true }).isDisabled());
-  assert.doesNotMatch(await page.evaluate(() => JSON.stringify({ ...localStorage })), /childline/);
-  await sheet(page).getByLabel('Address').fill('museum.example/learn');
-  await sheet(page).getByRole('button', { name: 'Ask', exact: true }).click();
+await check('the child has one asking button, and it goes while a question waits', { child: true, size: desktop }, async (page, home) => {
+  await button(page, 'Ask for more time').click();
+  assert.equal(await page.getByText('Ask for a site').count(), 0);
+  await sheet(page).getByRole('button', { name: 'Ask for 15 min' }).click();
   await gone(page);
-  const { ask } = home.kids['juniper']!.asks[0]!;
-  assert.equal(ask.kind === 'site' && ask.url, 'https://museum.example/learn');
-  assert.doesNotMatch(JSON.stringify(home.said), /childline/);
+  await page.getByText('It is waiting for your grown-ups. Go and tell them too.').waitFor();
+  assert.equal(await button(page, 'Ask for more time').count(), 0);
+  assert.equal(home.kids['juniper']!.asks.length, 1);
+});
+await check('15 from the child\'s own card answers the question on show, and is one gift', {}, async (page, home) => {
+  const gifts = (): number => home.kids['rowan']!.orders.filter((o) => o.what.kind === 'give').length;
+  const before = gifts();
+  await button(page, 'Give Rowan 15 min').click();
+  await page.getByText('I am nearly at the end').waitFor({ state: 'detached' });
+  assert.equal(home.kids['rowan']!.asks[0]!.answer?.says, 'yes');
+  assert.equal(said(home, 'press').length, 0);
+  assert.equal(gifts(), before + 1);
 });
+await check('15 from the card after the other parent said no: told so and nothing given, then a second tap gives', { expect: /409/ }, async (page, home) => {
+  const gifts = (): number => home.kids['rowan']!.orders.filter((o) => o.what.kind === 'give').length;
+  const before = gifts();
+  home.kids['rowan']!.asks[0]!.answer = { askId: 'ask-time', says: 'no', note: null, by: 'Sam', at: '2026-12-22T16:42:00Z' };
+  await button(page, 'Give Rowan 15 min').click();
+  await page.getByText('Sam had already said no to Rowan. Your tap changed nothing.').waitFor();
+  assert.equal(gifts(), before);
+  await button(page, 'Give Rowan 15 min').click();
+  await page.getByText('Sam had already said no').waitFor({ state: 'detached' });
+  await page.waitForTimeout(800);
+  assert.equal(gifts(), before + 1);
+});
+await check('a no from earlier today is on the next card for the same thing', { before: (h) => { h.kids['rowan']!.asks.unshift({ ask: { id: 'earlier', at: '2026-12-22T15:00:00Z', kind: 'time', minutes: 15, words: null }, deviceId: 'rowan-laptop', answer: { askId: 'earlier', says: 'no', note: null, by: 'Sam', at: '2026-12-22T15:10:00Z' } }); } }, async (page) => {
+  await page.getByRole('region', { name: 'Asked for' }).getByText('Sam said no at 15:10.').waitFor();
+});
 await check('the child says a stretch was for school afterwards, and no count changes', { child: true, size: desktop }, async (page, home) => {
   const before = funLeft(home, 'juniper');
   await page.getByRole('button', { name: /Say what this was/ }).first().click();
```

## The cover experiment

Run from the clone's root: `node exp-cover.mjs shot.png`.

```js
// Is a parent's "no" visible to a child looking at the cover? Built page.js, real headless Chromium, fake chrome.runtime.
import { build } from 'esbuild';
import { chromium } from 'playwright';
const out = await build({ entryPoints: ['extension/src/enforce/page/main.ts'], bundle: true, format: 'iife', write: false, target: 'chrome120', charset: 'utf8' });
const fake = 'window.__l = []; window.chrome = { runtime: { id: "x", getURL: (p) => "chrome-extension://fake/" + p, sendMessage: async () => ({ ok: true, value: null }), onMessage: { addListener: (f) => window.__l.push(f) } }, dom: { openOrClosedShadowRoot: (e) => e.shadowRoot } };';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
await page.route('https://unlisted.example/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>x</title><body><h1>A page</h1></body>' }));
await page.addInitScript({ content: fake + '\n' + out.outputFiles[0].text });
await page.goto('https://unlisted.example/a');
await page.waitForTimeout(500);
const cover = { title: 'This site needs a yes first', body: 'Nobody has said no.', ask: 'site', buttons: [], fault: false };
const send = (say) => page.evaluate((m) => { for (const f of window.__l) f(m, {}, () => {}); }, { kind: 'leftajar-page', cover, game: false, stop: null, strip: null, say });
await send([]);
await page.waitForTimeout(600);
const clip = { x: 150, y: 0, width: 600, height: 90 };
const bare = await page.screenshot({ clip });
await send([{ id: 'ask-1', text: 'Sam said not this time. After tea' }]);
await page.waitForTimeout(800);
const after = await page.screenshot({ clip, path: process.argv[2] });
const cdp = await page.context().newCDPSession(page);
await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
const { nodeIds } = await cdp.send('DOM.getTopLayerElements');
const names = [];
for (const nodeId of nodeIds) names.push((await cdp.send('DOM.describeNode', { nodeId })).node.localName);
console.log(JSON.stringify({ browser: browser.version(), topLayerBottomToTop: names, noteInDocument: await page.evaluate(() => document.querySelectorAll('leftajar-note').length), screenTheSameAsWithNoNote: bare.equals(after) }));
await browser.close();
```
