# Bedtime and morning. What must happen

23 December 2026. Written from the project's recorded decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the reviews and the other promise files. **No product code was opened, and nothing was run on a laptop or server.** Some reviews quote code; that was not taken as a promise.

**Nothing is decided about bedtime.** The nearest is a stated default: "Fun until" moves only the end (`knowledge/DECISIONS.md` 3). Every clock time below is a placeholder (19:00 and 20:00 for fun, 20:00 or 20:30 for homework, 07:00 for opening).

**How complete:** 150 combinations in five tables, folded into 60 rows. A script checked that each combination fits exactly one row. That shows no gap or overlap inside a table. It does not show the answers are right, or that no table is missing.

**Not repeated here:** what kind of night it is and clock changes (`13-promise.md` 3 to 9), minutes (`15-promise.md`), warnings and closed pages (`17-promise.md`, `18-promise.md`), questions (`20-promise.md`), gifts and stops (`21-promise.md`), away from home (`25-promise.md`).

## The promise in ten lines

1. Help is open at every hour.
2. Listed homework never uses fun time, at any hour. Whether it shuts at night is the parents' choice.
3. Fun ends at its time, minutes left or not.
4. Night changes nothing about pictures. In use means pictured, asleep means not.
5. Nothing shuts in 0.1.
6. A child is warned before a shut, and work on screen is covered, never closed.
7. A shut lid never buys play after the end.
8. Nothing pressed tonight becomes a curfew or a gift tomorrow.
9. In the morning nothing still says last night's words.
10. No screen calls the laptop "off" or "locked" when help, pictures or other accounts say otherwise.

## Marks

**DECIDED** the project, or a fixed rule of the job. **WRITTEN** design, child's words, test plan or a study, not separately agreed. **DERIVED** follows from those. **PROPOSED** a review or another promise file. **MINE** a guess to agree. **OPEN** sources disagree or are silent. Policy = `topics/time-policy.md`.

**The times of day used in the tables**

| | Means | With the placeholders |
|---|---|---|
| **A** | Fun's hours | 15:30 (08:00 free days) to 19:00 or 20:00 |
| **B** | After fun has shut, before homework's time | 19:00 or 20:00, to 20:00 or 20:30 |
| **C** | Late night, from homework's time until it reopens. With none set, the same hours | 20:00 or 20:30 to morning |
| **D** | Morning, after reopening, before fun opens | about 07:00 to 08:00 or 15:30 |

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Does anything but fun shut at night? The papers disagree and nobody has settled it.** `design-v3.md` 8 says only fun closes, and its question 11 asks whether homework ever stops. Policy P6 and `child-ux.md` shut homework too. `tune/19.md` suggests 20:00 and 20:30. Without it, search, documents and claimed pages stay open until morning | Yes to a homework close, as a backstop for sleep, set late enough that it rarely bites. Ask: "Should everything but help shut at night, and when?" Both answers are covered below | **Project** |
| **2** | **When homework is shut, nothing clear says when it comes back.** Policy says the laptop opens at 07:00. The fix queued as NR1 removes the opening time, which would leave 04:00 (when the fun day turns) or nothing. A child up early for homework depends on this | Keep one morning time that a parent can see and change, 07:00 as a start. Never 04:00. If NR1's fix goes in, say what replaces it | Project, builder |
| **3** | **The child's bedtime words are not true.** `bed.now` says "The laptop is off until {time}": help and My pictures still work, and a school or other account is not ours. "Your work in Docs is safe" has not been proven. "Ask a grown-up" may have no button behind it | "Play and homework are closed until {time}. Help is still here." Say "saved" only once seen. Words that say "Go and tell a grown-up", which send nothing | Builder: words. Project agrees |
| **4** | **The night close is weak exactly where a child might test it.** If our program dies, homework stays open (design 8). Away from home, `13-promise.md` 5 suggests not shutting homework by the clock at all. Guest, sign-in screen and other accounts are not ours (G29, G31) | Call it a backstop, never a lock. Away: follow `13-promise.md` 5. Keep bedtime a family rule, with the charger out of the bedroom | Project |
| **5** | **A late night is split across two dates on the parent's page.** Pictures turn over at midnight, fun at 04:00 (`13-promise.md` 3). At breakfast, "today" holds the 01:00 pictures, but their fun minutes are under yesterday. I found nothing that points a parent to late use | No alert. One help line: "For last night, look at yesterday and today." A "late last night" group on the day page only if a parent asks | Builder. Project chooses |
| **6** | **The child's notice seems to say nothing about night.** I searched the child screens for bedtime and night words and found no card saying that a late night is pictured | One sentence on the pictures card for 0.1: "Night or day, if you use it, it takes pictures." For 0.2, show the closing times in My rules before the first night they apply | Builder: words |

**Already known, so not findings:** NR1 (a mistyped time shuts homework all day), NR6 ("Fun until" opens fun early), NR7 (a longer end comes back), G31 (a clock trick after bedtime), warnings at 10 and 3 in design but 15 and 3 for bedtime in `child-ux.md` (`17-promise.md` finding 3), a yes after bedtime (`20-promise.md` 1).

## 1. What is open, by the time of day (0.2)

In 0.1 nothing is shut by us at any hour. "Homework" means listed homework.

48 combinations, 11 rows.

|  | Homework time | When | The child opens | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | any | any | help page | Opens. Never pictured, counted or logged | DECIDED |
| **1.2** | any | any | site a parent shut | Shut. No time or hour opens it | WRITTEN: policy P2 |
| **1.3** | none set | any | listed homework / search or new tab | Opens, free, all night | WRITTEN: design 8; policy P3, P7 |
| **1.4** | set | A / B / D | listed homework / search or new tab | Opens, free | DECIDED: listed homework never uses fun time |
| **1.5** | set | C | listed homework | **Shut,** covered with the work kept underneath. Whether homework ever shuts is **OPEN: finding 1** | WRITTEN: policy E5, P6 |
| **1.6** | set | C | search or new tab | Shut. Our page carries the Childline number and a working link | WRITTEN: policy E14. Link: `18-promise.md` finding 6 |
| **1.7** | any | A | listed fun | Opens if there are minutes and no stop. `15-promise.md`, `21-promise.md` | WRITTEN: design 8 |
| **1.8** | any | B / C / D | listed fun | Shut, minutes left or not. Only a parent's "Fun until" opens it (table 3) | WRITTEN: policy P8, E4 |
| **1.9** | none set | any | page on no list | What the one replaceable function says, as by day | DECIDED: context decides |
| **1.10** | set | A / B / D | page on no list | What the one function says | DECIDED: context decides |
| **1.11** | set | C | page on no list | Shut with everything else, claimed or not | WRITTEN: policy P6, `tune/19a.md` |

A time to shut homework may not be earlier than fun's own, nor before 19:00, and is refused at home and on the laptop (`18-promise.md`, U52).

## 2. Is a picture taken at night?

24 combinations, 5 rows.

|  | Version | The laptop, day or night | In front | Pictured? | Status and source |
|---|---|---|---|---|---|
| **2.1** | any | locked or asleep / untouched and silent | any | No picture. No catching up later | WRITTEN: design 3, `1-promise.md` A3 |
| **2.2** | any | touched in last 2 min / untouched, sound or video going | help page | No picture | DECIDED |
| **2.3** | any | touched in last 2 min / untouched, sound or video going | ordinary page | **Pictured, at any hour.** Night changes nothing | WRITTEN: design 3, `1-promise.md` line 1 |
| **2.4** | 0.2 | touched in last 2 min / untouched, sound or video going | our closed page | No picture: our own pages are a gap, like any other | PROPOSED: `1-promise.md` E1 |
| **2.5** | 0.1 | touched in last 2 min / untouched, sound or video going | our closed page | There is no such page. 0.1 shuts nothing | DECIDED: 0.1 is pictures and updates |

An ordinary page left playing a video all night is pictured all night. That is the rule as written. `5-promise.md` covers how long pictures are kept.

## 3. A parent presses something in the evening, the night or the morning (0.2)

Rows say what must happen if the laptop hears in time. If it does not, the page says "waiting", and after 04:00 nothing is ever done (design 8, policy E64). A gift for that day is then gone and the parent is told.

48 combinations, 23 rows.

|  | Homework time | Pressed | A parent presses | What must happen | Status and source |
|---|---|---|---|---|---|
| **3.1** | any | A | give minutes, or yes to time | Added. Usable only up to fun's end. If they do not fit, the page says so before the tap and offers to move the end | WRITTEN: policy G2, E6 |
| **3.2** | any | B | give minutes, or yes to time | Added but unusable until the end moves. Said before the tap. Unused at 04:00, gone | WRITTEN: policy G1, G3. Whether a yes also moves the end: OPEN, `20-promise.md` 1 |
| **3.3** | none set | C | give minutes, or yes to time | As 3.2. It belongs to the day before, so 04:00 is hours away | DERIVED: policy D1 |
| **3.4** | set | C | give minutes, or yes to time | As 3.3, and homework stays shut. A gift never reopens it. Said before the tap | DERIVED: policy G3. Telling: MINE |
| **3.5** | any | D | give minutes, or yes to time | Counts for the new day. Usable when fun opens, never before | DECIDED for "Fun until"; for gifts DERIVED |
| **3.6** | none set | A / B | Fun until: later | The end moves. After fun had shut, it opens again if minutes are left, and the child taps | Only the end: DECIDED. `21-promise.md` 7.9 |
| **3.7** | none set | C | Fun until: later | As 3.6, if the new time is before 04:00 | DERIVED: policy E47, P4 |
| **3.8** | set | A / B / C | Fun until: later | The end moves. **Past homework's time, homework's time wins** unless that is moved too. The page says so before the tap | PROPOSED: `tune/19a.md` guard |
| **3.9** | set | D | Fun until: later | Only the end moves, held to homework's time as in 3.8. Fun does not open early | DECIDED; the hold PROPOSED |
| **3.10** | none set | D | Fun until: later | Only the end moves. Fun does not open early | DECIDED. Fault NR6 |
| **3.11** | any | A | Fun until: earlier | The end moves. Under 2 minutes away: two minutes' notice | WRITTEN: policy F2; `17-promise.md` 5 |
| **3.12** | any | B / C | Fun until: earlier | Nothing shuts now. A time already past is refused | Refusal: MINE |
| **3.13** | any | D | Fun until: earlier | The end moves. If that is before fun opens, there is no fun today and the page says so first | DERIVED: `21-promise.md` 7.3 |
| **3.14** | any | A | Stop fun | Fun shuts. Homework and help do not | WRITTEN: policy P4 |
| **3.15** | any | B / C | Stop fun | Nothing shuts now. The stop holds until its own end, **never past 04:00**, so it is no curfew for tomorrow | WRITTEN: policy P4, E11 |
| **3.16** | any | D | Stop fun | Holds until its end. Fun does not open at its usual hour meanwhile | `21-promise.md` 2.1 |
| **3.17** | any | A / D | yes to a site | A homework yes opens it. A fun yes waits for fun's hours and minutes | WRITTEN: design 8 |
| **3.18** | any | B | yes to a site | A homework yes opens it. A fun yes stays shut until fun next opens. Said before the tap | `18-promise.md` 10.4 |
| **3.19** | none set | C | yes to a site | As 3.18 | DERIVED |
| **3.20** | set | C | yes to a site | Stays shut until homework opens. Said before the tap | `18-promise.md` 10.5 |
| **3.21** | set | A / B / C | move homework's time, today | Later: homework stays open or comes back. Earlier but still to come: warnings. Already past: two minutes' notice, never a cover in mid sentence | WRITTEN: `tune/19.md` sheet. Notice: `17-promise.md` 8 |
| **3.22** | set | D | move homework's time, today | Changes tonight's time | WRITTEN: policy C1 |
| **3.23** | none set | any | move homework's time, today | This sets a time for the first time. It works as 3.21, and needs the parents' yes to finding 1 | MINE |

## 4. How the laptop gets past the end of the evening, and into the morning (0.2)

18 combinations, 12 rows.

|  | The laptop | What passed | What must happen | Status and source |
|---|---|---|---|---|
| **4.1** | awake | fun's end / homework's time | Warned, then shut on time | WRITTEN: design 8; `17-promise.md` |
| **4.2** | awake / away from home, clock right | the morning opening | Opens from saved rules. Nothing jumps: our page offers the way back and the child taps | WRITTEN: policy O3, end.back |
| **4.3** | lid shut or asleep | fun's end / homework's time | Shut at once on waking, **no two minutes,** or a shut lid buys play after the end. Unsaved work in a game may be lost | PROPOSED: `tune/16.md` 8 |
| **4.4** | lid shut or asleep / restarted or signed in after | the morning opening | Open for the new day. **No page of ours still says last night's words** | MINE |
| **4.5** | restarted or signed in after | fun's end / homework's time | Shut straight away from saved rules, with no grace and no flash of the page | DERIVED: policy O3 |
| **4.6** | our program stopped | fun's end | Fun shuts by the deadline it already had | WRITTEN: design 8 |
| **4.7** | our program stopped | homework's time | **Homework stays open.** The night close is not enforced | WRITTEN: design 8 table. Finding 4 |
| **4.8** | our program stopped | the morning opening | Homework open. Fun stays shut until our program runs again | MINE |
| **4.9** | away from home, clock right | fun's end | Shuts on time | WRITTEN: design 8 |
| **4.10** | away from home, clock right / away, clock wrong | homework's time | **OPEN.** Saved rules say shut; a wrong clock could shut honest work early. `13-promise.md` 5 suggests not shutting homework by the clock while home is away | OPEN: finding 4 |
| **4.11** | away, clock wrong | fun's end | Put back: time does not run back, fun shuts when it would have. Put forward: it may shut early. Put past 04:00: a new day's fun | WRITTEN: `13-promise.md` 9. G31 |
| **4.12** | away, clock wrong | the morning opening | Fun may open early or late. Home puts it right at first contact | `13-promise.md` 9 |

## 5. What a child can still do at night (0.2)

12 combinations, 9 rows.

|  | At night | Homework | What must happen | Status and source |
|---|---|---|---|---|
| **5.1** | a help page | any | Always opens | DECIDED |
| **5.2** | "Someone was horrible to me" | any | Works, and uses no time. It buzzes no phone today, so never say a parent has been told | WRITTEN: `screens-child.md` 6; design question 9 |
| **5.3** | asking a parent | open | A question can be sent. A time question ends at 04:00 with "No one said no"; a site question waits | `4-promise.md` 6 (the child's copy says bedtime) |
| **5.4** | asking a parent | shut | **OPEN.** The child's copy has "Ask a grown-up" on the bedtime page; `tune/19a.md` says the closed page has no Ask button | OPEN: finding 3 |
| **5.5** | My pictures and My rules | any | Open. They are our own pages | WRITTEN: policy P1 |
| **5.6** | "For school" on a no-list page | open | What the one function says | DECIDED: context decides |
| **5.7** | "For school" on a no-list page | shut | Not offered. A button that opens nothing is untrue | MINE; policy P6 |
| **5.8** | a half-typed document | open | Left alone, whatever fun does | WRITTEN: policy F3 |
| **5.9** | a half-typed document | shut | Warned first, then covered, never closed. The words are still there in the morning | WRITTEN: policy W1; `17-promise.md` 6.6. Overnight: test NT4 |

## 6. What turns over, and when

| At | What turns | What does not | Source |
|---|---|---|---|
| Fun's end | Fun shuts. Questions stay open | Homework | design 8 |
| Homework's time, if set | All but help and our own pages shuts | Pictures, help | policy P6 |
| 00:00 | The picture day, and the date on the parent's page | Fun's day, gifts, stops | `13-promise.md` 3 |
| 04:00 | The fun day. Gifts, stops and time questions end. "Start tomorrow" limits begin | **Nothing opens because of this** (finding 2) | policy D1, P4 |
| Morning time | Homework and unlisted pages open | Fun | policy E46 |
| Fun's opening | Fun opens with the new day's minutes | | design 8 |

- At 06:40 with homework shut, the child reads when it opens: "It wakes up at 7" (policy E46). Never a time already past.
- A parent's page left open overnight must not show last night as "Today" (known, P5 and P9 in `FIX-QUEUE.md`).
- A night with the lid shut reads "Not in use", or "No word" past the cap (`13-promise.md` 8). Neither is a reason to question a child.

## Tests

Already there: U43, U52, V72, V74, V76, V85 and `17-promise.md` WT2 and WT6. Table rows marked OPEN wait for a parent. Times are moved with a stand-in clock.

| | Do | Pass |
|---|---|---|
| **NT1** | Table 1 in one loop, both settings, all four times | Each matches its row. A help address leaves nothing in any store |
| **NT2** | Table 3 against a test server, pressed at 18:50, 19:10, 23:30 and 07:10 | The page says before the tap what will not work. Nothing is left over after 04:00 |
| **NT3** | Real Chromebook: game open, lid shut before fun's end, opened after it. Then again across homework's time | Shut at once, no flash of the game. Childline still opens |
| **NT4** | Real Chromebook: half a sentence in a real document, let homework shut, leave overnight, open in the morning | The sentence is there. The cover is gone and nothing says "bedtime" |
| **NT5** | Real Chromebook: a video playing, lid open, left for 30 minutes after homework's time, with a time set and with none | With none set, pictures continue. With one set, note whether sound stops and pictures show only gaps |
| **NT6** | Stop our program before homework's time | Fun shuts, homework stays open. Matches rows 4.6 and 4.7 |

Sleep and waking are the weakest part. Chrome's alarms page says alarms do not wake a sleeping device and missed ones fire on waking (DOCUMENTED: [chrome.alarms](https://developer.chrome.com/docs/extensions/reference/api/alarms), opened 22 December for `time-policy.md`, not reopened here). Nothing here has been watched on a real Chromebook.

## Not worth building

- **Google's device-wide bedtime schedule.** It needs enrolment, and it would shut out Childline on that laptop (`time-policy.md`, `child-ux.md`).
- **A ring on a parent's phone for late use.** A night alarm teaches nobody to sleep.
- **Night hours for each weekday.** School night and other night are enough.
- **"Finish my go" past a closing time,** or any grace at bedtime.
- **Blurring or skipping pictures at night.** One rule is easier to tell a child.

## Questions for a parent

1. Should everything but help shut at night? If so, at what time, and when does it come back? (Findings 1 and 2)
2. Away from home, should homework still shut by the clock? (Finding 4)
3. Where does a laptop stay overnight? A charger downstairs does more than any row here.

## How far to trust this

- **Strong:** help always open, fun shutting at its time, pictures unchanged by night, "Fun until" moving only the end.
- **Fair:** tables 3 and 4. They join rules from several papers.
- **Weak:** everything in the late night with a homework close. Nobody has decided on it, and it has not been watched on a laptop.
- When `context/DESIGN.md` arrives, look again at rows 1.9 to 1.11 and 5.6.
