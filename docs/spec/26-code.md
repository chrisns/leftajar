# Bedtime and morning: what the code does

Read on 23 December 2026, with no uncommitted change in `leftajar/` or `leftajar-next/trial/`. No opinions: inputs, values and outcomes only. Fingerprints are in section 12. This was written from the source.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, 0.3.0. Paths without L are in T.
- `case`, `clock`, `decide`, `moments`, `minutes`, `outlook`, `warn` are in `rules/src/`. `rules`, `times`, `pot` are in `contract/src/`. `worker`, `link`, `deliver`, `claims`, `network`, `words`, `cover-words`, `view`, `our-page`, `my-time` are in `extension/src/enforce/`. `main`, `curtain` are in `extension/src/enforce/page/`. `server/` is `server/src/control/`. `limits`, `stop`, `give` are in `parent/src/sheets/`; `fun`, `saving` in `parent/src/`.
- **Run** = a throwaway test asked `decide`, `opensAt`, `stopsAt` or `warn` on a copy of T (section 11). Everything else was **read**, not run. No browser was used. What Chrome does is not claimed here unless a source is given.
- "Bedtime" is not one setting. It is `funCloses` (fun) and `laptopCloses` (homework too). "Morning" is `funOpens`, `laptopOpens` and the day turning at 04:00.
- In numbered tables the first row that fits wins.

See also: 13-code (clock and summer time), 14-code (day types), 15-code (pot), 17-code (warnings), 18-code (covers), 3-code (gaps).

## 1. L (0.1): no bedtime or morning

L has no rules, hours, limits, covers or time warnings. Nothing is shut at any hour.

| Input | Values | Outcome | Source |
|---|---|---|---|
| Time of day | any | A minute is tried as usual. No hour is special | L minute.ts:33-44 |
| Screen locked | yes | No picture, gap `not-in-use` | L minute.ts:34-35 |
| Not locked, idle 120 s or more, no playing video shown, no audible tab | all true | No picture, gap `not-in-use` | L minute.ts:12, 42-44 |
| Missed minutes with no sign of life for over 90 s (lid shut), same browser run | | Gap `not-in-use`. A hole over 45 s with signs of life is `failed`. One gap grows to at most 6 hours, then a new one | L gaps.ts:6-10, 21-34, 43 |
| Day of pictures | | Turns at midnight at home, not 04:00 | L server/src/days.ts:6-9 |

T's picture minute uses the same 120 s and locked rule (T `extension/src/minute.ts`:12, 29-30, 39). Its gap rule differs: over 90 s since the last minute, same run, timer not lost, gives `not-in-use` if the steady and wall clocks agree within 30 s, and is otherwise left for the server's time to settle (T `extension/src/worker.ts`:144-158). The sections below are T only.

## 2. Settings and numbers

| Setting | Values allowed | Held per | Parent page suggests | Source |
|---|---|---|---|---|
| `funOpens` | 04:00 to 23:59 | day type: school, weekend, holiday | 15:30, 08:00, 08:00 | rules:36, times:13, saving:35-40 |
| `funCloses` | 04:00 to 23:59 | night: before a school day, other | 19:00, 20:00 | rules:41, saving:41 |
| `laptopOpens` | null or 04:00 to 23:59 | day type | null. **No control on the parent page** | rules:38, saving:35, limits:66-79 |
| `laptopCloses` | null or 04:00 to 23:59 | night | null. "Shuts at a time" starts at 20:00 before school, 20:30 other | rules:43, limits:13, 71-72, 108-111 |
| `funMinutes` | 0 to 1440; 241 or more is refused by `whatIsWrongWith` | day type | 60, 120, 120 | rules:36, 98, 113 |
| `trustMinutes` | 0 to 1440 | child | 30 (page allows 0 to 120) | rules:59, limits:74, 104 |
| `warnAt` | up to 5 numbers, 1 to 60 minutes | child | 10 and 3 | rules:65, saving:42 |

| Check on saving | Outcome | Source |
|---|---|---|
| Any day type's `funOpens` >= either night's `funCloses` | Refused: "Fun closes before it opens" | rules:70-72 |
| `laptopCloses` <= `laptopOpens` | Saved. In use, the laptop is then never closed by hours | case:54-56. Run (07:00, 07:00) |
| Laptop hours that cut across fun hours | Saved | rules:66-72 |
| Time on the parent page missing or out of range | "One of the times is missing or not between 04:00 and 23:59." | limits:31, 38 |
| No rules ever saved | Nothing is timed, shut, counted or warned | decide:16-17, rules:87-89 |

Rules saved "from today" start at once on the current day. "From tomorrow" (the page's starting choice) means from the next 04:00 (`server/rules.ts`:40, limits:25). The laptop holds today's and the newest (`server/rules.ts`:31-34), so tomorrow's apply at 04:00 even if it is offline.

## 3. Which day and which night

The **day** is the calendar date at home; from 00:00 to 03:59 it is still yesterday's (times:11, 25-28). The clock then reads as 24:00 to 27:59, so it sorts after 23:59 (moments:15-18).

| Order | Day type of a date | Source |
|---|---|---|
| 1 | A parent's choice for that date | rules:25-26 |
| 2 | Saturday or Sunday: weekend | rules:28 |
| 3 | In `daysOff`: holiday | rules:29 |
| 4 | After `knownUntil`, or in a term: school | rules:30 |
| 5 | Otherwise: holiday | rules:30 |

`funOpens`, `laptopOpens`, `funMinutes` come from **today's** type. `funCloses`, `laptopCloses` come from **tomorrow's**: `beforeSchool` if tomorrow is school, else `other` (rules:91-95).

| Night (when no parent has chosen a type) | Which closing |
|---|---|
| Sunday to Thursday of a term week | before a school day |
| Friday, Saturday of a term week | other |
| Last night before a day off or holiday | other |
| Last night of a holiday, before a school day | before a school day |

## 4. The hours: one state for a moment

Inputs: `C`, the home clock (00:00-03:59 read as 24:00-27:59); the plan of section 3; a fun-until; a stop-fun (case:46-61).

- **fun-until in force**: of those begun at or before now, on the same day, the newest by the time it was made is taken, even if it is over. It is in force while `from <= now < to` (case:51-52).
- **laptop open**: `laptopCloses <= laptopOpens` (both set), or (`laptopOpens` null or <= C) and (`laptopCloses` null or C < it) (case:53-56).

| # | Laptop open | fun-until in force | stop-fun covering now, same day | funOpens <= C < funCloses | State |
|---|---|---|---|---|---|
| 1 | No | No | any | any | `laptop-closed` |
| 2 | any | any | Yes | any | `stopped` |
| 3 | any | Yes | No | any | `open` |
| 4 | Yes | No | No | Yes | `open` |
| 5 | Yes | No | No | No | `fun-closed` |

Opening times are included, closing times are excluded: with fun 15:30 to 19:00, 15:29:59 is closed, 15:30:00 open, 18:59:59 open and 19:00:00 closed (`rules/test/worked.test.ts`). Run, laptop hours 07:00 to 21:00: homework closed at 06:59:59, open at 07:00:00, open at 20:59:59, closed at 21:00:00.

### 4.1 Laptop hours, worked

| `laptopOpens` | `laptopCloses` | Homework shut from | Until | How checked |
|---|---|---|---|---|
| null | null | never | | read |
| 07:00 | 21:00 | 21:00 | 07:00 next morning (04:00 changes nothing) | run |
| null | 21:00 | 21:00 | **04:00** | run |
| 07:00 | null | 04:00 | 07:00. Open from midnight to 03:59 | run |
| 07:00 | 07:00 (or earlier) | never | | run (equal), read (earlier) |
| 16:00, with `funOpens` 15:30 | null | 04:00 | 16:00; a game at 15:45 is `laptop-closed` too | run at 15:45 |

A `funOpens` earlier than `laptopOpens` has no effect before `laptopOpens`.

## 5. One page at one moment

| # | Page or input | Outcome | Uses | Source |
|---|---|---|---|---|
| 1 | Chrome's own pages | open | nothing | decide:14 |
| 2 | Help site | open | nothing | decide:15 |
| 3 | No rules | open | nothing | decide:16-17 |
| 4 | Kind `closed` | `closed`, at any hour | nothing | case:73 |
| 5 | Hours are `laptop-closed` | `laptop-closed`: **every other page**, homework, school sites, search, new sites | nothing | case:74. Run |
| 6 | Kind `ask` | `ask` | nothing | case:75 |
| 7 | Kind `school` or `neutral` | open: during `fun-closed` and `stopped` too | school or nothing | case:76 |
| 8 | "For school" said (kind `either`, or a claimed `play` page), trust time left | open, at any hour the laptop is open, during a stop too | trust | case:77. Run 05:00, 22:00 |
| 9 | "For school" said, no trust left, `stays-free` | open, likewise | school | case:69-70, 78 |
| 10 | Hours are `stopped` or `fun-closed` | that | nothing | case:79. Run: "Just finding out" at 22:00 is `fun-closed` |
| 11 | "Just finding out" said, trust left | open | trust | case:80 |
| 12 | Fun seconds left | open | fun | case:81 |
| 13 | Otherwise | `no-time-left` | nothing | case:81 |

| State of the page | `deadline` given to the page | Source |
|---|---|---|
| Play, open | When it will shut: the earliest of closing, a stop, minutes running out, or 04:00 | case:98-119 |
| Shut, not homework | now | case:101 |
| Homework (`school`, `neutral`, free "For school"), open or shut | **none** | decide:22 |

`stopsAt` (used for warnings and cover reasons) does give homework the laptop's closing time (outlook:15-20).

### 5.1 "It opens at"

| Case | Words on our "not open" page | Source |
|---|---|---|
| Shut as `closed` or `ask` | none | view:20 |
| Otherwise | The first moment it would be open, looking up to 14 days ahead with each day's rules: "HH:MM", "HH:MM tomorrow", or "HH:MM on Saturday" | outlook:9, 26-42; words:22-28 |

Run, with laptop hours 07:00 to 21:00, at 22:00: homework opens 07:00 next day, a game 15:30 next day. With only `laptopCloses` 21:00, homework opens at 04:00 (`rules/test/worked.test.ts`:52). The curtain over an already open page shows no opening time (curtain:53-55).

## 6. What the child sees at closing

### 6.1 Warnings

| Input | Value | Outcome | Source |
|---|---|---|---|
| Seconds to the stop <= a `warnAt` point (600, 180) | not yet said today for this reason | Said once. Two points due together are one | warn:31-37. Run at 10 and 3 min |
| Stop reason `laptop-closed` | | "About 10 min until the laptop closes. Finish what you are writing." | words:17 |
| `fun-closed` or `stopped` | | "About 10 min until fun closes." | words:18 |
| Which page speaks | | Of the unshut pages showing or busy, the one with the earliest deadline. Homework has none, so sorts last. Said on all of them | worker:162-173 |
| Play page, worker dead | `warnAt` points still ahead | The page says them by its own timer (500 ms tick, 20 s window) | deliver:34-38, main:68-70, 92 |
| Homework page, worker dead | | No warning | deliver:26, 34 |

### 6.2 At the moment it shuts

| Page | Worker running | Worker not answering | Source |
|---|---|---|---|
| Play page already open | Cover at the next look | Its own timer covers it | worker:128-133, main:68-75 |
| Homework page already open, at `laptopCloses` | Cover at the next look | **Stays open**: no timer, and the fallback cover is only tried at load | deliver:34, main:77-82 |
| A page opened after closing | Sent to our "not open" page, or covered | Chrome's lists redirect it (6.4) | main:54-59, network:36-82 |

The next look comes from Chrome's alarm at the next edge or deadline, a half-minute tick, or a tab, window or idle event (worker:198-206, 321-329).

| Cover input | Outcome | Source |
|---|---|---|
| Page was never open here (`wasOpen` false) and holds no typed words | Replaced by our "not open" page | main:57-59 |
| Page was open, on the parents' `just-play` list, no typed words, not held as homework work | Replaced likewise | main:57, deliver:33 |
| Page was open, anything else, or typed words | Curtain over it; page kept underneath; typed words shown read only | main:54-60, curtain:53-64 |
| Any cover | Videos and sound paused, floating video and full screen ended, tab muted | curtain:97-103, deliver:80-87 |

| Reason | Title | Body | Buttons on the cover | Source |
|---|---|---|---|---|
| `laptop-closed` | "The laptop is closed for the night" (the same words before morning opening) | "What you were doing is kept here." | none, no ask | cover-words:13 |
| `fun-closed` | "Fun is closed now" | "Homework still works." | "Ask for 15 more minutes"; "For school" where it would open the page | cover-words:9, decide:28 |
| `stopped` | "A grown-up has stopped fun for now" | "Homework still works. If you are not sure why, go and ask." | no ask; "For school" where it would open the page | cover-words:10, decide:28 |

### 6.3 Time to finish

| # | Input | Time given | Source |
|---|---|---|---|
| 1 | Shut reason is `laptop-closed`, `stopped`, `closed` or `ask` | no new time | worker:188, 194 |
| 2 | Page had no stop time at the last look, or is neither showing nor busy, or another page holds the grace | no new time | worker:187-188 |
| 3 | Child pressed a button or "Finished" | no new time | worker:257 |
| 4 | Clock had just jumped (`fun-closed` or `no-time-left`) | what is left of 10 s | worker:44, 95, 189-190 |
| 5 | The stop that was expected was over 2 min away, and under 2 min passed since the last look (something far away changed) | 2 min | worker:42, 191 |
| 6 | Otherwise, such as ordinary closing on time | none | worker:188-194 |

### 6.4 What Chrome is told to do by itself

| List | Holds | At night | Source |
|---|---|---|---|
| Floor (dynamic rules) | Homework and help allowed, all else redirected | **The same at every hour**: `laptop-closed` is not in it | network:81 |
| Now (session rules) | What is open at this look | With `laptop-closed`, homework redirected too | network:64-72 |
| Marks | A script tag on pages that are not homework | Not changed by hours | network:81, 93-111 |

The code asks for the floor as dynamic rules and the rest as session rules (network:118-119). Its comment says the floor outlives the browser and session rules do not (network:10-12); how long Chrome keeps each was not checked here.

Our "not open" page with the worker silent judges from what is saved. It goes on to the wanted page only if that page is open and has no deadline (homework), after applying the rules; at most 2 tries a minute. Fun stays shut (our-page:28-40, 87-92).

## 7. Parent's orders at night and in the morning

| Order | Range | Effect on `laptop-closed` | Effect on `fun-closed` | Ends | Source |
|---|---|---|---|---|---|
| `fun-until T` | T after now, not after the coming 04:00 | **Opens it** until T, homework too | Opens fun until T, also before `funOpens` or `laptopOpens`. Adds no minutes | T | server/orders.ts:46-48, case:51-60 |
| `stop-fun` | starts in 0 to 60 min; lasts 1 to 1440 min or "Rest of today" | none | `stopped`; beats fun-until | the sooner of its length and 04:00 after its **start** | server/orders.ts:40-45, case:59 |
| `give` | 1 to 240 min | none | none | 04:00 of that day | server/orders.ts:39, pot:38 |
| `open-site` | T after now | none | by the kind given | T | server/orders.ts:49-51 |

| Case (all run, orders handed straight to `decide`) | Outcome |
|---|---|
| Hours 07:00-21:00, fun-until 22:00, at 21:30 | Game open (fun), homework open; both stop at 22:00 as `laptop-closed` |
| fun-until 05:00 to 09:00, at 06:00 (laptop opens 07:00) | Game open |
| fun-until 16:00 to 22:00, then a newer one 17:00 to 18:00, at 20:00 | `fun-closed`: the newer replaced the longer |
| stop-fun 21:30 to 23:00, at 22:00 on a closed laptop | `laptop-closed` (row 1 of section 4 comes before the stop) |

The stop sheet starts at "In 5 min" for "1 h" and offers 5, 10 or now; 30 min, 1 h, 2 h or rest of today (stop:9-10, 16). The give sheet, when minutes will not fit before fun shuts, offers to send a fun-until rounded up to 5 minutes, at most 04:00; it starts on "Leave it" (give:16, 23-28, 42, 69).

A correction that gives minutes back goes to today only if they fit before fun closes, else the next day with any fun, within 14. One that takes goes to tomorrow, at most half that day's minutes, and only if the rules allow taking (`rules/src/correct.ts`:30-41).

## 8. The day turns at 04:00

| Held thing | At 04:00 at home | Source |
|---|---|---|
| Fun and trust used | Start at 0 for the new day. Midnight changes nothing | pot:41, times:25-28. `rules/test/worked.test.ts`:82-84 |
| Minutes given or taken | Count only on their own day | pot:38 |
| Rules waiting for tomorrow | Start | rules:88-89 |
| `funOpens`, `funCloses`, laptop hours | New day's plan (section 3) | rules:91-95 |
| fun-until, stop-fun begun yesterday | No longer apply | case:45 |
| Warnings already said | Forgotten | warn:23 |
| "For school", "Just finding out" | Finished at the next look, dated when last used. Also after 10 min unused | claims:8, 45-47 |
| Ask for more time, unanswered | No longer counts as waiting | my-time:10 |
| Ask answers on "My time" | Yesterday's not shown | view:24 |
| Server's reply to a check-in | Carries yesterday's and today's use | server/check-in.ts:31-34 |
| Fun page open through 04:00 | Its deadline is at latest 04:00 | case:117. `rules/test/worked.test.ts`:84 |
| Homework page | Changes only if the hours say so (4.1) | |

## 9. Sleep, lid and morning start

| Input | Value | Outcome | Source |
|---|---|---|---|
| Time between two looks | any length | At most 60 s is counted, to what was in use **before** the gap, on that earlier day | minutes:7-8, 18; worker:100. `extension/test/enforce/counting.test.ts`:64 |
| New run of the browser or worker | | Time passed is taken from the wall clock; the saved correction is kept | clock:18-24 |
| Wall clock behind what had passed by over 2 s, or moved back | | The difference is added back | clock:9, 22-23 |
| Same run, wall moved over 1 min more than steady | | Time is "in doubt": home is asked, 10 s wait. A clock put forward and a sleep look the same | worker:91-97 |
| Server's time differs by over 2 s | | Server's wins, forward or back | link:123-129 |
| Offline, clock forward past 04:00 | | Treated as a new day until the server answers | clock:12-17 |
| Browser start or extension install | | Look at once, then talk to home | worker:330-333 |
| Page open when the lid shut, deadline passed by wake | | Its timer takes the sooner of steady and wall, asks the worker, then covers | main:65-75 |
| Morning, `laptop-closed` over | | At the next look the curtain lifts, lists are rewritten, sound is unmuted. No code restarts paused videos | main:47, worker:121, deliver:58, 88-92 |
| Laptop in use when talking to home | idle under 120 s, or a busy tab | Check-in held 25 s; otherwise not held | worker:232-235 |

If a child sets the clock back, Chrome's alarms can stop: `docs/vm-platform-tests.md`, section 11, a ChromeOS test image, 22 December. The code then relies on page messages (worker:246-247, main:93-94) and resets a tick left over a minute away (worker:203-205).

Pictures carry on during `fun-closed` and `laptop-closed`: the picture worker does not ask the hours (`extension/src/index.ts`:12-17). Shut pages count no minutes (worker:149).

## 10. What the parent page says

| # | Game at this moment | Card's state | Source |
|---|---|---|---|
| 1 | open | `open` | fun:58-61 |
| 2 | `no-time-left` | `used-up` | fun:61 |
| 3 | a stop running | `stopped` | fun:55, 61 |
| 4 | before "opens" | `not-yet` | fun:61 |
| 5 | otherwise, `laptop-closed` included | `shut` | fun:61 |

"Opens" is the later of `funOpens` and `laptopOpens`. "Shuts" is the earlier of `funCloses` and `laptopCloses`, or the newest begun fun-until's end if later (fun:47-53). Rules in words: "... of fun, between 15:30 and 19:00." then "Homework at any time." or "Homework from HH:MM until HH:MM." (`parent/src/say.ts`:76, 80-82).

## 11. Tests and what was run

| Behaviour | Test in T |
|---|---|
| Hours at 03:00, 23:55, laptop hours, the never-open slip | `rules/test/worked.test.ts`:45-54 |
| Friday, Sunday, last night of holiday, 04:00 | `rules/test/worked.test.ts`:76-84 |
| Closing for the night; an ordinary morning | `extension/test/enforce/shutting.test.ts`:40, 86 |
| Lid shut overnight | `extension/test/enforce/counting.test.ts`:64 |
| Server at 02:00 | `server/test/control/rules.test.ts`:26 |
| After bedtime; next morning with no worker (browser scripts) | `proof/scripts/evening.ts`:338, `extension/scripts/enforce-browser.ts`:337 |

These existing tests were read, not run. The throwaway test was run on a copy of T, since deleted: the example child Juniper (60 minutes on a school day, 120 otherwise; fun from 15:30 on school days and 08:00 otherwise, to 19:00 before school and 20:00 otherwise), with laptop hours and orders changed per case, on 8 and 9 December 2026. Its rows are those marked "run".

## 12. Fingerprints

First 8 characters of SHA-1. If one differs, check the lines again.

| File | SHA-1 | File | SHA-1 |
|---|---|---|---|
| rules.ts | 00606302 | link.ts | b4b5acce |
| times.ts | 9eece5a9 | deliver.ts | 91d61e57 |
| pot.ts | 7507566d | claims.ts | ab17cd7b |
| case.ts | 6db84297 | network.ts | a75019c4 |
| clock.ts | 8a170db8 | page/main.ts | f11809c3 |
| decide.ts | 87ef335e | page/curtain.ts | 7fbd8ca2 |
| moments.ts | 188ca849 | cover-words.ts | 5b4b876a |
| minutes.ts | 89ca8a62 | server/orders.ts | c0527d98 |
| outlook.ts | c62fb6fb | limits.ts | 7771bed1 |
| warn.ts | 268d36a1 | fun.ts | 1cf9d80c |
| enforce/worker.ts | 7ff5730c | L minute.ts | 328aed9d |
| L gaps.ts | 5bcb6192 | L days.ts | a12d6cb5 |
