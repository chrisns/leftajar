# 13. The clock: household time, summer time and wrong clocks

What the code does, as tables. Read on 23 December 2026, and checked again later with every listed file unchanged. `leftajar/` and `leftajar-next/trial/` had no unsaved changes. No opinions here.

**L** is an earlier copy of 0.1 (pictures). **T** is `leftajar-next/trial/` (0.3.0, pictures, limits and search). **LT** means both do the same. L was mended after T was split off, so differences run both ways.

Rows are tested from the top and the first that fits wins. File names are short: the full paths are in section 14. "L worker 68" is line 68 of that file in L. Times ending in Z are UTC. "Home" time is the household's.

Marks: **PROVEN** is read in the code. That is the default for every row without a mark. **RUN** was also run here (section 13). **SEEN** was seen in the ChromeOS test machine in an earlier test (docs/vm-platform-tests.md section 11, December 2026). **UNKNOWN** cannot be told by reading.

## 1. Which clock decides what

| What | Clock | Where |
|---|---|---|
| Everything the server dates or judges | The server's own `Date.now` | LT server core `now`, family |
| Is the server's own clock right? | Nothing checks | No time source or time zone setting in `deploy` or the Dockerfiles |
| When a picture was taken | Laptop clock + `clockOffsetMs` | L worker 60, T worker `stamp` |
| Is fun open, how much is spent | Laptop clock + the limits' own `offsetMs` | T clock 10, enforce/worker 86-101 |
| "3 min ago" on a parent's page | Server time in the last overview + time since by `performance.now()` | L parent-page 155, T parent-page 165 |
| Time left on a page being played | The smaller of a steady countdown and the laptop's clock | T page/main 66 |
| When the next minute is due | Chrome's alarm, by the laptop's clock. T also has a watchdog by the steady clock | L worker 68-79, T worker 74-102 |

T holds two offsets, one for pictures and one for limits. Each is set by its own call (heartbeat, check-in). With no saved limits clock, the first look borrows the pictures' offset, or 0 (T enforce/worker 90).

## 2. Which time zone decides what

| Input | Outcome | Where |
|---|---|---|
| Household file, `timeZone` missing or not a real zone | The server will not start: "Household: timeZone is not one, such as Europe/London" | LT household 20-24 |
| Household file changed while running | Nothing until a restart. The file is read once | L family-main 12-17 |
| A child with a zone of their own | Not possible. One zone for the household | LT household 7 |
| Rules saved with another zone | Refused: "The time zone must be the household's, X" | T control/rules 77 |
| Household zone changed later, old rules stored | Old rules keep the old zone. The server uses the new one for its days, the laptop uses `rules[0].timeZone` | T control/shared 18, enforce/judge 26 |
| Laptop's zone changed by anyone | No effect on limits, on picture times, or on what a parent sees | T clock 16, LT day-view 17-18 |

| Who shows a time | Zone used | Where |
|---|---|---|
| Parent's page | Household's, from the first day that arrives. Before that, the phone's own | L parent-page 151, T parent-page 163 |
| Child's page, home reachable | Household's | LT day-view 31 |
| Child's page, home not reachable, L | Household's as last heard, or the laptop's own if never heard | L day 27 |
| Child's page, home not reachable, T | The laptop's own | T day 28 |
| Limits on the laptop, rules held | The first held rules' zone | T enforce/judge 26, link 74 |
| Limits on the laptop, no rules held | Nothing is timed. Words fall back to Europe/London | T enforce/judge 27, link 74, 163 |
| Child's own time page, no day and no rules | The laptop's own | T child-now `zone` |
| Problem notes on the set-up page | The laptop's own | T setup 23 |

What counts as a time on the wire (RUN, contract primitives 9-11):

| Value | Accepted? |
|---|---|
| `2026-12-22T16:30:00Z`, or with `.123Z` | Yes |
| No seconds; `+01:00`; no zone; 30 February; a leap second `:60Z` | No |
| Dates `2026-12-22`, `2028-02-29`, `9999-12-31`, `0001-01-01` | Yes |
| Dates `2027-02-29`, `22/12/2026` | No |
| Hours in rules, `04:00` to `23:59` (T times 13) | Yes |
| Hours in rules, `03:59`, `00:00`, `24:00`, `4:00` | No: "Use a time from 04:00 to 23:59" |

## 3. The two kinds of day

| | Day of pictures (LT) | Day of play (T only) |
|---|---|---|
| Turns at | 00:00 at home | 04:00 at home (times 11) |
| Used for | Minutes, gaps, the date bar, notes under a day | Fun used, gifts, stops, "today" and "tomorrow" in rules, which rules apply |
| Start | First millisecond whose home date is that date (days 7-21) | First moment at or after 04:00 (times 25-28, shared 20-28) |
| Includes | Start yes, end no | Start yes, end no |

| Moment at home, 7 to 8 June 2027 (RUN) | Picture day | Play day | Clock inside the rules |
|---|---|---|---|
| 23:59 on the 7th | 7th | 7th | 23:59 |
| 00:00 on the 8th | 8th | 7th | 24:00 |
| 03:59:59 on the 8th | 8th | 7th | 27:59 |
| 04:00 on the 8th | 8th | 8th | 04:00 |

New Year behaves the same: 03:59:59 on 1 January 2027 is still the play day of 31 December (RUN).

The end of a play day is worked out in three places: server (shared 20-28), rules (moments 44) and parent page (fun 21). They gave the same millisecond for all nine days tried (RUN).

**Which day a parent or child is shown (LT)**

| Date asked for | Outcome | Where |
|---|---|---|
| None | Today at home, by the server | day-view 18-19 |
| Today or a day still held | That day, from the later of its start and the keep limit | day-view 21 |
| Before the keep limit, or in the future | An empty day. It is not refused | day-view 19-29 |
| Page left open over midnight, no day picked | Moves to the new day at the next refresh (60 s, page in view) | L parent-page 14-15, 71-73 |

| A stretch with nothing from the laptop | Shown as "no word"? | Where |
|---|---|---|
| Under 45 s between two known stretches | No | day-view 9, 65 |
| 45 s or more | Yes | day-view 62 |
| Still running up to now, under 150 s | No | day-view 11, 68 |
| Still running up to now, 150 s or more | Yes | day-view 68 |
| Before the laptop joined, or after it was removed | No | day-view 57, 60 |

## 4. Summer time

Europe/London. In 2027 the clocks go forward on 28 March at 01:00Z and back on 31 October at 01:00Z. In 2026 they went back on 25 October. All RUN.

| Day | Picture day (UTC) | Hours | Play day (UTC) | Hours |
|---|---|---|---|---|
| 27 Mar 2027 | 27th 00:00 to 28th 00:00 | 24 | 27th 04:00 to 28th 03:00 | **23** |
| 28 Mar 2027 | 28th 00:00 to 28th 23:00 | **23** | 28th 03:00 to 29th 03:00 | 24 |
| 30 Oct 2027 | 29th 23:00 to 30th 23:00 | 24 | 30th 03:00 to 31st 04:00 | **25** |
| 31 Oct 2027 | 30th 23:00 to 1 Nov 00:00 | **25** | 31st 04:00 to 1 Nov 04:00 | 24 |
| 25 Oct 2026 | 24th 23:00 to 26th 00:00 | **25** | 25th 04:00 to 26th 04:00 | 24 |

So the odd hour belongs to the picture day of the Sunday and to the play day of the Saturday.

| Real moment | Home clock | Inside the rules | Play day |
|---|---|---|---|
| 28 Mar 2027 00:59:59Z | 00:59 | 24:59 | 27 Mar |
| 28 Mar 2027 01:00:00Z | 02:00 | 26:00 | 27 Mar |
| 28 Mar 2027 03:00:00Z | 04:00 | 04:00 | 28 Mar |
| 31 Oct 2027 00:30:00Z | 01:30 (first) | 25:30 | 30 Oct |
| 31 Oct 2027 01:00:00Z | 01:00 (second) | 25:00 | 30 Oct |
| 31 Oct 2027 01:30:00Z | 01:30 (second) | 25:30 | 30 Oct |
| 31 Oct 2027 04:00:00Z | 04:00 | 04:00 | 31 Oct |

**Turning a home clock time into a moment** (T moments 25-28, fun 12-20). Both gave the same answer each time (RUN).

| Clock time | Moment chosen |
|---|---|
| 28 March, 01:00 to 01:59 (does not exist) | As if still UTC: 01:30 becomes 01:30Z, which the wall shows as 02:30 |
| 28 March, 02:00 | 01:00Z |
| 31 October, 01:00 to 01:59 (happens twice) | The second one: 01:30 becomes 01:30Z |

| Effect of a clock change | Outcome | Where |
|---|---|---|
| Hours for fun | Compared as home clock text, minute by minute. Rules cannot name 00:00 to 03:59, so in London the change falls when fun is shut unless a parent moved the end | case 46-61, times 13 |
| "Fun until" across the change | A moment, not a clock time. It ends at that moment | case 51-52 |
| A stop "for 1 h" | 60 real minutes | orders 41-43 |
| "Rest of today" or a gift | Ends at 04:00 home time: 03:00Z on 28 March, 04:00Z on 31 October | shared 20-28 |
| Minutes played in the hour that happens twice | Both hours count: up to 120 minutes | minutes are held in UTC (pot, counted) |
| Rules checked again at the change | Yes, the moment of the change is added to the list of times to look again. RUN: 01:00Z both days | moments 31-41, case 85-92 |
| In a zone where a late hour repeats, fun shut at 23:30 | It opens again for the repeated part | case 60. Existing test: worked.test 92, Africa/Cairo |
| A strip or gap across 02:00 in October | Sorted by the real moment, so the words can read "01:50 to 01:10". Its length is real time | strips 40, times 23-27 |
| Pictures kept 7 days | 7 x 24 real hours, so by the wall clock the limit is an hour off for the week after a change | core 14 |

## 5. Words for times

**Parent's page and child's page (LT parent/times 23-36, all RUN)**

| Age of the thing (now minus then) | Words |
|---|---|
| Below 0 (in the future), up to 149.999 s | "just now" |
| 150 s to under 3,600 s | "2 min ago" to "59 min ago", rounded down |
| 1 h or more, same home date | "at 10:00" |
| The day before | "Yesterday at 22:30" |
| Older | "Friday 26 March at 18:00" (no year) |

| Length | Words |
|---|---|
| 0 to 89.999 s | "1 min" |
| 90 s | "2 min" (nearest minute) |
| 60 min; 61 min; 25 h | "1 h"; "1 h 1 min"; "25 h" |

| Phone's own clock or zone wrong | Outcome |
|---|---|
| Clock wrong by any amount | No effect: server time plus `performance.now()` |
| Zone wrong | No effect once a day has arrived |
| Phone asleep with the page open | Refreshes when seen again and each 60 s. Whether `performance.now()` counts sleep is UNKNOWN |

**Limits, parent's side (T)**

| Situation | Words | Where |
|---|---|---|
| Order is for a play day other than today's | adds " tomorrow" | say 40 |
| Ends at 04:00, under 24 h away | "the end of today" | say 50-53 |
| A stop shown on the card that ends at 04:00 | "the end of today" (no 24 h test) | cards 27 |
| Any other end | The clock time, with no day | say 53 |
| Laptop's last check-in over 5 min ago, under 12 h | "Counted up to 14:05" | cards 38-44 |
| Same, 12 h or more | "Counted up to" and the words in the table above | cards 44 |
| Give minutes that do not fit before fun shuts | Offers to move the end, rounded up to the next 5 min, never past the end of the play day | sheets/give 25-26 |
| Stop sheet from 03:55, "In 5 min", "Rest of today" | The sheet works out the end from today's 04:00. The server uses the play day in which the stop **starts** | sheets/stop 23-25, orders 41-43 |

**Limits, child's side (T enforce/words 23-28, RUN).** By home calendar date, not by play day.

| Date of the moment | Words |
|---|---|
| Today | "09:00" |
| Tomorrow | "11:00 tomorrow", also for 00:30 tonight |
| Any other, past ones too | "11:00 on Monday" |
| A stop starting over 30 s from now | "will stop fun at ..." |
| Otherwise | "has stopped fun until ..." (words 34) |

## 6. Pictures: how the laptop learns the right time

| Event | L | T |
|---|---|---|
| Joining | Offset = server time minus the middle of asking and hearing. Kept if over 2,000 ms, otherwise 0 (worker 203-204) | No offset at joining. The first minute uses the old one, or 0 (worker 216-226) |
| Each heartbeat | Same sum. Replaces the held offset only if they differ by **more than 2,000 ms** (send 45-48) | Same (send 46-50) |
| Order of work each minute | Take the minute, then heartbeat, then send (worker 96-106) | Same (worker 108-123) |
| So the first minute after a change | Carries the old offset | Same, but it is put right before sending (section 8) |
| Away from home | Last known offset | Same |
| Laptop's zone changed | Nothing: `Date.now` does not change | Same |

## 7. Pictures: does the next minute happen?

**The alarm (LT keepTime, L worker 68-79, T worker 74-85)**

| Alarm found | Outcome |
|---|---|
| Repeats each minute, due no more than 65 s ahead and less than 120 s late | Left alone |
| Anything else, or none | Made again for 60 s after the last minute, at least 1 s from now |
| Made again in a browser run that had already taken a minute, and it was missing or due in the future | Also noted "timer lost": no reason is given for the hole, so the server shows "no word" |

| Laptop clock put back | L | T |
|---|---|---|
| Chrome's alarms | Stop. Making the alarm again did not start them; reloading the extension did (SEEN) | Same |
| What else can take a minute | Nothing. Only the alarm, start, install, update and joining do | The watchdog below |

**T's watchdog (T worker 91-102, index 15).** Asked from time to time, and when things happen in the browser. It has a limit.

| State | Takes a minute? |
|---|---|
| Under 20 s (steady) since the last run | No |
| Not joined, or never took a minute | No |
| Laptop clock more than 5 s before the last minute | Yes |
| Laptop clock more than 90 s after the last minute | Yes |
| 75 s (steady) with no run, or 58 s once the watchdog has had to step in | Yes |
| Otherwise | No. A real alarm sets the 58 s back to 75 s (worker 247) |

**A minute that comes too soon or while another runs**

| Test | L | T |
|---|---|---|
| 0 to under 30 s after the last minute | Skipped (133) | Skipped (142) |
| Laptop clock before the last minute | Taken | Taken |
| Last minute still running | Skipped if it began within 90 s either way by the laptop's clock. Further than that, it is given up and a new one starts (86-93) | Skipped, however long (108) |
| The laptop's clock jumps over 60 s during a minute | Treated as the lid shutting; explained at the next minute (171-174) | No such test |

## 8. Pictures: what the hole and the times look like

**Why there was no minute**

| Since the last minute | L | T |
|---|---|---|
| Clock put back, or 45 s or less missing (L), 90 s or less since the last (T) | No gap | No gap |
| Timer was lost | No gap said; the server shows "no word" | Same |
| First minute since the browser started | No gap said; "no word" | Same |
| Laptop clock and steady clock agree within 30 s | L does not compare them | "not in use" at once (151-152) |
| They disagree, or the worker is new | As the next two rows | Kept aside until home has said the time (153) |
| No sign of life for over 90 s by the laptop's clock | "not in use" (gaps 14-31) | |
| Signs of life all along | "failed" (gaps 27-32) | |
| Kept aside, home answers: over 30 s still missing with the new offset | | "not in use" (185-194) |
| Kept aside, home answers: 30 s or less missing | | No gap: it was only a jump |

A clock put forward has no sign of life for the jump, so L says "not in use" for it. T says nothing once home has answered.

**What is waiting when home gives the time**

| Waiting thing | L | T (settle, shelf-database 72-88, shelf 54-65) |
|---|---|---|
| Minute dated after now | Left as it is. The server refuses it until the time comes (section 9) | Moved back by the amount the clock was ahead, never later than now. Its pictures too (RUN) |
| Minute dated before now, from a slow clock | Left as it is | Left as it is |
| Gap starting after now | Waits on the laptop until its time (send 64-66) | Moved back by the same amount if the clock was ahead (RUN) |
| Gap starting before now and ending after | Sent; the server cuts it to now + 10 min | Same (RUN: not moved) |
| Minute over 7 days old | Dropped **each minute, by the laptop's own idea of now**, home or not. Limit is the smaller of 7 days and the days kept (worker 118-122) | Dropped only after home has said the time. Limit is 7 days |
| Minute over 7 days in the **future** | Dropped too (shelf 42, RUN) | Moved back |
| Exactly 7 days | Kept (RUN) | Kept |
| What replaces a dropped minute | A gap, "no room" | Same |
| Words noted | "Some pictures waited too long to be sent, so they were dropped." | "Pictures over a week old were waiting, so they were dropped." |

**Restarting for an update, by the laptop's clock**

| State | LT |
|---|---|
| Same version tried under 24 h ago | No restart |
| Clock since put back past that time | No restart until 24 h after the recorded time, so the jump is added to the wait |
| 60 min since the update arrived, or the laptop idle for 60 s | Restart. T also asks the limits first, for up to 24 h |

L update 10-43, T update 14-40.

**How gaps are joined on the laptop**

| Test | Outcome | Where |
|---|---|---|
| Same reason as the last gap, under 6 h in all, and starting under 45 s (L) or 30 s (T) from its end | One gap that grows | L gaps 39-43; T worker 30-31, 196-200 |
| Anything else | A new gap | same |

## 9. What the server does with a time that cannot be right

"Now" is the server's. "Too old" is at or before now minus keptDays x 86,400,000 ms.

| Sent | Date | L | T | Where |
|---|---|---|---|---|
| Minute | Over 10 min ahead | Refused as "conflict", "That minute has not happened yet". The laptop keeps it | Kept, dated now, pictures too | L minutes 20, T minutes 20-34 |
| Minute | Exactly 10 min ahead or less | Kept with its own date | Same | same |
| Minute | Too old, or seen before | Said to be fine, not kept | Same | L 21, T 22 |
| Gap | End over 10 min ahead | End cut to now + 10 min | Same | L minutes 86 |
| Gap | Then has no length, or too old | Left out, no error | Same | L minutes 87 |
| Counted minute | Over 10 min ahead, or too old | - | Left out, no error. The laptop drops it as well | control/counted 17, used 7-8 |
| Claim ("for school") | End over 10 min ahead | - | End cut to now + 10 min | control/claims 15 |
| Ask, flag, "done" for an order | Ahead of now | - | Dated now | asks 24, flags 39, orders 90 |
| Parent's answer about time | Ends over 2 min ahead | - | Refused: "Only time that has been can be answered for" | answers 25 |
| Heartbeat's own `sentAt` | Any | Not used. "Last heard" is the server's now | Same | L laptops 59-62 |

L's laptop, on "conflict": the minute goes back on the shelf. After two refusals it stops quietly and tries again next minute (send 85-92). A refused minute goes behind the untried ones (sent in order of fewest tries, then oldest), so newer minutes with good dates are still sent first (shelf 52).

| The **server's** clock is wrong | Outcome |
|---|---|
| Fast | Every laptop follows it. Pictures past the keep limit by that clock are deleted at the next clean-up, at start and then hourly (family-main 21-23) |
| Slow | Every laptop follows it. Pictures are kept longer by the same amount |
| Put right later | Laptops follow at the next heartbeat or check-in, if over 2,000 ms out. Stored dates are not changed |

**What the server deletes by its own clock** (T clean-up, at start and hourly)

| Thing | Deleted when at or before "too old" | Where |
|---|---|---|
| Counted minutes, claims, answers, orders, asks, searches | Yes, by their time (claims and answers by their end) | control/clean-up 16-26 |
| Corrections | Yes, but not one for today or a later play day | control/clean-up 20 |
| A flag no parent has opened | Never | control/clean-up 26 |
| Answers to asks; old rules | Kept for their own longer spans, not the keep limit | control/clean-up 23, 27 |
| Day notes and search | By picture days (00:00), not play days | control/notes 18, control/search 30 |

## 10. Limits: the time at home (T)

**Between answers from home** (clock 18-24, all RUN). "Steady" only counts within one life of the worker.

| Since the last look | Time at home moves by |
|---|---|
| Laptop clock and steady clock agree | What passed |
| Laptop clock is behind steady by 2,000 ms or less | What the laptop clock says |
| Behind by 2,001 ms or more | What the steady clock says; the offset grows to match |
| Laptop clock put back 1 h, 60 s later | 60 s |
| Laptop clock put **forward** 1 h, 60 s later | 1 h 1 min: believed until home answers |
| Asleep for 8 h | 8 h |
| New worker, laptop clock moved on | What the laptop clock says |
| New worker, laptop clock went back | 0. It carries on from the last known time |
| Put back 1 h, then put right again, away from home | Ends 1 h **ahead** |
| Put forward 1 h, then put right again, away from home | Ends 1 h **ahead** |
| No clock saved | The pictures' offset if there is one, otherwise the laptop's clock |
| Laptop's zone changed | What passed |

**When home answers** (link 112-144)

| Difference from home | Outcome |
|---|---|
| 2,000 ms or less | No change |
| More | Home's time is taken at once, forwards or back |
| We were ahead | Claims after now are moved back by the difference and sent again (147-158) |
| Counted minutes dated after now | Laid on the last free whole minutes before now, newest last. RUN: at 16:00:30 with 15:59 taken, minutes of 17:00 and 17:01 become 15:57 and 15:58 |
| Counted minutes dated in the past by a slow clock | Not moved |
| `used` for days after today | Forgotten. The newest 4 days are kept (71-76) |

RUN at 04:01:30: three minutes dated ahead become 03:58, 03:59 and 04:00. So two of the three fall on the play day before.

**When we are not sure of the time**

| Trigger | Outcome | Where |
|---|---|---|
| Worker has just started, or the last talk failed | "Not sure": the next talk asks the time before it sends any minutes | link 34, 41 |
| Laptop clock moves over 60 s more than the steady clock | "Not sure", ask home at once, and 10 s of doubt | enforce/worker 92-97 |
| Laptop clock goes back | "Not sure", no doubt period | enforce/worker 93 |
| In doubt, and the page in use would now be shut for time | It stays open until the doubt ends | enforce/worker 188-190 |
| Doubt over, home did not answer | The jump is believed: the page shuts | enforce/worker 98, 184-195 |
| Two minutes' grace that ends over 2 min from now | Cancelled: a wrong clock set it | enforce/worker 186 |

**"For school" claims, warnings and asks** (T, by the time at home)

| Case | Outcome | Where |
|---|---|---|
| A claim begun on an earlier play day | Ended, at its last use | enforce/claims 45 |
| A claim's page not used for over 10 min | Ended, at its last use | enforce/claims 8, 47 |
| Over 15 min of other play since the claim's page | Ended, at its last use | enforce/claims 9, 54-55 |
| A claim's end while in use | Moved on once it is 60 s or more old | enforce/claims 52 |
| A finished, sent claim | Forgotten 24 h after its end | enforce/claims 58 |
| Warnings already given | Forgotten when the play day changes | rules/warn 22-23 |
| Answered asks on the child's page | Shown on the play day of the answer | enforce/view 22, my-time 19 |

**What one jump costs in minutes** (rules/minutes 14-28, RUN)

| Time between two looks | Charged |
|---|---|
| 45 s | 45 s, split at the minute |
| 90 min, by sleep or by a jump | 60 s |
| Below 0 | 0 |
| A minute with under 1 s in it | Not sent |

**How the limits keep going when alarms stop** (SEEN: alarms stop when the clock goes back)

| Path | Every | Where |
|---|---|---|
| Alarm `enforce` | 30 s. Made again if missing or due over 60 s ahead | enforce/worker 203-205 |
| Alarm `enforce-next` | Once, 50 ms after the next change | enforce/worker 201-202 |
| A page in play says it is here | 20 s | page/main 94 |
| That message starts a talk with home | If over 25 s (steady) since the last, and not within 10 s of failing | enforce/worker 247 |
| The page's own check of its deadline | 500 ms | page/main 66, 92 |

| Laptop clock changes while a page counts down | The page |
|---|---|
| Put back | Shuts on time: the steady countdown wins |
| Put forward | Shuts early by the jump, unless the next answer gives a new time |

**Our own page, with no worker awake** (our-page 30-32): the laptop's clock with the saved offset, never earlier than the last known time. With no saved clock, the laptop's clock as it is.

## 11. What each wrong clock does from start to finish

Pictures. "The first" is the first minute after the change.

| Laptop clock | Home reachable? | L | T |
|---|---|---|---|
| Under 2 s out | Either | Times carry the error | Same |
| Put forward 1 h | Yes | The first minute is dated 1 h ahead, with a "not in use" gap for the jump. The server cuts the gap to now + 10 min and refuses the minute until its date is within 10 min. Later minutes are right | The first minute is moved back before it is sent. No gap. Later minutes are right |
| Put forward 1 h | No | Minutes wait with dates 1 h ahead. After home answers, each can be taken once its date is within 10 min | All are moved back by 1 h when home answers |
| Put forward 8 days | No | Everything waiting from before is dropped at the next minute | Nothing is dropped. Moved back when home answers |
| Put back 1 h, alarms stop (SEEN) | Either | No more pictures until the extension starts again. The parent sees "no word" after 150 s | The watchdog takes the minutes, with a limit |
| Put back 1 h, minutes still taken | Yes | The first is dated 1 h early, later ones are right. No gap | Same |
| Put back 1 h, minutes still taken | No | All are dated 1 h early, and stay so | Same |
| Put back 8 days, minutes still taken | No | Everything waiting from before is dropped at the next minute. Those taken since are dropped once home has put the clock right | Those from before are kept. Those taken since are dropped once home has answered |
| Wrong when joining | Yes | Right from the first minute | First minute wrong: if ahead it is moved back, if behind it stays |
| Zone changed | Either | Nothing | Nothing |

Limits, T only. A game is open and fun time is left.

| Laptop clock | Home reachable? | The game | The count |
|---|---|---|---|
| Put forward, still inside fun hours | Yes | Stays open | 60 s at most for the jump |
| Put forward past closing time | Yes, answers within 10 s | Stays open | Same |
| Put forward past closing time | No | Open for up to 10 s, then shut | Same |
| Put forward past 04:00, to a time when fun is open | No | A new play day and a new day's minutes, until home answers | When home answers, the minutes move to just before now and count for the real day |
| Put back by any amount | Either | No change: time at home carries on | What really passed |
| Put back, worker not running, away | No | Time carries on from the last known moment, not from the real one | Time while not running is not counted |
| Put back and then right again, away | No | Time at home is ahead by the amount put back, so fun shuts early by that much until home answers | 60 s at most for the second jump |
| Slow for a while, then right again | Yes | Stays open | Same |
| Same | No | Open for up to 10 s, then judged by the time ahead | Same |
| Zone changed | Either | No change | No change |

Where the rows of this section come from: pictures from sections 6 to 8, limits from section 10.

## 12. Orders and rules by time (T)

| Press | Starts | Ends | Where |
|---|---|---|---|
| Give minutes | Now, on the play day of now | 04:00 | orders 39, 57 |
| Stop fun in 0, 5 or 10 min | Then | After the time chosen, or the end of the play day in which it **starts**, whichever is first | orders 40-45 |
| Fun until, past or now | Refused: "That time has passed" | | orders 37 |
| Fun until, up to 04:00 | Now | That moment | orders 46-48 |
| Fun until, after 04:00 | Refused: "Later tonight, and not after 04:00" | | orders 47 |
| Open a site, "1 hour" | Now | 3,600,000 ms later | sheets/open-site 22 |
| Open a site, "today" | Now | 04:00 | sheets/open-site 22 |
| Rules from "today" | The play day of now | Until newer ones | control/rules 40 |
| Rules from "tomorrow", pressed at 23:00 | 04:00 next morning | | control/rules 40 |
| Rules from "tomorrow", pressed at 01:00 | 04:00 the **same** morning | | control/rules 40 |
| Give back minutes | Today if they fit, otherwise the next day with any play, up to 14 days on | | rules/correct 30-33 |
| Take minutes | Tomorrow only, at most half that day's in all | | rules/correct 36-41 |

| Question at any moment | Answer | Where |
|---|---|---|
| Which rules? | The highest version whose first day is not after this play day | rules 88-89 |
| Which kind of day? | 1. A date chosen by a parent (the last one wins). 2. Saturday or Sunday. 3. A day off. 4. In a term, or after the last known date: school. 5. Otherwise holiday | rules 24-31 |
| Which closing time? | "Before school" if the **next** play day is a school day, otherwise the other | rules 91-95 |
| Is fun open? | Opening time included, closing time not | case 60 |
| Laptop hours that close before they open | Ignored | case 55 |
| "Fun until" or a stop begun on an earlier play day | Ignored | case 45, 51, 59 |
| Several "fun until" | The newest that has begun, even if it is already over | case 50-51 |
| A game that nothing else would stop | Told to stop at 04:00, "fun closed" | case 117 |
| Fun used, saved for another day | Counts as 0 | pot 35-43 |
| An ask for time, unanswered | Waits until 04:00. An ask for a site waits 7 days | my-time 6-11 |

## 13. What was run

Node 26.8.2, time zone data 2026a. The code's own functions were called from a small script outside the project. Nothing in L or T was changed.

- Days, moments, summer time, words, wire formats, the limits clock, charging, moving back, and the 7 day test: 1 script, every row marked RUN above.
- The tables in section 11 are read from the code, not run: they could not be run that day.

A second pass the same day checked thresholds against the code and added rows for claims, warnings, clean-up and gap joining, from reading only. Nothing was run again, as the sources had not changed.

Not run: the existing tests, a real Chromebook, a real server with a wrong clock. Tests that cover this area: L server/test/days.test, L extension/test/worker.test ("corrects a wrong clock"), T rules/test/evening.test and worked.test, T server control/orders.test, T extension/test/mended.test and enforce/mended.test.

Not covered here: how fun and trust minutes are chosen, picture taking itself, search.

UNKNOWN: whether `performance.now()` counts sleep on ChromeOS. SEEN only, not proven by reading: that Chrome's alarms stop when the clock goes back.

## 14. Every number, and the files

| Number | Meaning | Where |
|---|---|---|
| 2,000 ms | Smaller differences from home are ignored | L send 48, T send 50, clock 9, link 123 |
| 10 min | How far ahead a laptop's date may be | LT minutes, T control/counted 6 |
| 2 min | The same, for a parent's answer | answers 25 |
| 60 s | One minute; the most one gap between looks can cost | rules/minutes 8 |
| 60 s jump, 10 s doubt | When a jump is questioned, and for how long | enforce/worker 44, 92 |
| 30 s | Two minutes closer than this are one | L worker 133, T worker 142 |
| 45 s | Shortest gap shown | day-view 9 |
| 150 s | Silence allowed at the live end; also "just now" | day-view 11, parent/times 32 |
| 65 s ahead, 120 s late | When an alarm is left alone | L worker 73, T worker 79 |
| 20 s, 58 s, 75 s, 90 s, 5 s | T's watchdog | T worker 92-98 |
| 90 s | L: no sign of life means asleep; a running minute is given up | L gaps 16, L worker 86 |
| 7 days, 1 to 30 days | Longest wait on the laptop; days kept on the server | shelf, household 24-25 |
| 04:00 | A day of play turns | T times 11 |
| 14 days | How far ahead the next opening is looked for | outlook 9 |
| 10 min | A joining code lasts, by the server's clock | laptops 7 |

| Short name | File | SHA-1, first 10 |
|---|---|---|
| LT days | `leftajar/server/src/days.ts` | a12d6cb538 |
| LT day-view (L lines) | `leftajar/server/src/day-view.ts` | 4fb1fe3a3d |
| L minutes | `leftajar/server/src/minutes.ts` | 2b615c1c53 |
| LT laptops (L lines) | `leftajar/server/src/laptops.ts` | c110f269e1 |
| LT household (L lines) | `leftajar/server/src/household.ts` | d85beac7a9 |
| LT core (L lines) | `leftajar/server/src/core.ts` | a595a6cbef |
| LT family-main (L lines) | `leftajar/server/src/family-main.ts` | 425b6b47ad |
| L worker | `leftajar/extension/src/worker.ts` | bc4cb3cbfa |
| L send | `leftajar/extension/src/send.ts` | 358c898863 |
| L gaps | `leftajar/extension/src/gaps.ts` | 5bcb6192cd |
| L shelf | `leftajar/extension/src/shelf.ts` | 03d0bfb00c |
| L day | `leftajar/extension/src/day.ts` | 02d1648579 |
| L update | `leftajar/extension/src/update.ts` | ce5d2f52d5 |
| LT parent/times | `leftajar/parent/src/times.ts` | c7b5c581f6 |
| LT strips (L lines) | `leftajar/parent/src/strips.ts` | e4e320348c |
| L parent-page | `leftajar/parent/src/parent-page.ts` | 89d545deed |
| T primitives | `leftajar-next/trial/contract/src/primitives.ts` | 645299105a |
| T times | `leftajar-next/trial/contract/src/times.ts` | 9eece5a9cd |
| T rules | `leftajar-next/trial/contract/src/rules.ts` | 00606302b4 |
| T pot | `leftajar-next/trial/contract/src/pot.ts` | 7507566dd6 |
| T rules/clock | `leftajar-next/trial/rules/src/clock.ts` | 8a170db8d7 |
| T rules/moments | `leftajar-next/trial/rules/src/moments.ts` | 188ca84932 |
| T rules/case | `leftajar-next/trial/rules/src/case.ts` | 6db84297d0 |
| T rules/minutes | `leftajar-next/trial/rules/src/minutes.ts` | 89ca8a62d6 |
| T rules/outlook | `leftajar-next/trial/rules/src/outlook.ts` | c62fb6fb33 |
| T rules/correct | `leftajar-next/trial/rules/src/correct.ts` | 94a2bbb4d2 |
| T minutes | `leftajar-next/trial/server/src/minutes.ts` | d1e66862ec |
| T control/shared | `leftajar-next/trial/server/src/control/shared.ts` | a8d703cec4 |
| T control/orders | `leftajar-next/trial/server/src/control/orders.ts` | c0527d9854 |
| T control/rules | `leftajar-next/trial/server/src/control/rules.ts` | d1cddfac9d |
| T control/counted | `leftajar-next/trial/server/src/control/counted.ts` | 1cbaa51dec |
| T control/used | `leftajar-next/trial/server/src/control/used.ts` | f071508fee |
| T control/claims | `leftajar-next/trial/server/src/control/claims.ts` | b8063b7cc0 |
| T control/asks | `leftajar-next/trial/server/src/control/asks.ts` | ed6479b27d |
| T control/answers | `leftajar-next/trial/server/src/control/answers.ts` | c5fbf9d923 |
| T control/flags | `leftajar-next/trial/server/src/control/flags.ts` | 3f6b1f7c78 |
| T index | `leftajar-next/trial/extension/src/index.ts` | 1fc23b9323 |
| T worker | `leftajar-next/trial/extension/src/worker.ts` | c77005578f |
| T send | `leftajar-next/trial/extension/src/send.ts` | 86cdc3db41 |
| T shelf | `leftajar-next/trial/extension/src/shelf.ts` | f42743709f |
| T shelf-database | `leftajar-next/trial/extension/src/shelf-database.ts` | 43e2a55877 |
| T day | `leftajar-next/trial/extension/src/day.ts` | 1ead102a93 |
| T update | `leftajar-next/trial/extension/src/update.ts` | 6bcc03b2f3 |
| T setup | `leftajar-next/trial/extension/src/setup.ts` | 5b2f452a24 |
| T enforce/worker | `leftajar-next/trial/extension/src/enforce/worker.ts` | 7ff5730cb6 |
| T enforce/link | `leftajar-next/trial/extension/src/enforce/link.ts` | b4b5acce81 |
| T enforce/judge | `leftajar-next/trial/extension/src/enforce/judge.ts` | 53d837619e |
| T enforce/words | `leftajar-next/trial/extension/src/enforce/words.ts` | a197a7e9bb |
| T enforce/my-time | `leftajar-next/trial/extension/src/enforce/my-time.ts` | 5a2decbbb6 |
| T enforce/our-page | `leftajar-next/trial/extension/src/enforce/our-page.ts` | 6acac68e65 |
| T enforce/page/main | `leftajar-next/trial/extension/src/enforce/page/main.ts` | f11809c3dc |
| T parent-page | `leftajar-next/trial/parent/src/parent-page.ts` | 9178042fd4 |
| T fun | `leftajar-next/trial/parent/src/fun.ts` | 1cf9d80c4c |
| T say | `leftajar-next/trial/parent/src/say.ts` | df4b57a6a7 |
| T cards | `leftajar-next/trial/parent/src/cards.ts` | 8024422982 |
| T child-now | `leftajar-next/trial/parent/src/child-now.ts` | 67dc03cf6a |
| T sheets/give | `leftajar-next/trial/parent/src/sheets/give.ts` | 719bd27b1e |
| T sheets/stop | `leftajar-next/trial/parent/src/sheets/stop.ts` | 2e9377c07e |
| T sheets/open-site | `leftajar-next/trial/parent/src/sheets/open-site.ts` | dd034da113 |
| T enforce/claims | `leftajar-next/trial/extension/src/enforce/claims.ts` | ab17cd7b72 |
| T enforce/view | `leftajar-next/trial/extension/src/enforce/view.ts` | af3cabd5a1 |
| T rules/warn | `leftajar-next/trial/rules/src/warn.ts` | 268d36a11b |
| T control/notes | `leftajar-next/trial/server/src/control/notes.ts` | e957f44415 |
| T control/search | `leftajar-next/trial/server/src/control/search.ts` | d9117366af |
| T control/clean-up | `leftajar-next/trial/server/src/control/clean-up.ts` | f579713d0a |
