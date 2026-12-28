# Challenge: school terms, bedtimes, clubs and exceptions

22 December 2026. Challenges `research.md` in this folder. I opened its school pages and calendar files as full text, not summaries, and ran small checks against the current 0.2 code (reading it only). No laptop, browser or server was used.

**PROVEN** = I ran it. **DOCUMENTED** = our code or the owner's page says so. **GUESS** = my judgement, or press only. All pages were read on 22 December 2026.

## Verdict

**The main advice survives: type the dates, fetch nothing, build nothing for clubs.** I tried to break "fetch nothing" with better files than the report used, and it still held.

**Change what gets built.** The night-before fault is real, but small. It needs about ten lines in the present sheet, not a new sheet. The new sheet, as described, would make a known fault (NP6) more likely.

| Report says | Verdict |
|---|---|
| Fetch nothing | **Keep.** The evidence needs correcting (section 5) |
| A day off added the evening before leaves tonight at 19:00 | **True.** PROVEN again |
| So build a "Days off" sheet for 0.2 | **Not yet.** Use the small patch (section 1) |
| Save it with `siteSaves` | **No**, not until NP6 is fixed (section 2) |
| The 60-day line | **Keep, minus one button.** It passed my test (section 4) |
| Clubs: build nothing, count presses later | **Keep.** The count as described cannot be done (section 3) |
| About seven entries a year | **Say 7 to 9**, and more if training days stand alone (section 6) |
| "190 days" is the law for state schools | **Wrong for academies** (section 6) |
| Our three kinds of day are "already ahead" | **Wrong** (section 7) |

## 1. The fault is real, but the cure is too big

**How much it costs.** One hour of fun on one night, only when a day off is added the evening before. Dates typed in advance never meet it. A parent can already mend it by choosing Start: Today, or with "Fun until 20:00".

**The more common case is the morning.** One school says it decides before 07:15 [9]; search summaries of a few others say up to about 08:15. GUESS that this is typical. Added that morning with today's default, the day off does nothing at all: 60 minutes from 15:30. The report says this too, but puts the evening first. Its big button, "No school **today**", does not help the evening case it proves. That one needs "tomorrow".

**The button may work only at home.** Where the parent page answers on the home network only, a parent who has left for work cannot press it. The report does not say so.

**Smaller cure:** when days off are the only thing changed, start today. Otherwise leave the default alone.

PROVEN by running the real `limitsSheet` with this patch, in a scratch copy, with a pretend host and the starting numbers. It is Thursday 21 January 2027:

| What the parent does | Button says | Thursday, fun shuts | Friday |
|---|---|---|---|
| Adds Friday off | Save, from today | **20:00** | Holiday, 120 min |
| Removes Friday off again | Save, from today | 19:00 | School, 60 min |
| Adds Friday off and changes the minutes | Save, from tomorrow | 19:00 | Holiday |
| Adds Friday off, then picks Tomorrow | Save, from tomorrow | 19:00 | Holiday |
| Adds it while other rules wait for tomorrow | Save, from tomorrow | 19:00 | Holiday |
| Changes only the minutes | Save, from tomorrow | 19:00 | School |
| On Friday morning, adds today | Save, from today | (past) | Holiday, 120 min |
| Adds it before any limits exist | Save, from tomorrow | No limits yet | Holiday |

**Not covered:** rows 3 and 5. The parent can still choose Today, or press "Fun until". Row 5 is rare, and the safe answer to it is the server call in section 2.

**Row 2 shuts fun earlier tonight.** That is right (rule D5), and the sentence above the button already describes today when Today is chosen. It does not say "this is a change", which would be kinder.

The patch is at the end. It also changes one existing test: "a snow day" expects "Save, from tomorrow" in both `parent/test/browser.ts` and `trial/parent/test/control-browser.ts`.

## 2. Saving through `siteSaves` makes NP6 worse

The report recommends `siteSaves` and gives a run where both saves work. It does not mention `FIX-QUEUE.md` **NP6**: when rules are waiting for tomorrow it makes two saves, and if the second is lost, the waiting rules never start.

PROVEN by running the report's own route, with a change waiting for Friday (90 minutes, shut at 21:00):

| | Friday |
|---|---|
| Both saves work | 90 minutes, shuts 21:00 |
| Second save lost, sheet closed | **120 minutes, shuts 20:00.** The waiting change is gone and nobody is told |

Two children ticked means up to **four** saves in a row from a phone, so one child can also be done and the other not.

**Change:** do NP6 first, as the queue already says: one server call that writes today's and tomorrow's rules together. `addSite` in `control/src/rules.ts` does this now for a yes to an ask, so the pattern exists. Then, if wanted, build the sheet on that call.

**Two more faults in the sheet's design:**

- **All children ticked at the start is the wrong default.** The contract itself says "Two schools need two", and `tune/19a.md` refuses to copy limits between children for that reason. A wrong tick gives a child a holiday on a school day, quietly. Tick them all only when their coming lists already match. Otherwise tick none.
- **"Tonight fun shuts at 20:00" leaves out homework.** `tune/19b.md` proposes that everything but help shuts at 20:00 before school and 20:30 on other nights. If that lands, a day off moves both times and the sentence must name both.

A small one: the day turns at 04:00. "No school today", pressed at 01:00, would mark the day that has just ended. Show the date on the button. DOCUMENTED, `dayNow` in `control/src/shared.ts`.

## 3. The clubs test cannot be run as written

It says: after eight weeks, count the presses "from the orders already stored". They will not be there. `control/src/clean-up.ts` deletes an order once it ended more than the kept days ago, which is 7 in `deploy/household.example.json`. DOCUMENTED.

**The record will do.** Each press writes a `pressed` line, kept 90 days, saying which child, how many minutes or which times. Eight weeks is 56 days, so `node admin.mjs record 56` on the server is enough. Two cautions:

- it shows only that a parent pressed, not why. Ask before adding a rule;
- minutes given by saying yes to a child's ask are not `pressed` lines. They are there as `answered-ask`. Count those too, or the number is low.

The rest of the clubs section is honest judgement and I agree with it.

## 4. The 60-day line works, with one part removed

This was the claim I most expected to fail. PROVEN by running the rule over three of the calendars (schools A, B and F), then again with each main holiday left out in turn:

- with everything typed it never shows;
- with one main holiday missing it shows **33 to 52 days** before that holiday starts;
- it says nothing about a lone training day or 3 May, as the report admits.

**Remove "There is none hides it for 30 days".** Hiding needs something stored, though the next bullet says the line "needs no stored date". The report's own table also shows there is never truly none. The same goes for "build the calendar button only if the line has shown for over 14 days, twice": nothing would record that. Ask a parent instead.

**It meets two earlier decisions.** `ACCEPTED-GAPS.md` G43 accepts "put in the year's holidays once" with no warning, and `tune/19b.md` says to type only the next holiday as it comes. The report says to type the year in one sitting. With this line either habit is safe. Without it, only the full year is. That is the best reason to build it.

## 5. "Do not subscribe" is right, but one example is unfair

**School I.** The report read the school's *term dates* file and says the 4 January training day is missing. True of that file. But the same page offers a **whole-school** file, `ical.ics`, which has it, and also the 2 November one that the small file leaves out. So the school had published both days properly.

Even so, that full file fails: it has **no February half term, no Easter and no 3 May**, although it lists sports events up to July 2027. DOCUMENTED. The conclusion stands on stronger ground: it is up to date and careful, and still wrong for half the year.

**School E.** I checked the whole-school file as well. 3 May is missing there too.

**School D's 191 days.** The report could not tell whose slip it was. It is the school's: the page really says term ends on "Friday 26 March 2027", which is Good Friday [7]. DOCUMENTED.

**Schools K and L.** Both moved training days are confirmed from their own pages [8]. DOCUMENTED.

**The one import still worth a question** is a calendar a family already keeps. I could not check whether there is one. Ask that before anything else here. If the answer is yes, the report's "Look in our calendar" idea is right, and right to be later.

## 6. Numbers to correct

**Entries.** I counted unbroken runs of days off from 1 September to 31 August for six of the nine. PROVEN by running, with the dates put in by hand:

| | Report | Counted |
|---|---|---|
| School A | 7 | **8** |
| School B | 9 | 9 |
| School C | 7 | **8** |
| School E, with 3 May added | 6 | **8** |
| School F | 7 | **8** |
| A county council | 7 | 7 |

School days and weekdays off matched, apart from school E: 190 and 71 once 3 May is off. The gap is mostly the first days of September, which run on from August if last year's entry covers them. The report counts them for one school and not the others. The council's 7 is no real school: its page adds five training days and one other day, so up to **13** if each stands alone. None of this changes the advice.

**190 days.** The report says "state schools must hold at least 380 half-day sessions". Government guidance of July 2023 says that law does **not** apply to academies, apart from special ones: their trust sets the year under its funding agreement [1]. DOCUMENTED. At least four of its five "state" examples are academies. They come out near 190 by custom. I read only the section titles of the 2026 Act. They include several on academies but none on the school year. This makes the report's own advice stronger: do not build in 190.

**One of the five is a secondary school** (school D lists Key Stage 4), so it is a weaker guide for primary-age children.

## 7. What others do: the report looked at the wrong four

"None of the four pages mentions school holidays. Our three kinds of day are already ahead." Two others do the same or more, by their own account:

| Product | What it says |
|---|---|
| Screeni, iPhone [2] | Separate rules for school days, weekends, holidays and vacation, a date range for a break, and an evening that changes when the next day is a holiday |
| Gardion, Windows and Android [3] | Ready-made days: school, weekend, holiday, guests, **sick day**, and school holidays by dates |

DOCUMENTED as sellers' claims, not tested. Our own `docs/research/prior-research.md` already lists Allow2's school, holiday and sick days. **No reason to switch:** neither page mentions Chromebooks. It is a sign that three kinds of day with "look at tomorrow" is an ordinary, sound design, not a lead to protect.

**Family Link.** The report says it "will treat half term as school days unless a parent changes it". That depends on what a parent has set. Google's page describes School time for Android 7 and later, and does not mention Chromebooks [4]. The daily limit does apply to them, set by day of the week [10]. That is the thing to look at. Press reports say School time's "Break" is for holidays. Google's page shows a break between two times of day. GUESS which is right. It does not matter for the laptop.

## 8. Bedtime evidence: one line says too much

"**A curfew alone may do little**" does not follow from the Oxford survey [5]. DOCUMENTED, from the full paper:

- It measured the *gap* between school-night and weekend sleep, not how much children sleep. A curfew could help every school night and leave that gap as it is.
- With only age and gender allowed for, having a curfew **did** go with a smaller gap. After everything else was added it was p = 0.03, which the authors did not count as significant.
- It is a survey, so it cannot show cause either way.

**Say instead:** this study cannot tell us whether a school-night curfew helps. Its advice to keep weekend nights near school nights still stands: a child setting their own weekend bedtime was the strongest link found.

The Texas study is quoted correctly: 95 children, 87 minutes later, 12 minutes less sleep. DOCUMENTED.

**Trips abroad.** The report says leave the clock on UK time. `time-policy.md` E52 promised an "away" setting, then put zone switching under "Later". They agree in practice, but E52 should be marked as not built.

## 9. What to do, in order

| When | What | Size |
|---|---|---|
| Before the first real save | NP1, as already queued | Queued |
| 0.2 | The patch below | About ten lines and one test |
| 0.2 | NP6: one server call for today and tomorrow | Queued |
| 0.2 | The 60-day line, without "There is none" | About ten lines (GUESS) |
| After four weeks of real use | A sheet for several children, **only if** typing twice annoys, or "No school" is often needed in a hurry | Small, once NP6 is done |
| Not at all | Feeds, bank holidays, a "190" check, club times | |

**Questions for a parent, most useful first**

1. If there is more than one child, do they have the same term dates? If not, never tick them all.
2. Is there already a calendar with school dates in it, and can a child edit it?
3. Is an ill child on a school day or a holiday? I agree with the report: decide each time.

## 10. What to test later, and how

When the code is next open for changes:

1. Apply the patch. Change "a snow day" in `parent/test/browser.ts` to expect "Save, from today" and a saved `startsOn` of today. It must fail before the patch.
2. Add three tests: a day off with a change of minutes says "from tomorrow"; a day off while rules are waiting says "from tomorrow"; a day off as part of a first ever save says "from tomorrow".
3. For NP6: with rules waiting, make the second write fail inside the new call. Expect neither saved.
4. On a **test** laptop, pretend child: at about 18:55 before a school day, add tomorrow as off. Fun must still be open at 19:01 and shut at 20:00. Write down the time from Save to the laptop reporting the new version. Pass: two minutes or less.
5. The same at 08:05 on a school day, for that day. A fun page should open within two minutes.

## 11. What I did not check

- The teaching union's page and the clubs study would not open. Those two rest on the report's search results.
- **Not opened:** the report's links 11, 14, 19, 23, 26, 27 and 30 (bank holiday file, two sellers' pages and one unofficial one, a GitHub list, the calendar standard, the home automation calendar call).
- **Opened and agreed with, beyond those above:** the school J and council files, the 2027 clock dates, and the two lists of what schools publish, which do not mention term dates. The Apple and Bark pages do not mention school holidays. Qustodio's matches only in a sale banner.
- I did not rebuild the counts for schools D, G or H, though I read all three pages.
- The iCloud, Google Calendar, home automation and Cloud Identity pages say what the report says they do. I did not try any of them.
- Housemait's and Term Diary's counts (209 and 204 councils) match their pages. I did not check their dates.
- My patch was run with a pretend host. It was not type-checked, and no browser drew it.

## The patch

For `leftajar-next`, working copy, 22 December. The frozen copy of this file is the same. It also applies cleanly to the copy in `trial/`, which differs only in one import (tried without writing).

```diff
--- a/parent/src/sheets/limits.ts
+++ b/parent/src/sheets/limits.ts
@@ -22,7 +22,10 @@
   const start = (): RulesDraft => newestRules(control()) ?? firstRules(host.timeZone(), control().day);
   const draft = (): RulesDraft => edited(start(), kept.values());
   let showing: DayType = dayType(start().calendar, control().day);
-  let from: 'today' | 'tomorrow' = 'tomorrow';
+  /** Only what a parent has pressed. Days off alone start today, or the night before one would still shut early. */
+  let picked: 'today' | 'tomorrow' | null = null;
+  const onlyDaysOff = () => kept.size > 0 && [...kept.keys()].every((key) => /^(add|drop)-/.test(key));
+  const from = (): 'today' | 'tomorrow' => picked ?? (onlyDaysOff() && newestRules(control()) !== null && waitingRules(control()) === null ? 'today' : 'tomorrow');
   let holiday = { name: '', first: '', last: '' };
   /** Times half typed are not times yet. */
   const wrongTimes = new Map<string, string>();
@@ -77,17 +80,17 @@
         ${chips('unlisted', 'A site on no list', [{ value: 'either', words: 'The child says' }, { value: 'just-play', words: 'Is fun' }, { value: 'ask', words: 'Ask first' }], rules.unlisted)}
         <p class="soft">${unlistedWords[rules.unlisted]}</p>
         ${holidays(rules)}
-        ${chips('from', 'Start', [{ value: 'tomorrow', words: 'Tomorrow' }, { value: 'today', words: 'Today' }], from)}
+        ${chips('from', 'Start', [{ value: 'tomorrow', words: 'Tomorrow' }, { value: 'today', words: 'Today' }], from())}
         ${kept.size > 0 && html`<button type="button" class="quiet wide" data-tap="undo">Throw away these changes</button>`}`;
     },
     foot: () => {
       const wrong = problem();
       if (wrong) return html`<p class="heads-up" role="alert">${wrong}</p>`;
       if (kept.size === 0 && newestRules(control()) !== null) return html``;
-      const [day, today] = [tomorrowOf(control().day), from === 'today'];
+      const [day, today] = [tomorrowOf(control().day), from() === 'today'];
       return well(dayWords(draft(), today ? control().day : day).join(' '), today && waitingRules(control()) !== null && 'This starts everything set for tomorrow today.');
     },
-    main: () => ({ words: kept.size === 0 && newestRules(control()) !== null ? 'Nothing changed yet' : `Save, from ${from}`, off: problem() !== null || (kept.size === 0 && newestRules(control()) !== null) }),
+    main: () => ({ words: kept.size === 0 && newestRules(control()) !== null ? 'Nothing changed yet' : `Save, from ${from()}`, off: problem() !== null || (kept.size === 0 && newestRules(control()) !== null) }),
     typed: (name, value) => {
       const [what, which = ''] = name.split('-') as [string, string?];
       if (what === 'opens') { const type = which as DayType; setTime(name, value, (d, t) => { d.days[type].funOpens = t; }); }
@@ -99,7 +102,7 @@
       const rules = draft();
       switch (what) {
         case 'showing': showing = value as DayType; break;
-        case 'from': from = value as typeof from; break;
+        case 'from': picked = value as 'today' | 'tomorrow'; break;
         case 'fun': { const [type, most] = [showing, step(rules.days[showing].funMinutes, value, mostFunMinutes)]; kept.set('fun-' + type, (d) => { d.days[type].funMinutes = most; }); break; }
         case 'trust': { const most = step(rules.trustMinutes, value, 120, 5); kept.set('trust', (d) => { d.trustMinutes = most; }); break; }
         case 'past': kept.set('past', (d) => { d.schoolPastTrust = value as RulesDraft['schoolPastTrust']; }); break;
@@ -122,7 +125,7 @@
     },
     press() {
       const rules = draft();
-      const [basedOn, when] = [newestRules(control())?.version ?? 0, from];
+      const [basedOn, when] = [newestRules(control())?.version ?? 0, from()];
       void sender.start([() => host.call('saveRules', { childId, basedOn, from: when, draft: rules })]).then(async (done) => {
         if (done) kept.clear();
         await host.refresh();
```

## Links

All opened 22 December 2026. The report's own links are not repeated unless used above.

1. Length of the school week, non-statutory guidance, July 2023, section on the law: https://assets.publishing.service.gov.uk/media/64a2f21fbb13dc000cb2e5e1/Minimum_School_Week_Non-Statutory_Guidance.pdf
2. Seller's page: https://apps.apple.com/us/app/screeni-screen-time-chores/id6766673967
3. Seller's page: https://gardion.io/
4. https://support.google.com/families/answer/15938652?hl=en . The press reading of "Break": https://www.androidfaithful.com/family-link-school-time/
5. OxWell survey 2021, published January 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC11854036/
6. Whole-school calendar files of schools I and E. No links are given.
7. School D's term dates page.
8. School K's newsletter, 18 September 2026, and school L's term dates page.
9. A primary school's page on closures.
10. https://support.google.com/families/answer/7103340?hl=en
