# School terms, bedtimes, clubs and exceptions with almost no upkeep

Date: 22 December 2026. Reading, web pages and small sums only. Nothing was tried on a laptop.

**PROVEN** = I ran it and say how. **DOCUMENTED** = the owner's page, the law or our own code says so. **GUESS** = my reasoning, or a source I could not open in full. School pages were read through a page reader that summarises, so their dates are DOCUMENTED but second hand. Four calendar files were fetched whole.

Not repeated from `topics/time-policy.md` (day types, "tonight looks at tomorrow", why not to fetch council dates), `swarm/tune/19b.md` (starting numbers) and `future/screen-time-evidence` (bedtime).

## 1. The answer

**Type about seven entries a year for each child. Fetch nothing. Build two small things in 0.2, and nothing for clubs.**

1. **A "Days off" sheet that always takes effect at once, for all the children together,** with one large button: "No school today". The present sheet waits until tomorrow by default, so a day off added the evening before does not move that night's closing time (section 3). It is the one real fault here.
2. **One line on the parent page when no holiday is listed in the next 60 days.** That replaces remembering.
3. **Clubs: build nothing.** A club uses up the evening by itself. One "Fun until" press covers a late one.
4. **Bedtime: no calendar.** Two closing times per child already cover it. Look at them each September.
5. **School calendar feeds: do not subscribe.** This was the best challenge to typing, and it failed on real files (section 4). Copying *from* one by eye is fine.

Cost: £0. No new service, key or account.

## 2. How much typing is it really?

I worked out the 2026-27 school year (1 September to 31 August, 261 weekdays) from eight English schools' own dates and one council's. They were picked from search results, not at random. One INSET day beside a holiday counts as part of that entry.

| Whose dates | School days | Weekdays off | Entries to type | Longest stretch without a proper break |
|---|---|---|---|---|
| School A, state [1] | 190 | 71 | 7 | 53 days |
| School B, state [2] | 189 | 72 | 9 | 52 |
| School C, state [3] | 190 | 71 | 7 | 56 |
| School D, state [4] | 191 (see below) | 70 | 8 | 56 |
| School E, state [5] | 191 (see below) | 70 | 6 | 52 |
| School F, independent [6] | 166 | 95 | 7 | 49 |
| School G, independent [7] | 173 | 88 | 7 | 52 |
| School H, independent [8] | 164 | 97 | 7 | 49 |
| A county council [9] | 196 | 65 | 7 | 56 |

The sums are PROVEN by running. The dates went in by hand, except school A's.

What this shows:

- **Seven entries a year is the whole job.** At a minute each that is under ten minutes a year per child (GUESS). Every clever import must beat that, and must also be watched.
- **Doing nothing is worse than it looks for an independent school:** 88 to 97 weekdays treated wrongly as school days, against about 71 for a state school. It errs towards less fun, so it is unfair and not unsafe.
- **Council dates are never enough.** The council's own page says to take off five INSET days and one occasional day, chosen by each school [9]. 196 less 6 is 190.
- **No school went more than 56 days without a break of three days or more.** So "nothing listed in the next 60 days" nearly always means "nobody typed it". Nine calendars is a small sample: check it against a child's own school dates once typed.

### Two checks that find mistakes

- **Count the days.** State schools must hold at least 380 half-day sessions a year, which is 190 days [10]. Both 191s are explained by a bank holiday: School D's page, as read, ends term on Good Friday, and school E's own calendar file leaves out 3 May. I cannot tell whether school D's is the page's slip or the reader's.
- **It does not work for an independent school.** Theirs came to 164 to 173 days. Do not build in "190". If anything is built, show the number and let the parent judge it.
- **Bank holidays:** in term, only Monday 3 May 2027 matters in all nine. GOV.UK's file runs to 26 December 2029 [11]. I agree with `tune/19b.md`: do not build it in. Type 3 May.

## 3. Today's fault: the night before a day off

DOCUMENTED in `parent/src/sheets/limits.ts`: added days sit in the same sheet as every other limit, and the sheet starts on "Tomorrow". `time-policy.md` rules D5 and E44 say the night before must become a late night at once. I found no entry for it in `swarm/FIX-QUEUE.md`.

PROVEN by running the current `rulesFor` and `planFor` with the starting numbers. A parent hears on Thursday 21 January 2027 that Friday is a snow day, and adds it:

| Start chosen | Thursday night, fun closes | Friday |
|---|---|---|
| Tomorrow (the default) | **19:00, as for a school night** | 120 minutes from 08:00 |
| Today | 20:00 | 120 minutes from 08:00 |

And if it is added on the Friday morning with the default, Friday itself stays a school day: 60 minutes, not before 15:30. The limits test used only those functions, not a laptop or the page.

**Why not just change the default?** "Today" also starts anything else waiting for tomorrow. The sites sheet already solved this: `siteSaves` in `parent/src/saving.ts` saves today's rules with the change, then tomorrow's with the same change. It takes any edit, not only sites.

**PROVEN by running:** `siteSaves` with a day-off edit and `from: 'today'` gave Thursday 20:00 and a Friday holiday. With another change already waiting for Friday, it made two saves, Thursday kept its old rules apart from the later close, and the waiting change still began on Friday.

### The change to make

In 0.2, take "Days with no school" out of the limits sheet and give it its own sheet.

1. Show coming days for all children, each marked with whose it is.
2. **"No school today"** at the top, then first day, last day and name.
3. A box for each child, all ticked. The sites sheet already saves for several children (`sites.ts`, `whose`), so copy its pattern. Children at different schools simply untick.
4. Save with `siteSaves(host.call, control, [edit], 'today')`. Rename it `editSaves`, since it is no longer only for sites.
5. Before saving, say what changes: "Tonight fun shuts at 20:00, not 19:00. Friday is a holiday: 2 hours, from 08:00."
6. Taking a day off away again works the same way and **may shut fun earlier tonight**. Say so before the button is pressed.
7. If there are no limits yet, show no button. `siteSaves` throws in that case.
8. Drop days that ended over 400 days ago when saving. The list holds 60 (PROVEN: 60 is accepted, 61 refused) and the sheet shows only coming ones, so at nine a year a save would start failing in the seventh year with nothing to remove. Low, but it is one line.

The edit itself:

```ts
export const addDayOff = (name: string, from: string, to: string): Edit => (draft) => {
  const old = addDays(from, -400);
  draft.calendar.daysOff = draft.calendar.daysOff.filter((d) => d.dates.to >= old
    && !(d.dates.from === from && d.dates.to === to));
  draft.calendar.daysOff.push({ name: name.trim() || 'No school', dates: { from, to } });
};
```

`addDays` is in `contract/src/times.ts`. The filter also stops one entry being listed twice after a lost reply, part of the fault in `FIX-QUEUE.md` (line 1612). PROVEN by running it on its own: an old entry went, and the same day added twice was listed once.

**Tests to write first:** the two rows in the table above; the waiting-change case; two children, one save refused as a conflict; and on a test laptop, "No school today" at 09:00 opens a fun page by the next check-in, with the time taken written down.

**Two other jobs touch this.** Do them in one go.

- `NR6` proposes that "Fun until" should move only the closing time. That removes the present accidental way to open fun early on a snow day, so "No school today" should land with it.
- `NP1` proposes deleting `terms`, `knownUntil` and `chosen`. **I agree.** But `knownUntil` was also what the 60-day warning (rule D6) hung on. Section 5 replaces it.

## 4. Could a computer fetch the dates?

### There is no official list

GOV.UK holds no dates and sends you to the council [12]. By law the council sets them for community and voluntary controlled schools, and the governing body for foundation and voluntary aided ones [13]. Academies and independent schools set their own [14]. The two government lists of what schools publish online do not mention term dates at all, only opening hours [15]. DOCUMENTED. The Children's Wellbeing and Schools Act 2026 has no section whose *title* mentions term dates [16]; I did not read its text.

### Free lists exist, for councils only

Several sites offer free calendar files or data: Housemait (209 councils, free to reuse with credit, rebuilt monthly) [17], Term Diary (204) [18] and an open GitHub set [19]. Housemait says plainly that INSET days are mostly missing and that academies set their own dates. DOCUMENTED. They answer the wrong question for one child.

### Some schools publish their own feed. This was the real challenger

One school website maker, Greenhouse, gives each site a calendar file, sometimes with one for term dates alone. A school's own feed would know about INSET days. I fetched three, plus a second council's.

| File, fetched 22 December | What it holds | What would go wrong |
|---|---|---|
| School I, term dates [20] | **Three** events: a July INSET day, October half term, Christmas | The school's own web page lists INSET on Monday 4 January 2027. **The file does not.** Nothing after Christmas |
| School J, whole calendar [21] | 14 events. **Last one is 20 July 2026** | A year out of date. Reads as "no holidays" |
| School E, term dates [5] | A nearly full year, 21 events, INSET days included | **3 May 2027 is missing** |
| A second council, 2026-27 [22] | Nine events: starts, ends and half terms | **No Christmas or Easter event**, only the ends of terms. "Term starts" is an event too, so counting every event as a day off is wrong |

DOCUMENTED, from the files. Four files is a small sample, but the faults are all of one kind: **silent gaps**. A program sees a valid file and no error.

They also disagree on how to write dates. The three school files end a holiday at 23:59 on its last day. The council's follows the standard, where the end date is the day *after* [23]. A reader that assumes one is a day out on the other.

**Judgement: do not subscribe.** It would save under ten minutes a year, and add a parser, a fetch, an outside dependency and a new way to be wrong without anyone noticing.

### Schools move INSET days after publishing

One school moved INSET from 5 January to 22 February 2027 [24]. Another, in September 2026, moved one from 28 May to 22 February 2027 and turned the first back into a school day [25]. DOCUMENTED. Such news arrives by letter or newsletter. So whichever way dates get in, someone must be able to change one in a few seconds. That is another reason to spend the effort on the sheet.

### Other routes

| Route | Finding | Verdict |
|---|---|---|
| **Paste the school's page, the program suggests entries** | A 30-line reader got all of school A's year right: 190 days, nothing left over. PROVEN on that one page, whose text had already been tidied by the page reader. School F's page is a warning: "Monday 19th & Tuesday 20th April" and two "Term Ends" in one term [6] | **Not now.** It saves about seven entries. Think again only if typing is really being skipped |
| **An AI model reads the letter** | It would work much of the time (GUESS), but a parent must check each date, which is most of the work of typing it | No. It also sends school letters elsewhere |
| **Family app that reads school mail** | Two such apps are quoted at £6.99 a month or £59.99 a year, by one of the makers [26] | No. Paid, and reads the inbox |
| **School's parent app** | A competitor says Arbor's parent guides describe no calendar link [27] | GUESS. Ask the school office |
| **A shared family calendar** | See below | **Later, as suggestions only** |

### If a family calendar already holds school dates

A family may already have school dates arriving in a calendar from school mail. GUESS. If so, it is the only import worth a thought, because somebody already keeps it for other reasons. It should still never change a limit by itself:

- a child who can edit that calendar could give themselves a holiday;
- a wrong or moved entry would change limits with nobody asked;
- "Software may suggest" is the project's own rule.

What each source needs:

| Source | How it is read | The catch |
|---|---|---|
| Google Calendar | A secret address, read-only, can be reset [28] | Anyone with the address reads the whole calendar. Use a calendar holding only school dates. An organisation can switch it off |
| iCloud | "Public Calendar" gives a link that needs no account [29] | The same |
| A home automation system, if a household has one | Its own calendar interface [30] | A token acts as its user. A read-only user may still be able to read **everything** in the house [31]. It may re-read an outside calendar only once a day [32] |
| A child's managed account | Not a source | Google describes Cloud Identity Free as for people who do not need Calendar [33] |

**The smallest useful version:** a button in the Days off sheet, "Look in our calendar". It reads the next 120 days once, lists all-day entries with words such as "half term", "INSET", "no school" or "holiday" that are not in the list yet, all unticked. The parent ticks and saves. No timer, no background fetch.

**Build it only if** the 60-day line has been showing for more than 14 days on two occasions, which is evidence that typing is being skipped.

## 5. The reminder that replaces a calendar

> No holiday is listed for Juniper before 20 February. **Add the next one**

- Show it on the parent page when no run of three weekdays or more, starting within 60 days or already under way, is in that child's list. An INSET day alone must not silence it.
- One quiet line. No phone message, no badge, nothing on the child's page.
- It needs no stored date, so it survives `NP1` deleting `knownUntil`.
- "There is none" hides it for 30 days.
- **It cannot catch a missing INSET day.** Nothing can, except the child saying "but it's no school today". Then the parent presses one button. That is an acceptable fallback.

The child's page already says what kind of day tomorrow is. Children notice a wrong holiday sooner than any program will. That is the cheapest check there is, and it is honest too.

**The routine:** when the school's dates come out, spend one sitting typing the year. Councils publish early: one says by 31 January each year [9]. INSET days often follow later: School B shows its 2027-28 ones as "tbc" [2].

## 6. Bedtimes

Nothing here should follow a calendar beyond "is tomorrow a school day?".

- **A curfew alone may do little.** In 19,760 English pupils, mostly 9 to 18, those who set their own weekend bedtime had later weekends. A school-night curfew on devices did **not** stand out once other things were allowed for [34]. It is a survey, and mostly of older children. It argues for keeping *weekend and holiday* nights close to school nights rather than adding more school-night rules.
- **Holidays drift.** In 95 Texan children aged 5 to 8, the middle of the night moved about 87 minutes later in summer, with about 12 minutes *less* sleep [35]. One small study, one hot place. No proof that a fixed laptop time would have changed it.
- **So:** keep the one-hour limit between the two closing times that `screen-time-evidence` suggests, in the holidays as well. Do not add a third, later "holiday night".
- **Last night of a holiday** is already handled: tomorrow is a school day, so it closes early.
- **Easing back in.** Moving closing time earlier over the last few nights of the summer sounds sensible. I found no trial of doing it by software. A parent can do it with two changes in September. Do not build it.
- **Clock changes** need no work: 28 March and 31 October 2027 [36]. Rules hold UK clock times. In 2027 the spring change falls on Easter Sunday, so no school morning follows it.

## 7. Clubs

**What today's rules do with no club feature.** On a school day fun runs from 15:30 to 19:00 with a 60-minute pot (starting numbers). A club until 17:00 leaves two hours to spend one. A club until 18:30 leaves 30 minutes. The first needs nothing. The second is the parent's choice: leave it, or press "Fun until 19:30".

**Reasons not to build club times**

- It turns three kinds of day into up to seven weekdays times three kinds, for each child, and clubs change each term. That is exactly the upkeep to avoid.
- A club missed through illness would still take the evening away.
- The laptop cannot tell "at a club" from "lid shut", and does not need to.
- Listing where a child is each evening is a new private record, kept for no gain.

I found no evidence on clubs and screen limits. A survey of 463 pupils aged 10 to 11 in England found half did an active school club [37], so a typical child has some, but it says nothing about bedtimes. The whole judgement is a GUESS.

**Against me:** Family Link lets a parent set a different amount for each day of the week [38], and some families will miss that. `time-policy.md` chose three day types instead. I would keep them.

**When to change our minds.** After eight school weeks of 0.2, count the "Fun until" and "Give" presses by weekday from the orders already stored. If one weekday has them in six of the eight weeks, add **one** optional exception to the rules: "On Tuesdays, fun shuts at ___". Closing time only, one weekday, off by default. Measure before building.

## 8. Every exception, and what already covers it

| What happens | Use | State |
|---|---|---|
| Snow day, strike, boiler broken | "No school today" | **Missing** (section 3) |
| INSET day, half term, holiday | Days off | There, but wait-until-tomorrow by default |
| INSET day moved | Remove one, add one | There |
| Child ill at home | Parent's choice. "No school today" gives a full holiday. Doing nothing keeps 15:30 | Policy, not code. Do not guess from the laptop |
| Film night, visitors, birthday | "Fun until", and "Give" if minutes are short | There. Two separate things on purpose |
| Early night | "Stop fun" | There |
| **Late homework past the laptop's closing time** | Nothing | **Missing**, already recorded in `swarm/tune/19a.md`. It matters only if there is a homework closing time, which `tune/19b.md` proposes to start with |
| Holiday abroad | Days off. Hours stay on UK time | No screen changes the time zone. Leave it: a parent can use "Fun until" for a week |
| Laptop away from home | Nothing arrives until it is back, by today's design | Type holidays **before** leaving |
| Early finish on the last day of term | Nothing | Common: one school finishes at 13:30 [5], another at noon [8]. Three times a year. Leave it |
| Saturday school | Cannot be set. Weekends always win | GUESS that this is rare. Where it happens, it needs a rule |
| Two homes, a week with grandparents | The same rules follow the child | No feature |

**Teacher strikes:** the main union paused its ballot after new funding, and may reopen it [39] (seen in search results only). So no strike is known for early 2027. "No school today" covers it anyway.

## 9. What others do

| Product | Dates or weekdays? | One-off |
|---|---|---|
| Family Link | Weekdays only. Its help page mentions no dates [40] | "Tonight" for downtime, "Today" for school time |
| Apple, version 27 | The page I read describes schedules by time of day [41] | Pause, allow without limit, or change the schedule for the day |
| Qustodio | Weekly, plus saved "routines" [42] | Switch routine with one press. The weekly plan is untouched |
| Bark | Weekly [43] | Start or delay |

DOCUMENTED, though these pages may leave things out. **None of the four pages mentions school holidays.** Our three kinds of day are already ahead. The best idea to borrow is Qustodio's: one press for a different sort of day, with the usual plan left alone.

This matters for a family on Family Link: it will treat half term as school days unless a parent changes it. That is a job for a parent at each holiday.

## 10. Not worth doing

- Fetching council dates, or watching a school's web page or feed.
- Working out snow days from the weather, council closure lists or a laptop being used in school hours. The parent knows first.
- A holiday "mode" that must be switched off again. A forgotten switch is worse than a missing date. Every entry here ends by itself.
- Swapping week A and week B timetables, or term-by-term limits.
- Letting a home automation system, if a household has one, decide what kind of day it is.
- Blocking games in school hours. A child is at school then, and the default 15:30 opening already covers it.

## 11. Order of work

| When | What | Done when |
|---|---|---|
| Before the first real limits are saved | `NP1`, so the calendar's shape is settled | A first save on a Monday in term gives a school day |
| 0.2, before a real child | Days off sheet and "No school today", with `NR6` | The tests in section 3 pass, and the button works on a test laptop |
| 0.2, same time | The 60-day line | It shows with an empty list, hides with half term typed, and still shows with only an INSET day typed |
| The day 0.2 goes live | A parent types the rest of 2026-27 from the school's own page | The page's "tomorrow" is right on the next INSET day and on both sides of one half term |
| Eight school weeks later | Count presses by weekday (section 7) | A yes or no on one weekday exception |
| September each year | New dates, new closing times | One sitting |

**Dates**

- **Now:** Christmas holidays. If 0.2 were switched on today with no dates typed, 23 December would be a school day.
- **January 2027:** return dates differ, 4 to 7 January across these schools. Type the real one.
- **15 to 19 February 2027:** half term in all nine. The first good real test.
- **12 to 21 April 2027:** summer term starts, on three different dates across the sample.
- **3 May 2027:** the one bank holiday to type.

## 12. Questions for a parent

1. If there is more than one child, do they have the same school dates? The sheet should tick them all if so.
2. Is a child who is ill at home on a holiday plan, or a school-day one? I would leave it as a school day and decide each time.
3. Is there already a calendar with school dates in it, and can a child edit it?
4. Are weekend and holiday nights really different from each other? I would keep them the same.

## 13. The check I ran

Here is enough to run it again. Node 26, from a file at the top of the repository, reading the code only:

```ts
import { planFor, rulesFor } from './leftajar-next/contract/src/rules.ts';
import { firstRules, siteSaves } from './leftajar-next/parent/src/saving.ts';
const [thu, fri] = ['2027-01-21', '2027-01-22'];
const one = { ...firstRules('Europe/London', '2027-01-01'), childId: 'c', version: 1, startsOn: '2027-01-01' };
const off = (d) => { d.calendar.daysOff.push({ name: 'No school', dates: { from: fri, to: fri } }); };
const held = [one];
const call = async (_, i) => { const r = { ...i.draft, childId: 'c', version: held.length + 1, startsOn: i.from === 'today' ? thu : fri }; held.push(r); return r; };
for (const save of siteSaves(call as any, { childId: 'c', day: thu, rules: [one] } as any, [off], 'today')) await save();
for (const d of [thu, fri]) console.log(d, planFor(rulesFor(held as any, d)!, d));
```

Change `'today'` to `'tomorrow'` to see the fault. The three files I relied on matched the frozen copy exactly.

## Links

All opened 22 December 2026 unless it says otherwise.

1. School A's term dates page.
2. School B's term dates page.
3. School C's term dates page.
4. School D's term dates page.
5. School E's term dates page and calendar file (file written 9 June 2026).
6. School F's term dates page.
7. School G's term dates page.
8. School H's term dates page (it does not list 3 May; I took it off).
9. A county council's term dates page.
10. Education (School Day and School Year) (England) Regulations 1999, regulation 3, as first made: https://www.legislation.gov.uk/uksi/1999/3181/regulation/3
11. https://www.gov.uk/bank-holidays.json
12. https://www.gov.uk/school-term-holiday-dates
13. Education Act 2002, section 32: https://www.legislation.gov.uk/ukpga/2002/32/section/32
14. Not an official page: https://termdatesapi.co.uk/
15. Both updated 24 October 2024: https://www.gov.uk/guidance/what-maintained-schools-must-publish-online and https://www.gov.uk/guidance/what-academies-free-schools-and-colleges-should-publish-online
16. https://www.legislation.gov.uk/ukpga/2026/21/contents
17. https://housemait.com/school-term-dates/data
18. https://termdiary.co.uk/
19. https://github.com/abishekraj/TermDatesUK
20. School I's term dates file (written 7 December 2026) and calendar page.
21. School J's calendar file (written 18 July 2025).
22. A council's 2026-27 calendar file (its page reviewed 4 June 2026).
23. RFC 5545, event component: https://icalendar.org/iCalendar-RFC-5545/3-6-1-event-component.html
24. School L's term dates page.
25. School K's newsletter, 18 September 2026.
26. Written by one of the sellers: https://www.nuet.ai/blog/best-school-calendar-apps-uk-2026-tested/
27. Written by a seller: https://tandlo.app/school-dates/arbor
28. https://support.google.com/calendar/answer/37648?hl=en
29. https://support.apple.com/en-gb/guide/icloud/mm6b1a9479/icloud
30. The system's developer pages on its calendar interface, not linked.
31. The system's developer pages on permissions, not linked.
32. The system's page on outside calendars, not linked.
33. https://docs.cloud.google.com/identity/docs/editions
34. OxWell survey 2021, published 2025: https://pmc.ncbi.nlm.nih.gov/articles/PMC11854036/
35. https://pmc.ncbi.nlm.nih.gov/articles/PMC8273994/
36. https://www.gov.uk/when-do-the-clocks-change
37. Search summary only, not opened: https://ijbnpa.biomedcentral.com/articles/10.1186/s12966-023-01499-x
38. https://support.google.com/families/answer/7103340?hl=en
39. Search summary only, the page refused me: https://neu.org.uk/latest/press-releases/neu-pause-strike-ballot
40. https://support.google.com/families/answer/15938652?hl=en
41. https://support.apple.com/en-gb/108806
42. https://www.qustodio.com/en/blog/introducing-routines/
43. https://support.bark.us/hc/en-us/articles/360050415931-Manage-your-kid-s-screen-time-schedule
