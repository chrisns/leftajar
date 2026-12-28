# The pot of fun minutes and its spending: what the code does

Read on 23 December 2026. Neither tree had an uncommitted change. This file says only what the code does. It does not judge it.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/` (0.3.0).
- **L has no pot.** It has no fun minutes, no buttons, no rules and no count of time spent. Everything below is T.
- "pot:39" is line 39. Short names are in section 15.
- Rows are tested from the top and the first that fits wins, unless a table says "all of these".
- Everything is **PROVEN by reading** the source. What was also run is in section 14.
- **Not repeated here:** which page is which kind of site, the hours fun is open, and stops, except where they decide whether time is spent.

## 1. Names

| Name | What it is | Line |
|---|---|---|
| Fun | The pot. Seconds, for one child, for one day of play, shared by all that child's laptops | pot:25-43 |
| Trust | A second, separate pot: free time for the buttons "For school" and "Just finding out", shared by the two | pot:40, rules:58-59 |
| Used | What the server has added up for a day: `funSeconds` and `trustSeconds` | pot:30 |
| Moved | The sum of all gifts and corrections for that day | pot:38 |
| Day of play | 04:00 to 04:00 by the clock at home, never the laptop's own zone | times:11, 25-28 |

## 2. The numbers

| What | Value | Line |
|---|---|---|
| Fun in a day, by the shape of the rules | Whole number, 0 to 1,440 minutes | rules:36 |
| Fun in a day, that will be accepted | 0 to 240. At 241, on any of the three day types, the server refuses the save and a laptop refuses the rules and keeps its old ones | rules:98, 113, srules:73-79, link:185-190 |
| Fun, the parent's buttons | Steps of 15, from 0 to 240 | limits:67, 103, 133-134 |
| Trust in a day | Whole number, 0 to 1,440 minutes. One number for every kind of day | rules:45, 59 |
| Trust, the parent's buttons | Steps of 5, from 0 to 120 | limits:74, 104 |
| One gift | Whole number, 1 to 240 minutes | orders:8, routes:18 |
| All gifts in a day | No limit | pot:38 |
| One correction | 1 to 1,440 minutes, either way. Then section 9 | claims:62, orders:22 |
| Warnings | Up to 5 points, each 1 to 60 minutes. The parent page has no control for them | rules:65 |
| Filled in for a first save | Fun 60 on a school day, 120 at a weekend, 120 in a holiday. Trust 30. Warnings at 10 and 3. "For school" stays free. Minutes may not be taken | saving:34-44 |
| One counted entry | 1 to 60 whole seconds | pot:19 |
| One real minute | At most 60 seconds in all, over every laptop, on the server's count | used:26-30 |
| One gap between two looks | At most 60,000 ms is charged | minutes:8, 18 |

## 3. How big the pot is

**Fun for the day = the larger of 0 and (plan + moved), x 60 seconds. Fun left = the larger of 0 and (fun for the day - fun used).** (pot:39, 42)

**Trust for the day = `trustMinutes` x 60. Trust left = the larger of 0 and (that - trust used).** Gifts and corrections do not touch trust. (pot:40, 42)

One function does this sum. The laptop, the parent page and the child's page all call it. The server passes on what goes into it and does not do the sum itself.

### 3.1 The plan: which number of minutes

| Input | Kind of day | Minutes | Line |
|---|---|---|---|
| A parent chose a type for that date (the last such entry wins) | That type | That type's `funMinutes` | rules:25-26, 94 |
| Saturday or Sunday | weekend | `weekend` | rules:28 |
| Inside a "day off" (both ends count) | holiday | `holiday` | rules:29 |
| After `knownUntil` | school | `school` | rules:30 |
| Inside a term (both ends count) | school | `school` | rules:30 |
| Any other weekday | holiday | `holiday` | rules:30 |

The date is the day of play, so 01:00 on Saturday still has Friday's minutes.

### 3.2 Which rules

| Rules held | Outcome | Line |
|---|---|---|
| None ever saved | No pot. Nothing is counted, shut or shown | decide:16-17, judge:54 |
| Some, none started yet | The same, until the day of play they start | rules:88-89, judge:27 |
| One or more started | The highest version among those started | rules:89 |
| Held on the laptop but unreadable | No pot is worked out. No page is counted. Fun is shut with the words "Leftajar has gone wrong". Homework stays open | state:68-71, judge:56-63 |

### 3.3 What is added and taken

| Order held | Counts in `moved`? | Line |
|---|---|---|
| A gift for this day | Yes, + its minutes | pot:38 |
| A correction for this day | Yes, + or - its minutes | pot:38 |
| Either, for another day | No | pot:38 |
| The same id twice | Once. If they differ, the later in the list | pot:37 |
| "Fun may stay open until" | No. It adds no minutes | pot:38, orders:11 |
| "Stop fun" | No. What is left is kept | pot:38 |
| "Open this site" | No | pot:38 |
| One this laptop cannot read | No. It answers "cannot" | link:167, 170 |

### 3.4 Worked sums

| Plan | Moved | Used | Fun for the day | Fun left |
|---|---|---|---|---|
| 60 | 0 | 0 | 60 | 60 |
| 60 | +15 | 10 | 75 | 65 |
| 60 | 0 | 80 | 60 | 0 |
| 60 | +15 | 80 | 75 | 0 |
| 60 | +30 | 80 | 90 | 10 |
| 60 | -90 | 0 | 0 | 0 |
| 60 | -90 +100 | 0 | 70 | 70 |
| 60 | 0 | 60, but of yesterday | 60 | 60 |

| Bad input | Outcome | Line |
|---|---|---|
| Used is below 0 or not a number | Throws "Time used must be zero or more". On a laptop that is handled as unreadable rules are, for that look | pot:36, judge:59-63 |

## 4. When the pot starts again, and what is carried over

| Event | Outcome | Line |
|---|---|---|
| 04:00 at home | A new day: used is 0, gifts and corrections are only those for the new day | times:25-28, pot:38, 41 |
| Minutes left at 04:00 | Gone. Nothing is carried over | pot:38-42 |
| More used than allowed at 04:00 | Forgotten. Nothing is carried over | pot:41-42 |
| Midnight | Nothing | times:27 |
| The clocks change | The day is still 04:00 to 04:00, so 23 or 25 hours. The pot is the same size | shared:19-28 |
| Rules saved "from today" | The new plan at once. What was used stays used | srules:40, pot:39-42 |
| Rules saved "from tomorrow" | From 04:00 | srules:40 |
| The first rules ever, "from today" | What was done before the laptop had them was never counted, so used is 0 | worker:150-151, decide:17 |

## 5. What one second on an open page is taken from

### 5.1 The page (first row that fits)

| # | Page | Button in force | Open? | Taken from | Line |
|---|---|---|---|---|---|
| 1 | Chrome's own pages | - | Yes | Nothing | decide:14 |
| 2 | Help site | - | Yes | Nothing | decide:15 |
| 3 | Any, with no rules in force | - | Yes | Nothing | decide:16-17 |
| 4 | `closed` | - | No | Nothing | case:73 |
| 5 | Any, outside laptop hours if the parents set some, unless a "fun until" is running | - | No | Nothing | case:58, 74 |
| 6 | `ask` | - | No | Nothing | case:75 |
| 7 | `neutral` | - | Yes | Nothing, and nothing is noted | case:76, decide:36 |
| 8 | `school` | - | Yes | Neither pot. Noted as `school` | case:76, decide:37 |
| 9 | `either` or `play` | For school, trust left > 0 | Yes, also when fun is shut or stopped | Trust | case:77 |
| 10 | `either` or `play` | For school, trust gone, rules say `stays-free` | Yes, also when fun is shut or stopped | Neither pot. Noted as `school` | case:78 |
| 11 | `either`, `play`, `just-play` | Anything else, fun shut or stopped | No | Nothing | case:79 |
| 12 | `either` | Just finding out, trust left > 0 | Yes, also with no fun left | Trust | case:80 |
| 13 | `either`, `play`, `just-play` | Anything else, fun left > 0 | Yes | Fun | case:81 |
| 14 | The same, no fun left | | No: "Today's fun time is used up" | Nothing | case:81 |

Rows 11, 13 and 14 include "For school" once trust is gone, if the rules say `uses-fun`, and "Just finding out" once trust is gone.

A site on no list is whatever `unlisted` says: `either`, `just-play` or `ask` (case:31, rules:53).

### 5.2 Open, but never counted

| Page | Outcome | Line |
|---|---|---|
| A bank, a sign-in site, or an address with a part such as `/login` or `/register` | Shut and opened as section 5.1 says, but takes from neither pot and nothing is noted | decide:36, private:38-43 |
| So: on a fun site, such a page with fun left | Open. Costs nothing | the same |
| So: on a fun site, such a page with no fun left | Shut | the same |

### 5.3 Is the button in force?

| Kind | Button | Counts? | Line |
|---|---|---|---|
| `either` | For school, Just finding out | Yes | case:15, 19 |
| `play` | For school, said of this very page | Yes | case:15, 19, judge:34-35 |
| `play` | For school, said of "every page that could be either" | No | case:19 |
| `play` | Just finding out | No, and it is not offered | case:15 |
| `school`, `neutral`, `just-play`, `ask`, `closed` | Either | No | case:15 |
| Any | Finished at or before now | No | case:20, judge:30 |
| Any | Said afterwards ("that was for school") | No. It is finished from the start, so no count changes | my-time:33-38 |

A press changes what comes after it. It is written down as reaching back up to 5 minutes, but time already counted stays as it was (eclaims:7, 13-15, 25).

## 6. What is being used at one moment

### 6.1 Is a page in use?

| Laptop | Page | In use? | Line |
|---|---|---|---|
| Locked | Any | No | look:22 |
| Any other | Can be heard, muted or not, on show or not | Yes | look:22, 58, 67 |
| Any other | Has a floating window or video | Yes | look:22, 67, 113-114 |
| Any other | On show, with a video playing (not a silent loop), or a controller touched in the last 120 seconds | Yes, also with nobody at the keys | look:44, 104, 112 |
| Active: keys or mouse in the last 120 seconds | On show | Yes | look:18, 22 |
| Idle: 120 seconds without | On show, none of the above | No | look:22 |
| Any other | Hidden, covered, minimised or on another desk, and silent | No | look:34-43 |

### 6.2 Several pages at once

| In use and open | The second goes to | Line |
|---|---|---|
| At least one that takes fun | Fun, once | worker:149-151 |
| None of those, at least one that takes trust | Trust, once | the same |
| Neither, at least one noted as school | `school`, once. No pot | the same |
| None | Nothing | the same |
| Any, but shut, or shut and in its two minutes to finish (section 10.3) | Not looked at | worker:149 |

Two fun pages for one minute cost one minute.

## 7. Counting on the laptop

| Step | Behaviour | Line |
|---|---|---|
| When it looks | Every 30 seconds, at each moment something is due to change (+50 ms), at tab, window, address and idle changes, and when a page asks (every 20 seconds on a page with an end) | worker:198-206, 321-330, main:94 |
| What passed since the last look | Goes to what was in use **at the last look**, not to what is in use now | worker:99-100, 151 |
| Longer than 60 seconds since the last look, asleep for example | 60 seconds are charged, at the start of the gap. The rest is free | minutes:18 |
| Where it is noted | By the minute, by the clock at home, apart for fun, trust and school. At most 60 seconds of each | minutes:19-26 |
| When a minute is over | It leaves the notes and joins the queue for home, in whole seconds rounded down. Under 1 second is dropped | minutes:31-38, worker:101-106 |
| Saved | At every look, in one write with the clock | worker:119, state:76-83 |
| How long the queue may get | No limit | state:32, link:58-70 |

### 7.1 What the laptop thinks is used

**Used = what home last said for today + this laptop's own seconds that home has not yet confirmed** (minutes:96-101, judge:28).

| Case | Outcome | Line |
|---|---|---|
| Own unsent fun and trust in one minute | Together at most 60 seconds, fun first | minutes:82-88 |
| Home has already charged that same minute for another laptop | Both are added until the minute is sent. Then 60 seconds at most | minutes:99-100, used:26-30 |
| Home has said nothing for today | Starts at 0, plus its own | minutes:98 |
| Home cannot be reached | Carries on with what it last heard, plus its own. It does not know of another laptop's minutes or of new gifts | judge:28, link:40-46 |
| What it keeps of home's totals | The 4 latest days, none later than today | link:71-76 |

### 7.2 The clock

| The laptop's clock | Outcome for the pot | Line |
|---|---|---|
| Put back | Ignored. Time goes on from where it was | clock:22-23 |
| Zone changed | Nothing. The rules' own zone is used | clock:16 |
| Jumps forward over 60 seconds more than passed | Believed, but home is asked, and a page that shuts because of it is left open up to 10 seconds. At most 60 seconds are charged for the gap | worker:92-97, 189-190, minutes:18 |
| Jumps past 04:00 with home out of reach | A new day and a full pot, until home answers | clock:14-15, minutes:97 |
| Home answers, over 2,000 ms different | Home's time is taken | link:123-125 |
| Then: minutes dated later than now | Moved back on to the last free minutes before now, and counted there | link:127-128, minutes:44-55 |

## 8. Adding up on the server

### 8.1 What it keeps

| Sent | Outcome | Line |
|---|---|---|
| Up to 500 entries in one call | Taken. More are sent in further calls | routes:63, link:60 |
| Dated over 10 minutes after the server's now | Left out without a word. The laptop drops it too | counted:6, 17, used:6-8 |
| Dated `keptDays` ago or more (7 in the example file) | The same | counted:17 |
| The same laptop, minute and kind again, more seconds | Replaces | counted:18-19 |
| The same again, equal or fewer | Ignored. They are never added together | counted:19 |
| Any | The reply has the new totals for every day sent. The laptop drops what it sent and takes the totals in one step | used:6-8, link:62-68 |
| No reply | The laptop keeps them and sends them again | link:40-46, 62 |

### 8.2 The total for a day

| # | For each entry from 04:00 to 04:00, over all this child's laptops, removed ones too | Outcome | Line |
|---|---|---|---|
| 1 | `school` | Left out | used:20 |
| 2 | `trust`, and a parent's word for that minute is "school" (8.3) | Left out, so trust comes back | used:20 |
| 3 | `fun` or `trust` | Added to its minute | used:21-23 |
| 4 | Then, for each minute: fun | The smaller of 60 and its fun | used:27-28 |
| 5 | Then, for each minute: trust | The smaller of its trust and what fun left of the 60 | used:29 |

| Two laptops in one minute | Fun | Trust |
|---|---|---|
| 60 fun and 60 fun | 60 | 0 |
| 40 fun and 40 trust | 40 | 20 |
| 60 fun and 60 trust | 60 | 0 |
| 60 fun, then 60 fun a minute later | 120 | 0 |

It is worked out afresh at each asking and never stored, so late minutes and later answers change it (used:10).

### 8.3 A parent's word for a stretch of time

| Said of a minute | Trust in it | Fun in it | Line |
|---|---|---|---|
| Nothing by a parent, whatever the child said | Stays used | Stays used | used:20 |
| School | Free again at once | Stays used, unless given back (section 9) | used:20, answers:18 |
| Own interest, or not sure | Stays used | Stays used | used:20 |
| One parent twice | Only that parent's newest counts | | claims:43-47 |
| One says school, the other own interest | School | | claims:48-51 |

An answer must end no later than 2 minutes after now and less than `keptDays` ago (answers:25-26).

## 9. How a parent changes the pot

### 9.1 A gift

| Input | Outcome | Line |
|---|---|---|
| 1 to 240 minutes | Added to the day of play it is by the server's clock | sorders:33, 39 |
| 0, 241, or not whole | The page's own check stops it before it is sent. The server would answer 400 `bad-request` | routes:18, handler:68 |
| No rules in force today | 409 `conflict` "There are no rules yet for today..." | sorders:34-35, srules:71 |
| The same id and the same press again | Nothing more happens, and it says OK. Also after it was taken back, and then it stays taken back | sorders:18-21 |
| The same id, anything else | 409 `conflict` | sorders:22 |
| Pressed at 03:59:59 | For the day that ends one second later | shared:18, sorders:33 |
| Fun is shut or stopped | The minutes are added. Fun does not open | sorders:39, case:79 |
| More has been used than allowed | It first fills the overspend (3.4) | pot:42 |

Taking a gift back: the pot shrinks by it. If more has now been used than is allowed, 0 is left (sorders:64-75, pot:42).

### 9.2 A yes to "more time"

| Input | Outcome | Line |
|---|---|---|
| The child asks on a page or on "My time" | Always for 15 minutes | worker:275 |
| The child asks on My pictures | 5, 10, 15 or 30 | child-now:82 |
| The most an ask may hold | 1 to 120 | asks:13 |
| Asking | Changes nothing in the pot | sasks:23-31 |
| Another time ask that day while one waits | Refused: "You have asked already" | my-time:28-29 |
| Yes, with 1 to 240 minutes | A gift for today, of the parent's number, not the child's | asks:25, sasks:59 |
| Yes, without minutes | 400 `bad-request` | sasks:56 |
| A second answer | 409 `conflict`. Nothing is added. The same parent's same answer again is OK and adds nothing | sasks:39-43 |

### 9.3 Correcting: the checks, in order

A correction needs that parent's own answer first. "Counted" is this laptop's entries that start inside the stretch, added up and rounded **up** to whole minutes (claims:78-79). "Before" is what earlier corrections of the same way already moved for any overlapping stretch of that laptop, in full (claims:80-82).

| # | Input | Outcome | Line |
|---|---|---|---|
| 1 | The same id again, all the same | The first one is returned. Nothing moves again | answers:39-40 |
| 2 | The same id, anything different | 409 `conflict` | answers:72 |
| 3 | No rules in force on the day it is for | 409 `conflict` | answers:41-42 |
| 4 | No answer of this parent's own for it | "First say what it was" | claims:75 |
| 5 | Another laptop, or outside the time answered for | "Outside the time you answered for" | claims:76 |
| 6 | For a day of play before today | "That day is over" | claims:77 |
| 7 | Give back, and the answer is not "school" | "Only time for school is given back" | claims:84 |
| 8 | Give back, minutes + before > **fun** counted | "More than was used" | claims:85 |
| 9 | Give back, otherwise | Moves. + minutes on that day | claims:85, answers:52 |
| 10 | Take, and the rules on that day say never | "You chose never to take minutes" | claims:87 |
| 11 | Take, and the answer is not "own interest" | "Only their own interest can cost minutes" | claims:88 |
| 12 | Take, minutes + before > **trust** counted under a "For school" press | "More than was called school" | claims:90-91 |
| 13 | Take, with all taken from that day already > half that day's plan, rounded down | "Never more than half of a day" | claims:92-93 |
| 14 | Take, otherwise | Moves. - minutes on that day | answers:52 |

Rows 4 to 8 and 10 to 13 are 400 `bad-request` (answers:49).

- The day may be today or any later day with rules in force. No upper limit (claims:77).
- Half a day is of the plan alone, without gifts. A plan of 45 allows 22 (claims:93).
- Rows 8 and 12 go by one laptop's own count, not by the 60-seconds-a-minute total. If two laptops played in the same minute, the pot lost one minute and each laptop's minute can be given back (claims:78-85, used:26-30).
- A correction cannot be taken back: 409 `conflict` "A correction stays. Give minutes instead" (sorders:71).
- What was counted is never rewritten. The correction is a line of its own (claims:56).

### 9.4 What the parent page offers

| Place | Behaviour | Line |
|---|---|---|
| "Give 15 min" | One tap. It asks home first, then sends if none of the next three rows holds | control:115-130, 169 |
| Somebody gave some in the last 10 minutes | Opens the sheet instead | cards:57-58, control:120 |
| Fun is stopped | The same | control:120 |
| There would be more left than hours of fun still to come | The same | control:120 |
| The sheet | 5, 10, 15, 30, 45 or 60, and the number asked for. Starts at 15 | give:9, 15, 41 |
| Too much to fit before fun shuts | Says how much fits, and offers to move the shutting: the next five-minute mark, at most 04:00 | give:23-28, 42-44 |
| "School" | Offers to give back all that may be given for that stretch, or nothing. Set to "give back". Always for today, also when the stretch was on an earlier day | session:31, 42-43, 66, 133 |
| "Own interest" | Offers to take 0, 5, 10, 15 or the most allowed, none above the most. Set to 0. Always from tomorrow | session:32, 83, 134 |

`whereItLands()` in `rules/src/correct.ts:17-42` can put a give-back on a later day. No page and no server code calls it. Only its tests do.

## 10. When a pot runs out

### 10.1 In general

| Event | Outcome | Line |
|---|---|---|
| Fun reaches 0 | Pages that take fun shut. A page is told its moment beforehand and shuts itself then, also if our worker is dead | case:98-120, main:66-75 |
| Fun runs out while homework is open beside it | Only the fun page shuts | case:76, 81 |
| Trust reaches 0, "For school", `stays-free` | Nothing shuts. From then on noted as `school` | case:77-78 |
| Trust reaches 0, "For school", `uses-fun` | Goes on, taking fun, if fun is open and any is left. Otherwise shuts | case:77-81 |
| Trust reaches 0, "Just finding out" | The same | case:80-81 |
| 04:00 comes with fun left | A play page's end is never later than 04:00. It then asks again, with the new day's pot and hours | case:96, 117, main:68-75 |
| Fun is over 0 again: a gift, a give-back, new rules, a new day | Pages open at the next look, if the hours allow | case:79-81, worker:111-134 |

### 10.2 Warnings

| Input | Outcome | Line |
|---|---|---|
| Time left reaches a point in `warnAt` | Said once for each reason and point in a day | warn:19-40 |
| Opened with less left than two points | One warning, with the true number | warn:32-37 |
| More time comes, then it runs down again | Said again | warn:37 |
| Trust will run out and fun will take over | "About 10 min of free time left. After that this page uses fun time." | case:123-129, ewords:16 |
| The page shuts at that moment anyway | Only the shutting is said | case:127-128, warn:26-27 |
| Fun runs out | "About 10 min of fun left today." | ewords:15 |

The number is seconds left, rounded **up** to minutes (ewords:5-6).

### 10.3 Two minutes to finish

For when something far away empties the pot, such as another laptop's minutes, a gift taken back or new rules.

| # | Input | Outcome | Line |
|---|---|---|---|
| 1 | One page already has its two minutes | No other page gets any | worker:186-188 |
| 2 | Shut for a reason other than "no time left" or "fun closed", a stop for example | Shuts now | worker:188 |
| 3 | The child has just pressed a button or "Finished" | Shuts now | worker:256-257 |
| 4 | The page is not on show, makes no sound and has nothing floating | Shuts now | worker:188 |
| 5 | Our worker has started again since the last look | Shuts now | worker:52-53, 187-188 |
| 6 | The clock has just jumped | Up to 10 seconds, until home says the time | worker:189-190 |
| 7 | At the last look it had over 120 seconds to go, and under 120 seconds have passed | 120 seconds more, with "About 2 min until fun closes." | worker:191, 126 |
| 8 | Otherwise | Shuts now | worker:191 |

These two minutes are taken from no pot (worker:149). Going to another address in the tab ends them (worker:194).

### 10.4 With nobody counting

| Case | Outcome | Line |
|---|---|---|
| Browser started, our worker not running | Fun is shut by Chrome's own list, however much is left. Homework is open | network:9-11, 81 |
| Our stand-in page finds fun is left but our worker does not answer | Fun stays shut | our-page:35-37 |
| An open play page, worker dead | Runs to the end it was told, asks once more, then shuts | main:67-75 |

## 11. How soon a change is heard

| Change | Reaches | When | Line |
|---|---|---|---|
| A gift, a correction, an answer, rules, a gift taken back | A laptop in use | At once: it holds a question open at home up to 25 seconds and asks again after 1 second | worker:230-243, control(s):33-39, news:23-26 |
| The same | A laptop on but not in use | At the next 30-second look | worker:234, 321 |
| The same | A laptop that cannot reach home | When it can. A gift for a day that has ended by then never counts | sorders:78-81 |
| Minutes on this laptop | Home | When the minute is over, at the next talk, so within about 25 to 30 seconds | minutes:31-34, link:35, worker:231-243 |
| Minutes on another laptop | This one | In the reply to its next check-in. They do not wake it | control(s):25, news:23-26, check-in:34 |
| A gift taken back, laptop not in touch | The laptop | It goes on counting the gift. The parent page says "waiting for the laptop" | sorders:110-122, cards:74-77 |

Each reply has today's and yesterday's totals and every order that still matters. The laptop replaces its list with it (check-in:31-34, link:170).

## 12. What is shown

| Place | Number | Rounding | Line |
|---|---|---|---|
| Strip on a page that takes fun | "12 min of fun left" | Up: 11 min 1 s is 12 | deliver:18, ewords:5-9 |
| Strip on a page that takes trust | "12 min free left" | Up | deliver:18 |
| Strip on an `either` or `play` page that takes neither | "Free" | - | deliver:18 |
| Strip on homework, neutral, help and Chrome's pages | No strip | - | deliver:16-17 |
| "My time" and the stand-in page | "Fun left today: ... Free time for finding out: ..." | Up | view:23, our-page:73 |
| Parent card, and the child's card on My pictures | "11 min", or "under 1 min" | Down | say:8-12, cards:12 |

The two sides can therefore differ by one minute for the same seconds.

| Card, first that fits | Words | Line |
|---|---|---|
| No rules in force | "No limits. Nothing is counted or shut." The child's card is not drawn | cards:33-35, child-now:147-148 |
| Fun for the day is 0, and not stopped | "None of fun today", "No fun time is allowed today" | cards:14 |
| Stopped | "Stopped", and "... of fun kept" | cards:16 |
| Before fun opens | What is left, "of fun today", "Fun opens at ..." | cards:17 |
| After fun shuts | "Shut for fun today", "It shut at ...". What is left is not said | cards:18 |
| Open hours, 0 left | "0 min of fun left", "All used" | cards:19 |
| Open | What is left. If the hours left are shorter by over 59 seconds: "Only ... of it fits" | cards:20-23 |
| No laptop heard from in over 5 minutes | Adds "Counted up to ..." | cards:38-44 |

## 13. How long it is kept

| What | Where | How long | Line |
|---|---|---|---|
| Counted entries | Server | `keptDays` (1 to 30, 7 in the example file) from their minute | cleanup:16, counted:27 |
| A parent's answers | Server | `keptDays` from the end of the stretch | cleanup:18 |
| Corrections | Server | The same, and never before the day they change is over | cleanup:20 |
| Gifts and corrections as orders | Server | `keptDays` after 04:00 at the end of their day | sorders:57, cleanup:21 |
| "Alex gave 15 minutes for ..." in the record | Server | 90 days | sorders:127, clean-up:6, 24 |
| Home's totals | Laptop | The 4 latest days | link:75 |
| Minutes not sent | Laptop | Until home has answered, or the laptop becomes another child's. Then they are dropped and not sent | link:62-66, state:86-90, worker:215-221 |

## 14. Run

**PROVEN by running** on 23 December, on a copy of T, with small tests written for this file (3 test files, all passed). The rules were the made-up child "Juniper": 60 minutes on a school day from 15:30 to 19:00, trust 30, `stays-free`.

| Tried | Result |
|---|---|
| Every row of 3.4, and three gifts of 240 on a plan of 60 | As written. The three gifts made 780 minutes |
| Used of -1, and of "not a number" | Throws |
| Plan on 10 dates: term, Friday, weekend, half term, holidays, after `knownUntil` | As 3.1 |
| Fun of 240 and 241. Trust of -1, 0, 1.5, 1,440 and 1,441 | Taken, refused. Refused, taken, refused, taken, refused |
| 16:00, 10 minutes used, a game | Runs to 16:50 |
| 16:00, Just finding out, nothing used | Trust to 16:30, then fun, shuts at 17:30 |
| 16:00, fun all used, Just finding out, trust left | Open to 16:30 |
| 19:30, For school, `uses-fun`, trust left | Open to 20:00. With trust gone: shut |
| 19:30, For school, `stays-free`, trust gone | Open, no end, noted as `school` |
| `/login` on a game site, and a bank's page | Fun left: open, takes nothing. None left: shut |
| 999 ms in a minute | Dropped |
| Looks 9 minutes 15 seconds apart | 60 seconds charged |
| Home says 60 fun for a minute, and this laptop has 60 fun unsent for that same minute | 120 until sent |
| Two laptops, the same 10 minutes of fun | 10 minutes used. Then 10 given back on **each** laptop: both taken, 80 for the day, 70 left |
| Give back 10 and 11 of 10. Three entries of 30 seconds: give back 2 and 3 | Yes, no. Yes, no |
| Take half of 60 (30), of 45 (22, then 23), and 1 more after 30 from another laptop | Yes. Yes, no. No |
| Take from time counted as fun, as school, or under Just finding out | "More than was called school" each time |
| A gift taken back, then the same press again | OK, and still taken back |
| Rules cut to 5 minutes "from today", with 10 used and 21 minutes of gifts and corrections | 26 for the day, 16 left |
| A gift at 03:59:59, then 04:00:00 | It is for the old day. At 04:00 no orders are sent and the pot is the plan |
| An entry 10 minutes ahead, and one 11 minutes ahead | Kept, left out |
| A gift to a child with no rules | 409 |
| A laptop with 2 minutes left, on a game for 121 seconds, then 300 more | Shut. 120 seconds counted and no more |
| Unreadable rules, and rules that start tomorrow | Nothing counted |

**By reading only:** the clock rows (7.2), the two minutes to finish (10.3), section 10.4, section 11, the words on the cards, and what is deleted. T has tests of its own for many of these (`rules/test/evening.test.ts`, `extension/test/enforce/counting.test.ts` and `shutting.test.ts`, `server/test/control/minutes.test.ts`, `parent/test/judge.test.ts` and `time.test.ts`). They were read, not run.

## 15. Short names and fingerprints

- pot, rules, claims (the answers and corrections), orders, times, asks, routes, private, handler: `contract/src/`.
- case, decide, minutes, clock, warn: `rules/src/`.
- used, counted, answers, check-in, news, shared, srules `rules.ts`, sorders `orders.ts`, sasks `asks.ts`, control(s) `control.ts`, cleanup `clean-up.ts`: `server/src/control/`. "clean-up" is `server/src/clean-up.ts`.
- worker, judge, look, link, state, deliver, view, my-time, network, our-page, eclaims `claims.ts`, ewords `words.ts`, main `page/main.ts`: `extension/src/enforce/`.
- cards, say, saving, control, child-now: `parent/src/`. give, limits, session: `parent/src/sheets/`.

First 12 characters of SHA-256, all in T:

| File | Print |
|---|---|
| contract/src/pot.ts | 1a325c104bc2 |
| contract/src/rules.ts | 235682afe9fc |
| contract/src/claims.ts | aa14f2271717 |
| contract/src/orders.ts | ef69e9742332 |
| contract/src/times.ts | bc15442c92d8 |
| rules/src/case.ts | 77501e572d34 |
| rules/src/decide.ts | 6aa08b3da7c8 |
| rules/src/minutes.ts | c2fad1a5fb3d |
| rules/src/clock.ts | ac3b025cbae4 |
| rules/src/warn.ts | 46f8443f4a2e |
| server/src/control/used.ts | 0d06b6105905 |
| server/src/control/counted.ts | 37c8c354cc6f |
| server/src/control/answers.ts | 72e725dad471 |
| server/src/control/orders.ts | 4b9223533d62 |
| server/src/control/rules.ts | cd9307641b0a |
| server/src/control/asks.ts | 970ed93069d7 |
| extension/src/enforce/worker.ts | bc0bd60fde08 |
| extension/src/enforce/judge.ts | 2ae75a1adda0 |
| extension/src/enforce/look.ts | 4fdd2fef1602 |
| extension/src/enforce/link.ts | 2bfdbbdd23b7 |
| extension/src/enforce/deliver.ts | 573906d7c32d |
| parent/src/cards.ts | 524ab39f5bae |
| parent/src/fun.ts | e09f7aeaa658 |
| parent/src/sheets/give.ts | e888b666779d |
| parent/src/sheets/session.ts | 186ac14a4da7 |
