# Time rules: what the clock does, exactly

Date: 2026-12-22. Tags: **[source: n]** = page or source file opened today, listed at the end. **[model]** = shown by a small reference model written with this report. **[judgement]** = my call. **[test]** = needs a real Chromebook.

## The short version

1. **One pot of fun minutes per child per day**, shared by every laptop they sign in to. Homework never touches it.
2. **Two closing times each night:** fun closes, then the laptop closes. Between them, homework carries on.
3. **The budget looks at today; the closing times look at tomorrow.** Friday is a school day with a late night. Sunday is a weekend day with a school night.
4. **A day runs from 04:00 to 04:00, UK time**, whatever the laptop thinks the time is.
5. **Use is stored as a list of minutes, not a running total.** This one choice deals with double counting, two laptops, messages sent twice and clock changes.
6. **When something goes wrong, the child is not punished and nobody is locked out.** Overspends are shown to parents, never taken from tomorrow.
7. **No stop without warning**, unless a parent chooses "now" or blocks the site.

Leave rollover, several fun windows a day and nested limits out of the first version. Their meaning is fixed below so they can be added without rework.

The 94 cases below come from a 112-line reference model. All pass [model], except one marked "not modelled". That shows the rules are clear and agree with each other. It does **not** show that a Chromebook can enforce them.

"Fun", "leisure" and "play" mean the same thing across the sibling reports. This report says fun.

## Example settings

Placeholders so the cases have numbers. Parents choose the real ones.

| | School day | Weekend | Holiday |
|---|---|---|---|
| Fun minutes | 60 | 120 | 120 |
| Laptop opens | 07:00 | 07:00 | 07:00 |
| Fun opens | 15:30 | 08:00 | 08:00 |

| | Night before school | Any other night |
|---|---|---|
| Fun closes | 19:00 | 20:00 |
| Laptop closes | 19:30 | 20:30 |

## The rules

### P. Which rule wins

Work down the list. The first line that applies decides.

| | Rule | Result |
|---|---|---|
| P1 | Help site (Childline and similar) | Always open. Never charged, never recorded. Our own pages are open too |
| P2 | Parent has blocked the site | Shut. No amount of time opens it |
| P3 | Neutral page (search results, new tab) | Follows laptop hours and "pause everything". Never charged |
| P4 | Parent has paused fun, or everything | Shut. Beats every kind of extra time. Ends by itself, at 04:00 at the latest. "Stop in 5 minutes" shortens the time left at once, so the normal warnings show |
| P5 | Free pass running (film night) | Fun open and not charged. Homework is never more shut than fun |
| P6 | Outside laptop hours | Everything else shut, homework included |
| P7 | Homework page | Open, free |
| P8 | Outside fun hours | Fun shut |
| P9 | Minutes left: the day, then category, then site | The smallest number decides. Zero means shut |

An unlisted page the child has marked "This is for homework" sits between P7 and P8: open for up to 20 shared minutes a day, then treated as fun (rule from homework-model.md).

Everything the child sees (minutes left, reason, next change) comes from this one function. The server and the laptop should run the same code.

### M. What costs a minute

- **M1** Homework, neutral and help pages cost nothing. Homework minutes are noted so parents can see them. Neutral and help minutes are **not** noted, so a help visit looks just like a search page or an idle laptop. Recording neutral minutes later would give help visits away.
- **M2** A fun page costs time if it is **showing** or **making sound**. One real minute costs at most one minute, however many pages or laptops. A listed music site is free while hidden, and counts as fun when showing.
- **M3** If two fun sites show at once, each one's own limit is charged, but the day is charged once.
- **M4** No key or touch for 3 minutes stops the clock, unless video or sound is playing. Locked always stops it.
- **M5** Check at least every 30 seconds and at each change. One gap never costs more than 60 seconds, and that minute belongs to the time *before* the gap.
- **M6** Save the current state and the minutes after every check. Chrome normally stops our worker after 30 seconds of quiet [source: 1].
- **M7** The "for homework" tap uses its own 20 minutes and never fun minutes, until they run out.

Why 60 seconds: Chrome's alarms do not wake a sleeping laptop, and missed ones fire on waking [source: 2]. Without a cap, a night with the lid shut becomes ten hours of play. The cost is that if checks are delayed, the child gets a little free time. That is the right way round [judgement].

### L. Limits on one site or category

- **L1** A site may sit in one category. Site, category and day form a chain; the smallest amount left counts, and use comes off all of them.
- **L2** "No limit" removes one link, not the closing times. A limit of 0 means "not today", which is different from blocked.

### D. Days and nights

- **D1** A day named Tuesday runs from Tuesday 04:00 to Wednesday 04:00. Midnight would hand over a fresh budget at 00:00 on New Year's Eve. 04:00 also keeps clear of clock changes, which happen at 01:00 and 02:00 [source: 3].
- **D2** Three day types: School day, Weekend, Holiday.
- **D3** For each child and date, the first match wins: (a) a parent's choice for that date; (b) Saturday or Sunday is Weekend; (c) bank holiday or INSET day is Holiday; (d) outside term is Holiday; (e) otherwise School day.
- **D4** Tonight's closing times depend on **tomorrow**: if tomorrow is a School day it is a "night before school".
- **D5** Changing a day's type takes effect at once. It changes that day's budget and hours, and the *previous* night's closing times.
- **D6** If the calendar has run out, Monday to Friday count as School days. Tell parents 60 days before it does.

**Do not fetch term dates from a council.** They are not reliable for one particular child:

- GOV.UK's page gives no list; it sends you to the council, and says dates vary across the UK [source: 4].
- For autumn 2026, council pages differ: some give one week of half term and some two, and a two-week break may go back to one the next year [source: 5, 6, 7].
- All three say academies and some other schools may have their own dates. INSET days vary by school.

So: a parent types about six date ranges and the INSET days per child, once a year, from the school's own page. Bank holidays can be loaded from GOV.UK's file, which runs to 2029 today [source: 8]. Schools differ, so each child has their own calendar.

### T. Clocks

- **T1** Every minute is stored in universal time. UK time is worked out only when asking "which day?" and "is it closing time?".
- **T2** Use the household's time zone, **never the laptop's**. Parents can switch zone for a trip. Times are "from and including, up to but not including".
- **T3** A time that does not exist (spring) moves later; a time that happens twice (autumn) means the first. This is the common calendar convention [source: 9]. No normal setting falls in that hour.
- **T4** Our clock never runs backwards by itself. If the laptop's clock jumps back, carry on from the last known time.
- **T5** The server's time wins when connected. Minutes dated in the future are moved back to the real day.

A child can choose the time zone in Chromebook settings, while the time itself is set automatically when online [source: 10]. A policy can lock the zone, but it is a *device* policy [source: 11], so it needs an enrolled laptop. T2 makes that unnecessary. Google suggests blocking `chrome://set-time` as well [source: 12]; do so if the account is managed.

### O. Two laptops, and no internet

- **O1** Budgets belong to the child's account. Each laptop sends its minutes. For each minute the server adds up the laptops and stops at 60 seconds. Sending twice, late or out of order changes nothing [model].
- **O2** Each install gets a new record ID, so a reinstall cannot hide or replace old minutes.
- **O3** The laptop decides everything by itself from its saved rules, which never expire. Being offline is never a reason to lock.
- **O4** Overspend is shown, not repaid. With one laptop there is none, apart from E54. With two, the most a child can gain is what was left when they lost touch: 60 left on both, one offline, means up to 120 used.
- **O5** Extra time that arrives after its day has ended does nothing, and the parent is told.
- **O6** With no rules ever received, use a built-in safe set: homework and help open, 60 minutes of fun, early closing.

I considered lending each laptop a slice of the budget to prevent O4. It is more complicated, and it strands minutes on a shut laptop. Not worth it for one household [judgement].

### G. Extra time

- **G1** Every grant has an ID and a day. The same ID counts once, so double taps and two parents answering one request are safe. Separate grants add up. Unused extra dies at the end of its day.
- **G2** Minutes do not move closing times. If 15 minutes will not fit, the parent sees "10 usable, fun closes at 19:00" and one button to move it.
- **G3** Moving a closing time does not add minutes. There are two kinds: until a time for everything, or for homework only.
- **G4** A free pass runs until a set time and is not charged. It is recorded.
- **G5** From a site request, extra goes to that site's limits, and to the day only if the day would otherwise stop it. A general +15 goes to the day and does not lift site limits.
- **G6** Taking extra back is allowed. The child sees 0, never a minus number.
- **G7** For closing times, the newest decision wins.

Unanswered time requests lapse when the laptop closes. Waiting times after a "no" are in parent-ux.md.

### R. Rollover: ship with it off

- **R1** Tomorrow gains what is left of today's **base** budget, up to a cap (30 suggested). Extra time and carried minutes do not carry again, so it can never build up.
- **R2** Always worked out from the minutes, never stored. If late minutes arrive, it corrects itself.

I would not start with it. It makes "how long have I got?" harder to explain, and it turns an unused evening into something to be spent [judgement].

### W and F. Warnings and stopping

- **W1** Fun: at 10 and 3 minutes. Laptop closing: at 15 and 3 (figures from child-ux.md). The warning names whichever limit is nearest.
- **W2** Each shows once per limit. If several are due together, show one, with the true figure.
- **W3** If time is added, warnings reset. Changing page does not reset them.
- **F1** "Finish my go": the child taps once a day for 5 more minutes. It adds 5 to the day and, if needed, moves fun closing by 5. It never passes laptop closing. A parent can turn it off.
- **F2** If a stop comes with no warning (a sync, a changed rule, extra taken back), give 2 minutes' notice, not charged. Not for "stop now", not for blocked sites, and not when the page is opened with nothing left.
- **F3** A stop closes only the pages it applies to. Homework in another window is not touched. The fun page's address is kept so it can come back.

### C. Changing the rules

- **C1** Edits start **tomorrow** unless the parent ticks "today as well". Old days keep the rules they had.
- **C2** Moving a site between fun and homework works from now on. Past minutes stay as counted; offer "give back 20".

## Edge cases

Numbers use the example settings. "Today" is Tuesday 12 January 2027 unless stated. The calendar is an example school year for 2026-27, plus an invented INSET day on Monday 4 January.

### Which rule wins

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E1 | Fun time all used; child opens a homework page | Opens. Nothing charged | P7 |
| E2 | Fun time all used, laptop closed, and a parent has paused everything; child opens a help site | Opens. No charge, no record | P1 |
| E3 | 18:55 on a school night, 40 min of budget left | 5 min left: the closing time wins. The other 35 min are lost, not saved | P8 P9 |
| E4 | 19:10 on a school night: fun has closed, laptop has not | Fun shut, homework open until 19:30 | P6 P8 |
| E5 | 19:30 exactly, homework open | Homework closes too. Times are "from and including, up to but not including" | P6 T2 |
| E6 | Parent gives 15 min at 18:50 (school night), budget was spent | 10 min usable. Parent is told "10, fun closes at 19:00" and offered "move closing time too" | G2 |
| E7 | Same, and the parent accepts "move closing time too" | 15 min usable; fun closes 19:15 | G2 |
| E8 | "Tonight until 21:30" granted, but the budget is spent | Fun still shut: a later closing time gives no minutes. The app must offer both | G3 P9 |
| E9 | Film night: free pass 19:00 to 21:00, budget already spent | Fun open and not charged; shuts at 21:00 | P5 G4 |
| E10 | Free pass is running and a second parent taps "Stop fun" | Stopped. Pause always beats a pass | P4 P5 |
| E11 | "Stop fun, until I say", then forgotten | Ends by itself at 04:00. Next day normal; unused minutes are not carried | P4 D1 |
| E12 | Parent has blocked a site; child has plenty of time | Shut. Time never opens a blocked site, and a free pass does not either | P2 |
| E13 | Free pass until 22:00 for a film; homework page opened at 21:00 | Opens too: a pass never leaves homework more shut than fun | P5 |
| E14 | Search results page: with fun spent at 17:05, then at 19:30 | Open and uncharged; then shut with the rest of the laptop | P3 P6 |

### Counting

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E15 | Google Doc in front, silent, for 40 min | 0 fun minutes; 40 homework minutes noted | M1 |
| E16 | Doc and YouTube side by side for 10 min | 10 fun minutes, once | M2 |
| E17 | Two games visible for 10 min | 10 minutes, not 20. Each site's own limit loses 10 | M2 M3 |
| E18 | Paused game in a hidden, silent tab behind homework | Free | M2 |
| E19 | YouTube playing aloud in a hidden tab behind homework | Counts | M2 |
| E20 | Listed music site hidden and playing, homework in front, fun already spent | Free, and it may carry on. Bringing it to the front does not open | M2 |
| E21 | Walks away from a game, lid open, for 30 min | About 3 min charged, then the clock stops | M4 |
| E22 | Watches a 30 min film without touching anything | 30 min charged: a playing video counts as use | M4 |
| E23 | Lid shut mid-game at 16:10, opened at 17:40 | 10 min charged plus at most 1 | M5 |
| E24 | Screen locked with a game open | No charge | M4 |
| E25 | Our background worker is killed and restarts 40 s later, mid-game | Nothing lost or doubled: the last state and time come from storage | M5 M6 |
| E26 | Child taps "This is for homework" on an unlisted site with no fun left | Opens; uses the shared 20 min a day, then becomes a fun page, so shuts | M7 |
| E27 | Laptop shut mid-game on Tuesday, opened on Wednesday | The one spare minute goes on Tuesday, not on Wednesday | M5 |

### Limits inside limits

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E28 | Games limited to 30 of 60 min; 30 used on games | Games shut, everything else has 30 left | L1 |
| E29 | YouTube 20 inside Video 45; 30 min used on another video site | YouTube has 15 left, not 20: the smallest number in the chain | L1 |
| E30 | Games has 30 left but the day has 5 | 5 left, and the warning is about the day | L1 W1 |
| E31 | Child asks for 15 more on YouTube, its limit is spent, the day has 30 left | YouTube +15 only; the day stays at 30, so other sites lose out later | G5 |
| E32 | Same, but the day is spent as well | Both get +15, so 15 can really be used | G5 |
| E33 | General +15 (not from a site request) when Games is spent | Games stays shut. General minutes do not lift a site limit | G5 |
| E34 | A site limit is set to 0 for school days | Shut on school days with "at the weekend"; it is not a block, so it opens on Saturday | L2 |

### Days and nights

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E35 | Sunday in term time | Weekend budget (120), but school-night closing (19:00 / 19:30) | D3 D4 |
| E36 | Friday in term time | School-day budget (60), later closing (20:00 / 20:30) | D3 D4 |
| E37 | Sunday before an INSET Monday (3 Jan 2027) | Later closing: no school tomorrow | D3 D4 |
| E38 | Last night of the Easter holiday (Sun 11 Apr 2027) | School-night closing, though today is not a school day | D4 |
| E39 | Early May bank holiday (3 May 2027), inside term | Holiday budget; Sunday night is late, Monday night is a school night | D3 D4 |
| E40 | Christmas Day 2026, then Boxing Day (Sat) and its substitute day (Mon 28 Dec) | Holiday, Weekend, Holiday | D3 |
| E41 | 19 Oct 2026: compare a calendar with a one-week half term and one with two | School day on one, holiday on the other. Calendars belong to a child | D3 |
| E42 | Snow day: at 09:00 a parent taps "No school today" | At once: 120 min and fun from 08:00. Tonight is unchanged, because tonight looks at tomorrow | D3 D5 |
| E43 | Child ill at home on a school day | Still a school day until a parent says otherwise | D3 |
| E44 | Parent marks tomorrow as no school, at 19:10 tonight | Tonight becomes a late night at once: fun reopens until 20:00 | D4 D5 |
| E45 | Term dates run out (after 31 Aug 2027) and nobody has added more | Mon to Fri treated as school days, weekends as weekends. Parents were told 60 days before | D6 |
| E46 | 06:40, laptop opened | Everything shut except help. "It wakes up at 7" | P6 |
| E47 | New Year's Eve, pass until 00:30 | Still 31 Dec's day until 04:00: new budget does not appear at midnight | D1 G3 |

### Clocks and zones

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E48 | Clocks go forward, Sun 28 Mar 2027 (07:00 is an hour sooner) | Saturday's day lasts 23 h; Sunday opens at 07:00 BST; budgets unchanged | T3 D1 |
| E49 | Clocks go back, Sun 31 Oct 2027, pass in force through 01:30 | Saturday's day lasts 25 h. A minute at 01:30 BST and one at 01:30 GMT are two different minutes; both count once | T1 T3 |
| E50 | A rule set at a time that does not exist (01:30 on 28 Mar 2027) or happens twice (01:30 on 31 Oct 2027) | Missing: 02:30 BST. Twice: the first one | T3 |
| E51 | Child changes the Chromebook's time zone to New York at 18:55 | Nothing changes. Fun still closes at 19:00 UK time | T2 |
| E52 | Laptop in another time zone, parent sets "we are away" for the trip | Closing times follow the local clock. Same day name, same minutes used: no second budget | T2 |
| E53 | Offline, clock turned back an hour at 18:55 | Our clock never runs backwards: fun still closes 5 min later | T4 |
| E54 | Offline, clock pushed forward a day to get a new budget | It works, and can be repeated, until it reconnects. Then those minutes move back to the real day and parents see the total | T5 O4 |
| E55 | Laptop starts with a wildly wrong clock (1 Jan 1970), offline | Carries on from the last time it knew. No new day, no crash | T4 |

### Two laptops

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E56 | 40 min on laptop A, then 20 on laptop B, both online | Both show 0 left | O1 |
| E57 | Same child signed in on both, playing on both for the same 10 min | 10 min, not 20: one real minute costs at most one minute | M2 O1 |
| E58 | B is offline; 60 min used on each | 120 used against 60. Nothing is owed tomorrow. Parents see 120 | O3 O4 |
| E59 | The same day's record arrives three times, out of order | Same total each time | O1 |
| E60 | Extension reinstalled: local record gone | New record ID, so new minutes add to the old ones on the server rather than hiding under them | O2 |
| E61 | Child A signs in on child B's laptop | A's minutes come off A. Budgets follow the account, not the laptop | O1 |
| E62 | Sync shows the other laptop used it all, mid-game with 25 min showing | 2 min of notice, then stop. No unannounced stops | F2 O1 |

### Offline

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E63 | Three days away with no internet | Rules, days and budgets all work. New budget each day at 04:00 | O3 |
| E64 | Parent sends +15 while the laptop is offline; it reconnects the next day | No effect. The parent's app says it was not used in time | G1 O5 |
| E65 | Never had any rules (first start, no internet) *(not modelled)* | Built-in safe set: homework list and help open, 60 min fun, closes 19:00 / 19:30. Not open, not locked | O6 |

### Extra time

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E66 | Parent double-taps +15 | 15, not 30: one tap, one ID | G1 |
| E67 | Both parents approve the same request, 15 and 30 | First answer wins (15). The other is told | G1 |
| E68 | Each parent, separately and unasked, gives 15 | 30. Both are shown who gave what | G1 |
| E69 | +15 given with 10 used; only 40 used by the end of the day | Unused bonus dies at 04:00 and never rolls over | G1 R1 |
| E70 | Parent takes back +15 after 5 of it are used | Remaining goes to 0, never below on screen; stop with 2 min notice | G6 F2 |
| E71 | Parent sets "close at 18:00 tonight", then at 18:10 gives until 18:40 | Open again until 18:40: the newest decision wins | G7 |
| E72 | Worksheet remembered at 19:35: parent gives 30 min of homework | Homework opens to 20:05. Fun stays shut | G3 |
| E73 | Both parents separately give 15 on YouTube; its limit and the day are both spent | 30 usable on YouTube | G1 G5 |

### Rollover (off at first)

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E74 | Rollover on, cap 30; 45 of 60 used yesterday | 75 today | R1 |
| E75 | Laptop untouched for a week | +30, not +210: one day back only, capped | R1 |
| E76 | 90 available (60 + 30 carried), 60 used | 0 carried on. Carried minutes cannot be carried again | R1 |
| E77 | Yesterday's minutes from the other laptop arrive late | Today's carry shrinks to match; 2 min notice if that ends play | R2 F2 |

### Warnings and finishing

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E78 | Playing down from 60 min | One message at 10, one at 3 | W1 |
| E79 | Child opens a game with 2 min left | One message with the true figure, not two | W2 |
| E80 | +15 arrives at 2 min left | Warnings reset: the 10 and 3 come again | W3 |
| E81 | Homework in front as the laptop closing time nears | Messages at 15 and 3 | W1 |
| E82 | "Finish my go" tapped at 3 min left; tapped again later | 8 min left. The second tap does nothing until tomorrow | F1 |
| E83 | "Finish my go" at 18:58, fun closes 19:00 | Fun until 19:05 | F1 |
| E84 | "Finish my go" when fun and the laptop close together (both 19:30) | No extra time past 19:30: sleep wins | F1 |
| E85 | Parent taps "Stop fun now" | Stops at once, no notice. "In 5 minutes" is the normal button | P4 F2 |
| E86 | Opens a game when fun is already spent | Goes straight to "play time is done". No notice minutes to farm | F2 |
| E87 | Fun runs out while homework is being typed in another window | Only the fun page goes. The document is not touched | F3 P7 |
| E88 | 18:55 with 5 min to closing: child switches to homework, then back to the game at 18:58 | No repeat of the 10; the 3 shows once. Switching pages does not reset or replay warnings | W2 W3 |
| E89 | 16:30, 30 min left: parent taps "Stop fun in 5 minutes" | The clock shows 5. One message at once, one at 3, stop at 16:35, no extra notice. Homework unaffected | P4 F2 |
| E90 | 18:55, film night pass set for 19:00 to 21:00 | No false "closing soon" message: fun runs on until 21:00 | P5 W1 |

### Rule changes

| # | Situation | Expected result | Rules |
|---|---|---|---|
| E91 | Parent cuts school days from 60 to 45, at 16:50, with 50 used | Default is "from tomorrow": today finishes on 60. "Today as well" stops play with 2 min notice | C1 F2 |
| E92 | Look back at last week after changing the rules | Old days keep the rules they had | C1 |
| E93 | A fun site is moved to the homework list at 17:00, after 20 min on it | Free from now. The 20 min stay charged; a parent can give 20 back with one tap | C2 |
| E94 | Budget set to "no limit" for a day | No budget stop; closing times still apply | L2 P8 |

The model checks states, minutes and times. It does not check wording, alerts to parents or anything drawn on screen, and in E77 and E91 the 2 minute notice is stated but not separately tested (E62 and E70 test it).

## What writing it as code found

Five faults in my own first draft, three from running the cases and two from review. All are fixed above.

1. A free pass swallowed homework, so homework minutes vanished from the record (now P5).
2. The spare minute after a shut lid landed on the *next* day (now M5).
3. When both parents gave 15, the second 15 did nothing (now G5).
4. Search pages stayed open after the laptop closed (now P3).
5. "Stop fun in 5 minutes" gave no warning, then 2 minutes too many (now P4).

Each would have been a small, baffling bug on a real evening. 8,800 random checks also pass: merging gives the same answer in any order and matches a separate count, using more time never opens anything, and help was open at every moment tried.

## What to build first

**Version 1:** P1 to P4, P6 to P9; M; L with one optional limit per site; D; T; O; G1 to G3 and G5 to G7; W and F; C. One fun window a day.

**Later, if a real week shows the need:** categories above sites; more than one window; free pass (P5, G4); switching zone for a trip; rollover; an offline parent code.

**What to store on the laptop:** rules with start dates, the child's calendar, grants, and minutes. A minute is: record ID, UTC minute, kind, seconds, and site or category *name*. Never an address, and nothing at all for help pages. At most 1,440 a day per kind, so size is not a worry.

**Pass mark, on one real laptop:**

1. Lid shut overnight costs at most a minute.
2. A film with no touch counts.
3. Wi-Fi off for an evening still stops at zero.
4. Time zone changed, and nothing moves.
5. +15 from a phone arrives.
6. Homework stays open at zero.

## Clashes with the sibling reports

| Where | Clash | My suggestion |
|---|---|---|
| parent-ux.md | Bedtime sits on the day type, so Friday gets a school-night bedtime and Sunday a weekend one | Set closing times once for "night before school" and once for "other nights" |
| child-ux.md | "If parents cut time, that appears at the next use" | Same aim, simpler rule: C1, then F2 for "today as well" |
| child-ux.md, parent-ux.md | They say "bedtime" for one time. It means *laptop closes* here; *fun closes* is new and has no wording yet | Add a message for "fun has closed, homework is still open" |
| bypass.md | A forward clock jump may start one new day, not several | A real three-day trip looks the same, so allow it and show it (E54, E63) |
| child-ux.md | An in-person code must work with no internet; parent-ux.md leaves it out of version 1 | Leave it out. If added, each code should make a normal grant with its own ID, so G1 covers it |

I found no clash with homework-model.md. Its labels and its 3 minutes, one minute and 20 minutes are used here.

## Risks

- **A device-wide schedule is a bad bedtime.** Google's device restriction schedule closes open sessions and stops sign-in [source: 12]. That shuts out Childline on that laptop. It is weekly, so it knows nothing of holidays, and it uses the laptop's own time zone. If used at all, set it well after closing time as a backstop, and tell the children another way to call.
- **The clock may be cheated offline.** Each push of the clock past 04:00 buys a new budget until the laptop reconnects (E54). bypass.md suggests allowing one new day only, but a real three-day trip without internet looks the same (E63), so I would not. It is visible afterwards. Blocking `chrome://set-time` and Crosh is the better fix.
- **Android and Linux apps would be uncounted.** These rules assume both are off.
- **The minutes are untested on real children.** Expect to change them in week one.

## Not settled

- Whether a playing video, a covered window and Split View are reported properly on ChromeOS [test]. M2 and M4 depend on it. If "playing" fails, films become free after 3 minutes, because Chrome's idle signal only looks at input [source: 18].
- Whether checks arrive every 30 seconds in a busy game [test]. Late checks give free time.
- Whether Chrome's steady timer stops during sleep on the real laptop. Chromium's source says it uses a clock that leaves out sleep [source: 13]. The rules do not rely on it, except to keep time moving after a backwards jump (T4).
- Who sets term dates for each kind of school. For some, the Education Act text says the local authority, but the page lists a change not yet applied [source: 14]. It does not matter if parents type the dates.
- Whether Family Link's own daily limit policy could be used instead. A sibling report found nothing showing a parent can set it. It also has one quota per weekday and nothing about homework [source: 15].

## Questions for the parents

1. The real numbers: minutes, and the two closing times, for each child?
2. Should homework stop when the laptop closes? Written as yes, with one tap to extend.
3. Is weekend the same as holiday? If so, two day types are enough.
4. Is "Finish my go" wanted? If they use it daily, 60 means 65.

## How it differs from Family Link

Google's help pages say a daily limit applies to *each* device: 2 hours means 2 hours on each one, set by weekday [source: 16]. "Unlimited time" is something you give an app, and Google says it is only supported on Android 7 and later devices [source: 17]. Homework on a Chromebook is mostly websites, so an exemption for apps does little for it.

## How the model was run

The reference model is a specification aid, not the product. It was run on Node 22 with the computer set to UK time, New York and Tokyo. Results were the same.

## Sources

Opened 22 December 2026.

1. Chrome, service worker lifecycle: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
2. Chrome, alarms: https://developer.chrome.com/docs/extensions/reference/api/alarms
3. GOV.UK, When do the clocks change: https://www.gov.uk/when-do-the-clocks-change
4. GOV.UK, School term and holiday dates: https://www.gov.uk/school-term-holiday-dates
5 to 7. Three councils' term dates pages.
8. GOV.UK bank holidays file: https://www.gov.uk/bank-holidays.json
9. Temporal, time zones and ambiguity (says RFC 5545 matches): https://tc39.es/proposal-temporal/docs/timezone.html
10. Chromebook Help, date and time: https://support.google.com/chromebook/answer/177871?hl=en
11. Chromium policy, SystemTimezone (`device_only: true`): https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/DateAndTime/SystemTimezone.yaml
12. Google, ChromeOS device policies (Device restriction schedule): https://support.google.com/chrome/a/answer/1375678?hl=en
13. Chromium, time_now_posix.cc: https://raw.githubusercontent.com/chromium/chromium/main/base/time/time_now_posix.cc
14. Education Act 2002, section 32: https://www.legislation.gov.uk/ukpga/2002/32/section/32
15. Chromium policy, UsageTimeLimit: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/ParentalSupervision/UsageTimeLimit.yaml
16. Family Link, screen time: https://support.google.com/families/answer/7103340?hl=en
17. Family Link, app limits: https://support.google.com/families/answer/15957417?hl=en
18. Chrome, idle: https://developer.chrome.com/docs/extensions/reference/api/idle

Sibling reports used: homework-model.md, child-ux.md, parent-ux.md (same folder); platform-enrolment.md, platform-apis.md, old-extension-enforcement.md (findings).
