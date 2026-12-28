# When the two parents disagree

22 December 2026. Base: `leftajar-next/trial` (0.2), read only. All runs were in a private copy, now deleted. Names are made up: Alex and Sam are the parents, Juniper the child.

PROVEN = I ran it. DOCUMENTED = a source says so. GUESS = neither.

## Short answer

**What is done stays done. What was promised today is kept or ended out loud. Tighter limits start tomorrow.** Each parent can act alone, at once, under their own name. Nobody approves anybody.

Most of this is built already. Six things are wrong when two parents pull different ways. I ran each on the unchanged code, and a patch (62 lines in, 19 out, six files, at the end) mends them:

| # | Fault today | After the patch |
|---|---|---|
| 1 | One parent opens a page as homework, the other takes that back. A page being typed in is covered within 31 seconds with no warning, and it says "Fun is closed now". The same happens when a site leaves the homework list | Two minutes and true words, then the cover |
| 2 | Taking back a gift already played leaves a hidden debt. The next gift pays the debt: the child reads "Alex gave you 15 more minutes" and stays shut out | Only unplayed minutes go back. The next 15 is worth 15 |
| 3 | A gift is taken back and the child is told nothing | One line, once |
| 4 | Alex moves tonight's closing time "from today". Sam's cut, set for tomorrow, lands on the child today under Alex's name. (The sheet does warn, in one line) | Alex's change goes into both days. Sam's cut waits for tomorrow |
| 5 | With "may take minutes" on, one parent's take stands though the other said "school", and cannot be undone | The setting is no longer offered |
| 6 | The child's page prints both parents' answers, so the child reads the argument | The child reads the one that stands. Parents still see both |

All PROVEN. The limits of 5 and 6 are under "What it gives up".

## Exact behaviour

"New" is in the patch. "Built" works now. "Queued" is another job's.

### What already happened
| Case | Result | Child sees | Parents see |
|---|---|---|---|
| One says "school", the other "own interest" | "School" stands for minutes, in either order. Minutes can only come back, once (built) | "Sam said school" (new) | Both answers, named (built) |
| For learning what school work looks like | Two different answers count as "cannot tell". The newest tap must not win (`docs/context/research/14.md`) | Nothing | Both answers |
| A parent thinks it was play | Say so. No minutes move. Talk, or change tomorrow (new) | The answer, unless the other said school | The answer |

### Today
| Case | Result | Child sees | Parents see |
|---|---|---|---|
| Both answer one request | First answer stands (built) | One answer | The second is told who had answered (built) |
| Child asks the second parent after a no | They may say yes. They should first see the no and who said it (queued: T15.1) | The new answer | Both |
| Alex gives 30, Juniper plays 20 of it, Sam takes it back | 10 go, 20 stay on record (new) | "10 minutes you had not used have been taken back. What you played is fine. Go and ask why." | "20 more minutes", Alex, no button |
| All 30 played | Refused: "That has been played already" (new) | Nothing | The reason |
| One gives, the other has stopped fun | Stop wins. Minutes are kept (built) | "Sam has stopped fun until 19:00." | Both, named |
| A page in use stops being homework | Two minutes, for that page only, not charged (new) | "About 2 min until this page stops being open as homework. Finish what you are doing." | As now |
| ... but a parent put the site on "Closed" | At once. This is the tool for harm (built) | "This site is closed" | As now |
| ... but fun is stopped | At once if the page is no longer homework (built) | The stop, with the name | As now |

### From tomorrow
| Case | Result |
|---|---|
| Limits differ | The last save stands and names who saved it (built; "last changed by" on the page is queued: redteam/13 Fix 1) |
| Sam set tomorrow, Alex changes today | Both days get Alex's change and nothing else moves. The sheet shows both days in words before saving (new) |
| A parent wants less tonight | "Stop fun". It is named, and minutes are kept |

**House rule for the grown-ups:** a disagreement is theirs. The child never carries messages between them. Use the list in `docs/future/co-parent-workflow/PLAN.md`. I add no second list.

## Evidence

**From running it.** The test at the end drives the real server and the real laptop code with a pretend Chrome.

- Unchanged code: A1, A2, A3, B, B2, C, D, F and G failed. PROVEN.
- Patched: 12 of 12 pass. The ten existing test files that touch these parts: 250 of 250. Types pass for extension, server and parent. PROVEN.
- Test G tries all 720 orders of two gifts, two spells of play and two take-backs. Unchanged: 160 orders left a debt and 56 gave a gift worth less than it said. Patched: 0 and 0. PROVEN.
- **My first patch was wrong.** Its two minutes followed the tab, not the page. Going between homework and a game in one tab gave 600 seconds of free play in 20 goes. An existing test caught it. The notice is now tied to the page's address, and test A6 gives 0 seconds. PROVEN.
- Fault 5 was run on the server directly, in both orders, with `mayTakeMinutes: true`. Sam answers "school". Alex answers "own interest", then calls `correct` with `way: 'take', minutes: 10`. The 10 minutes come off tomorrow. Undo says "A correction stays. Give minutes instead". Giving back says "More than was used". PROVEN. The setting is **off by default**. Test D below checks only that the button has gone.

**From the project's own rules.** `docs/topics/screens-homework.md` section 7: a kinder answer takes effect at once and undoes a swap, the order does not matter, and the child sees the final answer, never the argument. `docs/topics/time-policy.md` F2: two minutes' notice when a stop comes without warning. Faults 1, 5 and 6 break these.

**From research.** Opened by the project's co-parent notes on 22 December 2026, not again by me, so DOCUMENTED at second hand:

- Children who feel caught between parents do worse: 49 studies, link about 0.40. [Abstract, 6 August 2025](https://doi.org/10.1093/hcr/hqaf018). A link, not a cause.
- Open disagreement goes with harm. Parents simply differing does not. [Abstract, 2012](https://doi.org/10.1080/15374416.2012.651997).
- Each parent with parental responsibility may act alone, with some exceptions. [Children Act 1989, section 2(7)](https://www.legislation.gov.uk/ukpga/1989/41/section/2).
- The notes found no study of two parents judging homework from screens. That these exact rules help is a GUESS.

## What it costs

- 62 lines in and 19 out, plus one test file. No new table, setting, screen, account or paid service.
- One more row for each part-played gift that is taken back. Its id starts `kept-`.
- The new test file takes about 80 seconds on a busy desktop computer, half of it test G.
- Two saves instead of one when "today" is picked and something is waiting for tomorrow. If the second fails, tomorrow's limits are lost until the parent tries again. NP6 (one save for both) removes that gap, so **ship 4 with NP6 or after it**.

**Order.** Faults 2 and 3 together, then 1, 6, 5, then 4 with NP6. Redteam/13 Fix 3 already asks for the button in 5 to go. T15.1 matters as much as anything here, because it stops a child finding the softer parent by asking twice.

## How to prove it

1. Save the patch below as `disagree.patch` in a copy of `leftajar-next/trial`, save the test under its name, then `patch -p1 < disagree.patch`.
2. `npx vitest run extension/test/enforce/disagree.test.ts --maxWorkers=1`. Expect 12 passes. With only the test file added, the faults show.
3. On a real Chromebook with two phones, once: Sam opens a page as homework, Juniper types, Alex takes it back. Expect the two-minute line, then the cover, and the typing still there afterwards. **Not done yet.** No release on the tests alone.
4. After two weeks, each parent alone answers: "Did the laptop ever make you look like the bad one?" The child answers: "Did you ever have to tell one of us what the other said?" Any yes is a fault to mend.

**Think again if** a parent uses "Stop fun" most evenings to undo the other. That is a talk to have, not a feature to build.

## What it gives up

- **No taking minutes for a wrong "school".** A child can sometimes get away with one. The answer is a talk, a site listed as Fun, or a tighter tomorrow.
- **Two extra minutes** on a page that stops being homework.
- **A child can gain from asking both parents** until T15.1 is in.
- **The child is not told who took a gift back.** The laptop does not know. "Go and ask why" sends them to a parent.
- **The laptop still receives both answers.** Only the page leaves one out. A child with developer tools could read them.
- **Fault 5 is mended on the page only.** The server would still accept a take where the setting is already on, and the page no longer offers a way to turn it off. Check no child has it on before shipping. Refusing on the server too means changing an existing test.
- **One debt is left.** If a parent cuts limits *from today* to below what is already used, the next gift is still partly swallowed. Seen by reading, not run and not mended. "Tomorrow" is the default, so it should be rare (GUESS).
- **No notice if** the laptop slept, the extension restarted at that moment, or the page's address changed in the same half minute. Then the cover comes at once, as now.
- **"Fun until"** from both parents is left alone. NR7 covers it.

## Not worth building

Approval by both parents, a vote, a senior parent, private notes about the other parent, a count of who gives more, or an automatic referee. Each makes the software a side in the argument.

## The patch

~~~diff
--- a/extension/src/enforce/link.ts
+++ b/extension/src/enforce/link.ts
@@ -166,11 +166,18 @@
     data.answered.push(order.id);
     data.toAnswer.push({ id: order.id, at, result: order.what ? 'done' : 'cannot' });
-    if (order.what) addNews(data, 'order-' + order.id, Date.parse(at), news(order as Order, at, zone));
+    if (order.what && !order.id.startsWith('kept-')) addNews(data, 'order-' + order.id, Date.parse(at), news(order as Order, at, zone));
   }
+  // A promise must not disappear without a word. The laptop is not told who did it.
+  for (const { id, what } of data.orders) {
+    if (what.kind !== 'give' || what.day !== playDay(at, zone) || id.startsWith('kept-') || orders.some((o) => o.id === id)) continue;
+    const kept = orders.find((o) => o.id === 'kept-' + id)?.what;
+    const back = what.minutes - (kept?.kind === 'give' ? kept.minutes : 0);
+    addNews(data, 'back-' + id, Date.parse(at), `${back} minutes you had not used have been taken back. What you played is fine. Go and ask why.`);
+  }
   data.orders = orders.filter((o) => o.what) as Order[];
   const now = new Set(orders.map((o) => o.id));
   data.answered = data.answered.filter((id) => now.has(id));
   // Taken back or over: no longer true, so no longer shown.
-  data.news = data.news.filter((n) => !n.id.startsWith('order-') || now.has(n.id.slice(6)));
+  data.news = data.news.filter((n) => (n.id.startsWith('back-') ? playDay(new Date(n.at).toISOString(), zone) === playDay(at, zone) : !n.id.startsWith('order-') || now.has(n.id.slice(6))));
 }
 
--- a/extension/src/enforce/worker.ts
+++ b/extension/src/enforce/worker.ts
@@ -1,4 +1,4 @@
 import { Ask, Claim, destination, isHelpSite, readAddress, reportableUrl, type Decide } from '@leftajar/contract';
-import { finished, look as readClock, note, timeOf, warn, type Reading } from '@leftajar/rules';
+import { finished, look as readClock, note, stopsAt, timeOf, warn, type Reading } from '@leftajar/rules';
 import { finish, moveAlong, press, sayWhatFor } from './claims.ts';
 import { isAtHome } from './address.ts';
@@ -52,4 +52,6 @@
   /** When each open page was to stop, at the last look. Memory only: a worker stopped just before fun ends far away costs that page its two minutes, and no words. */
   const stopAt = new Map<number, number>();
+  /** Which page of each tab was homework at the last look. By address: going from homework to a game is worth no minutes. */
+  const workAt = new Map<number, string>();
   const pagesTold: Told = new Map();
   /** By the steady clock. Until then the time is in doubt. */
@@ -124,5 +126,5 @@
       const j = judged.get(tab.id)!;
       const until = noticeFor(data, tab, j, now, passed);
-      if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed') }]);
+      if (until !== null && until - now > doubtMs) say.set(tab.id, [...(say.get(tab.id) ?? []), { id: 'notice-' + until, text: warning((until - now) / 1000, 'fun-closed', workAt.get(tab.id) === tab.url) }]);
       return [tab.id, forPage(judge, tab, j, now, data.clock!.offsetMs, say.get(tab.id) ?? [], until)] as const;
     }));
@@ -131,4 +133,12 @@
     stopAt.clear();
     for (const [id, order] of orders) if (order.stop && !order.cover) stopAt.set(id, now + order.stop.inMs);
+    // Homework too: a parent may take it off the list while the child is writing in it.
+    for (const tab of seen.tabs) {
+      const j = judged.get(tab.id)!;
+      if (j.shut !== null) continue; // while it finishes it is still what it was
+      if (!isWork(j)) { workAt.delete(tab.id); continue; }
+      workAt.set(tab.id, tab.url);
+      if (j.question && !stopAt.has(tab.id)) stopAt.set(tab.id, Date.parse(stopsAt(j.question)?.at ?? '9999-01-01'));
+    }
     await comeBack(judge, [...judged.values()], now, data.clock!.offsetMs, data.grace?.until ?? null);
   }
@@ -185,6 +195,7 @@
     // Over, open again, or put there by a clock that ran ahead.
     if (data.grace && (now >= data.grace.until || data.grace.until > now + graceMs || (data.grace.tab === tab.id && j.shut === null))) data.grace = null;
-    const had = stopAt.get(tab.id);
-    if (!data.grace && (j.shut === 'no-time-left' || j.shut === 'fun-closed') && had !== undefined && (tab.showing || tab.busy)) {
+    const work = workAt.get(tab.id);
+    const had = work === undefined || work === tab.url ? stopAt.get(tab.id) : undefined;
+    if (!data.grace && (j.shut === 'no-time-left' || j.shut === 'fun-closed' || (j.shut === 'ask' && work === tab.url)) && had !== undefined && (tab.showing || tab.busy)) {
       const doubt = doubtUntil - read().steady;
       if (doubt > 0) data.grace = { tab: tab.id, url: tab.url, until: now + doubt };
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -81,5 +81,5 @@
       ${laptops.length === 0 && html`<p class="where not-yet">No laptop has joined yet</p>`}${laptops.map((l) => html`<p class="where${l.arrival === 'done' ? '' : ' not-yet'}">${laptops.length > 1 && nameOf(child, l.deviceId) + ': '}${arrivalWords(l.arrival)}</p>`)}
       <p>${order.by}, ${clockAt(order.at, timeZone)}</p></div>
-      ${!over && order.what.kind !== 'correct' && html`<button class="quiet" data-do="take-back" data-owner="${child.childId}" data-order="${order.id}" aria-label="Take back: ${words}" ${held(senders.get(child.childId))}>Take back</button>`}</li>`;
+      ${!over && order.what.kind !== 'correct' && !order.id.startsWith('kept-') && html`<button class="quiet" data-do="take-back" data-owner="${child.childId}" data-order="${order.id}" aria-label="Take back: ${words}" ${held(senders.get(child.childId))}>Take back</button>`}</li>`;
   })}</ul></section>`;
 }
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -1,7 +1,7 @@
-import { ClockTime, dayType, LocalDate, mostFunMinutes, RulesDraft, type DayType } from '@leftajar/contract';
+import { ClockTime, dayType, LocalDate, mostFunMinutes, RulesDraft, rulesFor, type DayType } from '@leftajar/contract';
 import { html, type Html } from '../html.ts';
 import { newestRules, senderFor, waitingRules, type Host } from '../host.ts';
 import { problemWith } from '../judge.ts';
-import { edited, firstRules, type Edit } from '../saving.ts';
+import { edited, firstRules, siteSaves, type Edit } from '../saving.ts';
 import { dayWords, minutesOf, tomorrowOf, trustWords, unlistedWords } from '../say.ts';
 import { longDate } from '../times.ts';
@@ -20,8 +20,10 @@
   const sender = senderFor(host, (e) => (e.code === 'conflict' ? 'The other parent has just changed these limits. Your changes are still here, now on top of theirs. Look, then save again.' : null));
   const control = () => host.child(childId).control;
-  const start = (): RulesDraft => newestRules(control()) ?? firstRules(host.timeZone(), control().day);
+  /** Both are in force one after the other: a change from today must not bring the other parent's forward. */
+  const both = () => { const [today, waiting] = [rulesFor(control().rules, control().day), waitingRules(control())]; return from === 'today' && today && waiting ? { today, waiting } : null; };
+  const start = (): RulesDraft => both()?.today ?? newestRules(control()) ?? firstRules(host.timeZone(), control().day);
   const draft = (): RulesDraft => edited(start(), kept.values());
-  let showing: DayType = dayType(start().calendar, control().day);
   let from: 'today' | 'tomorrow' = 'tomorrow';
+  let showing: DayType = dayType(start().calendar, control().day);
   let holiday = { name: '', first: '', last: '' };
   /** Times half typed are not times yet. */
@@ -63,5 +65,5 @@
       const waiting = waitingRules(control());
       return html`${first && html`<p class="heads-up">${name} has no limits yet: nothing is counted or shut. These numbers are only a place to start.</p>`}
-        ${waiting && html`<p class="heads-up">${waiting.savedBy} has changed these, starting tomorrow. You are looking at tomorrow's.</p>`}
+        ${waiting && html`<p class="heads-up">${waiting.savedBy} has changed these, starting tomorrow. You are looking at ${both() ? "today's. A change here is made in both" : "tomorrow's"}.</p>`}
         ${chips('showing', 'Which days?', (Object.keys(dayNames) as DayType[]).map((d) => ({ value: d, words: dayNames[d] })), showing)}
         ${stepper('fun', `${at(showing)}, fun for`, minutesOf(plan.funMinutes), plan.funMinutes > 0, plan.funMinutes < mostFunMinutes)}
@@ -74,5 +76,4 @@
         ${stepper('trust', 'Free minutes a day', minutesOf(rules.trustMinutes), rules.trustMinutes > 0, rules.trustMinutes < 120)}
         ${chips('past', 'When they are gone, "For school"', [{ value: 'stays-free', words: 'Stays free' }, { value: 'uses-fun', words: 'Uses fun time' }], rules.schoolPastTrust)}
-        ${chips('take', 'If it was not for school, may you take minutes?', [{ value: 'no', words: 'Never' }, { value: 'yes', words: 'Up to half a day' }], rules.mayTakeMinutes ? 'yes' : 'no')}
         ${chips('unlisted', 'A site on no list', [{ value: 'either', words: 'The child says' }, { value: 'just-play', words: 'Is fun' }, { value: 'ask', words: 'Ask first' }], rules.unlisted)}
         <p class="soft">${unlistedWords[rules.unlisted]}</p>
@@ -86,5 +87,6 @@
       if (kept.size === 0 && newestRules(control()) !== null) return html``;
       const [day, today] = [tomorrowOf(control().day), from === 'today'];
-      return well(dayWords(draft(), today ? control().day : day).join(' '), today && waitingRules(control()) !== null && 'This starts everything set for tomorrow today.');
+      const two = both();
+      return well(dayWords(draft(), today ? control().day : day).join(' '), two && dayWords(edited(two.waiting, kept.values()), day).join(' '));
     },
     main: () => ({ words: kept.size === 0 && newestRules(control()) !== null ? 'Nothing changed yet' : `Save, from ${from}`, off: problem() !== null || (kept.size === 0 && newestRules(control()) !== null) }),
@@ -104,5 +106,4 @@
         case 'trust': { const most = step(rules.trustMinutes, value, 120, 5); kept.set('trust', (d) => { d.trustMinutes = most; }); break; }
         case 'past': kept.set('past', (d) => { d.schoolPastTrust = value as RulesDraft['schoolPastTrust']; }); break;
-        case 'take': kept.set('take', (d) => { d.mayTakeMinutes = value === 'yes'; }); break;
         case 'unlisted': kept.set('unlisted', (d) => { d.unlisted = value as RulesDraft['unlisted']; }); break;
         case 'homework': for (const night of ['beforeSchool', 'other'] as const) {
@@ -122,4 +123,5 @@
     },
     press() {
+      if (both()) return sender.start(siteSaves(host.call, control(), [...kept.values()], 'today'));
       const rules = draft();
       const [basedOn, when] = [newestRules(control())?.version ?? 0, from];
--- a/parent/src/told.ts
+++ b/parent/src/told.ts
@@ -1,3 +1,3 @@
-import { clockAt, type Counted, type DayNotes } from '@leftajar/contract';
+import { clockAt, standing, type Counted, type DayNotes } from '@leftajar/contract';
 import { html, type Html } from './html.ts';
 import { answersIn, claimsIn, correctionsIn, countedAs, type Span } from './judge.ts';
@@ -14,4 +14,12 @@
   return parts.length > 0 ? 'Counted: ' + parts.join(', ') + '.' : 'Nothing was counted.';
 }
+/** On the child's page: how it stands, never the argument. An answer is left out if the other parent's "school" stands for all of it. */
+const settled = (notes: DayNotes): DayNotes => ({ ...notes, answers: notes.answers.filter((a) => {
+  for (let at = Date.parse(a.from); a.says !== 'school' && at < Date.parse(a.to); at += 60_000) {
+    const stands = standing(notes.claims, notes.answers, a.deviceId, new Date(at).toISOString());
+    if (stands?.says !== 'school' || stands.by === null || stands.by === a.by) return true;
+  }
+  return a.says === 'school';
+}) });
 export const answerLines = (notes: DayNotes, span: Span, timeZone: string): string[] => [
   ...answersIn(notes, span).map((a) => `${a.by} said ${{ school: 'school', 'own-interest': 'own interest', 'not-sure': 'not sure' }[a.says]} at ${clockAt(a.at, timeZone)}, for ${clockAt(a.from, timeZone)} to ${clockAt(a.to, timeZone)}.`),
@@ -22,5 +30,5 @@
 export function drawTold(notes: DayNotes, span: Span, who: string, timeZone: string, button: Html | false): Html {
   const guess = notes.suggestions.find((g) => g.deviceId === span.deviceId && Date.parse(g.from) < Date.parse(span.to) && Date.parse(g.to) > Date.parse(span.from) && g.says !== 'cannot-tell');
-  const lines = [...claimsIn(notes, span).map((c) => claimLine(c, who, timeZone)), countedLine(countedAs(notes, span)), ...answerLines(notes, span, timeZone),
+  const lines = [...claimsIn(notes, span).map((c) => claimLine(c, who, timeZone)), countedLine(countedAs(notes, span)), ...answerLines(who === 'You' ? settled(notes) : notes, span, timeZone),
     ...(guess ? [`Only a guess, from page names: ${guessWords[guess.says]}.`] : [])];
   return html`<div class="told-under"><div>${lines.map((l) => html`<p>${l}</p>`)}</div>${button}</div>`;
--- a/server/src/control/orders.ts
+++ b/server/src/control/orders.ts
@@ -1,8 +1,9 @@
 import { randomUUID } from 'node:crypto';
 import {
-  ApiError, arrival, canObey, clockAt, playDay, type ChildControl, type Input, type Laptop, type Order, type OrderAnswer, type PressInput,
+  ApiError, arrival, canObey, clockAt, playDay, pot, type ChildControl, type Input, type Laptop, type Order, type OrderAnswer, type PressInput,
 } from '@leftajar/contract';
 import { mustBeOpenable, noRules, rulesOn } from './rules.ts';
 import { close, dayNow, endOfDay, isSame, open, parent, type ControlCore } from './shared.ts';
+import { usedOn } from './used.ts';
 import { all, get, run, transaction } from '../db.ts';
 import { childNamed, type LaptopRow } from '../laptops.ts';
@@ -62,4 +63,6 @@
 export const addNew = (core: ControlCore, by: string, childId: string, what: Order['what']): void => add(core, by, childId, randomUUID(), what, null);
 
+/** The part of a gift that was taken back after it had been played. The laptop says nothing new of it, and it stays. */
+export const keptPart = 'kept-';
 export function takeBack(core: ControlCore, by: string, { childId, orderId }: Input<'takeBack'>): void {
   transaction(core.db, () => {
@@ -70,9 +73,21 @@
     // It would leave a correction on show that no longer moved anything.
     if (what.kind === 'correct') throw new ApiError('conflict', 'A correction stays. Give minutes instead');
+    if (orderId.startsWith(keptPart)) throw new ApiError('conflict', 'That has been played already');
+    const played = what.kind === 'give' && what.day === dayNow(core) ? playedOf(core, childId, orderId, what) : 0;
+    if (what.kind === 'give' && played === what.minutes) throw new ApiError('conflict', 'That has been played already');
     run(core.db, 'UPDATE orders SET taken_back_by = ?, taken_back_at = ? WHERE id = ?', by, core.now(), orderId);
-    record(core, parent(by), 'took-back', childId, describe(core, what));
+    if (what.kind === 'give' && played > 0) add(core, row.by_parent, childId, (keptPart + orderId).slice(0, 64), { ...what, minutes: played }, null);
+    record(core, parent(by), 'took-back', childId, describe(core, what) + (played > 0 ? `, ${played} of them played already and kept` : ''));
   });
 }
 
+/** Minutes of this gift that are gone already. Without them the next gift would first pay off a debt the child never made. */
+function playedOf(core: ControlCore, childId: string, orderId: string, gift: { day: string; minutes: number }): number {
+  const rules = rulesOn(core, childId, gift.day);
+  if (!rules) return 0;
+  const without = pot(rules, gift.day, ordersNow(core, childId).filter((o) => o.id !== orderId), null).funSeconds;
+  return Math.min(gift.minutes, Math.max(0, Math.ceil((usedOn(core, childId, gift.day).funSeconds - without) / 60)));
+}
+
 /** Everything that still matters, oldest first. */
 export const ordersNow = (core: ControlCore, childId: string): Order[] => read(core, childId, core.now()).map(({ order }) => order);
~~~

## The test: `extension/test/enforce/disagree.test.ts`

~~~ts
import { pot, readable } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { hamsters, Laptop, cloudgame, said, told } from './laptop.ts';
import { limitsSheet } from '../../../parent/src/sheets/limits.ts';
import { drawTold } from '../../../parent/src/told.ts';

const juniper = draftOf(exampleRules.juniper);
const child = 'child-1';
const site = { domain: 'hamsters.example', path: null };
async function house(draft = juniper) {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const [alex, sam] = [await home.parent('Alex'), await home.parent('Sam')];
  await alex('saveRules', { childId: child, basedOn: 0, from: 'today', draft });
  const control = async () => (await alex('control', {})).children[0]!;
  return { laptop, home, alex, sam, place, control };
}
const at = (clock: string, date = '2026-12-08') => date + 'T' + clock + ':00.000Z';

test('A1. Sam opened a page as homework. Alex takes it back at 19:30 while the child is writing in it', async () => {
  const { laptop, alex, sam } = await house();
  await sam('press', { childId: child, id: 'open', press: { kind: 'open-site', site, as: 'school', to: at('21:00') } });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters, { typed: true });
  await laptop.pass(150 * 60);
  expect(told(tab)?.cover).toBeNull();
  await alex('takeBack', { childId: child, orderId: 'open' });
  await laptop.pass(31);
  console.log('A1', JSON.stringify(told(tab)?.cover), said(tab));
  expect(told(tab)?.cover).toBeNull();
});
test('A2. Alex takes a homework site off the list at 19:30 while the child is writing in it', async () => {
  const { laptop, alex, sam } = await house({ ...juniper, sites: [...juniper.sites, { ...site, kind: 'school' }] });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters, { typed: true });
  await laptop.pass(150 * 60);
  expect(told(tab)?.cover).toBeNull();
  await sam('saveRules', { childId: child, basedOn: 1, from: 'today', draft: juniper });
  await laptop.pass(31);
  console.log('A2', JSON.stringify(told(tab)?.cover), said(tab));
  expect(told(tab)?.cover).toBeNull();
});
test('B. 60 minutes, Alex gives 30, 80 are played, Sam takes the 30 back, Alex gives 15', async () => {
  const { laptop, alex, sam, control } = await house();
  await laptop.boot();
  const tab = laptop.chrome.open(cloudgame);
  await alex('press', { childId: child, id: 'thirty', press: { kind: 'give', minutes: 30 } });
  await laptop.pass(80 * 60);
  expect(told(tab)?.cover).toBeNull();
  await sam('takeBack', { childId: child, orderId: 'thirty' });
  await laptop.pass(180);
  console.log('B after take back', JSON.stringify(told(tab)?.cover), (await control()).used);
  await alex('press', { childId: child, id: 'fifteen', press: { kind: 'give', minutes: 15 } });
  await laptop.pass(61);
  console.log('B after 15 more', (await control()).orders.map((o) => JSON.stringify(o.order.what)), JSON.stringify(told(tab)?.cover), JSON.stringify(told(tab)?.strip), said(tab));
  expect(told(tab)?.cover).toBeNull();
});
test('C. Sam: 15 minutes from tomorrow. Alex: fun may shut later, from today. The real limits sheet', async () => {
  const { alex, sam, control } = await house();
  const less = structuredClone(juniper);
  less.days.school.funMinutes = 15;
  await sam('saveRules', { childId: child, basedOn: 1, from: 'tomorrow', draft: less });
  const shown = { childId: child, name: 'Juniper', laptops: [], control: await control() };
  const host = { call: alex, sheets: { draw() {}, open() {} }, now: () => at('17:00'), timeZone: () => 'Europe/London', me: () => 'Alex', children: () => [shown], child: () => shown, refresh: async () => {}, signedOut() {} };
  const sheet = limitsSheet(host as never, child, new Map());
  sheet.typed!('closes-beforeSchool', '19:30');
  sheet.tap!('from', 'today');
  await sheet.press!();
  const after = (await control()).rules.map((r) => [r.startsOn, r.savedBy, r.days.school.funMinutes, r.nights.beforeSchool.funCloses]);
  console.log('C', JSON.stringify(after), 'foot:', sheet.foot!().text);
  expect((await control()).rules.find((r) => r.startsOn === '2026-12-08')!.days.school.funMinutes).toBe(60);
});
const counts = (as: 'fun' | 'trust', n: number) => Array.from({ length: n }, (_, i) => ({ at: new Date(Date.parse(at('16:00')) + i * 60_000).toISOString(), as, seconds: 60, claimId: as === 'trust' ? 'claim' : null }));
const limitsPage = async (alex: never, control: () => Promise<unknown>) => {
  const shown = { childId: child, name: 'Juniper', laptops: [], control: await control() };
  const host = { call: alex, sheets: { draw() {}, open() {} }, now: () => at('17:00'), timeZone: () => 'Europe/London', me: () => 'Alex', children: () => [shown], child: () => shown, refresh: async () => {}, signedOut() {} };
  return limitsSheet(host as never, child, new Map());
};
test('D. nobody is offered a way to take minutes for what was said about homework', async () => {
  const { alex, control } = await house();
  expect((await limitsPage(alex as never, control)).body().text).not.toContain('take minutes');
});
test('F. What the child reads when the two differ', async () => {
  const { alex, sam, place } = await house();
  await place.call('sendCounted', { minutes: counts('fun', 20) });
  const span = { childId: child, deviceId: place.deviceId, from: at('16:00'), to: at('16:20') };
  await alex('answer', { id: 'harsh', ...span, says: 'own-interest' });
  await sam('answer', { id: 'kind', ...span, says: 'school' });
  const notes = await place.call('myNotes', { localDate: null });
  const page = drawTold(notes, span, 'You', 'Europe/London', false).text;
  console.log('F', page, JSON.stringify(notes.answers.map((a) => [a.by, a.says])));
  expect(page).not.toContain('own interest');
  expect(page).toContain('Sam said school');
  expect(drawTold(notes, span, 'Juniper', 'Europe/London', false).text).toContain('Alex said own interest');
});

const typing = async (draft = juniper, until = '21:00') => {
  const all = await house(draft);
  await all.sam('press', { childId: child, id: 'open', press: { kind: 'open-site', site, as: 'school', to: at(until) } });
  await all.laptop.boot();
  const tab = all.laptop.chrome.open(hamsters, { typed: true });
  await all.laptop.pass(150 * 60);
  return { ...all, tab };
};
test('A3. the same where a site on no list needs a yes: two minutes and true words, then the cover', async () => {
  const { laptop, alex, tab } = await typing({ ...juniper, unlisted: 'ask' });
  await alex('takeBack', { childId: child, orderId: 'open' });
  await laptop.pass(31);
  expect(told(tab)?.cover).toBeNull();
  expect(said(tab)).toContain('About 2 min until this page stops being open as homework. Finish what you are doing.');
  await laptop.pass(125);
  expect(told(tab)?.cover?.title).toBe('This site needs a yes first');
});
test('A4. never against a stop, and never against a site a parent has shut', async () => {
  const one = await typing();
  await one.alex('press', { childId: child, id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  await one.laptop.pass(31);
  expect(told(one.tab)?.cover).toBeNull(); // homework goes on under a stop
  await one.alex('takeBack', { childId: child, orderId: 'open' });
  await one.laptop.pass(31);
  expect(told(one.tab)?.cover?.title).toContain('stopped fun');
  const two = await typing();
  await two.alex('takeBack', { childId: child, orderId: 'open' });
  await two.alex('saveRules', { childId: child, basedOn: 1, from: 'today', draft: { ...juniper, sites: [...juniper.sites, { ...site, kind: 'closed' }] } });
  await two.laptop.pass(31);
  expect(told(two.tab)?.cover?.title).toBe('This site is closed');
});
test('A6. homework then a game in the same tab, over and over after fun has shut, is worth nothing', async () => {
  const { laptop } = await house();
  await laptop.boot();
  const homework = 'https://www.bbc.co.uk/bitesize';
  const tab = laptop.chrome.open(homework);
  await laptop.pass(210 * 60);
  expect(told(tab)?.cover ?? null).toBeNull();
  let open = 0;
  for (let i = 0; i < 20; i++) {
    laptop.chrome.slip(tab, cloudgame);
    await laptop.look();
    for (let s = 0; s < 30; s += 5) { if ((told(tab)?.cover ?? null) === null) open += 5; await laptop.pass(5); }
    laptop.chrome.slip(tab, homework);
    await laptop.look();
    await laptop.pass(5);
  }
  console.log('A6 seconds of game', open);
  expect(open).toBe(0);
});
test('A5. an opening that ends at its own time gets no two minutes more', async () => {
  const { laptop, tab } = await typing(juniper, '19:40');
  await laptop.pass(9 * 60);
  expect(told(tab)?.cover).toBeNull();
  await laptop.pass(75);
  expect(told(tab)?.cover?.title).toBe('Fun is closed now');
});
test('B2. what is left is taken, what was played is not, once, and the child is told once', async () => {
  const { laptop, alex, sam, control } = await house();
  await laptop.boot();
  const tab = laptop.chrome.open(cloudgame);
  await alex('press', { childId: child, id: 'thirty', press: { kind: 'give', minutes: 30 } });
  await laptop.pass(80 * 60 + 40);
  await sam('takeBack', { childId: child, orderId: 'thirty' });
  await sam('takeBack', { childId: child, orderId: 'thirty' });
  await laptop.pass(31);
  const orders = (await control()).orders.map((o) => [o.order.id, o.order.by, o.order.what]);
  console.log('B2', JSON.stringify(orders), said(tab), (await control()).used);
  expect(orders).toHaveLength(1);
  await expect(sam('takeBack', { childId: child, orderId: 'kept-thirty' })).rejects.toThrow('played already');
  await laptop.pass(300);
  expect(said(tab).filter((s) => s.includes('taken back'))).toHaveLength(1);
  expect(said(tab).filter((s) => s.includes('gave you'))).toHaveLength(1);
  await laptop.sleep(12 * 60);
  expect(laptop.saved.news.filter((n) => n.id.startsWith('back-'))).toEqual([]);
});
test('G. every order of six things, two parents: a gift is always worth what it says, and nobody owes minutes', async () => {
  const same = structuredClone(juniper);
  for (const kind of ['school', 'weekend', 'holiday'] as const) same.days[kind] = { funMinutes: 60, funOpens: '04:00', laptopOpens: null };
  let time = Date.parse(at('09:00'));
  const home = await openHome(() => time);
  onTestFinished(async () => { await home.close(); });
  let place = await home.join();
  let [alex, sam] = [await home.parent('Alex'), await home.parent('Sam')];
  await alex('saveRules', { childId: child, basedOn: 0, from: 'today', draft: same });
  const left = async () => { const c = (await alex('control', {})).children[0]!; const p = pot(c.rules[0]!, c.day, readable(c.orders.map((o) => o.order)), c.used); return { left: p.funLeft / 60, owed: Math.max(0, c.used.funSeconds - p.funSeconds) / 60, gifts: c.orders.filter((o) => o.order.what?.kind === 'give') }; };
  const steps = ['give30', 'play50', 'back', 'give15', 'play20', 'back2'];
  const all = (list: string[]): string[][] => (list.length === 0 ? [[]] : list.flatMap((x, i) => all([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [x, ...r])));
  let [runs, short, owing, day] = [0, 0, 0, 0];
  let example = '';
  for (const order of all(steps)) {
    runs += 1; day += 1;
    time = Date.parse(at('09:00')) + day * 86_400_000;
    if (day % 25 === 0) { alex = await home.parent('Alex'); sam = await home.parent('Sam'); }
    let [isShort, isOwing] = [false, false];
    for (const step of order) {
      time += 60_000;
      const before = await left();
      if (step.startsWith('give')) {
        const minutes = Number(step.slice(4));
        await alex('press', { childId: child, id: step + '-' + runs, press: { kind: 'give', minutes } });
        if ((await left()).left - before.left < minutes - 1) isShort = true;
      } else if (step.startsWith('play')) {
        const minutes = Math.min(before.left, Number(step.slice(4)));
        const from = Math.ceil(time / 60_000) * 60_000;
        time = from + minutes * 60_000;
        if (minutes >= 1) await place.call('sendCounted', { minutes: Array.from({ length: Math.floor(minutes) }, (_, i) => ({ at: new Date(from + i * 60_000).toISOString(), as: 'fun' as const, seconds: 60, claimId: null })) });
      } else {
        const gift = before.gifts.at(-1);
        if (gift) await sam('takeBack', { childId: child, orderId: gift.order.id }).catch((e: Error) => { if (!/played already/.test(e.message)) throw e; });
      }
      if ((await left()).owed > 1) isOwing = true;
    }
    if (isShort) short += 1;
    if (isOwing) owing += 1;
    if (isShort && !example) example = order.join(' ');
  }
  console.log('G', JSON.stringify({ runs, short, owing, example }));
  expect({ runs, short, owing }).toEqual({ runs: 720, short: 0, owing: 0 });
}, 300_000);
~~~
