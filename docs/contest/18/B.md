# Term time, weekends, holidays and bedtimes, with nearly no upkeep

22 December 2026. For 0.2. Paths are under `leftajar-next/trial/`.
**PROVEN**: run by me for this note, or read in our code where I say so. **DOCUMENTED**: a page says so, opened today, linked at the end. **GUESS**: nobody has checked.

## 1. The answer

**Each laptop holds the family's own list of days off and needs nothing else, ever. A parent types about six long breaks a year for each child. Everything smaller is one tap on the day.** No feed, no calendar link, no built-in holidays, no season switch.

The design rests on one fact. The two ways to be wrong are not equal:

| The mistake | Who notices | How it ends |
|---|---|---|
| A holiday counted as a school day | The child, that day, and they want it mended | They tell a parent. One tap |
| A school day counted as a holiday | Perhaps nobody. Extra fun is not a complaint | It can run for months |

So: **a day nobody has typed is a school day**, which is what the code does now. The first mistake gets a fast cure. The second is stopped where it starts, in the typing.

Four small changes. All are built, tested and in section 9 as one patch (59 lines added, 12 removed, tests apart).

1. **"No school today" and "No school tomorrow"** buttons on the parent page. At once, from one server call.
2. **The page says what today counts as.** Now it says it only for tomorrow, so nobody can see why fun is shut at nine on a snow day.
3. **Slips in typed dates are stopped.** Three of them are accepted in silence now.
4. **The "a holiday may be missing" line**, already designed in `docs/future/calendar-and-routines/PLAN.md` step 3. Not in my patch. Take it as written there. I tested it on six real school years (section 4).

## 2. Exact behaviour

Numbers are the starting ones in `firstRules`. Parents choose their own.

| | Fun minutes | Fun opens |
|---|---|---|
| School day | 60 | 15:30 |
| Weekend, holiday | 120 | 08:00 |

| | Fun shuts |
|---|---|
| Tomorrow is a school day | 19:00 |
| Any other night | 20:00 |

1. **What kind of day is it?** First match wins: a parent's word for that date; Saturday or Sunday; a typed day off; otherwise a school day.
2. **Minutes and opening look at today. Bedtime looks at tomorrow.** Friday is a school day with a late night. Sunday, and the last day of any holiday, shut early.
3. **A day runs from 04:00 to 04:00 by the clock at home,** never by the laptop's own time zone.
4. **"No school tomorrow"** moves tonight to 20:00 and makes tomorrow a holiday, straight away. "Make tomorrow a school day" undoes it. The same pair for today. No button on a Saturday or Sunday. The child's page has the sentence and no button.
5. The button changes the limits in force **and** any waiting for tomorrow, both or neither. It never brings tomorrow's other changes forward.
6. The button sends a date, never the word "tomorrow". A page left open overnight gets "Look at the page again", not the wrong day.
7. **Two rules a parent can remember: the limits sheet starts tomorrow, the button starts now.** If the first day typed is today or tomorrow, the sheet says to press the button as well.
8. **The sheet will not add** a last day before the first ("The last day is before the first."), days already over ("Is the year right?"), or a break of more than about ten weeks (the same question).
9. **Homework and help sites do not depend on any of this.** If parents choose a time for homework to shut, one part does: a missing holiday then shuts homework at the school-night time.
10. **Bedtime warnings** stay at 10 and 3 minutes, and nothing typed is thrown away.

**What a parent does in a year**

| When | What | Time (GUESS) |
|---|---|---|
| Once, when the school's dates come out | Type the long breaks: October, Christmas, February, Easter, May, summer. For each child | 6 to 10 minutes |
| A training day, 3 May, snow | One tap for each child, the evening before or that morning | Seconds, 2 or 3 times |
| September | Look at the two closing times | 1 minute |

Put "type school dates" in each parent's own calendar, every July. That reminder works even if our server is dead.

## 3. When things fail

| What fails | What happens | Evidence |
|---|---|---|
| **Home is dead for a year** | Every day right. The laptop's last saved rules gave the right opening and closing time on all 365 days of 2027, with made-up breaks typed. Homework and Childline were open at every step | PROVEN: `decide()` asked every 5 minutes, both clock changes [3] included |
| **The child changes the laptop's time zone** | Nothing. The same run in Tokyo time gave the same 365 days | PROVEN |
| **Nobody types anything** | 70 to 96 weekdays count as school days. Never one the other way. Homework untouched | PROVEN, section 4 |
| **Nobody types next year's dates** | The same as above, from September. The line shows from the end of summer, seven weeks before October's break | By reading |
| **Year typed wrong** | Now: 74 to 91 school days quietly become holidays with late nights. After: refused | PROVEN |
| **Parent types only Monday to Friday, or the weekends too** | No difference on any day | PROVEN on six years |
| **Reply lost, tapped twice, or both parents tap** | One change | PROVEN on the real server code |
| **Server stopped just after the tap** | The tap is kept | PROVEN: stopped in the normal way, started again, still there. Not tried with the plug pulled |
| **Disk fails between the two writes** | Neither is kept. The page says "This may not have got through" and offers to try again | PROVEN by making the second write fail. The words by reading |
| **Limits are waiting for tomorrow** | They still wait, and get the day off too | PROVEN |
| **The tap comes at 03:55** | It is still the day before, as everywhere else | PROVEN |
| **Our worker stops just before closing** | An open page already holds its own countdown. It asks once at the end, and shuts if nothing answers | PROVEN by reading `enforce/page/main.ts` |
| **Laptop is away when a parent taps** | It does not hear. Typed breaks still work. The page says "Not on the laptop yet" | By reading |
| **Parent is at work on a snow morning** | The page works only at home, so fun waits. Homework is open. **Accept** | By reading |
| **The server is older than the page** | "The server at home is too old for this. Nothing was changed" | By reading |

**One setting limits the harm of every calendar mistake: keep the two closing times within an hour.** Then no wrong day can move bedtime by more than an hour. If parents want no calendar in bedtimes at all, set both to the same time. No code is needed.

**Not cured here:** a laptop clock set by hand with no internet can still move bedtime. That is NE1, NR5 and must-fix 1, already queued. I tried only honest clocks.

## 4. What I measured

I typed in six English schools' own pupil dates for 2026-27 and ran our real `planFor` on every day from 1 September to 30 August. All PROVEN by running. The dates are DOCUMENTED, read through a page reader. Six is a small sample.

"Days" are weekdays with the wrong minutes or opening time. The number of wrong nights was the same, or one fewer.

| | School 1 | School 2 | School 3 | School 4 | School 5 | School 6 |
|---|---|---|---|---|---|---|
| Nothing typed: too strict | 70 | 70 | 71 | 94 | 87 | 96 |
| **Only breaks of 3 weekdays or more typed: too strict** | **3** | **3** | **2** | **3** | **3** | **2** |
| Either of those: too generous | 0 | 0 | 0 | 0 | 0 | 0 |
| February's last day typed as 2028: too generous | 90 | 88 | 91 | 76 | 81 | 74 |
| If unknown days counted as holidays: too generous | 190 | 190 | 189 | 166 | 173 | 164 |

**So the long breaks are the whole job.** The 2 or 3 days left are training days, a short September start and 3 May. Hunting for them is not worth a parent's time: the button does them.

**The missing-holiday line on the same six years:**

| | Result |
|---|---|
| Everything typed | It never showed, on any day of the year, in any of the six |
| Christmas left out | It showed from 31 October or 3 November: 46 to 49 days' notice |
| Summer left out | From 5 or 8 June: 43 to 46 days' notice |

**Faults in today's page,** PROVEN by driving the real limits sheet with a pretend host. I did not find them in `FIX-QUEUE.md`:

| Typed | What happens now |
|---|---|
| 8 February 2027 to 12 February **2026** | Saved as **one day**, 8 February. No message |
| 8 to 12 February **2026** | Saved, but not shown in the list. February 2027 is still school. No message |
| 8 February 2027 to 12 February **2028** | Saved. 1 March 2027 is a holiday, and so is every school day for a year |
| A normal evening | `drawRules` leaves out the sentence saying what today is, for parent and child |

They are easy slips in January. The longest summer in the six lists is 65 days, so 75 leaves room.

## 5. Tried and dropped

| Idea | Why not |
|---|---|
| **Build in the safe weeks** (24 December to 1 January, 1 to 21 August) | It mends 22 days with no typing. **But it hides the bigger mistake.** With Christmas or summer left out, the missing-holiday line then never shows at all. PROVEN on all six |
| **Build in bank holidays** | Eight weekday ones in 2027, but only 3 May falls in term for these schools [1]. It is one tap |
| **Copy last year forward 364 days by itself** | Wrong on 11 to 25 days in four pairs of real years, **and 5 to 13 of those are the quiet kind.** PROVEN by running on four real lists |
| **Count unknown days as holidays** | 164 to 190 school days with fun from 08:00, and nobody to complain |
| **School or council feeds** | GOV.UK holds no dates and sends you to the council [2]. `docs/future/calendar-and-routines/research.md` opened four files and found silent gaps in all of them |
| **A "tell a parent there is no school" button for the child** | A child can usually just ask. It is one more message that can be lost. They can already add words to "Ask for more time" |
| **One tap for every child** | It is wrong the day two schools differ. One tap each |
| **Fourth kind of day, club nights, bedtime that eases back in September** | Upkeep. "Fun until" covers a one-off |

**Two places where I differ from `calendar-and-routines/PLAN.md`:**

- **Its step 2** (a day off alone starts today) is not needed with the button. It also cannot help when other limits are waiting, and the button can. Build one, not both.
- **NP1's larger option deletes `chosen`. Keep it.** A typed break cannot say "but Friday is a school day after all", and that is the quiet mistake, which most needs a quick cure. `terms` and `knownUntil` can still go.

## 6. Cost

- **Money and services:** none. No key, timer, account, download or outside call.
- **Code:** 59 lines in six files. One new parent call. **The shape of saved rules does not change,** so nothing is converted and laptops need no update for this: they already obey `chosen` (by reading).
- **Upkeep:** six typed breaks for each child a year, and a few taps.
- **Privacy:** no change. The laptop holds the list, as now. The record says "the calendar", not which day.
- **To undo:** take the patch out. Days already tapped still work.

## 7. How to prove it

**Done,** in a copy:

- 6 new server tests on the real server code over a real port: pass.
- 316 tests for the server's 0.2 part, the contract, the rules and the parent page, the 6 included: pass. Type checks of contract, server and parent: pass.
- 3 new page tests in a real browser, and the old snow day one: pass. The first also passed the page's own layout check.
- The patch applies cleanly to `trial/` as it stood.

**Not done:** the whole browser suite, the extension's own tests, and **any Chromebook**.

**On a test laptop with a pretend child. Two passes in a row before a real one:**

1. At 18:55 before a school day, tap "No school tomorrow". Fun is open at 19:01 and shuts at 20:00.
2. At 08:05 on a school day, tap "No school today". A game opens. Write down the seconds. Pass: under two minutes (GUESS).
3. Type a break that starts tomorrow. **Turn home's server off.** Restart the laptop next day. It has holiday hours, and shuts early on the last night.
4. With fun open at 19:30, tap "Make tomorrow a school day". Fun shuts after the short notice, and typed work is still there.
5. Set the laptop to Tokyo time. Bedtime does not move.

**In use:** after one term, ask each child "Was there a day it thought was school, and it was not?" More than three, and the long breaks are not being typed.

**Do first:** NP1, or the day of the first save counts as a holiday. **Before any homework closing time:** NR1.

## 8. What it gives up

- **A forgotten break is unfair to the child** until somebody speaks: 60 minutes less fun, open at 15:30 and not 08:00, shut an hour early. A child who does not like to complain loses most.
- **Somebody must type six breaks for each child.** Nothing here removes that. The line only asks.
- **A date wrong by a few days still gets in.** If it is too generous, only the sentence on the page shows it.
- **A training day the school moves** is known only when a person hears of it.
- **"Make tomorrow a school day" shuts fun earlier tonight.** The parents may prefer that anything tighter waits a day.
- **The buttons are low on the page,** under "Limits and sites". The missing-holiday line should sit there too.
- **The front page does not say which parent tapped.** The server's record does. T15.1 is the queued cure.
- **"Is a school day" can mean "nobody told us".** That is right for fun time. The homework judging must not use it as evidence (`docs/context/research/23.md`). A tapped day at least shows that a parent said so.

**Open questions**

1. May "Make tomorrow a school day" shut fun earlier the same evening? *Suggested: yes, a parent pressed it.*
2. Are your two closing times within an hour? *Suggested: yes, holidays too.*
3. A child ill at home: school day or holiday? *Suggested: leave it a school day, and tap if you want to be kind.*

## Links

Opened 22 December 2026.

1. https://www.gov.uk/bank-holidays
2. https://www.gov.uk/school-term-holiday-dates
3. Clock changes on 28 March and 31 October 2027: https://www.gov.uk/when-do-the-clocks-change

## 9. The patch

From the top of the repository: `git apply --directory=leftajar-next/trial <file>`. The page tests are `node parent/test/control-browser.ts "day button"`.

```diff
diff --git a/contract/src/routes.ts b/contract/src/routes.ts
--- a/contract/src/routes.ts
+++ b/contract/src/routes.ts
@@ -3,7 +3,7 @@ import { Ask, AskAnswer, AskAnswerInput } from './asks.ts';
 import { Answer, AnswerInput, Claim, Correction, CorrectionInput } from './claims.ts';
 import { Order, OrderAnswer } from './orders.ts';
 import { Counted, Used } from './pot.ts';
-import { Rules, RulesDraft } from './rules.ts';
+import { DayType, Rules, RulesDraft } from './rules.ts';
 import { Site, SiteKind } from './sites.ts';
 import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
 import { limits } from './laptop.ts';
@@ -77,6 +77,11 @@ export const added = {
   answerAsk: route('parent', AskAnswerInput, AskAnswer),
   /** 'conflict' if somebody has saved since `basedOn`. From tomorrow unless a parent says today. */
   saveRules: route('parent', z.object({ childId: Id, basedOn: Count, from: z.enum(['today', 'tomorrow']), draft: RulesDraft }), Rules),
+  /**
+   * What kind of day one date is, for today or tomorrow, at once. In the rules in force and in any that wait. The date and
+   * never "tomorrow", so a tap at five to four in the morning cannot mean another day. Saying it twice changes nothing.
+   */
+  setDay: route('parent', z.object({ childId: Id, date: LocalDate, type: DayType.extract(['school', 'holiday']) }), Nothing),
   notes: route('parent', z.object({ childId: Id, localDate: LocalDate.nullable() }), DayNotes),
   answer: route('parent', AnswerInput, Answer),
   correct: route('parent', CorrectionInput, Correction),
diff --git a/parent/src/cards.ts b/parent/src/cards.ts
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -1,4 +1,4 @@
-import { clockAt, playDay, readable, rulesFor, type Ask, type AskAnswer, type ChildControl, type Rules } from '@leftajar/contract';
+import { clockAt, dayType, playDay, readable, rulesFor, type Ask, type AskAnswer, type ChildControl, type Rules } from '@leftajar/contract';
 import { funNow, heldBy, ofKind, type Fun, type Held } from './fun.ts';
 import { html, type Html } from './html.ts';
 import { waitingRules, type ShownChild } from './host.ts';
@@ -109,11 +109,22 @@ export function drawRules(control: Pick<Held, 'rules' | 'day'>): Html {
   const rules = rulesFor(control.rules, control.day);
   const next = [...control.rules].sort((a, b) => a.version - b.version).at(-1);
   const tomorrow = tomorrowOf(control.day);
-  return html`${rules ? html`<p>${dayWords(rules, control.day).slice(1).join(' ')}</p>` : html`<p>No limits today. Nothing is counted or shut.</p>`}
+  return html`${rules ? html`<p>Today, ${dayWords(rules, control.day).join(' ')}</p>` : html`<p>No limits today. Nothing is counted or shut.</p>`}
     ${next && html`<p>${tomorrowWords(rules, rulesFor(control.rules, tomorrow) ?? next, control.day, tomorrow)}</p>`}
     ${rules && html`<p>${trustWords(rules)}</p><p>${unlistedWords[rules.unlisted]}</p>`}
     ${next && next !== rules && [trustWords, (r: Rules) => unlistedWords[r.unlisted]].filter((say) => !rules || say(rules) !== say(next)).map((say) => html`<p>From tomorrow: ${say(next)}</p>`)}`;
 }
+/** A parent's word for today and tomorrow. Not on the child's page. A Saturday is a Saturday. */
+export function dayButtons({ childId, name, control }: ShownChild, sender: Sender | undefined): Html[] {
+  const rules = rulesFor(control.rules, control.day);
+  if (!rules) return [];
+  return [['today', control.day], ['tomorrow', tomorrowOf(control.day)]].flatMap(([when, date]) => {
+    const type = dayType((rulesFor(control.rules, date!) ?? rules).calendar, date!);
+    if (type === 'weekend') return [];
+    const words = type === 'school' ? `No school ${when}` : `Make ${when} a school day`;
+    return [html`<button class="quiet" data-do="day" data-owner="${childId}" data-date="${date!}" data-type="${type === 'school' ? 'holiday' : 'school'}" aria-label="${words}, ${name}" ${held(sender)}>${words}</button>`];
+  });
+}
 /** Short when nothing changes overnight, which is most days. */
 function tomorrowWords(rules: Rules | null, next: Rules, day: string, tomorrow: string): string {
   const [type, ...then] = dayWords(next, tomorrow);
diff --git a/parent/src/control.ts b/parent/src/control.ts
--- a/parent/src/control.ts
+++ b/parent/src/control.ts
@@ -1,5 +1,5 @@
 import type { ApiError, Call, DayNotes, DayView, Overview } from '@leftajar/contract';
-import { askOf, drawAsks, drawOrders, drawRules, drawTime, justGiven } from './cards.ts';
+import { askOf, dayButtons, drawAsks, drawOrders, drawRules, drawTime, justGiven } from './cards.ts';
 import type { Strip } from './day.ts';
 import { funNow, heldBy, ofKind, withMore } from './fun.ts';
 import { html, type Html } from './html.ts';
@@ -155,13 +155,13 @@ export function createControl(options: ControlOptions) {
         ${maySearch && html`<button class="quiet" data-do="search" data-owner="${childId}">Search ${child.name}'s days</button>`}`;
     },
     rules: (): Html | false => children.length > 0 && html`<section class="rules" aria-label="Limits and sites"><h2>Limits and sites</h2>
-      ${children.map(({ childId, name, control }) => html`<div data-key="${childId}"><h3>${name}</h3>${drawRules(control)}
-        <button class="quiet" data-do="limits" data-owner="${childId}">${control.rules.length > 0 ? `Change ${name}'s limits` : `Set ${name}'s limits`}</button></div>`)}
+      ${children.map((child) => html`<div data-key="${child.childId}"><h3>${child.name}</h3>${drawRules(child.control)}${dayButtons(child, senders.get(child.childId))}
+        <button class="quiet" data-do="limits" data-owner="${child.childId}">${child.control.rules.length > 0 ? `Change ${child.name}'s limits` : `Set ${child.name}'s limits`}</button></div>`)}
       <div data-key="sites"><h3>Homework and other sites</h3><p>Homework sites never use fun time.</p><button class="quiet" data-do="sites">See and change the list</button></div>
       <div data-key="words"><h3>Words to point out</h3><p>In messages on Google documents. Nothing is sent to anybody.</p><button class="quiet" data-do="words">See and change the words</button></div></section>`,
     /** true if the tap was one of ours. */
     press(pressed: HTMLElement): boolean {
-      const { owner = '', ask: askId = '', order = '', laptop = '', from = '', to = '' } = pressed.dataset;
+      const { owner = '', ask: askId = '', date = '', type = '', order = '', laptop = '', from = '', to = '' } = pressed.dataset;
       const asked = askOf(children, askId);
       if (notice !== null) { notice = null; options.changed(); }
       switch (pressed.dataset.do) {
@@ -177,6 +177,7 @@ export function createControl(options: ControlOptions) {
         }
         case 'take-back': quick(owner, () => host.call('takeBack', { childId: owner, orderId: order })); return true;
         case 'press-again': void senderOf(owner).again().then(() => host.refresh()); return true;
+        case 'day': quick(owner, () => host.call('setDay', { childId: owner, date, type: type === 'school' ? 'school' : 'holiday' })); return true;
         case 'open-site': sheets.open(openSiteSheet(host, owner)); return true;
         case 'yes': {
           if (asked?.ask.kind !== 'time') return true;
diff --git a/parent/src/sheets/limits.ts b/parent/src/sheets/limits.ts
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -1,4 +1,4 @@
-import { ClockTime, dayType, LocalDate, mostFunMinutes, RulesDraft, type DayType } from '@leftajar/contract';
+import { addDays, ClockTime, dayType, LocalDate, mostFunMinutes, RulesDraft, type DayType } from '@leftajar/contract';
 import { html, type Html } from '../html.ts';
 import { newestRules, senderFor, waitingRules, type Host } from '../host.ts';
 import { problemWith } from '../judge.ts';
@@ -43,13 +43,16 @@ export function limitsSheet(host: Host, childId: string, kept: Map<string, Edit>
     const { calendar } = rules;
     const coming = calendar.daysOff.filter((d) => d.dates.to >= control().day).sort((a, b) => a.dates.from.localeCompare(b.dates.from));
     const ready = LocalDate.safeParse(holiday.first).success;
+    const slip = ready ? slipIn(holiday.first, holiday.last || holiday.first, control().day) : null;
     return html`<div class="ask-row"><h3>Days with no school</h3>
       <p class="soft">${calendar.terms.length > 0 ? `Term dates are known until ${longDate(calendar.knownUntil)} ${calendar.knownUntil.slice(0, 4)}. After that, Monday to Friday count as school days.` : 'Monday to Friday are school days, except these.'}</p></div>
       ${coming.length > 0 && html`<ul class="list">${coming.map((d) => html`<li data-key="${d.name + d.dates.from}"><span><b>${d.name}</b><small>${d.dates.from === d.dates.to ? longDate(d.dates.from) : `${longDate(d.dates.from)} to ${longDate(d.dates.to)}`}</small></span>
         <button type="button" class="quiet" data-tap="drop" data-value="${d.name + '|' + d.dates.from}" aria-label="Remove ${d.name}">Remove</button></li>`)}</ul>`}
       ${field('name', 'What is it?', holiday.name, { hint: 'Snow day, half term' })}
       <div class="pair">${field('first', 'First day', holiday.first, { type: 'date' })}${field('last', 'Last day', holiday.last, { type: 'date' })}</div>
-      <button type="button" class="quiet wide" data-tap="add" ${!ready && 'disabled'}>Add these days</button>`;
+      ${slip && html`<p class="heads-up">${slip}</p>`}
+      ${ready && !slip && holiday.first <= tomorrowOf(control().day) && html`<p class="soft">Saved here, this starts tomorrow. For today or tonight, close this and press "No school" as well.</p>`}
+      <button type="button" class="quiet wide" data-tap="add" ${(!ready || slip) && 'disabled'}>Add these days</button>`;
   }
 
   return {
@@ -111,7 +114,7 @@ export function limitsSheet(host: Host, childId: string, kept: Map<string, Edit>
         } break;
         case 'add': {
           const { name, first } = holiday;
-          const last = holiday.last < first ? first : holiday.last;
+          const last = holiday.last || first;
           kept.set('add-' + first, (d) => { d.calendar.daysOff.push({ name: name.trim() || 'No school', dates: { from: first, to: last } }); });
           holiday = { name: '', first: '', last: '' };
           break;
@@ -129,6 +132,9 @@ export function limitsSheet(host: Host, childId: string, kept: Map<string, Edit>
     sender,
   };
 }
+/** Too many days off is the mistake no child will point out. The longest summer in six schools' lists was 65 days. */
+export const slipIn = (first: string, last: string, today: string): string | null =>
+  last < first ? 'The last day is before the first.' : last < today ? 'Those days are over. Is the year right?' : last > addDays(first, 75) ? 'That is more than ten weeks. Is the year right?' : null;
 /** In quarters of an hour, or finer. A number between two steps goes to the nearest one that way. */
 const step = (now: number, way: string, most: number, by = 15): number =>
   Math.min(most, Math.max(0, way === '1' ? (Math.floor(now / by) + 1) * by : (Math.ceil(now / by) - 1) * by));
diff --git a/parent/test/control-browser.ts b/parent/test/control-browser.ts
--- a/parent/test/control-browser.ts
+++ b/parent/test/control-browser.ts
@@ -302,6 +302,35 @@ await check('a snow day', {}, async (page, home) => {
   await gone(page);
   assert.deepEqual(home.kids['juniper']!.rules.at(-1)!.calendar.daysOff.at(-1), { name: 'Snow day', dates: { from: '2027-01-11', to: '2027-01-11' } });
 });
+const inTerm = (h: Pretend): void => { for (const kid of Object.values(h.kids)) for (const r of kid.rules) r.calendar = { terms: [], daysOff: [], knownUntil: '2026-01-01', chosen: [] }; };
+await check('day button: no school tomorrow, from the front page', { before: inTerm }, async (page, home) => {
+  const limits = page.getByRole('region', { name: 'Limits and sites' });
+  await limits.getByText(/Today, Tuesday 22 December is a school day\. .* and 19:00/).first().waitFor();
+  await button(page, 'No school tomorrow, Juniper').click();
+  await limits.getByText(/Today, Tuesday 22 December is a school day\. .* and 20:00/).waitFor();
+  await limits.getByText(/Tomorrow, Wednesday 23 December is a holiday/).waitFor();
+  await button(page, 'Make tomorrow a school day, Juniper').scrollIntoViewIfNeeded();
+  await shot(page, 'no-school');
+  await audit(page);
+  assert.deepEqual(said(home, 'setDay'), [{ childId: 'juniper', date: '2026-12-23', type: 'holiday' }]);
+  await button(page, 'Make tomorrow a school day, Juniper').click();
+  await button(page, 'No school tomorrow, Juniper').waitFor();
+});
+await check('day button: slips in the dates are stopped', { before: inTerm }, async (page) => {
+  await button(page, "Change Juniper's limits").click();
+  const type = async (first: string, last: string): Promise<void> => { await sheet(page).getByLabel('First day').fill(first); await sheet(page).getByLabel('Last day').fill(last); };
+  for (const [first, last, words] of [['2027-02-08', '2026-02-12', 'The last day is before the first.'], ['2026-02-08', '2026-02-12', 'Those days are over.'], ['2027-02-08', '2028-02-12', 'more than ten weeks']] as const) {
+    await type(first, last);
+    await sheet(page).getByText(words).waitFor();
+    assert.equal(await button(page, 'Add these days').isDisabled(), true);
+  }
+  await type('2027-02-08', '2027-02-12');
+  assert.equal(await button(page, 'Add these days').isDisabled(), false);
+});
+await check('day button: the child sees the kind of day and has no button', { child: true, before: inTerm }, async (page) => {
+  await page.getByText(/Today, Tuesday 22 December is a school day/).waitFor();
+  assert.equal(await page.getByRole('button', { name: /No school/ }).count(), 0);
+});
 await check('put a site on the homework list for both, today, without bringing tomorrow\'s limits forward', { before: (h) => {
   const [r] = h.kids['juniper']!.rules; h.kids['juniper']!.rules.push({ ...r!, version: 2, startsOn: '2026-12-23', savedBy: 'Sam', trustMinutes: 5 });
 } }, async (page, home) => {
diff --git a/parent/test/control-household.ts b/parent/test/control-household.ts
--- a/parent/test/control-household.ts
+++ b/parent/test/control-household.ts
@@ -123,6 +123,11 @@ export function pretendHousehold(): Pretend {
       child.rules = from === 'today' || !inForce ? [next] : [inForce, next];
       return next;
     },
+    setDay: async ({ childId, date, type }, { caller }) => {
+      const child = find(childId);
+      child.rules = child.rules.map((r, i) => ({ ...r, version: r.version + child.rules.length + i, savedBy: caller.name, calendar: { ...r.calendar, chosen: [...r.calendar.chosen.filter((c) => c.date !== date), { date, type }] } }));
+      return {};
+    },
     answer: async (input, { caller }) => {
       const child = find(input.childId);
       const old = child.answers.find((a) => a.id === input.id);
diff --git a/server/src/control/control.ts b/server/src/control/control.ts
--- a/server/src/control/control.ts
+++ b/server/src/control/control.ts
@@ -9,7 +9,7 @@ import { flagPicture, raiseFlag, savePageWords, saveWords, sawFlag, unseenFlags
 import { createNews } from './news.ts';
 import { dayNotes } from './notes.ts';
 import { ordersWithArrivals, press, takeBack, takenBackUnheard } from './orders.ts';
-import { rulesToHold, saveRules } from './rules.ts';
+import { rulesToHold, saveRules, setDay } from './rules.ts';
 import { search } from './search.ts';
 import { dayNow, type ControlCore } from './shared.ts';
 import { usedOn, usedOnDaysOf } from './used.ts';
@@ -34,6 +34,7 @@ export const createControl: CreateControl<ControlCore> = (core) => {
     async takeBack(input, { caller }) { takeBack(core, caller.name, input); news.tell(input.childId); return {}; },
     async answerAsk(input, { caller }) { const { childId, answer } = answerAsk(core, caller.name, input); news.tell(childId); return answer; },
     async saveRules(input, { caller }) { const rules = saveRules(core, caller.name, input); news.tell(input.childId); return rules; },
+    async setDay(input, { caller }) { setDay(core, caller.name, input); news.tell(input.childId); return {}; },
     async notes({ childId, localDate }, { caller }) { childNamed(core, childId); return dayNotes(core, caller, childId, localDate); },
     async answer(input, { caller }) { const answer = saveAnswer(core, caller.name, input); news.tell(input.childId); return answer; },
     async correct(input, { caller }) { const correction = saveCorrection(core, caller.name, input); news.tell(input.childId); return correction; },
diff --git a/server/src/control/rules.ts b/server/src/control/rules.ts
--- a/server/src/control/rules.ts
+++ b/server/src/control/rules.ts
@@ -1,5 +1,5 @@
 import {
-  addDays, ApiError, builtInSites, closest, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
+  addDays, ApiError, builtInSites, closest, dayType, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
 } from '@leftajar/contract';
 import { close, dayNow, isSame, open, parent, type ControlCore } from './shared.ts';
 import { all, get, run, transaction } from '../db.ts';
@@ -64,6 +64,29 @@ export function addSite(core: ControlCore, by: string, childId: string, site: Si
   }
 }
 
+/**
+ * A parent's word for today or tomorrow. Everything else that was saved stays as it was, and starts when it was going to.
+ * Tonight looks at tomorrow, so both kinds of change are in force from today.
+ */
+export function setDay(core: ControlCore, by: string, { childId, date, type }: Input<'setDay'>): void {
+  childNamed(core, childId);
+  transaction(core.db, () => {
+    const today = dayNow(core);
+    if (date !== today && date !== addDays(today, 1)) throw new ApiError('bad-request', 'Only today or tomorrow can be changed like this. Look at the page again');
+    const newest = newestRow(core, childId);
+    if (!newest) throw noRules();
+    const held = rowOn(core, childId, today);
+    for (const row of held && held.version !== newest.version ? [held, newest] : [newest]) {
+      const before = draftOf(core, row);
+      if (dayType(before.calendar, date) === type) continue;
+      const chosen = [...before.calendar.chosen.filter((c) => c.date !== date && c.date >= today), { date, type }];
+      const draft = { ...before, calendar: { ...before.calendar, chosen } };
+      mustBeRight(core, draft);
+      add(core, by, childId, newest.version, row.starts_on > today ? row.starts_on : today, draft, before);
+    }
+  });
+}
+
 /** May this site be opened for a while? The same check as for rules, so that no order can charge for homework or name a help site. */
 export function mustBeOpenable(core: ControlCore, rules: Rules, site: SiteRule): void {
   mustBeRight(core, { ...rules, sites: [...rules.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), site] });
diff --git a/server/test/control/set-day.test.ts b/server/test/control/set-day.test.ts
new file mode 100644
--- /dev/null
+++ b/server/test/control/set-day.test.ts
@@ -0,0 +1,70 @@
+import { planFor, rulesFor } from '@leftajar/contract';
+import { expect, test } from 'vitest';
+import { openDatabase } from '../../src/db.ts';
+import { join } from 'node:path';
+import { at, checking, drafts, failsAs, ready, setUp } from './helpers.ts';
+
+// The helpers' clock: Tuesday 8 December 2026, 17:00, in term. Fun shuts at 19:00 before school and 20:00 before a day off.
+const [tuesday, wednesday, thursday] = ['2026-12-08', '2026-12-09', '2026-12-10'];
+
+test('no school tomorrow: tonight is late, tomorrow is a holiday, and the day after is as it was', async () => {
+  const { alex, blue } = await ready();
+  const plan = async (day: string) => planFor(rulesFor((await blue.call('myRules', {})).rules, day)!, day);
+  expect(await plan(tuesday)).toMatchObject({ type: 'school', funCloses: '19:00', funMinutes: 60 });
+  await alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'holiday' });
+  expect(await plan(tuesday)).toMatchObject({ type: 'school', funCloses: '20:00', funMinutes: 60 });
+  expect(await plan(wednesday)).toMatchObject({ type: 'holiday', funOpens: '08:00', funCloses: '19:00', funMinutes: 120 });
+  expect(await plan(thursday)).toMatchObject({ type: 'school', funOpens: '15:30' });
+  await alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'school' });
+  expect(await plan(tuesday)).toMatchObject({ funCloses: '19:00' });
+});
+
+test('limits that wait for tomorrow still wait, and get the day too', async () => {
+  const { alex, blue } = await ready();
+  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: { ...drafts.juniper, trustMinutes: 5 } });
+  await alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'holiday' });
+  const { rules } = await blue.call('myRules', {});
+  expect(rules.map((r) => [r.startsOn, r.trustMinutes, planFor(r, wednesday).type])).toEqual([[tuesday, 30, 'holiday'], [wednesday, 5, 'holiday']]);
+});
+
+test('said twice, by both parents, or again after a lost reply: one change', async () => {
+  const { alex, sam, control } = await ready();
+  const said = { childId: 'juniper', date: wednesday, type: 'holiday' as const };
+  await Promise.all([alex.call('setDay', said), sam.call('setDay', said), alex.call('setDay', said)]);
+  expect((await control()).rules.map((r) => [r.version, r.calendar.chosen])).toEqual([[2, [{ date: wednesday, type: 'holiday' }]]]);
+});
+
+test('a waiting laptop hears at once, and it survives the server being stopped and started', async () => {
+  const { alex, blue, dataDir, key, close } = await ready();
+  await blue.call('checkIn', checking()); // hears of the first rules
+  const waiting = blue.call('checkIn', checking({ waitSeconds: 20 }));
+  const began = performance.now();
+  await alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'holiday' });
+  expect((await waiting).rulesVersion).toBe(2);
+  expect(performance.now() - began).toBeLessThan(3000);
+  await close();
+  const again = await setUp({ dataDir, key });
+  expect((await (await again.parent()).call('control', {})).children[0]!.rules[0]!.calendar.chosen).toEqual([{ date: wednesday, type: 'holiday' }]);
+});
+
+test('a tap from a page left open since yesterday is refused, and three in the morning is still yesterday', async () => {
+  const { alex, clock } = await ready();
+  clock.now = Date.parse(at('03:55', wednesday));
+  await alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'holiday' }); // still "tomorrow"
+  clock.now = Date.parse(at('04:05', thursday));
+  await expect(alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'school' })).rejects.toEqual(failsAs('bad-request'));
+  await expect(alex.call('setDay', { childId: 'juniper', date: '2026-12-20', type: 'school' })).rejects.toEqual(failsAs('bad-request'));
+  await expect(alex.call('setDay', { childId: 'rowan', date: thursday, type: 'holiday' })).rejects.toEqual(failsAs('conflict'));
+});
+
+test('if the second of two rows cannot be saved, neither is', async () => {
+  const { alex, blue, dataDir, onInternalError } = await ready();
+  await alex.call('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: { ...drafts.juniper, trustMinutes: 5 } });
+  const db = openDatabase(join(dataDir, 'leftajar.sqlite'));
+  db.exec("CREATE TRIGGER broken BEFORE INSERT ON rules WHEN NEW.version = 4 BEGIN SELECT RAISE(ABORT, 'disk full'); END");
+  await alex.call('setDay', { childId: 'juniper', date: wednesday, type: 'holiday' }).then(() => expect.unreachable(), () => undefined);
+  expect(String(onInternalError.mock.calls)).toContain('disk full');
+  onInternalError.mockClear();
+  db.exec('DROP TRIGGER broken'); db.close();
+  expect((await blue.call('myRules', {})).rules.map((r) => [r.version, r.calendar.chosen.length])).toEqual([[1, 0], [2, 0]]);
+});
```
