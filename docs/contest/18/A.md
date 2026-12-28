# Term time, weekends, holidays, bedtimes, with nearly no upkeep

23 December 2026. All of this is 0.2. Paths are under `leftajar-next/trial/`.
**PROVEN**: run here, or read in our code, and it says which. **DOCUMENTED**: a page or project file, named. **GUESS**: nobody has checked.

## 1. Answer

**Monday to Friday is a school day unless a parent has listed it. Saturday and Sunday are the weekend.** No feed, no term dates to keep, no holiday switch. A parent types days off, each year or as they come.

Two small additions make forgetting cheap:

1. **A day off counts the moment it is saved.** A snow day is today. The night before a day off is a late night. Every other change still waits for tomorrow.
2. **One line that parents and child can always read:** "Next days off school in the list: Easter, Friday 26 March to Friday 9 April." or "No days off school are listed." It guesses nothing.

**With these starting numbers, a forgotten holiday only ever gives less fun, never more.** The child is the reminder: the first thing to go wrong is that fun shuts at 19:00, not 20:00, the evening before. A parent adds the days and fun opens again.

In the code as it stands this fails: a day off added that evening starts tomorrow, so tonight stays shut. PROVEN by run.

**Upkeep:** about 8 entries a year for each child. A made-up school year of 8 entries gave exactly 190 school days, the usual pupil year. PROVEN by run; bank holidays from [GOV.UK](https://www.gov.uk/bank-holidays.json), opened 23 December 2026. Across real calendars `docs/future/calendar-and-routines/challenge.md` found 7 to 9, and more where training days stand alone.

## 2. Exact behaviour

Starting numbers, which a parent may change. A day runs from 04:00 to 04:00, on the clock at home.

| Kind of day | Which days | Fun |
|---|---|---|
| Weekend | Saturday and Sunday, always | 120 min from 08:00 |
| Holiday | A listed weekday | 120 min from 08:00 |
| School | Every other weekday | 60 min from 15:30 |

| Tonight, if tomorrow is | Fun shuts | Everything but help sites shuts |
|---|---|---|
| A school day | 19:00 | Never, until a parent picks a time |
| Anything else | 20:00 | The same |

So Friday in term shuts at 20:00, Sunday in term at 19:00, and the last night of any holiday at 19:00. Nobody sets these by date.

| A parent does this | What happens |
|---|---|
| Adds days off and saves (the sheet starts at "tomorrow") | The days off count **now**. The server writes today's limits again with only those days added |
| Adds days off and changes minutes in one save | Days off now, minutes tomorrow |
| Adds days off while other limits wait for tomorrow | Days off now. The waiting limits still wait |
| Takes a day off away | From tomorrow. Tonight stays as promised. "Today" still takes it away at once |
| Saves from today | As now: everything today |
| Very first save, from tomorrow | Nothing today, as now |
| Types a stretch of more than 100 days (usually the wrong year) | Refused: "That is longer than any school holiday. Look at the year" |
| First limits saved from today, on a school day | A school day. Now it wrongly counts as a holiday (NP1 in `FIX-QUEUE.md`) |

Each child has their own list, so two schools just work. The name typed is shown to the child.

Nothing else changes. Homework never uses fun time. Help sites are open at every hour, not pictured and not counted. A picture a minute goes on in holidays.

## 3. Evidence

**One school year, 1 September 2026 to 31 August 2027,** run through `planFor`: 190 school days, 104 weekend days, 71 holiday weekdays. PROVEN by run.

| Left out | Days with less fun | Evenings shut early | Days or evenings with **more** |
|---|---|---|---|
| Everything | 71 | 70 | 0 |
| Summer | 29 | 29 | 0 |
| Christmas, or Easter | 11 | 11 | 0 |
| A half term | 5 or 6 | 5 or 6 | 0 |
| First days of September | 2 | 1 | 0 |
| 3 May alone | 1 | 1 | 0 |

The counts are what stays wrong if nobody ever says anything.

**Clock changes:** fun shut at 20:00 home time on the holiday evenings either side of 28 March 2027 and 25 October 2026, and at 19:00 on the last night of Easter. PROVEN by run.

**Wrong year.** 8 February 2027 to 12 February **2028** is accepted now and makes a year of holiday, the worst silent mistake, because it gives more for a year. The list shows no year, so it looks right. The longest summer found in schools' published lists was 65 days, so 100 is safely above. DOCUMENTED, 23 December.

**Family Link** sets limits by day of the week; its [help page](https://support.google.com/families/answer/7103340?hl=en) describes nothing by date. DOCUMENTED, 23 December.

## 4. Left out

| Idea | Why not |
|---|---|
| Fetching term dates | [GOV.UK](https://www.gov.uk/school-term-holiday-dates) sends you to the local council (DOCUMENTED, 23 December). Council dates miss training days, and a silent gap in a trusted feed is worse than a plain "school day" |
| Built-in bank holidays | Six on weekdays outside Christmas week in 2027 ([GOV.UK](https://www.gov.uk/bank-holidays.json)). All but 3 May sat inside the made-up holidays. One entry covers it |
| "A holiday may be missing" warning | Needs chosen thresholds and cannot see a training day or 3 May. The "Next days off" line needs neither and cannot be wrong about what is listed |
| Deleting the unused `terms`, `knownUntil`, `chosen` | Tried. The stored 0.2.0 server then refuses the new shape and one upgrade test fails (PROVEN by run). No parent would see a difference. One line fixes NP1 instead |
| Holiday on/off switch | A forgotten switch fails silently. A dated entry ends by itself |
| One list for every child | A wrong tick silently gives a child a holiday |
| Times for each weekday, clubs, bedtimes by age or season | A club uses up the evening itself. "Fun until" covers a late one. Look at the two closing times each September |

## 5. Cost

- **Money:** none. No service, key, timer, dependency or account.
- **Code:** 30 lines added and 6 removed in 6 source files, plus tests. No new screen, server call, message, database change or saved shape.
- **Parent:** the entries above, about a minute each (GUESS).
- **Record:** a save that adds days off leaves two lines, one for today and one for tomorrow.

## 6. Proof

**Done, on a copy. PROVEN by run.**

- Type check of contract, rules, server, parent and extension: clean.
- `contract`, `rules`, `parent`, `server/test/control` and `extension/test/update.test.ts`: 335 of 335 pass, 8 of them new. This is not every test in the repository.
- Parent page in a headless browser against the real server: all 27 checks in `mended-browser.ts` pass, one of them new (Thursday 18:50, add Friday, one child's card changes and the laptop's own decision follows). "a snow day" and "look: child" in `control-browser.ts` pass.
- The patch below applies to a fresh clone of the tree; its four unit and server test files pass there, 33 of 33, and the server type check is clean.
- On the current code the new checks fail: all 6 in `days-off.test.ts`, the first-save-from-today line and the 100-day line.
**Not done: no laptop and no VM.** On a test laptop with a pretend child:

1. At 18:55 before a school day, add tomorrow. A game must still be open at 19:01 and shut at 20:00.
2. Do not add it. At 19:00 the game must shut. Add it at 19:05: it must open again. Write down how long that took (GUESS: under two minutes).
3. At 08:05 on a school day, add today. The game must open.
4. At 18:55, take tomorrow off the list. Fun must still shut at 20:00 tonight.

**With children:** if 0.2 is on by a half term, leave it unlisted on purpose for one child, with each parent's agreement, and see whether anyone says so by the Sunday bedtime. If not, the claim that forgetting is cheap to notice is wrong: type the year in advance.

## 7. What it gives up

- **It leans on somebody noticing.** A quiet child loses an hour that night, then an hour a day. This is the weakest point. Typing the year in advance removes it.
- **The "Next days off" line is a weak hint.** A missing 3 May just shows the break after it.
- **During a holiday the line still says "Next",** naming the one under way.
- **The button still says "Save, from tomorrow"** although days off count at once. Only the sentence in the sheet says so.
- **After adding only a day off** the sheet says somebody "has changed these, starting tomorrow", though tomorrow matches today. PROVEN by reading `waitingRules`.
- **A day added by mistake counts at once.** To undo it for today, remove it and press "Today".
- **Away from home** the laptop keeps the limits it has, and nobody can change them unless the family address is reachable from outside (`INSTALL.md`, `docs/design-v3.md`). Type a holiday before travelling.
- **Dates already over** are still accepted and then not shown, so last year's dates look as if nothing happened. The safe direction.
- **A wrong date inside 100 days** is not caught.
- **The list holds 60 entries,** old ones included: about seven years at eight a year.
- **Saturday school cannot be set.** Hours stay on home time abroad.

**Two open questions**

1. Should homework shut at night as well? Today it never does, so there is no bedtime for homework, search or shared documents. `tune/19.md` suggests 20:00 before school and 20:30 otherwise. The two boxes are already on the sheet. Fix NR1 first.
2. Is "adding a day off counts at once, taking one away waits for tomorrow" right?

## 8. The change

Apply in `leftajar-next/trial/` with `patch -p1`. `tune/19.md` Patch 1 also touches `firstRules`, so whichever goes second may need a hand. The dates in `year.test.ts` are made up.

```diff
--- a/contract/src/rules.ts
+++ b/contract/src/rules.ts
@@ -13,7 +13,7 @@
 export const Calendar = z.object({
   terms: z.array(Dates).max(20),
   /** Half terms, bank holidays, training days. */
-  daysOff: z.array(z.object({ name: ShortText, dates: Dates })).max(60),
+  daysOff: z.array(z.object({ name: ShortText, dates: Dates.refine((d) => d.to < addDays(d.from, 100), 'That is longer than any school holiday. Look at the year') })).max(60),
   /** After this, Monday to Friday count as school days. Warn the parents 60 days before. */
   knownUntil: LocalDate,
   /** A parent's word for one date, such as a snow day. Beats everything. */
--- a/contract/test/rules.test.ts
+++ b/contract/test/rules.test.ts
@@ -19,6 +19,8 @@
   expect(['2026-12-08', '2026-12-12', '2026-12-22', '2027-02-16', '2027-01-22', '2027-09-01'].map(of))
     .toEqual(['school', 'weekend', 'holiday', 'holiday', 'holiday', 'school' /* past what is known */]);
   expect(dayType({ ...juniper.calendar, chosen: [{ date: '2026-12-08', type: 'holiday' }] }, '2026-12-08')).toBe('holiday');
+  const off = (from: string, to: string) => RulesDraft.safeParse({ ...juniper, calendar: { ...juniper.calendar, daysOff: [{ name: 'Summer', dates: { from, to } }] } }).success;
+  expect([off('2027-07-01', '2027-09-08'), off('2027-02-08', '2028-02-12'), off('2027-02-12', '2027-02-08')]).toEqual([true, false, false]);
 });
 test('tonight looks at tomorrow', () => {
   const closes = (date: string) => planFor(juniper, date).funCloses;
--- a/parent/src/cards.ts
+++ b/parent/src/cards.ts
@@ -2,7 +2,7 @@
 import { funNow, heldBy, ofKind, type Fun, type Held } from './fun.ts';
 import { html, type Html } from './html.ts';
 import { waitingRules, type ShownChild } from './host.ts';
-import { arrivalWords, askWhat, dayWords, homeworkWords, minutes, minutesOf, orderWords, siteWords, tomorrowOf, trustWords, unlistedWords } from './say.ts';
+import { arrivalWords, askWhat, daysOffWords, dayWords, homeworkWords, minutes, minutesOf, orderWords, siteWords, tomorrowOf, trustWords, unlistedWords } from './say.ts';
 import type { Sender } from './sender.ts';
 import { sayWhen } from './times.ts';
 
@@ -110,7 +110,7 @@
   const next = [...control.rules].sort((a, b) => a.version - b.version).at(-1);
   const tomorrow = tomorrowOf(control.day);
   return html`${rules ? html`<p>${dayWords(rules, control.day).slice(1).join(' ')}</p>` : html`<p>No limits today. Nothing is counted or shut.</p>`}
-    ${next && html`<p>${tomorrowWords(rules, rulesFor(control.rules, tomorrow) ?? next, control.day, tomorrow)}</p>`}
+    ${next && html`<p>${tomorrowWords(rules, rulesFor(control.rules, tomorrow) ?? next, control.day, tomorrow)}</p><p>${daysOffWords(next, control.day)}</p>`}
     ${rules && html`<p>${trustWords(rules)}</p><p>${unlistedWords[rules.unlisted]}</p>`}
     ${next && next !== rules && [trustWords, (r: Rules) => unlistedWords[r.unlisted]].filter((say) => !rules || say(rules) !== say(next)).map((say) => html`<p>From tomorrow: ${say(next)}</p>`)}`;
 }
--- a/parent/src/saving.ts
+++ b/parent/src/saving.ts
@@ -1,4 +1,4 @@
-import { RulesDraft, rulesFor, type Call, type ChildControl, type SiteKind } from '@leftajar/contract';
+import { addDays, RulesDraft, rulesFor, type Call, type ChildControl, type SiteKind } from '@leftajar/contract';
 import { newestRules, waitingRules } from './host.ts';
 import type { Step } from './sender.ts';
 
@@ -36,7 +36,7 @@
   return {
     timeZone, sites: [], unlisted: 'either',
     // No term dates: past knownUntil, Monday to Friday are school days, and holidays are still taken off.
-    calendar: { terms: [], daysOff: [], knownUntil: day, chosen: [] },
+    calendar: { terms: [], daysOff: [], knownUntil: addDays(day, -1), chosen: [] },
     days: { school: plan(60, '15:30'), weekend: plan(120, '08:00'), holiday: plan(120, '08:00') },
     nights: { beforeSchool: { funCloses: '19:00', laptopCloses: null }, other: { funCloses: '20:00', laptopCloses: null } },
     trustMinutes: 30, schoolPastTrust: 'stays-free', mayTakeMinutes: false, warnAt: [10, 3],
--- a/parent/src/say.ts
+++ b/parent/src/say.ts
@@ -77,6 +77,13 @@
     homeworkWords(plan),
   ];
 }
+/** Always shown, to the parents and the child, so that whoever knows better can say so. It makes no guess at what is missing. */
+export function daysOffWords({ calendar }: RulesDraft, day: string): string {
+  const next = calendar.daysOff.filter((d) => d.dates.to >= day).sort((a, b) => a.dates.from.localeCompare(b.dates.from))[0];
+  if (!next) return 'No days off school are listed. Monday to Friday count as school days.';
+  const { from, to } = next.dates;
+  return `Next days off school in the list: ${next.name}, ${longDate(from)}${to === from ? '' : ' to ' + longDate(to)}.`;
+}
 export const homeworkWords = ({ laptopOpens, laptopCloses }: { laptopOpens: string | null; laptopCloses: string | null }): string =>
   laptopOpens === null && laptopCloses === null ? 'Homework at any time.'
     : `Homework${laptopOpens === null ? '' : ' from ' + laptopOpens}${laptopCloses === null ? '' : ' until ' + laptopCloses}.`;
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -44,7 +44,7 @@
     const coming = calendar.daysOff.filter((d) => d.dates.to >= control().day).sort((a, b) => a.dates.from.localeCompare(b.dates.from));
     const ready = LocalDate.safeParse(holiday.first).success;
     return html`<div class="ask-row"><h3>Days with no school</h3>
-      <p class="soft">${calendar.terms.length > 0 ? `Term dates are known until ${longDate(calendar.knownUntil)} ${calendar.knownUntil.slice(0, 4)}. After that, Monday to Friday count as school days.` : 'Monday to Friday are school days, except these.'}</p></div>
+      <p class="soft">${calendar.terms.length > 0 ? `Term dates are known until ${longDate(calendar.knownUntil)} ${calendar.knownUntil.slice(0, 4)}. After that, Monday to Friday count as school days.` : 'Monday to Friday are school days, except these.'} A day you add counts at once, tonight as well. The rest starts when you say below.</p></div>
       ${coming.length > 0 && html`<ul class="list">${coming.map((d) => html`<li data-key="${d.name + d.dates.from}"><span><b>${d.name}</b><small>${d.dates.from === d.dates.to ? longDate(d.dates.from) : `${longDate(d.dates.from)} to ${longDate(d.dates.to)}`}</small></span>
         <button type="button" class="quiet" data-tap="drop" data-value="${d.name + '|' + d.dates.from}" aria-label="Remove ${d.name}">Remove</button></li>`)}</ul>`}
       ${field('name', 'What is it?', holiday.name, { hint: 'Snow day, half term' })}
--- a/parent/test/judge.test.ts
+++ b/parent/test/judge.test.ts
@@ -1,5 +1,5 @@
 import { expect, test } from 'vitest';
-import { whatIsWrongWith, type Call, type Input } from '@leftajar/contract';
+import { dayType, whatIsWrongWith, type Call, type Input } from '@leftajar/contract';
 import { arrivalWords, kindWords } from '../src/say.ts';
 import { heldBy } from '../src/fun.ts';
 import { countedAs, outcomeOf, type Says } from '../src/judge.ts';
@@ -82,6 +82,7 @@
 test('a site is replaced, not listed twice, and the first rules may be saved', () => {
   const first = firstRules('Europe/London', today);
   expect(whatIsWrongWith(first)).toBeNull();
+  expect(dayType(firstRules('Europe/London', '2027-01-11').calendar, '2027-01-11'), 'a Monday in term, started that day').toBe('school');
   const twice = edited(first, [setSite({ domain: 'a.example', path: null }, 'school'), setSite({ domain: 'a.example', path: null }, 'just-play')]);
   expect(twice.sites).toEqual([{ domain: 'a.example', path: null, kind: 'just-play' }]);
   expect(first.sites).toEqual([]);
--- a/parent/test/mended-browser.ts
+++ b/parent/test/mended-browser.ts
@@ -300,6 +300,22 @@
   await sheet(p).locator('button[type=submit]').click(); await sheet(p).getByText(/answered already/).waitFor();
   assert.equal((await h.control()).orders.length, 0);
 });
+await check('Snow day typed the evening before: tonight is late, and everybody can read the next days off', () => home('2027-01-21T18:50:00Z'), async (h) => {
+  const p = await h.open('Alex');
+  const mine = p.getByRole('region', { name: 'Limits and sites' });
+  await mine.getByText('Next days off school in the list: Half term, Monday 15 February to Friday 19 February.').first().waitFor();
+  await btn(p, "Change Juniper's limits").click();
+  await sheet(p).getByLabel('What is it?').fill('Snow day'); await sheet(p).getByLabel('First day').fill('2027-01-22');
+  await btn(p, 'Add these days').click(); await btn(p, 'Save, from tomorrow').click(); await sheet(p).waitFor({ state: 'hidden' });
+  // Every child is in this region, so look in one child's part of it.
+  const juniper = mine.locator('[data-key="juniper"]');
+  await juniper.getByText('Next days off school in the list: Snow day, Friday 22 January.').waitFor();
+  say((await juniper.innerText()).replace(/\n+/g, ' | '));
+  assert.match(await juniper.innerText(), /1 h of fun, between 15:30 and 20:00/);
+  await h.hear();
+  const { rules } = await h.laptop('myRules', {});
+  const shut = (now: string, version: number) => decide({ url: 'https://games.example/', now, rules: rules.find((r) => r.version === version)!, orders: [], used: { day: now.slice(0, 10), funSeconds: 0, trustSeconds: 0 }, claim: null }).shut;
+  assert.deepEqual([shut('2027-01-21T19:01:00Z', 2), shut('2027-01-21T20:00:00Z', 2), shut('2027-01-22T08:05:00Z', 3)], [null, 'fun-closed', null]);});
 await browser.close();
 console.log(failures === 0 ? 'All passed' : failures + ' FAILED');
 process.exit(failures === 0 ? 0 : 1);
--- a/server/src/control/rules.ts
+++ b/server/src/control/rules.ts
@@ -45,8 +45,25 @@
       if (again) return readRow(core, newest);
       throw new ApiError('conflict', 'Somebody has changed the rules since you opened them');
     }
+    if (from === 'tomorrow') addDaysOff(core, by, childId, basedOn, draft);
     return add(core, by, childId, basedOn, startsOn, draft, newest && draftOf(core, newest));
   });
+}
+
+/**
+ * Inside the same transaction. A day off counts at once, though the rest starts tomorrow: a snow day is today, and the night
+ * before a day off is a late one. One taken away stays until tomorrow, so nobody loses an evening they were promised.
+ */
+function addDaysOff(core: ControlCore, by: string, childId: string, basedOn: number, { calendar }: RulesDraft): void {
+  const row = rowOn(core, childId, dayNow(core));
+  if (!row) return;
+  const before = draftOf(core, row);
+  const had = before.calendar.daysOff.filter((d) => d.dates.to >= dayNow(core));
+  const added = calendar.daysOff.filter((d) => d.dates.to >= dayNow(core) && !had.some((h) => isSame(h, d)));
+  if (added.length === 0) return;
+  const draft = { ...before, calendar: { ...before.calendar, daysOff: [...had, ...added] } };
+  mustBeRight(core, draft);
+  add(core, by, childId, basedOn, dayNow(core), draft, before);
 }
 
 /** Call inside a transaction. "Always", said to a child who asked for a site: in the rules for today, and in tomorrow's if they wait. */
--- a/server/test/control/days-off.test.ts
+++ b/server/test/control/days-off.test.ts
@@ -0,0 +1,73 @@
+import type { RulesDraft } from '@leftajar/contract';
+import { planFor, rulesFor } from '@leftajar/contract';
+import { decide } from '@leftajar/rules';
+import { expect, test } from 'vitest';
+import { at, drafts, ready } from './helpers.ts';
+
+// Thursday 21 January 2027, 18:50, a school night. Parent, server and laptop are real, over a real port.
+const thursday = Date.parse(at('18:50', '2027-01-21'));
+const game = 'https://games.example/';
+const off = (name: string, from: string, to = from) => ({ name, dates: { from, to } });
+const withDays = (more: Partial<RulesDraft>, ...days: ReturnType<typeof off>[]): RulesDraft => ({ ...drafts.juniper, ...more, calendar: { ...drafts.juniper.calendar, daysOff: [...drafts.juniper.calendar.daysOff, ...days] } });
+async function evening(when = thursday) {
+  const family = await ready({ at: when });
+  /** What the laptop itself would do with what it was sent. */
+  const laptop = async (now: string, date: string) => {
+    const { rules } = await family.blue.call('myRules', {});
+    const inForce = rulesFor(rules, date)!;
+    const answer = decide({ url: game, now: at(now, date), rules: inForce, orders: [], used: { day: date, funSeconds: 0, trustSeconds: 0 }, claim: null });
+    return { shut: answer.shut, minutes: planFor(inForce, date).funMinutes, trust: inForce.trustMinutes };
+  };
+  return { ...family, laptop };
+}
+const friday = off('Snow day', '2027-01-22');
+const save = (draft: RulesDraft, basedOn = 1) => ({ childId: 'juniper', basedOn, from: 'tomorrow' as const, draft });
+
+test('a day off added the evening before makes tonight a late one, and only that starts today', async () => {
+  const { alex, laptop, control } = await evening();
+  expect(await laptop('19:30', '2027-01-21')).toMatchObject({ shut: 'fun-closed' });
+  await alex.call('saveRules', save(withDays({ trustMinutes: 5 }, friday)));
+  expect(await laptop('19:30', '2027-01-21')).toEqual({ shut: null, minutes: 60, trust: 30 });
+  expect(await laptop('20:00', '2027-01-21')).toMatchObject({ shut: 'fun-closed' });
+  expect(await laptop('08:05', '2027-01-22')).toEqual({ shut: null, minutes: 120, trust: 5 });
+  expect((await control()).rules.map((r) => [r.version, r.startsOn])).toEqual([[2, '2027-01-21'], [3, '2027-01-22']]);
+});
+test('with other limits waiting for tomorrow, none is lost and none comes early', async () => {
+  const { alex, sam, laptop } = await evening();
+  await sam.call('saveRules', save(withDays({ trustMinutes: 5 })));
+  await alex.call('saveRules', save(withDays({ trustMinutes: 5 }, friday), 2));
+  expect(await laptop('19:30', '2027-01-21')).toEqual({ shut: null, minutes: 60, trust: 30 });
+  expect(await laptop('08:05', '2027-01-22')).toEqual({ shut: null, minutes: 120, trust: 5 });
+});
+test('a snow day added that morning opens fun that morning', async () => {
+  const { alex, laptop } = await evening(Date.parse(at('07:40', '2027-01-22')));
+  expect(await laptop('08:05', '2027-01-22')).toMatchObject({ shut: 'fun-closed', minutes: 60 });
+  await alex.call('saveRules', save(withDays({}, friday)));
+  expect(await laptop('08:05', '2027-01-22')).toMatchObject({ shut: null, minutes: 120 });
+});
+test('a day off taken away again leaves tonight as promised, and tomorrow is a school day', async () => {
+  const { alex, laptop } = await evening();
+  await alex.call('saveRules', save(withDays({}, friday)));
+  await alex.call('saveRules', save(withDays({}), 3));
+  expect(await laptop('19:30', '2027-01-21')).toMatchObject({ shut: null });
+  expect(await laptop('08:05', '2027-01-22')).toMatchObject({ shut: 'fun-closed', minutes: 60 });
+});
+test('a lost reply sent again changes nothing, and a change of minutes alone still leaves today alone', async () => {
+  const { alex, control } = await evening();
+  const same = save(withDays({}, friday));
+  const first = await alex.call('saveRules', same);
+  expect(await alex.call('saveRules', same)).toEqual(first);
+  await alex.call('saveRules', save(withDays({ trustMinutes: 5 }, friday), 3));
+  expect((await control()).rules.map((r) => [r.version, r.startsOn, r.trustMinutes])).toEqual([[2, '2027-01-21', 30], [4, '2027-01-22', 5]]);
+});
+test('days off long gone do not fill the list for today', async () => {
+  const { alex, clock, control } = await evening(Date.parse(at('12:00', '2027-01-18')));
+  const old = Array.from({ length: 57 }, (_, i) => off('Old ' + i, '2027-01-19'));
+  await alex.call('saveRules', save(withDays({}, ...old)));
+  clock.now = Date.parse(at('12:00', '2027-01-21'));
+  const { rules } = await control();
+  const { childId: _c, version, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = rules.at(-1)!;
+  draft.calendar.daysOff = [...draft.calendar.daysOff.filter((d) => d.dates.to >= '2027-01-21'), friday];
+  await alex.call('saveRules', save(draft, version));
+  expect((await control()).rules[0]!.calendar.daysOff.at(-1)).toEqual(friday);
+});
--- a/server/test/control/year.test.ts
+++ b/server/test/control/year.test.ts
@@ -0,0 +1,35 @@
+import { addDays, dayType, planFor, playDay } from '@leftajar/contract';
+import { stopsAt } from '@leftajar/rules';
+import { expect, test } from 'vitest';
+import { daysOffWords } from '../../../parent/src/say.ts';
+import { drafts } from './helpers.ts';
+const off = (name: string, from: string, to = from) => ({ name, dates: { from, to } });
+// A made-up school year, with training days, and 3 May from GOV.UK.
+const typed = [off('Before term', '2026-09-01', '2026-09-02'), off('October half term', '2026-10-26', '2026-11-02'), off('Christmas', '2026-12-18', '2027-01-01'), off('February half term', '2027-02-08', '2027-02-12'),
+  off('Easter', '2027-03-26', '2027-04-09'), off('May bank holiday', '2027-05-03'), off('May half term', '2027-05-28', '2027-06-04'), off('Summer', '2027-07-21', '2027-08-30')];
+const rules = (daysOff: typeof typed) => ({ ...drafts.juniper, calendar: { terms: [], knownUntil: '2026-08-31', chosen: [], daysOff } });
+const year = Array.from({ length: 365 }, (_, i) => addDays('2026-09-01', i));
+test('one whole school year', () => {
+  const truth = rules(typed);
+  const count = (r: typeof truth, type: string) => year.filter((d) => dayType(r.calendar, d) === type).length;
+  console.log('school/weekend/holiday', ['school', 'weekend', 'holiday'].map((t) => count(truth, t)), 'nights before school', year.filter((d) => planFor(truth, d).funCloses === '19:00').length);
+  const wrong = (r: typeof truth) => ({
+    days: year.filter((d) => planFor(r, d).funMinutes !== planFor(truth, d).funMinutes).length,
+    nights: year.filter((d) => planFor(r, d).funCloses !== planFor(truth, d).funCloses).length,
+    more: year.filter((d) => planFor(r, d).funMinutes > planFor(truth, d).funMinutes || planFor(r, d).funCloses > planFor(truth, d).funCloses).length,
+  });
+  console.log('nothing typed', JSON.stringify(wrong(rules([]))));
+  for (const gone of typed) {
+    const without = rules(typed.filter((t) => t !== gone));
+    console.log('forgot', gone.name, JSON.stringify(wrong(without)), '| two weeks before it says:', daysOffWords(without, addDays(gone.dates.from, -14)));
+  }
+  expect(count(truth, 'school')).toBe(190);
+});
+test('both clock changes and the late nights', () => {
+  const r = { ...rules(typed), childId: 'juniper', version: 1, startsOn: '2026-09-01', savedBy: 'Alex', savedAt: '2026-09-01T10:00:00Z' };
+  const stops = (now: string) => stopsAt({ url: 'https://games.example/', now, rules: r, orders: [], used: { day: playDay(now, 'Europe/London'), funSeconds: 0, trustSeconds: 0 }, claim: null });
+  const at = (now: string) => stops(now)?.at.slice(11, 16);
+  const got = [at('2027-03-27T19:30:00Z'), at('2027-03-28T18:30:00Z'), at('2026-10-24T18:30:00Z'), at('2026-10-25T19:30:00Z'), at('2027-04-11T17:30:00Z')];
+  console.log('fun shuts, in UTC: Sat 27 Mar, Sun 28 Mar (BST), Sat 24 Oct (BST), Sun 25 Oct (GMT), last night of Easter', got);
+  expect(got).toEqual(['20:00', '19:00', '19:00', '20:00', '18:00']);
+});
```
