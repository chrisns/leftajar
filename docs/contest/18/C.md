# Term time, weekends, holidays, bedtimes, with nearly no upkeep

23 December 2026. All of this is 0.2 (limits). Nothing here has run on a real Chromebook.

**PROVEN** = I ran it (on a desktop computer, with stand-ins). **CODE** = read in our code, not run. **DOCUMENTED** = the owner's page says so. **GUESS** = judgement.

**In short:** a parent types each child's days off from the school's page. Nothing is fetched or built in. What is built (patch A, run and passing):

1. **A day off counts the moment it is added**, tonight's closing included, for one child or all of them, even while other changes wait for tomorrow.
2. **Taking one away never shortens tonight.** It starts tomorrow.
3. **A forgotten day off no longer keeps fun shut until mid-afternoon:** school-day fun opens at 09:00.
4. **The child is told** the rule for nights, the next days off, and to say if one is missing. A quiet line tells parents when a whole holiday may be missing.

A smaller extra (patch B), only if a parent ever makes homework shut at night: one tap for 30 more minutes of homework.

## 1. Exact behaviour

### What kind of day it is

| Day | Kind | Fun (starting numbers, a parent's to change) |
|---|---|---|
| Saturday or Sunday | weekend | 120 min from 08:00 |
| A weekday on the child's days-off list (holiday, half term, training day, bank holiday, snow) | holiday | 120 min from 08:00 |
| Any other weekday | school | 60 min from **09:00** (now: 15:30) |

A day runs from 04:00 to 04:00, UK time.

### Bedtime

"Bedtime" is a closing time, chosen by what **tomorrow** is:

| Tomorrow is | Fun shuts | Homework shuts |
|---|---|---|
| a school day | 19:00 | never, unless a parent sets a time |
| anything else | 20:00 | never, unless a parent sets a time |

- So Friday is late, Sunday is early, the last night of a holiday is early, and the night before a listed bank holiday is late.
- The child is warned 10 and 3 minutes before (CODE, `deliver.ts`, `warnAt`).
- Homework and help stay open (PROVEN for one Google document and Childline: open at 08:30 while fun was shut).
- Only web pages shut. The laptop does not lock or sign out.
- It is decided that "Fun until" moves only the end. The 0.2 code does not do that yet: it still lets "Fun until" open fun early (CODE, `case.ts`; known fault NR6).

### Days off: one small sheet, outside the limits sheet

Under "Limits and sites": **No school today** (only on a school day) and **See and add days off**.

| Press | What happens |
|---|---|
| No school today, then Add | Today becomes a holiday as soon as the laptop hears |
| Add tomorrow, in the evening | Tonight becomes a late night at once |
| Add weeks ahead | Listed now, felt when it comes |
| Add while other changes wait for tomorrow | Today gets the day off. The waiting changes still start tomorrow, with the day off in them |
| Remove | From tomorrow. A child told tonight is late keeps it |
| Sent twice, or both parents at once | One entry |
| More than one child | "Both" is chosen only if their coming lists match. If not, nobody is chosen |

Before pressing Add, the sheet says how many weekdays are off and what changes: "Juniper, tonight: fun shuts at 20:00, not 17:00." (from the test household). A wrong year shows up as a silly count.

One server call does it, in one transaction: every child or none.

### What the child and the parents read

Under "Your limits", on the child's page and on each child's card for parents:

- "Fun shuts at 19:00 when there is school the next day, and at 20:00 when there is not."
- "Next days with no school: Half term, Monday 8 February to Friday 12 February." (or "No days off are listed.")
- On the child's page only: "If you know of a day off that is not here, tell a grown-up."

The child is the one person sure to notice a missing day.

On the parents' page only, when no run of three weekdays off is listed soon enough: "A holiday may be missing from Juniper's list. Look at the school's dates." No badge, message or button. "Soon enough" is 60 days from the end of the last one.

### Patch B: late homework

Only when a parent has set a time for homework to shut. From an hour before it, the card shows **Homework, 30 min more**. It opens homework, not fun, for that night only, never past 04:00, and the child is told who did it. The closed page says: "If it has to be done tonight, go and ask a grown-up." The default is that homework never shuts, so **do not build B until that changes**.

## 2. Evidence

### What forgetting costs, over one school year (PROVEN by running our `planFor`)

Three real 2026-27 calendars, read 23 December 2026 (DOCUMENTED): two state schools (A and B) and one independent school (C). They are samples only. I filled the August dates myself.

| What was typed (figures are school A / B / C) | Days off with fun still shut at 10:00, opening 15:30 | The same, opening 09:00 | Hours of fun not offered | Nights shut an hour early |
|---|---|---|---|---|
| Nothing | 71 / 72 / 95 | **0 / 0 / 0** | 71 / 72 / 95 | 70 / 71 / 94 |
| Long holidays only (4 entries) | 21 / 22 / 21 | **0 / 0 / 0** | 21 / 22 / 21 | 21 / 22 / 21 |
| Plus half terms (7 entries) | 6 / 7 / 1 | **0 / 0 / 0** | 6 / 7 / 1 | 6 / 7 / 1 |
| Everything (13 / 13 / 8 entries, fewer if neighbouring days are joined) | 0 | 0 | 0 | 0 |

**Read it honestly:** 09:00 mends the shut day completely. It does **not** give back the second hour or the late night. Only typing does.

### A training day nobody typed (PROVEN by running `decide`, Friday, an unlisted games page)

| At 10:01 | Opening 15:30 | Opening 09:00 |
|---|---|---|
| Nothing given | shut | open, 60 min |
| Parent gives 15 min | **still shut** | open, 75 min |
| Parent gives 60 min | **still shut** | open, 120 min |

So with the present opening time, a parent who forgot the day cannot rescue it with "Give". Listing the day does. ("Fun until" also would, until NR6 is mended.)

### The present sheet loses the evening before

Days off now sit in the limits sheet, which starts changes tomorrow. Friday added on Thursday evening leaves Thursday shut at 19:00, and a snow day added that morning does nothing that day (PROVEN: the button reads "Save, from tomorrow"; also run on 22 December in `docs/future/calendar-and-routines/challenge.md`).

### The change (PROVEN, in a scratch clone of `leftajar-next/trial` with `two-NP1.patch`)

| Check, 23 December | Patch A | A and B |
|---|---|---|
| Type check, all five packages | passed | passed |
| `rules`, `contract`, `parent`, server control and extension enforcement tests (29 files) | 399 of 399 | 405 of 405 |
| `parent/test/control-browser.ts`, real browser, pretend household | 41 of 41 jobs | the late-homework job only: passed |
| `parent/test/mended-browser.ts`, two parents against the real server | 26 of 26 | not run |
| The sheet and the child's page, looked at in the screenshots | as described above | |

The tests include: a waiting laptop hears the evening before and tonight becomes 20:00; added then removed, tonight stays 20:00 and tomorrow is school; both children or neither; sent three times, one entry; and, with the real worker and server on a made-up clock, a shut game comes back within a minute of the day off being added.

Not run: the other server tests, the extension's browser scripts, any real laptop.

### Built-in bank holidays: tried, not worth it

I tried a five-line "every school is shut" rule (25 December to 1 January, Good Friday, Easter Monday, the two May Mondays, 1 to 21 August). With **nothing** typed it gives back 25 hours a year (71 to 46, 72 to 47, 95 to 70). Do not build it:

- once the long holidays are typed, only the May days are left for it to mend;
- the August part is wrong in Scotland, where some schools are back well before 21 August (a council's page, read 23 December 2026, DOCUMENTED);
- no screen lets a parent overrule it for one date.

Build it only if a parent says they will not type at all, and the home is in England.

Its Easter sum matched [GOV.UK's bank holiday file](https://www.gov.uk/bank-holidays.json) for 2024 to 2028 (read 23 December 2026).

### Not fetching school calendars

Earlier work (`docs/future/calendar-and-routines`, 22 December) opened real school feeds and found silent gaps. I did not repeat it, and nothing here depends on a feed.

## 3. What it costs

- **Money:** nothing. No service, key, account or timer.
- **Code, patch A:** 11 source files, two of them new and small, 145 lines added and 35 removed; about 200 lines of tests. One new server call. **The shape of saved rules does not change**, and no laptop enforcement code changes. The child's new lines arrive with an ordinary update.
- **Code, patch B:** 30 lines added, 5 removed. It adds a kind of order, so server and laptops must ship together.
- **Upkeep:** each child's days off once a year, from the school's own page: 4 entries for the worst gaps, about 7 to 9 for all but stray days (GUESS: ten minutes a child). If children share a school, once for all of them.
- **Order:** `docs/swarm/patches/two-NP1.patch` first. Without it, limits started "today" call that weekday a holiday.
- **Joining:** many waiting 0.2 patches touch the same files (among them NP6, NP8, NR1, RT13, RT16, RT18, RT21, NC1, NC5). Whoever joins them must merge by hand.

## 4. How to prove it

Already run: section 2. Still to do, with a **pretend** child on a real Chromebook:

1. At 18:55 before a school day, add tomorrow. At 19:01 a fun page is open. At 20:00 it shuts.
2. On a school day at 08:05, press No school today, then Add. A fun page opens.
3. On an unlisted weekday at 10:00, open a fun page: it opens and counts against 60 minutes.
4. Remove tomorrow's day off in the evening. Tonight's closing time on the child's page does not move.
5. Ask the child what the days-off lines mean. If they cannot say, reword them.

In 1 and 2, time from the press to the laptop obeying. Pass: two minutes or less (GUESS: the laptop holds a check-in open, CODE, `link.ts`, but nobody has timed it on a laptop). Two passes in a row before a real child.

## 5. What it gives up

- **A forgotten holiday still costs an hour of fun a day and an early night.** The table says how much.
- **On a school day, fun can now be played from 09:00.** A child at home ill has the same 60 minutes, sooner. If a Chromebook goes to school, they could play there: set 15:30 back for that child.
- Before 09:00 on a forgotten day off, fun is still shut.
- **A day added by mistake for today cannot be taken back on this sheet until tomorrow.** "Stop fun" works. So does Start: Today on the limits sheet, which also brings any waiting changes forward.
- More than the smallest fix: a new sheet and server call, where changing the old sheet's Start button would mend only the simplest case (no other change waiting, one child at a time).
- Days off cannot be typed until the child has limits.
- The parent page works only at home, so a parent already at work cannot add a snow day.
- A wrong date is not caught, except by the count, the child or a parent reading the line.
- The missing-holiday line cannot see a lone training day or 3 May.
- The next-day-off line reads only the days-off list. The saved shape also allows term dates, which no screen can set. The test household has some, so there the page can call tomorrow a holiday and name a later "next". Real rules start with none.
- Children cannot add days themselves.
- Closing is soft: the desktop, files and Android games carry on.
- No parent has agreed any of these numbers. 09:00 is mine.

**For a parent:** is 09:00 right? Will homework ever shut at night (patch B)?

## Appendix 1: how the table was counted

The dates typed were the three schools' published ones, 1 September 2026 to 31 August 2027, and are left out here. Each row of the table adds to the one above: long holidays, then half terms, then single days.

The count: for each day, compare `planFor` with everything typed against `planFor` with only that row typed. The training-day table calls `decide` with `firstRules` on Friday 22 January 2027 at 10:01, with and without a "give" order.

## Appendix 2: patch A

On `leftajar-next/trial` after `two-NP1.patch`.

```diff
--- a/contract/src/routes.ts
+++ b/contract/src/routes.ts
@@ -3,7 +3,7 @@
 import { Answer, AnswerInput, Claim, Correction, CorrectionInput } from './claims.ts';
 import { Order, OrderAnswer } from './orders.ts';
 import { Counted, Used } from './pot.ts';
-import { Rules, RulesDraft } from './rules.ts';
+import { Dates, Rules, RulesDraft } from './rules.ts';
 import { Site, SiteKind } from './sites.ts';
 import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
 import { limits } from './laptop.ts';
@@ -77,6 +77,8 @@
   answerAsk: route('parent', AskAnswerInput, AskAnswer),
   /** 'conflict' if somebody has saved since `basedOn`. From tomorrow unless a parent says today. */
   saveRules: route('parent', z.object({ childId: Id, basedOn: Count, from: z.enum(['today', 'tomorrow']), draft: RulesDraft }), Rules),
+  /** Days with no school. Apart from saveRules, so that it is one tap, for one child or all, whatever else is waiting for tomorrow. */
+  changeDaysOff: route('parent', z.object({ childIds: z.array(Id).min(1).max(20), change: z.enum(['add', 'remove']), name: ShortText, dates: Dates }), Nothing),
   notes: route('parent', z.object({ childId: Id, localDate: LocalDate.nullable() }), DayNotes),
   answer: route('parent', AnswerInput, Answer),
   correct: route('parent', CorrectionInput, Correction),
--- a/contract/src/rules.ts
+++ b/contract/src/rules.ts
@@ -8,7 +8,7 @@
 export const DayType = z.enum(['school', 'weekend', 'holiday']);
 export type DayType = z.infer<typeof DayType>;
 /** Both ends are included. */
-const Dates = z.object({ from: LocalDate, to: LocalDate }).refine((d) => d.from <= d.to, 'Ends before it starts');
+export const Dates = z.object({ from: LocalDate, to: LocalDate }).refine((d) => d.from <= d.to, 'Ends before it starts');
 /** One child's, typed by a parent from that school's own page once a year. Two schools need two. */
 export const Calendar = z.object({
   terms: z.array(Dates).max(20),
--- a/server/src/control/control.ts
+++ b/server/src/control/control.ts
@@ -9,7 +9,7 @@
 import { createNews } from './news.ts';
 import { dayNotes } from './notes.ts';
 import { ordersWithArrivals, press, takeBack, takenBackUnheard } from './orders.ts';
-import { rulesToHold, saveRules } from './rules.ts';
+import { changeDaysOff, rulesToHold, saveRules } from './rules.ts';
 import { search } from './search.ts';
 import { dayNow, type ControlCore } from './shared.ts';
 import { usedOn, usedOnDaysOf } from './used.ts';
@@ -34,6 +34,7 @@
     async takeBack(input, { caller }) { takeBack(core, caller.name, input); news.tell(input.childId); return {}; },
     async answerAsk(input, { caller }) { const { childId, answer } = answerAsk(core, caller.name, input); news.tell(childId); return answer; },
     async saveRules(input, { caller }) { const rules = saveRules(core, caller.name, input); news.tell(input.childId); return rules; },
+    async changeDaysOff(input, { caller }) { changeDaysOff(core, caller.name, input); for (const childId of new Set(input.childIds)) news.tell(childId); return {}; },
     async notes({ childId, localDate }, { caller }) { childNamed(core, childId); return dayNotes(core, caller, childId, localDate); },
     async answer(input, { caller }) { const answer = saveAnswer(core, caller.name, input); news.tell(input.childId); return answer; },
     async correct(input, { caller }) { const correction = saveCorrection(core, caller.name, input); news.tell(input.childId); return correction; },
--- a/server/src/control/rules.ts
+++ b/server/src/control/rules.ts
@@ -64,6 +64,35 @@
   }
 }
 
+/**
+ * It only adds or takes away one entry, so it needs no basedOn: two parents cannot undo each other, and a lost reply may be sent
+ * again. A day off counts at once, for tonight's closing too, beside whatever waits for tomorrow. Taking one away starts tomorrow:
+ * a child who was told tonight is a late night keeps it.
+ */
+export function changeDaysOff(core: ControlCore, by: string, { childIds, change, name, dates }: Input<'changeDaysOff'>): void {
+  const day = dayNow(core);
+  if (dates.to < day) throw new ApiError('bad-request', 'Those days are over');
+  transaction(core.db, () => {
+    for (const childId of new Set(childIds)) {
+      childNamed(core, childId);
+      const [today, newest] = [rowOn(core, childId, day), newestRow(core, childId)];
+      if (!newest) throw noRules();
+      const rows = change === 'add' && today && today.version !== newest.version ? [today, newest] : [newest];
+      const isIt = (d: { dates: { from: string; to: string } }): boolean => d.dates.from === dates.from && d.dates.to === dates.to;
+      const drafts = rows.map((row) => ({ row, before: draftOf(core, row) }));
+      if (drafts.every(({ before }) => before.calendar.daysOff.some(isIt) === (change === 'add'))) continue; // sent again
+      // All of them even if only one lacks it: the highest version wins, so today's alone would put out the one that waits.
+      for (const { row, before } of drafts) {
+        const others = before.calendar.daysOff.filter((d) => !isIt(d) && d.dates.to >= addDays(day, -400));
+        const draft = { ...before, calendar: { ...before.calendar, daysOff: change === 'add' ? [...others, { name, dates }] : others } };
+        mustBeRight(core, draft);
+        const starts = change === 'remove' ? addDays(day, 1) : day;
+        add(core, by, childId, newest.version, row.starts_on > starts ? row.starts_on : starts, draft, before);
+      }
+    }
+  });
+}
+
 /** May this site be opened for a while? The same check as for rules, so that no order can charge for homework or name a help site. */
 export function mustBeOpenable(core: ControlCore, rules: Rules, site: SiteRule): void {
   mustBeRight(core, { ...rules, sites: [...rules.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), site] });
--- /dev/null
+++ b/parent/src/breaks.ts
@@ -0,0 +1,41 @@
+import { addDays, dayType, type Calendar, type Rules } from '@leftajar/contract';
+import { longDate } from './times.ts';
+
+export const datesWords = ({ from, to }: { from: string; to: string }): string => (from === to ? longDate(from) : `${longDate(from)} to ${longDate(to)}`);
+/** How many weekdays they take off: what a parent checks before saving. */
+export function weekdaysIn({ from, to }: { from: string; to: string }): number {
+  let n = 0;
+  for (let d = from; d <= to && n <= 400; d = addDays(d, 1)) if (![0, 6].includes(new Date(d).getUTCDay())) n += 1;
+  return n;
+}
+export const comingDaysOff = (calendar: Calendar, day: string): Calendar['daysOff'] =>
+  calendar.daysOff.filter((d) => d.dates.to >= day).sort((a, b) => a.dates.from.localeCompare(b.dates.from));
+
+/** The rule, and not tonight's hour, so that it stays true when somebody has moved tonight. */
+export function nightsWords({ nights: { beforeSchool, other } }: Rules): string {
+  return beforeSchool.funCloses === other.funCloses ? `Fun shuts at ${other.funCloses} every night.`
+    : `Fun shuts at ${beforeSchool.funCloses} when there is school the next day, and at ${other.funCloses} when there is not.`;
+}
+export function nextDaysOff(calendar: Calendar, day: string): string {
+  const next = comingDaysOff(calendar, day)[0];
+  return next ? `Next days with no school: ${next.name}, ${datesWords(next.dates)}.` : 'No days off are listed.';
+}
+
+/**
+ * Is a proper break typed in? True if a run of three weekdays off is under way, or starts within 60 days of the end of the last one
+ * (of today, if none ended in the past 90 days). No English school we counted goes longer without one. It cannot see a lone day.
+ */
+export function breakListed(calendar: Calendar, day: string): boolean {
+  let [weekdays, began, since] = [0, '', day];
+  for (let n = -90; n <= 64; n++) {
+    const date = addDays(day, n);
+    const type = dayType(calendar, date);
+    if (type === 'weekend') continue;
+    if (type === 'school') { weekdays = 0; continue; }
+    if (++weekdays === 1) began = date;
+    if (weekdays < 3) continue;
+    if (date >= day) return began <= day || began <= addDays(since, 60);
+    since = addDays(date, 1);
+  }
+  return false;
+}
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -2,6 +2,7 @@
 import { funNow, heldBy, ofKind, type Fun, type Held } from './fun.ts';
 import { html, type Html } from './html.ts';
 import { waitingRules, type ShownChild } from './host.ts';
+import { nextDaysOff, nightsWords } from './breaks.ts';
 import { arrivalWords, askWhat, dayWords, homeworkWords, minutes, minutesOf, orderWords, siteWords, tomorrowOf, trustWords, unlistedWords } from './say.ts';
 import type { Sender } from './sender.ts';
 import { sayWhen } from './times.ts';
@@ -110,7 +111,7 @@
   const next = [...control.rules].sort((a, b) => a.version - b.version).at(-1);
   const tomorrow = tomorrowOf(control.day);
   return html`${rules ? html`<p>${dayWords(rules, control.day).slice(1).join(' ')}</p>` : html`<p>No limits today. Nothing is counted or shut.</p>`}
-    ${next && html`<p>${tomorrowWords(rules, rulesFor(control.rules, tomorrow) ?? next, control.day, tomorrow)}</p>`}
+    ${next && html`<p>${tomorrowWords(rules, rulesFor(control.rules, tomorrow) ?? next, control.day, tomorrow)}</p><p>${nightsWords(next)}</p><p>${nextDaysOff(next.calendar, control.day)}</p>`}
     ${rules && html`<p>${trustWords(rules)}</p><p>${unlistedWords[rules.unlisted]}</p>`}
     ${next && next !== rules && [trustWords, (r: Rules) => unlistedWords[r.unlisted]].filter((say) => !rules || say(rules) !== say(next)).map((say) => html`<p>From tomorrow: ${say(next)}</p>`)}`;
 }
--- a/parent/src/child-now.ts
+++ b/parent/src/child-now.ts
@@ -160,7 +160,7 @@
     },
     /** The same as a grown-up's, so that nothing is known about a child that the child cannot see. */
     look: (): Html | false => { const shown = day(); return shown !== null && notes !== null && notes.localDate === shown.localDate && drawLook(shown, notes, { owner: 'me', showRest }); },
-    rules: (): Html | false => now !== null && now.rules.length > 0 && html`<section class="told my-rules"><h2>Your limits</h2>${drawRules(now)}</section>`,
+    rules: (): Html | false => now !== null && now.rules.length > 0 && html`<section class="told my-rules"><h2>Your limits</h2>${drawRules(now)}<p>If you know of a day off that is not here, tell a grown-up.</p></section>`,
     press(pressed: HTMLElement): boolean {
       const { laptop = '', from = '', to = '' } = pressed.dataset;
       switch (pressed.dataset.do) {
--- a/parent/src/control.ts
+++ b/parent/src/control.ts
@@ -1,12 +1,14 @@
-import type { ApiError, Call, DayNotes, DayView, Overview } from '@leftajar/contract';
+import { dayType, rulesFor, type ApiError, type Call, type DayNotes, type DayView, type Overview } from '@leftajar/contract';
+import { breakListed } from './breaks.ts';
 import { askOf, drawAsks, drawOrders, drawRules, drawTime, justGiven } from './cards.ts';
 import type { Strip } from './day.ts';
 import { funNow, heldBy, ofKind, withMore } from './fun.ts';
 import { html, type Html } from './html.ts';
-import type { Host, ShownChild } from './host.ts';
+import { newestRules, type Host, type ShownChild } from './host.ts';
 import type { Edit } from './saving.ts';
 import { createSender, newId, type Sender, type Step } from './sender.ts';
 import { createSheets } from './sheet.ts';
+import { daysOffSheet } from './sheets/days-off.ts';
 import { giveSheet } from './sheets/give.ts';
 import { limitsSheet } from './sheets/limits.ts';
 import { openSiteSheet, sayNoSheet } from './sheets/open-site.ts';
@@ -155,8 +157,9 @@
         ${maySearch && html`<button class="quiet" data-do="search" data-owner="${childId}">Search ${child.name}'s days</button>`}`;
     },
     rules: (): Html | false => children.length > 0 && html`<section class="rules" aria-label="Limits and sites"><h2>Limits and sites</h2>
-      ${children.map(({ childId, name, control }) => html`<div data-key="${childId}"><h3>${name}</h3>${drawRules(control)}
+      ${children.map(({ childId, name, control }) => html`<div data-key="${childId}"><h3>${name}</h3>${drawRules(control)}${newestRules(control) && !breakListed(newestRules(control)!.calendar, control.day) && html`<p class="soft">A holiday may be missing from ${name}'s list. Look at the school's dates.</p>`}
         <button class="quiet" data-do="limits" data-owner="${childId}">${control.rules.length > 0 ? `Change ${name}'s limits` : `Set ${name}'s limits`}</button></div>`)}
+      ${children.some((c) => c.control.rules.length > 0) && html`<div data-key="days-off"><h3>Days with no school</h3>${children.some((c) => { const r = rulesFor(c.control.rules, c.control.day); return r !== null && dayType(r.calendar, c.control.day) === 'school'; }) && html`<button class="quiet" data-do="no-school">No school today</button>`}<button class="quiet" data-do="days-off">See and add days off</button></div>`}
       <div data-key="sites"><h3>Homework and other sites</h3><p>Homework sites never use fun time.</p><button class="quiet" data-do="sites">See and change the list</button></div>
       <div data-key="words"><h3>Words to point out</h3><p>In messages on Google documents. Nothing is sent to anybody.</p><button class="quiet" data-do="words">See and change the words</button></div></section>`,
     /** true if the tap was one of ours. */
@@ -177,6 +180,8 @@
         }
         case 'take-back': quick(owner, () => host.call('takeBack', { childId: owner, orderId: order })); return true;
         case 'press-again': void senderOf(owner).again().then(() => host.refresh()); return true;
+        case 'days-off': sheets.open(daysOffSheet(host)); return true;
+        case 'no-school': sheets.open(daysOffSheet(host, { day: children[0]!.control.day })); return true;
         case 'open-site': sheets.open(openSiteSheet(host, owner)); return true;
         case 'yes': {
           if (asked?.ask.kind !== 'time') return true;
--- a/parent/src/saving.ts
+++ b/parent/src/saving.ts
@@ -38,7 +38,8 @@
     // No term dates: past knownUntil, Monday to Friday are school days, and holidays are still taken off. So it is
     // yesterday: with today in it, limits that start today would call a school day a holiday.
     calendar: { terms: [], daysOff: [], knownUntil: addDays(day, -1), chosen: [] },
-    days: { school: plan(60, '15:30'), weekend: plan(120, '08:00'), holiday: plan(120, '08:00') },
+    // 09:00 on a school day too: they are normally at school by then, so a day off that nobody typed is not a day shut.
+    days: { school: plan(60, '09:00'), weekend: plan(120, '08:00'), holiday: plan(120, '08:00') },
     nights: { beforeSchool: { funCloses: '19:00', laptopCloses: null }, other: { funCloses: '20:00', laptopCloses: null } },
     trustMinutes: 30, schoolPastTrust: 'stays-free', mayTakeMinutes: false, warnAt: [10, 3],
   };
--- /dev/null
+++ b/parent/src/sheets/days-off.ts
@@ -0,0 +1,55 @@
+import { LocalDate, planFor, rulesFor, type Rules } from '@leftajar/contract';
+import { comingDaysOff, datesWords, weekdaysIn } from '../breaks.ts';
+import { html } from '../html.ts';
+import { newestRules, senderFor, type Host, type ShownChild } from '../host.ts';
+import { minutesOf } from '../say.ts';
+import { chips, field, well, type Sheet } from '../sheet.ts';
+
+const listOf = (child: ShownChild): string => JSON.stringify(comingDaysOff(newestRules(child.control)!.calendar, child.control.day).map((d) => d.dates));
+
+/** Days with no school, for one child or every child. Added, they count at once. Taken away, from tomorrow. */
+export function daysOffSheet(host: Host, given: { day?: string } = {}): Sheet {
+  const sender = senderFor(host);
+  const kids = (): ShownChild[] => host.children().filter((c) => newestRules(c.control) !== null);
+  const all = (): string => kids().map((c) => c.childId).join(' ');
+  // Two schools need two lists, so both are chosen only while the lists are the same.
+  let whose: string | null = new Set(kids().map(listOf)).size === 1 ? all() : null;
+  let typed = { name: '', first: given.day ?? '', last: '' };
+  const dates = () => ({ from: typed.first, to: typed.last < typed.first ? typed.first : typed.last });
+  const ready = (): boolean => LocalDate.safeParse(typed.first).success && dates().to >= kids()[0]!.control.day;
+  const chosen = (): ShownChild[] => kids().filter((c) => (whose ?? '').split(' ').includes(c.childId));
+  /** The two things a parent may not expect: tonight, and the day itself if it has begun. */
+  const effect = ({ name, control }: ShownChild): string[] => {
+    const now = rulesFor(control.rules, control.day);
+    if (!now) return [];
+    const then: Rules = { ...now, calendar: { ...now.calendar, daysOff: [...now.calendar.daysOff, { name: 'x', dates: dates() }] } };
+    const [before, after] = [planFor(now, control.day), planFor(then, control.day)];
+    return [
+      ...(before.type !== after.type ? [`${name}, today: ${minutesOf(after.funMinutes)} of fun, from ${after.funOpens}.`] : []),
+      ...(before.funCloses !== after.funCloses ? [`${name}, tonight: fun shuts at ${after.funCloses}, not ${before.funCloses}.`] : []),
+    ];
+  };
+  const sheet: Sheet = {
+    title: () => 'Days with no school',
+    body: () => html`${kids().map((child) => { const coming = comingDaysOff(newestRules(child.control)!.calendar, child.control.day); return html`<div class="ask-row" data-key="${child.childId}"><h3>${child.name}</h3>
+        ${coming.length === 0 ? html`<p class="soft">None listed. Monday to Friday are school days.</p>` : html`<ul class="list">${coming.map((d) => html`<li data-key="${d.dates.from + d.dates.to}"><span><b>${d.name}</b><small>${datesWords(d.dates)}</small></span>
+          <button type="button" class="quiet" data-tap="remove" data-value="${[child.childId, d.dates.from, d.dates.to, d.name].join('|')}" aria-label="Remove ${d.name} for ${child.name}">Remove</button></li>`)}</ul>`}</div>`; })}
+      ${kids().length > 1 && chips('whose', 'Add days for', [{ value: all(), words: kids().length === 2 ? 'Both' : 'All' }, ...kids().map((c) => ({ value: c.childId, words: c.name }))], whose)}
+      <div class="pair">${field('first', 'First day', typed.first, { type: 'date' })}${field('last', 'Last day', typed.last, { type: 'date' })}</div>
+      ${field('name', 'What is it? They can see this', typed.name, { hint: 'Half term' })}
+      <p class="soft">Added days count at once. Removed ones from tomorrow, so tonight stays as it is.</p>`,
+    foot: () => (ready() && chosen().length > 0 ? well(`${datesWords(dates())}: ${weekdaysIn(dates()) === 1 ? '1 weekday' : weekdaysIn(dates()) + ' weekdays'} off.`, ...chosen().flatMap(effect)) : html``),
+    main: () => ({ words: 'Add', off: !ready() || chosen().length === 0 || weekdaysIn(dates()) === 0 }),
+    typed: (name, value) => { typed = { ...typed, [name]: value }; },
+    tap: (what, value) => {
+      if (what === 'whose') { whose = value; return; }
+      const [childId, from, to, ...name] = value.split('|') as [string, string, string, ...string[]];
+      void host.sheets.send(sheet, sender.start([() => host.call('changeDaysOff', { childIds: [childId], change: 'remove', name: name.join('|'), dates: { from, to } })]));
+    },
+    press: () => { const input = { childIds: chosen().map((c) => c.childId), change: 'add' as const, name: typed.name.trim() || 'No school', dates: dates() }; return sender.start([() => host.call('changeDaysOff', input)]); },
+    stays: true,
+    after: async (done) => { if (done) typed = { name: '', first: '', last: '' }; await host.refresh(); },
+    sender,
+  };
+  return sheet;
+}
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -1,10 +1,9 @@
-import { ClockTime, dayType, LocalDate, mostFunMinutes, RulesDraft, type DayType } from '@leftajar/contract';
+import { ClockTime, dayType, mostFunMinutes, RulesDraft, type DayType } from '@leftajar/contract';
 import { html, type Html } from '../html.ts';
 import { newestRules, senderFor, waitingRules, type Host } from '../host.ts';
 import { problemWith } from '../judge.ts';
 import { edited, firstRules, type Edit } from '../saving.ts';
 import { dayWords, minutesOf, tomorrowOf, trustWords, unlistedWords } from '../say.ts';
-import { longDate } from '../times.ts';
 import { chips, field, stepper, well, type Sheet } from '../sheet.ts';
 
 type Night = keyof RulesDraft['nights'];
@@ -23,7 +22,6 @@
   const draft = (): RulesDraft => edited(start(), kept.values());
   let showing: DayType = dayType(start().calendar, control().day);
   let from: 'today' | 'tomorrow' = 'tomorrow';
-  let holiday = { name: '', first: '', last: '' };
   /** Times half typed are not times yet. */
   const wrongTimes = new Map<string, string>();
 
@@ -39,19 +37,6 @@
     const read = RulesDraft.safeParse(draft());
     return read.success ? problemWith(read.data) : read.error.issues[0]!.message + '.';
   }
-  function holidays(rules: RulesDraft): Html {
-    const { calendar } = rules;
-    const coming = calendar.daysOff.filter((d) => d.dates.to >= control().day).sort((a, b) => a.dates.from.localeCompare(b.dates.from));
-    const ready = LocalDate.safeParse(holiday.first).success;
-    return html`<div class="ask-row"><h3>Days with no school</h3>
-      <p class="soft">${calendar.terms.length > 0 ? `Term dates are known until ${longDate(calendar.knownUntil)} ${calendar.knownUntil.slice(0, 4)}. After that, Monday to Friday count as school days.` : 'Monday to Friday are school days, except these.'}</p></div>
-      ${coming.length > 0 && html`<ul class="list">${coming.map((d) => html`<li data-key="${d.name + d.dates.from}"><span><b>${d.name}</b><small>${d.dates.from === d.dates.to ? longDate(d.dates.from) : `${longDate(d.dates.from)} to ${longDate(d.dates.to)}`}</small></span>
-        <button type="button" class="quiet" data-tap="drop" data-value="${d.name + '|' + d.dates.from}" aria-label="Remove ${d.name}">Remove</button></li>`)}</ul>`}
-      ${field('name', 'What is it?', holiday.name, { hint: 'Snow day, half term' })}
-      <div class="pair">${field('first', 'First day', holiday.first, { type: 'date' })}${field('last', 'Last day', holiday.last, { type: 'date' })}</div>
-      <button type="button" class="quiet wide" data-tap="add" ${!ready && 'disabled'}>Add these days</button>`;
-  }
-
   return {
     title: () => `${host.child(childId).name}'s limits`,
     body: () => {
@@ -76,7 +61,6 @@
         ${chips('take', 'If it was not for school, may you take minutes?', [{ value: 'no', words: 'Never' }, { value: 'yes', words: 'Up to half a day' }], rules.mayTakeMinutes ? 'yes' : 'no')}
         ${chips('unlisted', 'A site on no list', [{ value: 'either', words: 'The child says' }, { value: 'just-play', words: 'Is fun' }, { value: 'ask', words: 'Ask first' }], rules.unlisted)}
         <p class="soft">${unlistedWords[rules.unlisted]}</p>
-        ${holidays(rules)}
         ${chips('from', 'Start', [{ value: 'tomorrow', words: 'Tomorrow' }, { value: 'today', words: 'Today' }], from)}
         ${kept.size > 0 && html`<button type="button" class="quiet wide" data-tap="undo">Throw away these changes</button>`}`;
     },
@@ -93,7 +77,6 @@
       if (what === 'opens') { const type = which as DayType; setTime(name, value, (d, t) => { d.days[type].funOpens = t; }); }
       else if (what === 'closes') { const night = which as Night; setTime(name, value, (d, t) => { d.nights[night].funCloses = t; }); }
       else if (what === 'homework') { const night = which as Night; setTime(name, value, (d, t) => { d.nights[night].laptopCloses = t; }); }
-      else holiday = { ...holiday, [name]: value };
     },
     tap: (what, value) => {
       const rules = draft();
@@ -109,14 +92,6 @@
           wrongTimes.delete('homework-' + night);
           kept.set('homework-' + night, (d) => { d.nights[night].laptopCloses = value === 'open' ? null : d.nights[night].laptopCloses ?? shutsAtFirst[night]; });
         } break;
-        case 'add': {
-          const { name, first } = holiday;
-          const last = holiday.last < first ? first : holiday.last;
-          kept.set('add-' + first, (d) => { d.calendar.daysOff.push({ name: name.trim() || 'No school', dates: { from: first, to: last } }); });
-          holiday = { name: '', first: '', last: '' };
-          break;
-        }
-        case 'drop': { const [name, first] = value.split('|'); kept.delete('add-' + first); kept.set('drop-' + value, (d) => { d.calendar.daysOff = d.calendar.daysOff.filter((o) => o.name !== name || o.dates.from !== first); }); break; }
         case 'undo': kept.clear(); wrongTimes.clear(); break;
       }
     },```

## Appendix 3: patch A tests

```diff
--- /dev/null
+++ b/server/test/control/days-off.test.ts
@@ -0,0 +1,69 @@
+import { planFor, rulesFor, type Input } from '@leftajar/contract';
+import { expect, test } from 'vitest';
+import { at, checking, drafts, failsAs, pause, ready } from './helpers.ts';
+
+// It is Tuesday 8 December 2026, 17:00. Wednesday is a school day until somebody says not.
+const [tue, wed] = ['2026-12-08', '2026-12-09'];
+const off = (more: Partial<Input<'changeDaysOff'>> = {}): Input<'changeDaysOff'> => ({ childIds: ['juniper'], change: 'add', name: 'Training day', dates: { from: wed, to: wed }, ...more });
+type Home = Awaited<ReturnType<typeof ready>>;
+/** What the laptop itself would obey: fun shuts tonight, tomorrow's kind of day and minutes. */
+const plans = async (laptop: Home['blue']) => {
+  const { rules } = await laptop.call('myRules', {});
+  const [a, b] = [planFor(rulesFor(rules, tue)!, tue), planFor(rulesFor(rules, wed)!, wed)];
+  return [a.type, a.funCloses, b.type, b.funMinutes];
+};
+
+test('said the evening before: tonight is a late night at once, and a waiting laptop hears', async () => {
+  const { alex, blue } = await ready();
+  expect(await plans(blue)).toEqual(['school', '19:00', 'school', 60]);
+  await blue.call('checkIn', checking());
+  const waiting = blue.call('checkIn', checking({ waitSeconds: 25 }));
+  await pause(100);
+  await alex.call('changeDaysOff', off());
+  expect((await waiting).rulesVersion).toBe(2);
+  expect(await plans(blue)).toEqual(['school', '20:00', 'holiday', 120]);
+});
+
+test('said on the day: today opens at once', async () => {
+  const { alex, blue } = await ready({ at: Date.parse(at('08:05')) });
+  await alex.call('changeDaysOff', off({ dates: { from: tue, to: tue } }));
+  const { rules } = await blue.call('myRules', {});
+  expect(planFor(rulesFor(rules, tue)!, tue)).toMatchObject({ type: 'holiday', funMinutes: 120, funOpens: '08:00', funCloses: '19:00' });
+});
+
+test('taken away again: tonight stays the late night the child was told of, and tomorrow is a school day', async () => {
+  const { alex, blue } = await ready();
+  await alex.call('changeDaysOff', off());
+  await alex.call('changeDaysOff', off({ change: 'remove' }));
+  expect(await plans(blue)).toEqual(['school', '20:00', 'school', 60]);
+});
+
+test('limits waiting for tomorrow still start tomorrow, with the day off in them', async () => {
+  const { alex, sam, blue } = await ready();
+  await sam.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: { ...drafts.juniper, days: { ...drafts.juniper.days, holiday: { ...drafts.juniper.days.holiday, funMinutes: 90 } } } });
+  await alex.call('changeDaysOff', off());
+  expect(await plans(blue)).toEqual(['school', '20:00', 'holiday', 90]);
+  // Taken away and added again: today's has it already and tomorrow's does not. Neither may be lost.
+  await alex.call('changeDaysOff', off({ change: 'remove' }));
+  expect(await plans(blue)).toEqual(['school', '20:00', 'school', 60]);
+  await alex.call('changeDaysOff', off());
+  expect(await plans(blue)).toEqual(['school', '20:00', 'holiday', 90]);
+});
+
+test('every child in one go, or none', async () => {
+  const { alex, laptop, blue } = await ready();
+  await expect(alex.call('changeDaysOff', off({ childIds: ['juniper', 'rowan'] }))).rejects.toEqual(failsAs('conflict', 'no rules'));
+  expect((await blue.call('myRules', {})).rules[0]!.version, 'and the first child was not changed').toBe(1);
+  await alex.call('saveRules', { childId: 'rowan', basedOn: 0, from: 'today', draft: drafts.rowan });
+  await alex.call('changeDaysOff', off({ childIds: ['juniper', 'rowan'] }));
+  expect((await plans(blue))[2]).toBe('holiday');
+  expect((await plans(await laptop('rowan')))[2]).toBe('holiday');
+});
+
+test('sent again, or by both parents: once. Another child at another school is left alone', async () => {
+  const { alex, sam, control } = await ready();
+  await Promise.all([alex.call('changeDaysOff', off()), sam.call('changeDaysOff', off()), alex.call('changeDaysOff', off())]);
+  const [rules] = (await control()).rules;
+  expect([rules!.version, rules!.calendar.daysOff.filter((d) => d.dates.from === wed).length]).toEqual([2, 1]);
+  await expect(alex.call('changeDaysOff', off({ dates: { from: '2026-12-07', to: '2026-12-07' } }))).rejects.toEqual(failsAs('bad-request', 'over'));
+});
--- /dev/null
+++ b/parent/test/breaks.test.ts
@@ -0,0 +1,48 @@
+import { addDays, dayType, planFor } from '@leftajar/contract';
+import { decide } from '@leftajar/rules';
+import { expect, test } from 'vitest';
+import { breakListed, nextDaysOff, nightsWords, weekdaysIn } from '../src/breaks.ts';
+import { firstRules } from '../src/saving.ts';
+
+const first = firstRules('Europe/London', '2026-08-31');
+const saved = { ...first, childId: 'c', version: 1, startsOn: '2026-08-31', savedBy: 'Alex', savedAt: '2026-08-31T10:00:00Z' };
+const dates = (from: string, to = from) => ({ name: 'Off', dates: { from, to } });
+/** A made-up primary school year, eight entries. Then next autumn's break. */
+const year = [dates('2026-09-01', '2026-09-02'), dates('2026-10-26', '2026-11-02'), dates('2026-12-18', '2027-01-01'), dates('2027-02-08', '2027-02-12'),
+  dates('2027-03-26', '2027-04-09'), dates('2027-05-03'), dates('2027-05-28', '2027-06-04'), dates('2027-07-21', '2027-08-30'), dates('2027-10-25', '2027-10-29')];
+const having = (daysOff: typeof year) => ({ ...first.calendar, daysOff });
+const every = (from: string, to: string): string[] => { const all = []; for (let d = from; d <= to; d = addDays(d, 1)) all.push(d); return all; };
+const term = every('2026-09-01', '2027-08-31');
+
+test('nothing is said while every break is typed, and a missing one is noticed in time', () => {
+  expect(term.filter((d) => !breakListed(having(year), d))).toEqual([]);
+  for (const gone of year.filter((d) => weekdaysIn(d.dates) >= 3 && d.dates.from < '2027-07-01' && d.dates.from > '2026-11-01')) {
+    const calendar = having(year.filter((d) => d !== gone));
+    const said = term.filter((d) => d < gone.dates.from && !breakListed(calendar, d));
+    expect(said.length, gone.dates.from).toBeGreaterThan(14);
+    expect(said.at(-1), 'and is still there the day before').toBe(addDays(gone.dates.from, -1));
+  }
+  expect(breakListed(having([]), '2027-01-11')).toBe(false);
+  expect(breakListed(having([dates('2027-01-15')]), '2027-01-11'), 'one training day is not a break').toBe(false);
+});
+
+const game = 'https://games.invalid/';
+/** Quarter hours from 06:00 to 22:00 in which a game would open, with nothing used. */
+const openAt = (day: string, rules = saved): string[] => Array.from({ length: 64 }, (_, i) => new Date(Date.parse(day + 'T06:00:00Z') + i * 900_000).toISOString())
+  .filter((now) => decide({ url: game, now, rules, orders: [], used: null, claim: null }).shut === null).map((t) => t.slice(11, 16));
+test('a forgotten day off is still a day with fun in it, and a real school day is no different after school', () => {
+  const old = { ...saved, days: { ...saved.days, school: { ...saved.days.school, funOpens: '15:30' } } };
+  const inset = '2027-01-11'; // a Monday nobody typed
+  const after = (t: string): boolean => t >= '15:30';
+  expect(openAt(inset).filter(after)).toEqual(openAt(inset, old).filter(after));
+  expect([openAt(inset, old).length / 4, openAt(inset).length / 4]).toEqual([3.5, 10]);
+  expect(openAt(inset)[0], 'never before school').toBe('09:00');
+  expect([planFor(saved, inset).funMinutes, planFor(old, inset).funMinutes], 'and no more minutes').toEqual([60, 60]);
+});
+
+test('words', () => {
+  expect(nightsWords(saved)).toBe('Fun shuts at 19:00 when there is school the next day, and at 20:00 when there is not.');
+  expect(nextDaysOff(having(year), '2027-01-11')).toBe('Next days with no school: Off, Monday 8 February to Friday 12 February.');
+  expect(nextDaysOff(having([]), '2027-01-11')).toBe('No days off are listed.');
+  expect(term.filter((d) => dayType(having(year), d) === 'school')).toHaveLength(190);
+});
--- a/parent/test/control-browser.ts
+++ b/parent/test/control-browser.ts
@@ -289,19 +289,47 @@
   const saved = home.kids['juniper']!.rules.at(-1)!;
   assert.deepEqual([saved.version, saved.startsOn, saved.days.school.funMinutes, saved.days.school.funOpens, saved.nights.beforeSchool.funCloses, saved.trustMinutes], [3, '2026-12-23', 75, '16:00', '18:45', 45]);
 });
-await check('a snow day', {}, async (page, home) => {
-  await button(page, "Change Juniper's limits").click();
-  await sheet(page).getByLabel('What is it?').fill('Snow day');
+await check('a snow day, for both, at once', {}, async (page, home) => {
+  await button(page, 'See and add days off').click();
   await sheet(page).getByLabel('First day').fill('2027-01-11');
-  await button(page, 'Add these days').click();
-  await sheet(page).getByText('Monday 11 January').waitFor();
-  await sheet(page).getByText('Snow day', { exact: true }).scrollIntoViewIfNeeded();
-  await shot(page, 'limits-holidays');
+  await sheet(page).getByLabel('What is it?').fill('Snow day');
+  await sheet(page).getByText('Monday 11 January: 1 weekday off.').waitFor();
+  await shot(page, 'days-off');
   await audit(page);
-  await sheet(page).getByRole('button', { name: 'Save, from tomorrow' }).click();
-  await gone(page);
-  assert.deepEqual(home.kids['juniper']!.rules.at(-1)!.calendar.daysOff.at(-1), { name: 'Snow day', dates: { from: '2027-01-11', to: '2027-01-11' } });
+  await button(page, 'Add').click();
+  await sheet(page).getByText('Snow day', { exact: true }).first().waitFor();
+  for (const child of ['juniper', 'rowan']) assert.deepEqual([home.kids[child]!.rules.at(-1)!.startsOn, home.kids[child]!.rules.at(-1)!.calendar.daysOff.at(-1)], [today, { name: 'Snow day', dates: { from: '2027-01-11', to: '2027-01-11' } }]);
+  await button(page, 'Remove Snow day for Rowan').click();
+  await button(page, 'Remove Snow day for Rowan').waitFor({ state: 'detached' });
+  assert.equal(home.kids['rowan']!.rules.at(-1)!.startsOn, '2026-12-23');
+  await button(page, 'Remove Snow day for Juniper').waitFor();
+});
+await check('a school night: what a day off changes is said first', { before: (h) => { for (const kid of Object.values(h.kids)) {
+  const r = kid.rules[0]!; r.calendar.terms[0]!.to = '2026-12-23'; r.nights.beforeSchool = { funCloses: '17:00', laptopCloses: '17:30' };
+} } }, async (page, home) => {
+  await button(page, 'No school today').click();
+  await sheet(page).getByText('Juniper, today: 2 h of fun, from 08:00.').waitFor();
+  await sheet(page).getByLabel('First day').fill('2026-12-23');
+  await sheet(page).getByText('Juniper, tonight: fun shuts at 20:00, not 17:00.').waitFor();
+  await shot(page, 'days-off-tonight');
+  await button(page, 'Add').click();
+  await button(page, 'Remove No school for Juniper').waitFor();
+  assert.equal(home.kids['juniper']!.rules.at(-1)!.startsOn, today);
 });
+await check('two schools: nobody is chosen for you', { before: (h) => { h.kids['rowan']!.rules[0]!.calendar.daysOff.pop(); h.kids['rowan']!.rules[0]!.calendar.daysOff.push({ name: 'Training day', dates: { from: '2027-01-20', to: '2027-01-20' } }); } }, async (page) => {
+  await button(page, 'See and add days off').click();
+  await sheet(page).getByLabel('First day').fill('2027-01-11');
+  assert.ok(await button(page, 'Add').isDisabled());
+  await sheet(page).getByRole('button', { name: 'Rowan', exact: true }).click();
+  assert.ok(await button(page, 'Add').isEnabled());
+});
+await check('look: the child is told the nights, the next days off, and what to do if one is missing', { child: true, size: desktop }, async (page) => {
+  await page.getByText(/Fun shuts at 19:00 when there is school the next day/).waitFor();
+  await page.getByText(/Next days with no school: /).waitFor();
+  await page.getByText('If you know of a day off that is not here, tell a grown-up.').waitFor();
+  assert.equal(await page.getByText(/A holiday may be missing/).count(), 0);
+  await shot(page, 'child-nights', true);
+});
 await check('put a site on the homework list for both, today, without bringing tomorrow\'s limits forward', { before: (h) => {
   const [r] = h.kids['juniper']!.rules; h.kids['juniper']!.rules.push({ ...r!, version: 2, startsOn: '2026-12-23', savedBy: 'Sam', trustMinutes: 5 });
 } }, async (page, home) => {
--- a/parent/test/control-household.ts
+++ b/parent/test/control-household.ts
@@ -96,7 +96,7 @@
       const start = Date.parse(now);
       const what: Order['what'] = p.kind === 'give' ? { kind: 'give', day, minutes: p.minutes }
         : p.kind === 'stop-fun' ? { kind: 'stop-fun', from: after(start, p.inMinutes), to: p.forMinutes === null ? endOfToday : after(start, p.inMinutes + p.forMinutes) }
-          : p.kind === 'fun-until' ? { kind: 'fun-until', from: now, to: p.to } : { kind: 'open-site', site: p.site, as: p.as, from: now, to: p.to };
+          : p.kind === 'fun-until' ? { kind: p.kind, from: now, to: p.to } : { kind: 'open-site', site: p.site, as: p.as, from: now, to: p.to };
       push(find(childId), { ...by, what });
       return {};
     },
@@ -123,6 +123,17 @@
       child.rules = from === 'today' || !inForce ? [next] : [inForce, next];
       return next;
     },
+    changeDaysOff: async ({ childIds, change, name, dates }, { caller }) => {
+      for (const childId of childIds) {
+        const child = find(childId);
+        const version = Math.max(...child.rules.map((r) => r.version));
+        const starts = change === 'add' ? day : addDays(day, 1);
+        const made = (change === 'add' ? child.rules : child.rules.slice(-1)).map((r, i) => Rules.parse({ ...r, version: version + 1 + i, startsOn: r.startsOn > starts ? r.startsOn : starts, savedBy: caller.name,
+          calendar: { ...r.calendar, daysOff: [...r.calendar.daysOff.filter((d) => d.dates.from !== dates.from || d.dates.to !== dates.to), ...(change === 'add' ? [{ name, dates }] : [])] } }));
+        child.rules = change === 'add' ? made : [...child.rules.filter((r) => r.startsOn <= day), ...made];
+      }
+      return {};
+    },
     answer: async (input, { caller }) => {
       const child = find(input.childId);
       const old = child.answers.find((a) => a.id === input.id);
--- a/parent/test/judge.test.ts
+++ b/parent/test/judge.test.ts
@@ -92,7 +92,7 @@
   const first = firstRules('Europe/London', monday);
   const week = [0, 1, 2, 3, 4, 5, 6].map((n) => planFor(first, addDays(monday, n)).type);
   expect(week).toEqual(['school', 'school', 'school', 'school', 'school', 'weekend', 'weekend']);
-  expect(planFor(first, monday)).toMatchObject({ funMinutes: 60, funOpens: '15:30', funCloses: '19:00' });
+  expect(planFor(first, monday)).toMatchObject({ funMinutes: 60, funOpens: '09:00', funCloses: '19:00' });
   const snowed = edited(first, [(d) => { d.calendar.daysOff.push({ name: 'Snow day', dates: { from: monday, to: monday } }); }]);
   expect(planFor(snowed, monday).type, 'a day off typed in for today still wins').toBe('holiday');
 });
--- /dev/null
+++ b/extension/test/enforce/nights.test.ts
@@ -0,0 +1,32 @@
+import { exampleRules } from '@leftajar/contract/example';
+import { expect, onTestFinished, test } from 'vitest';
+import { draftOf, openHome } from './home.ts';
+import { homework, Laptop, cloudgame, told } from './laptop.ts';
+
+// The real server and the real worker, by a made-up clock. It is Tuesday 8 December, 17:00.
+async function evening(nights: object) {
+  const laptop = new Laptop({});
+  const home = await openHome(() => laptop.time, {});
+  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
+  const place = await home.join();
+  laptop.line = async () => place;
+  const alex = await home.parent();
+  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), nights } as never });
+  const [game, essay] = [laptop.chrome.open(cloudgame), laptop.chrome.open(homework)];
+  await laptop.boot();
+  return { laptop, alex, game, essay };
+}
+
+test('tomorrow is a day off, said just after fun shut: the game comes back within a minute', async () => {
+  const { laptop, alex, game } = await evening({ beforeSchool: { funCloses: '17:05', laptopCloses: null }, other: { funCloses: '17:30', laptopCloses: null } });
+  await laptop.pass(6 * 60);
+  expect(told(game)?.cover?.title).toBe('Fun is closed now');
+  await alex('changeDaysOff', { childIds: ['child-1'], change: 'add', name: 'Snow day', dates: { from: '2026-12-09', to: '2026-12-09' } });
+  await laptop.pass(60);
+  expect(told(game)?.cover).toBeNull();
+  await alex('changeDaysOff', { childIds: ['child-1'], change: 'remove', name: 'Snow day', dates: { from: '2026-12-09', to: '2026-12-09' } });
+  await laptop.pass(60);
+  expect(told(game)?.cover, 'taken away again, tonight is left alone').toBeNull();
+  await laptop.pass(25 * 60);
+  expect(told(game)?.cover?.title).toBe('Fun is closed now');
+});```

## Appendix 4: patch B, on top of A

```diff
--- a/contract/src/orders.ts
+++ b/contract/src/orders.ts
@@ -10,11 +10,13 @@
 const stopFun = z.object({ kind: z.literal('stop-fun'), ...span });
 /** Fun may stay open later tonight. Adds no minutes. The newest one wins. */
 const funUntil = z.object({ kind: z.literal('fun-until'), ...span });
+/** Homework may stay open later tonight, on a night when it shuts. Opens no fun. */
+const homeworkUntil = z.object({ kind: z.literal('homework-until'), ...span });
 /** For a while. "Always" is a change to the rules instead. */
 const openSite = z.object({ kind: z.literal('open-site'), site: Site, as: SiteKind.extract(['school', 'neutral', 'either', 'play', 'just-play']), ...span });
 
 /** What a parent can press. */
-export const Press = z.discriminatedUnion('kind', [give, stopFun, funUntil, openSite])
+export const Press = z.discriminatedUnion('kind', [give, stopFun, funUntil, homeworkUntil, openSite])
   .refine((p) => p.kind === 'give' || forwards(p), 'Must end after it starts');
 export type Press = z.infer<typeof Press>;
 
--- a/contract/src/routes.ts
+++ b/contract/src/routes.ts
@@ -19,6 +19,7 @@
   /** 0 is now. Ends after forMinutes, or at 04:00 if null. */
   z.object({ kind: z.literal('stop-fun'), inMinutes: z.number().int().min(0).max(60), forMinutes: z.number().int().min(1).max(1440).nullable() }),
   z.object({ kind: z.literal('fun-until'), to: Instant }),
+  z.object({ kind: z.literal('homework-until'), to: Instant }),
   z.object({ kind: z.literal('open-site'), site: Site, as: SiteKind.extract(['school', 'neutral', 'either', 'play', 'just-play']), to: Instant }),
 ]);
 export type PressInput = z.infer<typeof PressInput>;
--- a/rules/src/case.ts
+++ b/rules/src/case.ts
@@ -54,8 +54,9 @@
     // Hours that never open would shut homework all day. That is a slip and not a wish.
     const nonsense = laptopOpens !== null && laptopCloses !== null && laptopCloses <= laptopOpens;
     const laptop = nonsense || ((laptopOpens === null || laptopOpens <= clock) && (laptopCloses === null || clock < laptopCloses));
+    const homework = each.some(({ what }) => what.kind === 'homework-until' && ofToday(what, at) && within(what, now));
     // Homework is never more shut than fun.
-    if (!laptop && !longer) return 'laptop-closed';
+    if (!laptop && !longer && !homework) return 'laptop-closed';
     if (each.some(({ what }) => what.kind === 'stop-fun' && ofToday(what, at) && within(what, now))) return 'stopped';
     return longer || (plan.funOpens <= clock && clock < plan.funCloses) ? 'open' : 'fun-closed';
   }
--- a/server/src/control/orders.ts
+++ b/server/src/control/orders.ts
@@ -46,6 +46,9 @@
     case 'fun-until':
       if (Date.parse(pressed.to) > endOfDay(day, timeZone)) throw new ApiError('bad-request', 'Later tonight, and not after 04:00');
       return { kind: 'fun-until', from, to: forwards(pressed.to) };
+    case 'homework-until':
+      if (Date.parse(pressed.to) > endOfDay(day, timeZone)) throw new ApiError('bad-request', 'Later tonight, and not after 04:00');
+      return { kind: 'homework-until', from, to: forwards(pressed.to) };
     case 'open-site':
       mustBeOpenable(core, rules, { ...pressed.site, kind: pressed.as });
       return { kind: 'open-site', site: pressed.site, as: pressed.as, from, to: forwards(pressed.to) };
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -1,5 +1,5 @@
 import { clockAt, playDay, readable, rulesFor, type Ask, type AskAnswer, type ChildControl, type Rules } from '@leftajar/contract';
-import { funNow, heldBy, ofKind, type Fun, type Held } from './fun.ts';
+import { endOfDay, funNow, heldBy, momentOf, ofKind, type Fun, type Held } from './fun.ts';
 import { html, type Html } from './html.ts';
 import { waitingRules, type ShownChild } from './host.ts';
 import { nextDaysOff, nightsWords } from './breaks.ts';
@@ -49,8 +49,18 @@
     <div class="buttons">${giveButton(childId, name, control, at, sender)}
       ${fun.stop ? html`<button data-do="start" data-owner="${childId}" ${held(sender)}>${fun.now === 'stopped' ? 'Start fun again' : 'Do not stop'}</button>`
         : html`<button data-do="stop" data-owner="${childId}" aria-label="Stop fun for ${name}">Stop fun</button>`}
+      ${moreHomework(fun, at) && html`<button data-do="more-homework" data-owner="${childId}" aria-label="30 min more homework for ${name}">Homework, 30 min more</button>`}
       <button class="quiet" data-do="open-site" data-owner="${childId}" aria-label="Open a site for ${name}">Open a site</button></div></div>`;
 }
+/** Until when, on a night when homework shuts. null until an hour before, so the button is there only when it is of use. */
+export function moreHomework(fun: Fun, at: string): string | null {
+  const { laptopCloses } = fun.plan;
+  if (laptopCloses === null) return null;
+  const shuts = Date.parse(momentOf(fun.pot.day, laptopCloses, fun.rules.timeZone));
+  if (Date.parse(at) < shuts - 3_600_000) return null;
+  const to = Math.ceil((Math.max(Date.parse(at), shuts) + 30 * 60_000) / 300_000) * 300_000;
+  return new Date(Math.min(to, Date.parse(endOfDay(fun.pot.day, fun.rules.timeZone)))).toISOString();
+}
 /** While one press is on its way, or may be lost, the next would be ignored. So it cannot be tapped. */
 const held = (sender: Sender | undefined): string | false => (sender?.state === 'busy' || sender?.state === 'lost') && 'disabled';
 /** One tap for 15. If somebody has just given some, it asks first, so two parents do not both give by accident. */
--- a/parent/src/control.ts
+++ b/parent/src/control.ts
@@ -1,6 +1,6 @@
 import { dayType, rulesFor, type ApiError, type Call, type DayNotes, type DayView, type Overview } from '@leftajar/contract';
 import { breakListed } from './breaks.ts';
-import { askOf, drawAsks, drawOrders, drawRules, drawTime, justGiven } from './cards.ts';
+import { askOf, drawAsks, drawOrders, drawRules, drawTime, justGiven, moreHomework } from './cards.ts';
 import type { Strip } from './day.ts';
 import { funNow, heldBy, ofKind, withMore } from './fun.ts';
 import { html, type Html } from './html.ts';
@@ -180,6 +180,12 @@
         }
         case 'take-back': quick(owner, () => host.call('takeBack', { childId: owner, orderId: order })); return true;
         case 'press-again': void senderOf(owner).again().then(() => host.refresh()); return true;
+        case 'more-homework': {
+          const fun = funNow(heldBy(host.child(owner).control), at());
+          const [id, to] = [newId(), fun && moreHomework(fun, at())];
+          if (to) quick(owner, () => host.call('press', { childId: owner, id, press: { kind: 'homework-until', to } }));
+          return true;
+        }
         case 'days-off': sheets.open(daysOffSheet(host)); return true;
         case 'no-school': sheets.open(daysOffSheet(host, { day: children[0]!.control.day })); return true;
         case 'open-site': sheets.open(openSiteSheet(host, owner)); return true;
--- a/parent/src/say.ts
+++ b/parent/src/say.ts
@@ -43,6 +43,7 @@
     case 'correct': return what.minutes > 0 ? minutesOf(what.minutes) + ' given back' + when : minutesOf(-what.minutes) + ' taken off' + when;
     case 'stop-fun': return `Fun ${Date.parse(what.from) > Date.parse(at) ? 'stops at ' + clockAt(what.from, timeZone) : 'stopped'} until ${untilWords(what.to, timeZone, at)}`;
     case 'fun-until': return 'Fun may go on until ' + clockAt(what.to, timeZone);
+    case 'homework-until': return 'Homework may go on until ' + clockAt(what.to, timeZone);
     case 'open-site': return `${siteWords(what.site)} open as ${kindWords[what.as].short.toLowerCase()} until ${untilWords(what.to, timeZone, at)}`;
     default: throw new Error('No words for this order: ' + String(what satisfies never));
   }
--- a/extension/src/enforce/cover-words.ts
+++ b/extension/src/enforce/cover-words.ts
@@ -10,7 +10,7 @@
   stopped: ['A grown-up has stopped fun for now', 'Homework still works. If you are not sure why, go and ask.', null],
   ask: ['This site needs a yes first', 'Nobody has said no. It is not on the list yet.', 'site'],
   closed: ['This site is closed', 'If you need it for school, or it looks like a mistake, you can ask.', 'site'],
-  'laptop-closed': ['The laptop is closed for the night', 'What you were doing is kept here.', null],
+  'laptop-closed': ['The laptop is closed for the night', 'What you were doing is kept here. If it has to be done tonight, go and ask a grown-up.', null],
   fault: ['Leftajar has gone wrong', 'It is not your fault. Homework still works. Please tell a grown-up, and try turning the laptop off and on.', null],
 };
 export function coverFor(why: Why, buttons: Verdict['buttons'] = []): Cover {
--- a/extension/src/enforce/words.ts
+++ b/extension/src/enforce/words.ts
@@ -33,6 +33,7 @@
     case 'give': return `${by} gave you ${what.minutes} more minutes of fun.`;
     case 'stop-fun': return Date.parse(what.from) - Date.parse(now) > 30_000 ? `${by} will stop fun at ${until(what.from)}.` : `${by} has stopped fun until ${until(what.to)}.`;
     case 'fun-until': return `${by} says fun can stay open until ${until(what.to)}. That adds no minutes.`;
+    case 'homework-until': return `${by} says homework can stay open until ${until(what.to)}.`;
     case 'open-site': return `${by} opened ${what.site.domain}${what.site.path ?? ''} until ${until(what.to)}.`;
     case 'correct': return what.minutes > 0 ? `${by} gave you back ${what.minutes} minutes.` : `${by} moved ${-what.minutes} minutes. Not right? Go and say so.`;
   }--- a/rules/test/random.ts
+++ b/rules/test/random.ts
@@ -34,11 +34,12 @@
   const from = plus(now, r.int(-180, 60) * 60_000 + r.int(0, 59) * 1000);
   const span = { from, to: plus(from, r.int(1, 480) * 60_000) };
   const what = (): Order['what'] => {
-    switch (r.pick(['give', 'correct', 'stop-fun', 'fun-until', 'open-site'] as const)) {
+    switch (r.pick(['give', 'correct', 'stop-fun', 'fun-until', 'homework-until', 'open-site'] as const)) {
       case 'give': return { kind: 'give', day, minutes: r.int(1, 90) };
       case 'correct': return { kind: 'correct', day, minutes: r.pick([-30, -9, 9, 30]), correctionId: 'c' + id };
       case 'stop-fun': return { kind: 'stop-fun', ...span };
       case 'fun-until': return { kind: 'fun-until', ...span };
+      case 'homework-until': return { kind: 'homework-until', ...span };
       case 'open-site': return { kind: 'open-site', ...span, as: r.pick(['school', 'neutral', 'either', 'play', 'just-play']),
         site: { domain: r.pick(['vikings.example', 'youtube.com', 'games.example', 'google.com', 'docs.google.com', 'example.com', 'bbc.co.uk']), path: r.pick([null, null, '/shorts', '/document', '/bitesize']) } };
     }
--- a/rules/test/worked.test.ts
+++ b/rules/test/worked.test.ts
@@ -56,6 +56,11 @@
   ['search closes with the laptop (E14)', strictHours, T('19:30'), search, 60, 'laptop-closed', null],
   ['a bank is not recorded', juniper, T('17:00'), 'https://www.monzo.com/', 0, 'open', null],
 
+  ['homework late tonight, once a parent says so (E72)', strictHours, T('19:35'), doc, 0, 'open', 'school', { orders: [order({ kind: 'homework-until', from: T('19:31'), to: T('20:00') })], stops: T('20:00') }],
+  ['and it shuts again', strictHours, T('20:00'), doc, 0, 'laptop-closed', null, { orders: [order({ kind: 'homework-until', from: T('19:31'), to: T('20:00') })] }],
+  ['TRAP: late homework opens no game', strictHours, T('19:35'), game, 0, 'fun-closed', null, { orders: [order({ kind: 'homework-until', from: T('19:31'), to: T('20:00') })] }],
+  ['TRAP: nor undoes a stop', strictHours, T('19:35'), game, 0, 'stopped', null, { orders: [order({ kind: 'homework-until', from: T('19:31'), to: T('20:00') }), stop(T('17:00'), T('21:00'))] }],
+
   // ----- Help comes first (E2)
   ['help, with everything shut', hours('07:00', '19:30', rowan), T('03:00'), childline, 90, 'open', null, { orders: [stop(T('02:00'), T('04:00'))], stops: null, buttons: [] }],
 
--- a/server/test/control/days-off.test.ts
+++ b/server/test/control/days-off.test.ts
@@ -67,3 +67,10 @@
   expect([rules!.version, rules!.calendar.daysOff.filter((d) => d.dates.from === wed).length]).toEqual([2, 1]);
   await expect(alex.call('changeDaysOff', off({ dates: { from: '2026-12-07', to: '2026-12-07' } }))).rejects.toEqual(failsAs('bad-request', 'over'));
 });
+
+test('homework later tonight: only on that night, and it opens no fun', async () => {
+  const { alex, blue } = await ready();
+  await alex.call('press', { childId: 'juniper', id: 'h', press: { kind: 'homework-until', to: at('20:30') } });
+  expect((await blue.call('checkIn', checking())).orders).toMatchObject([{ what: { kind: 'homework-until', from: at('17:00'), to: at('20:30') } }]);
+  await expect(alex.call('press', { childId: 'juniper', id: 'i', press: { kind: 'homework-until', to: at('04:01', wed) } })).rejects.toEqual(failsAs('bad-request', '04:00'));
+});
--- a/parent/test/control-browser.ts
+++ b/parent/test/control-browser.ts
@@ -304,9 +304,11 @@
   assert.equal(home.kids['rowan']!.rules.at(-1)!.startsOn, '2026-12-23');
   await button(page, 'Remove Snow day for Juniper').waitFor();
 });
-await check('a school night: what a day off changes is said first', { before: (h) => { for (const kid of Object.values(h.kids)) {
+await check('a school night: what a day off changes is said first, and late homework is one tap', { before: (h) => { for (const kid of Object.values(h.kids)) {
   const r = kid.rules[0]!; r.calendar.terms[0]!.to = '2026-12-23'; r.nights.beforeSchool = { funCloses: '17:00', laptopCloses: '17:30' };
 } } }, async (page, home) => {
+  await button(page, '30 min more homework for Juniper').click();
+  await changed(page).getByText('Homework may go on until 18:00').waitFor();
   await button(page, 'No school today').click();
   await sheet(page).getByText('Juniper, today: 2 h of fun, from 08:00.').waitFor();
   await sheet(page).getByLabel('First day').fill('2026-12-23');
--- a/parent/test/control-household.ts
+++ b/parent/test/control-household.ts
@@ -96,7 +96,7 @@
       const start = Date.parse(now);
       const what: Order['what'] = p.kind === 'give' ? { kind: 'give', day, minutes: p.minutes }
         : p.kind === 'stop-fun' ? { kind: 'stop-fun', from: after(start, p.inMinutes), to: p.forMinutes === null ? endOfToday : after(start, p.inMinutes + p.forMinutes) }
-          : p.kind === 'fun-until' ? { kind: p.kind, from: now, to: p.to } : { kind: 'open-site', site: p.site, as: p.as, from: now, to: p.to };
+          : p.kind === 'fun-until' || p.kind === 'homework-until' ? { kind: p.kind, from: now, to: p.to } : { kind: 'open-site', site: p.site, as: p.as, from: now, to: p.to };
       push(find(childId), { ...by, what });
       return {};
     },
--- a/extension/test/enforce/nights.test.ts
+++ b/extension/test/enforce/nights.test.ts
@@ -1,7 +1,7 @@
 import { exampleRules } from '@leftajar/contract/example';
 import { expect, onTestFinished, test } from 'vitest';
 import { draftOf, openHome } from './home.ts';
-import { homework, Laptop, cloudgame, told } from './laptop.ts';
+import { homework, Laptop, cloudgame, said, told } from './laptop.ts';
 
 // The real server and the real worker, by a made-up clock. It is Tuesday 8 December, 17:00.
 async function evening(nights: object) {
@@ -30,3 +30,16 @@
   await laptop.pass(25 * 60);
   expect(told(game)?.cover?.title).toBe('Fun is closed now');
 });
+
+test('30 more minutes of homework opens the essay and not the game, and the child is told by whom', async () => {
+  const { laptop, alex, game, essay } = await evening({ beforeSchool: { funCloses: '17:05', laptopCloses: '17:10' }, other: { funCloses: '17:30', laptopCloses: '17:40' } });
+  await laptop.pass(11 * 60);
+  expect(told(essay)?.cover?.title).toBe('The laptop is closed for the night');
+  await alex('press', { childId: 'child-1', id: 'h', press: { kind: 'homework-until', to: '2026-12-08T17:40:00Z' } });
+  await laptop.pass(60);
+  expect(told(essay)?.cover).toBeNull();
+  expect(told(game)?.cover?.title).toBe('Fun is closed now');
+  expect([...said(game), ...said(essay)]).toContain('Alex says homework can stay open until 17:40.');
+  await laptop.pass(30 * 60);
+  expect(told(essay)?.cover?.title).toBe('The laptop is closed for the night');
+});```
