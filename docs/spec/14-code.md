# Day types, terms and holidays: what the code does

Read on 23 December 2026. Neither tree has changed. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.
- Every place is in T unless it says L. "rules:24-31" is `contract/src/rules.ts` lines 24 to 31. Short names are in section 11.
- Rows are tried from the top and the first that fits wins, unless it says "all of these happen".
- Everything is **PROVEN** by reading the source. **Nothing was run:** see the end of section 11. The example plans and dates in 3.1, 5.1 and 7 are worked out by hand from the code.
- The two made-up children, Juniper and Rowan, and their dates are placeholders in the code. They are nobody's real term dates.

**L has none of this.** It has no day types, terms, holidays, weekends or limits. Its only day is a day of pictures, midnight to midnight at home (L contract/src/primitives.ts:17-25, L server/src/days.ts:7-9). That is in `3-code.md` and `5-code.md`. The rest of this file is T.

**In short:** there are three kinds of day: school, weekend and holiday. The kind sets the fun minutes and the opening times. *Tomorrow's* kind sets tonight's closing times. The page lets a parent list days off and nothing else: no screen sets terms, how far they are known, or a one-off choice for a date.

## 1. What kind of day is a date?

`dayType(calendar, date)`, rules:24-31. The date is text such as 2026-12-22. The day of the week is that date's own, whatever the time zone (rules:28).

| # | Input | Kind | Where |
|---|---|---|---|
| 1 | The date is in `chosen` | The type written there. If it is there twice, the last in the list | rules:25-26 |
| 2 | Saturday or Sunday | weekend | rules:28 |
| 3 | The date is inside any `daysOff`, both ends included | holiday | rules:27, 29 |
| 4 | The date is later than `knownUntil` | school | rules:30 |
| 5 | The date is inside any `terms`, both ends included | school | rules:27, 30 |
| 6 | Anything else | holiday | rules:30 |

### 1.1 Every combination, with no `chosen` for the date

| Day of the week | In days off | Later than `knownUntil` | In a term | Kind |
|---|---|---|---|---|
| Sat, Sun | either | either | either | weekend |
| Mon to Fri | yes | either | either | holiday |
| Mon to Fri | no | yes | either | school |
| Mon to Fri | no | no | yes | school |
| Mon to Fri | no | no | no | holiday |

### 1.2 The edges

| Input | Outcome |
|---|---|
| The date **is** `knownUntil`, Mon to Fri, in no term and no day off | holiday. "Later" starts the day after |
| `terms` is empty and the date is on or before `knownUntil`, Mon to Fri | holiday |
| `terms` is empty and the date is later than `knownUntil`, Mon to Fri | school, unless it is in days off |
| First day or last day of a term, Mon to Fri | school |
| First day or last day of a day off, Mon to Fri | holiday |
| A Saturday in the middle of a two-week holiday | weekend, so weekend minutes and times |
| A day off that covers only a Saturday or Sunday | No effect. It is still kept and listed |
| `chosen` says school on a Saturday, or inside a day off | school |
| `chosen` says weekend or holiday on a school day | That |
| Two days off, or two terms, that overlap | The same as one. Overlaps are not refused |
| The name of a day off ("Snow day", "Training day", "Bank holiday") | No effect. All days off are alike |
| A bank holiday nobody has typed in | school, or holiday if it falls outside the terms. The code holds no list of bank holidays and reads no feed |

## 2. What the calendar may hold

Each child has their own, inside their own rules (rules:12-21, 54). One change to one child does not touch the other.

| Part | Allowed | Refused | Where |
|---|---|---|---|
| `terms` | 0 to 20 stretches | 21 or more | rules:14 |
| `daysOff` | 0 to 60, each a name and a stretch. Past ones count towards the 60 | 61 or more | rules:16 |
| A name | 1 to 300 characters once outer spaces are cut | Empty, only spaces, or 301 or more | prim:12 |
| A stretch | `from` the same as or before `to`. One day is `from` = `to`. No longest length | "Ends before it starts" | rules:11 |
| `knownUntil` | One real date. It must be there | Missing | rules:18 |
| `chosen` | 0 to 100, each a date and school, weekend or holiday. The same date twice is allowed | 101 or more, or any other type | rules:20 |
| Any date | A real date, YYYY-MM-DD | 30 February, or 29 February in an ordinary year | prim:11 |

Not checked: that a term is on or before `knownUntil`, that a day off is inside a term, that a date is not years away, or that two entries differ.

A comment says "Warn the parents 60 days before" `knownUntil` (rules:17). **No code does.** The date is read in two places only: rules:30, and one sentence on the limits sheet (limits:47, section 6.1).

## 3. What each kind sets

`planFor(rules, day)`, rules:91-95. It makes one plan from the day's own kind and the next date's kind.

| From **the day's own** kind | Allowed | Where |
|---|---|---|
| Minutes of fun | Whole, 0 to 1440 by shape, and no more than 240 (section 3.2) | rules:36, 98, 113 |
| Fun opens | 04:00 to 23:59 | rules:36, times:13 |
| Laptop (homework) opens | The same, or none: at any hour. No screen sets it | rules:38 |

| From **tomorrow's** kind | School | Weekend | Holiday | Where |
|---|---|---|---|---|
| Fun closes, and laptop (homework) closes | "Before a school day" | "Any other night" | "Any other night" | rules:93 |

The same for every kind of day: free minutes for the two buttons, what a site on no list is, whether a parent may take minutes, the warnings, and the list of sites (rules:51-65).

### 3.1 All the pairs, with Juniper's numbers

School 60 min from 15:30. Weekend and holiday 120 min from 08:00. Closes 19:00 before a school day, or else 20:00. Homework has no closing time (example:11, 15, 24).

| Today | Tomorrow | Fun | Between | A day like this |
|---|---|---|---|---|
| school | school | 60 | 15:30 and 19:00 | Tue 8 Dec 2026 |
| school | weekend | 60 | 15:30 and 20:00 | Fri 11 Dec 2026 |
| school | holiday | 60 | 15:30 and 20:00 | Thu 14 Jan 2027, before a training day |
| weekend | school | 120 | 08:00 and 19:00 | Sun 13 Dec 2026 |
| weekend | weekend | 120 | 08:00 and 20:00 | Sat 12 Dec 2026 |
| weekend | holiday | 120 | 08:00 and 20:00 | Sun 20 Dec 2026 |
| holiday | school | 120 | 08:00 and 19:00 | Mon 4 Jan 2027, last of the holiday |
| holiday | weekend | 120 | 08:00 and 20:00 | Fri 22 Jan 2027 |
| holiday | holiday | 120 | 08:00 and 20:00 | Tue 22 Dec 2026 |

Rowan is the same with 30 minutes on a school day and 60 on the others (example:25-26).

Two more from the same calendar. Tue 31 Aug 2027 is `knownUntil` and in no term: holiday, closing 19:00. Wed 1 Sep 2027 is one day later: school.

### 3.2 Plans that are refused

| Input | Outcome | Where |
|---|---|---|
| Any kind's "fun opens" is the same as or later than **either** closing time | "Fun closes before it opens". All six pairs are tried, even one that no date would make | rules:70-72 |
| Any kind has more than 240 minutes of fun, though that kind may never come up | "More than 4 hours of fun in a day" | rules:98, 113 |
| Laptop opens at or after it closes | Not refused. Both are then ignored for that day | case:54-56 |

## 4. When a day starts and ends

| Input | Outcome | Where |
|---|---|---|
| 04:00 to 23:59 at home | The day of play is that date | times:25-28 |
| 00:00 to 03:59 at home | The day of play is the date before. So 02:00 on Saturday is still Friday: Friday's kind, minutes and closing times | times:27 |
| Which time zone | The one in the rules, which must be the household's (s/rules:77). The laptop's own zone is never used | times:18, judge:26-27 |
| Which clock | The server's, as the laptop last heard it. How a wrong clock is dealt with is `clock.ts`, not this area | rules/clock:12-27 |
| Clocks go forward (Sun 28 March 2027) | The day of play of Sat 27 March lasts 23 hours | s/shared:19-28 |
| Clocks go back (Sun 31 October 2027) | The day of play of Sat 30 October lasts 25 hours | s/shared:19-28 |
| A page of fun open at 04:00, only possible with "fun until" | It has a stop at 04:00. The new day's kind and hours then apply | case:89, 117 |
| A day of pictures | Midnight to midnight. No day type is ever worked out from it | s/notes:15-18 |

## 5. Which calendar is asked

The calendar is part of a version of the rules. It is not kept apart.

| Input | Outcome | Where |
|---|---|---|
| Versions held whose first day is the day asked about, or earlier | The highest version number of those | rules:88-89 |
| None | No kind of day at all. Nothing is counted or shut | rules:87, judge:54 |
| A save with Start: Tomorrow (the default) | Starts on the next day of play. Today, tonight's closing time too, stays with the old calendar | s/rules:40, limits:25 |
| A save with Start: Today | Starts on this day of play, at once when the laptop hears | s/rules:40 |
| Today was a different kind when some fun was used, and becomes another by a save today | The seconds used stay. They are taken from the new kind's minutes, never below 0 | pot:39-42 |
| Minutes given, or corrected, for a date | Added to that date's minutes, whatever its kind | pot:38-39 |
| A day that is over | Keeps the rules it had. A save never starts before today | s/rules:40, 62-63 |

### 5.1 Typing in a day off: what happens when

Juniper's numbers. It is Tuesday 8 December, a school day. Wednesday is a school day too.

| The day off is | Start | Today | Wednesday |
|---|---|---|---|
| Today (a snow day) | Tomorrow | No change: 60 min, 15:30 to 19:00 | No change |
| Today | Today | Holiday: 120 min, 08:00 to 19:00 | No change |
| Wednesday | Tomorrow | No change. Fun shuts at 19:00 | Holiday: 120 min, from 08:00 |
| Wednesday | Today | 60 min, and fun shuts at 20:00 | Holiday: 120 min, from 08:00 |

## 6. The limits sheet

### 6.1 What it shows

| Part | Input | Outcome | Where |
|---|---|---|---|
| "Which days?" when it opens | Today's kind, by the newest saved rules (even if they start tomorrow), or by the first numbers if none | School days, Weekends or Holidays is pressed | limits:11, 22-24, 66 |
| Pressing another | | Shows that kind's minutes and opening time. It changes nothing by itself | limits:61, 67-68, 101 |
| Minutes of fun, + or - | | To the next quarter of an hour that way, 0 to 240 | limits:103, 132-134 |
| "Fun shuts at" | | Two times: "Before a school day" and "Any other night". Always both, whichever kind is pressed | limits:69-70 |
| "Homework at night" | | Never shuts, or shuts at two times of the same names. First offered: 20:00 and 20:30 | limits:13, 71-72, 108-111 |
| Under "Days with no school" | `terms` is empty | "Monday to Friday are school days, except these." | limits:47 |
| | `terms` has any | "Term dates are known until (date and year). After that, Monday to Friday count as school days." The terms themselves are not listed | limits:47 |
| The list of days off | Last day is today or later | Shown, by first day. Name, then one date or "(date) to (date)", with no year | limits:44, 48 |
| | Last day is before today | Not shown. Still saved, and cannot be removed here | limits:44, 116 |
| `chosen` | | Never shown | |

### 6.2 What a parent can set

| Part of the calendar | On the page? | Where |
|---|---|---|
| `daysOff` | Yes: add and remove. An entry cannot be edited | limits:112-119 |
| `terms`, `knownUntil`, `chosen` | No. What was saved before is carried along unchanged | no write in `parent/src/` but saving:39 |

The server takes all four from anything that calls `saveRules` as a signed-in parent (routes:79).

### 6.3 Add these days

| Input | Outcome | Where |
|---|---|---|
| First day is empty or not a real date | The button is off | limits:45, 52 |
| Name is empty or spaces | "No school" | limits:115 |
| Name has outer spaces | Cut | limits:115 |
| Last day is empty, or before the first | The same as the first day | limits:114 |
| Last day is the same or later | As typed | limits:114 |
| A day in the past, a weekend, or days already covered | Added. No word is said | limits:112-117 |
| A second add with the **same first day**, before saving | It takes the place of the first add, whatever the names | limits:115 |
| A first day the same as one already saved | Both are kept | limits:115 |
| It would make 61 | The checker's own words at the foot, and Save is off | limits:39-40, 85, 90, rules:16 |
| After adding | The three boxes are emptied. Nothing is saved until Save is pressed | limits:116, 123-127 |
| Dates typed but "Add these days" not pressed, then Save | They are not saved | limits:96, 123-127 |

### 6.4 Remove

| Input | Outcome | Where |
|---|---|---|
| Remove | Every entry with that name **and** that first day goes, whatever its last day | limits:119 |
| An add with that first day is waiting to be saved | It goes too, whatever its name | limits:119 |
| The name has a "\|" in it | Nothing is removed: the name is cut at the first "\|" | limits:49, 119 |
| Asked "are you sure?" | No. It counts only once saved | limits:119 |
| "Throw away these changes" | All unsaved changes for that child go | limits:81, 120 |

### 6.5 Saving

| Input | Outcome | Where |
|---|---|---|
| The sheet is closed before saving | The changes stay in this page until it is reloaded, for each child apart. Boxes not yet added are lost | limits:16-19, 26, control:190 |
| Start | Tomorrow each time the sheet opens. Today can be pressed | limits:25, 80 |
| At the foot, before saving | One day in words: tomorrow, or today if Start is Today. For example "Tuesday 22 December is a holiday. 2 h of fun, between 08:00 and 20:00. Homework at any time." It does not say anything about a day off further away | limits:87-88, say:71-82 |
| Rules already wait for tomorrow, and Start is Today | Also: "This starts everything set for tomorrow today." | limits:88 |
| The other parent saved first | Refused as a conflict. This parent's changes are laid on top of the newer rules, and Save must be pressed again | limits:20, 23, s/rules:42-47 |

## 7. The first limits a family saves

Nothing is saved until a parent does. The page then starts from these (saving:34-44):

| Part | Value |
|---|---|
| `terms`, `daysOff`, `chosen` | Empty |
| `knownUntil` | Today's day of play, on the day it is saved. It never moves again by itself, nor on the page |
| School days | 60 min from 15:30 |
| Weekends, holidays | 120 min from 08:00 |
| Fun shuts | 19:00 before a school day, or else 20:00 |
| Homework | Never shuts, and opens at any hour |

So, with no days off typed in:

| Saved on | Start | That day | From the next day |
|---|---|---|---|
| Any day | Tomorrow | No limits | By section 1: Mon to Fri are school days |
| Mon to Thu | Today | **holiday**: 120 min, 08:00 to 19:00 | The same |
| Fri | Today | **holiday**: 120 min, 08:00 to 20:00 | The same |
| Sat | Today | weekend: 120 min, 08:00 to 20:00 | The same |
| Sun | Today | weekend: 120 min, 08:00 to 19:00 | The same |

The two in bold are fault NP1 in `FIX-QUEUE.md`, known already. On a weekday with no limits saved, the sheet therefore also opens on "Holidays" (limits:24).

## 8. The server

| Input | Outcome | Where |
|---|---|---|
| Not a signed-in parent | Refused before the calendar is read | handler:64-65 |
| The calendar breaks section 2, or a plan breaks the first row of 3.2 | 400 `bad-request`, with the checker's own words. Nothing is saved | handler:67-68 |
| More than 240 minutes, or a time zone not the household's | 400 `bad-request` | s/rules:73-79 |
| No such child | 404 `not-found` | s/rules:37 |
| Right, and nobody has saved since | A new version, with the whole calendar in it, sealed | s/rules:81-90 |
| The record, when the calendar changed | "the calendar". Never a name or a date from it. A change only of order counts as a change | s/rules:92-107, s/shared:34 |
| Always to a site a child asked for | Today's calendar is carried along unchanged, and tomorrow's if one waits | s/rules:53-65 |
| Old versions | Deleted 90 days after they were saved, except the one in force today and the newest | s/rules:115-120, s/clean-up:27, server/src/clean-up.ts:6 |

## 9. The laptop

| Input | Outcome | Where |
|---|---|---|
| What it holds | At most two whole sets of rules: today's, and the newest if that starts later | routes:58, s/rules:31-34 |
| Away from home | It works out each day's kind by itself, from what it holds, with no end date | judge:26-27, rules:76 |
| Away from home past `knownUntil` | Mon to Fri are school days, less the days off it holds | rules:29-30 |
| New rules it cannot read, a bad calendar included | It keeps the old ones and tells home "This laptop could not read them" | link:177-191 |
| Saved rules on the laptop that no longer read | Not a kind of day. All held rules are put aside: homework and help stay open, the rest is shut as a fault | state:67-71, judge:54-64 |
| What the kind of day does | Minutes and hours only. It never changes pictures, homework being free, or help sites | case:46-82, decide:14-15 |
| "Opens at", for a page that is shut | Looks at the rest of today and 14 more days of play, each with its own kind and rules. Nothing if it does not open by then | outlook:8-9, 26-42 |
| A kind with 0 minutes | Passed over in that search, unless minutes were given for that date | outlook:34-38, case:81 |

## 10. Where the kind of day is told, or costs minutes

| Where | Input | Outcome | Where in the code |
|---|---|---|---|
| Limits, for parent and child, today | Rules in force | Minutes and hours. The kind of day is **not** named | cards:112 |
| The same, tomorrow | Minutes, hours and homework come out the same as today's | "Tomorrow, Wednesday 23 December is a holiday, and the same." | cards:117-121 |
| | They differ | "Tomorrow, Tuesday 5 January is a school day. 1 h of fun, between 15:30 and 19:00. Homework at any time." | cards:121 |
| The names used | school, weekend, holiday | "a school day", "the weekend", "a holiday". The day off's own name is not used | say:73 |
| The child's page | Days off to come | Not listed. Only tomorrow is told | child-now:163, cards:108-116 |
| The card at the top | That kind of day has 0 minutes, and none were given | "None", "of fun today" | cards:14 |
| A parent takes minutes (only if the rules allow it) | For a day | At most half that day's own minutes in all, rounded down. Juniper: 30 on a school day, 60 on the others. Rowan: 15 and 30 | claims:92-93 |
| Which rules say that day's kind | On the server | The rules in force on that day | s/answers:41 |
| | On the parent's page, for its offer | Today's rules, even if others start tomorrow | session:40, judge-page:59-73 |
| Minutes given back that do not fit today | Asked through `whereItLands` | The next day in 14 whose kind has any minutes. No screen or server code calls this, only tests | correct:17-34 |

## 11. Short names, and what was run

| Name | File, under `leftajar-next/trial/` |
|---|---|
| rules, times, pot, claims, routes, handler, example | `contract/src/` and that name |
| prim | `contract/src/primitives.ts` |
| case, decide, outlook, correct, rules/clock | `rules/src/` and that name |
| s/rules, s/shared, s/answers, s/notes, s/clean-up | `server/src/control/` and that name |
| limits, session | `parent/src/sheets/` and that name |
| saving, say, cards, child-now, control | `parent/src/` and that name |
| judge-page | `parent/src/judge.ts` |
| judge, link, state | `extension/src/enforce/` and that name |

**Not run.** A script to try these tables was written and has not been run. The project's own tests that touch this area, not run here either: `contract/test/rules.test.ts` 17-32 (kinds of day, tomorrow's closing), `rules/test/worked.test.ts` 75-79 (Friday, Sunday, last night of a holiday, a snow day), `parent/test/control-browser.ts` 293-304 (adding a snow day). No test was found for removing a day off, two adds with one first day, a name with "\|", or the limits in section 2.
