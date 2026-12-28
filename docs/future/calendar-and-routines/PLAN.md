# Plan: school dates, bedtimes, clubs and days off

**Verdict: build, but only two small things in 0.2.** A day off typed the evening before should change that night, and a quiet line should say when a holiday may be missing. A parent types the dates. Nothing is fetched. The rest is "wait" or "never", in the table below.

Written 22 December 2026.
**PROVEN** = run or read in our code, and it says which. **DOCUMENTED** = the owner's page says so, as opened on 22 December 2026 and not opened again. **GUESS** = judgement.

## Background

Leftajar is a family's own replacement for Google Family Link, for Chromebooks in the UK. An extension sends a picture a minute to a server at home. Parents use a web page that works only at home. 0.1 is pictures. 0.2 adds limits: fun minutes, fun hours and closing times. Homework never uses fun time. A child on Family Link stays on it until 0.2 is proven.

There are three kinds of day: school, weekend, holiday. Monday to Friday is a school day unless a parent lists it under "Days with no school" on that child's limits sheet. **Tonight's closing time depends on tomorrow.** The starting numbers are 60 minutes from 15:30 on a school day, 120 from 08:00 on others, shut at 19:00 before school and 20:00 on other nights. PROVEN by reading `firstRules`.

Code paths are under `leftajar/`; find functions by name. The limits sheet is `parent/src/sheets/limits.ts`. Names like NP6 are labels for known faults.

## What to do with each idea

| Idea | Verdict | Why |
|---|---|---|
| A day off alone starts today | **Build**, step 2 | The sheet starts changes tomorrow. Friday added on Thursday evening leaves Thursday shut at 19:00, and a snow day added that morning does nothing. PROVEN by running, in both files |
| "A holiday may be missing" | **Build**, step 3 | A forgotten holiday is otherwise silent |
| One "Days off" sheet for several children | **Wait** | Small fault, big cure. Needs NP6 first. Never tick more than one child unless their lists already match |
| "Look in our calendar" button | **Wait** | Only if the family already keeps school dates in one. It would suggest, never change a limit |
| A closing time for one weekday (clubs) | **Wait**, see "Later" | A club uses up the evening by itself |
| School or council feeds, reading a school page or letter by program | **Never** | Every file opened had silent gaps. One school's full file lacked February half term and Easter. DOCUMENTED |
| Bank holidays built in, or a "190 school days" check | **Never** | Only one bank holiday in 2026-27 needs typing. Academies and independent schools need not hold 190 days. DOCUMENTED |
| Guessing snow days or illness; a holiday switch; a home automation system, if a household has one, choosing the day | **Never** | Parents know first. A forgotten switch is worse than a missing date |
| Bedtimes that follow a calendar | **Never** | Two closing times for each child already do it. Look at them each September |

## Prove first

1. **NP1 is done.** It settles what a saved calendar looks like, and must land before the first real save. Until then a first save can count that day as a holiday, which would also hide step 3's line for that day. PROVEN by running.
2. **The faults still exist.** Write the failing tests below first. If one passes before you change anything, somebody has fixed it: skip that step.

## Steps, in order

**1. NP1,** by whoever owns that queue. Do not do it twice.

**2. Days off start today.** Change `limits.ts`. A dry run on 22 December fitted. PROVEN. If days off are the only change, limits exist and none are waiting for tomorrow, the sheet starts on Today. In every other case it starts on Tomorrow, as now. A parent's own choice always wins. No server change.
It was run with a pretend host, but never type-checked or seen in a browser. Do **not** save through `siteSaves`: NP6 can then lose the waiting limits.

**3. The line.** New file `parent/src/breaks.ts`. It is true if a run of three weekdays off is under way, or starts within 60 days of the end of the last one (or of today, if none ended in the past 90 days):

```ts
export function breakListed(calendar: Calendar, day: string): boolean {
  let [weekdays, began, since] = [0, '', day];
  for (let n = -90; n <= 64; n++) {
    const date = addDays(day, n);
    const type = dayType(calendar, date);
    if (type === 'weekend') continue;
    if (type === 'school') { weekdays = 0; continue; }
    if (++weekdays === 1) began = date;
    if (weekdays < 3) continue;
    if (date >= day) return began <= day || began <= addDays(since, 60);
    since = addDays(date, 1);
  }
  return false;
}
```

It imports `dayType`, `addDays` and `Calendar` from the contract, and nothing else. In `parent/src/control.ts`, function `rules` (import `newestRules` from `host.ts`), after `drawRules(control)`: if the child has limits and `breakListed(newestRules(control)!.calendar, control.day)` is false, show one `<p class="soft">`:

> A holiday may be missing from Juniper's list. Look at the school's dates.

Put it in `control.ts`, **not** in `drawRules`, which the child's page also uses. No phone message, no badge, no "hide this" button: hiding would need something stored.

*Why not the simpler rule* ("nothing starts in the next 60 days")? PROVEN by running both on one made-up school year. With February half term left out, the simple rule showed from 5 to 24 January, then went quiet because Easter had come within 60 days: three weeks of silence just before the gap. This one stayed until 25 March. With every date typed, neither ever showed. The simple rule also never showed on three real calendars, and the two agree whenever nothing is missing.

**4. A parent types the dates** on the day 0.2 goes live, from the school's own page: about 7 to 9 entries for each child, more if training days stand alone. Include 3 May 2027. Do it again when next year's dates come out. Type holidays before a laptop leaves home, as nothing reaches it while away.

**5. Paperwork.** Record that a missing long holiday is now pointed out, that "we are away" is not built, and that this line replaces the earlier idea.

## Tests

**Must fail today.** Write these first.

| Test | Where | Expect |
|---|---|---|
| "a snow day", changed | Browser test | Button says "Save, from today", and the saved `startsOn` is today |
| Add tomorrow as a day off, press save | Browser test | `planFor` for tonight gives 20:00, not 19:00 |
| Remove that day again | Browser test | "Save, from today", tonight 19:00, and the sentence above the button says so |
| Empty list; only one training day; February half term missing, on 1 February | New `parent/test/breaks.test.ts` | `breakListed` is false |
| On 11 January, half term typed for 15 February; first and last day of a holiday; every day of a full school year, with the next October half term listed too | Same | True |
| Day of a first save, a Monday in term | Same | False. Fails until NP1 is done |
| The line shows for parents, and never on the child's page | Browser test | Seen on one, absent on the other |

**Pass today and must go on passing.** The sheet still says "from tomorrow" for: a day off with a change of minutes; a day off while limits are waiting; a day off as part of the first save; a change of minutes alone. In the first three, tonight stays as it was. A parent can pick Today or press "Fun until".

Run later, one at a time, in `leftajar/`: `npm run check`, then `node parent/test/control-browser.ts "snow day"`, then that file with no words after it. Look at `limits-holidays` in `parent/shots/`.

**On a test laptop with a pretend child,** never a real one:
1. At about 18:55 before a school day, add tomorrow as off. Fun must be open at 19:01 and shut at 20:00.
2. At about 08:05 on a school day, add that day. A fun page must open.

In both, write down the time from Save to the laptop reporting the new version. Pass: two minutes or less (GUESS). Two passes in a row, then a real child.

## Parent decisions

1. **Is "a day off starts at once" right?** Suggested: yes. Removing one also starts at once, so it **can shut fun earlier tonight**. The sentence above the button says what today becomes. **Open: a question for parents.** House rule 4 in `../co-parent-workflow/PLAN.md` says anything tighter starts tomorrow. One suggestion is that adding starts today and removing starts tomorrow unless a parent picks Today. That changes step 2 and the test "Remove that day again", so ask before building.
2. **With more than one child, are the dates the same?** Each list is typed separately either way. If typing each list separately annoys, that is the case for the shared sheet.
3. **Is there already a calendar with school dates in it, and can a child edit it?** If there is none, delete the calendar idea.
4. **A child ill at home: school day or holiday?** Suggested: leave it a school day, and decide each time.
5. **NR6: does "Fun until" open fun early?** The default is no. Then listing the day off is the plain way to open fun all morning on a snow day, so do step 2 before or with NR6.
6. **Accept this gap:** a parent already at work cannot add a snow day, because the page works only at home. Do not build a way round it here.

## Cost, privacy, undo

- **Running cost:** £0. No service, key, account, timer or stored data. About ten minutes of typing a year for each child (GUESS).
- **Privacy:** almost no change. School dates stay in the family's own sealed rules. The record says only that "the calendar" changed, not the day or its name. PROVEN by reading `whatChanged`. The laptop holds the list, as today, and the child sees what kind of day today and tomorrow are. No list of where a child is each evening.
- **Undo:** take back either change by itself and release again. Neither changes the shape of saved rules, so nothing needs converting. A wrong date is mended with Remove, which starts at once unless other limits are waiting.

## Later, and only on evidence

- **Shared sheet,** after four weeks of real use, if typing each list separately annoys or days off are often needed in a hurry. First do NP6: one server call that writes today's and tomorrow's rules together or not at all, as `addSite` in the server's `rules.ts` does. Suggested input: `{ childId, basedOn, day, today: RulesDraft, tomorrow: RulesDraft | null }`. Refuse it as a conflict if `day` is no longer today (days turn at 04:00). Both rows keep the same `basedOn`, so a lost reply can be sent again. Put the date on any "No school today" button.
- **Clubs,** after eight school weeks: `node admin.mjs record 56` on the server. Count `pressed` lines and `answered-ask` lines, by weekday and child (`fun-until` and `give` are the words to look for). The orders themselves are deleted after the kept days, 7 in the example settings. If one weekday has them in six of eight weeks, **ask why**, then consider one optional closing time for that weekday.

## When to stop

- Steps 2 and 3 together take more than a day, or need a server change: stop and report.
- The line shows when every date is typed: check the list, then delete the line rather than add settings to it.
- Neither parent acts on the line in a school year: delete it.
- Family Link stays, or 0.2 is dropped: this plan goes too. Until 0.2 takes over, a parent must change Family Link's limits by hand at each holiday.
- **What the line cannot catch:** a missing training day, the 3 May bank holiday, or a wrong date. The check for those is the child saying "but there is no school today".
