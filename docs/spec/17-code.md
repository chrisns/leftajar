# Warnings and running out: what the code does

Read on 23 December 2026, with no uncommitted change in `leftajar/` or `leftajar-next/trial/`. No opinions: inputs, values, outcomes. Fingerprints are in section 13.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0.
- **L warns of nothing, counts nothing and shuts nothing.** `leftajar/extension/src/` has no `enforce/` folder. Everything below is T.
- "warn:34" is `rules/src/warn.ts` line 34. In `rules/src/`: warn, outlook, case, decide, minutes, clock. In `extension/src/enforce/`: worker, deliver, words, cover-words, judge, look, link, claims, main, corner, curtain (the last three in `page/`), our-page. Elsewhere the path is given.
- PROVEN means read in our source. Also run, on 23 December: a probe of the real `rules/` and worker code with the test stand-in for Chrome (12 tests, no assertions, output read against this file). It agreed for: the 10 and 3 points and 601 s / 600 s / 0 s (section 4); ties and order of ends (section 3); trust-ends beside a shutting end; homework beside a game; homework before the laptop closes; stop now and stop in 5; stop taken back and pressed again; the two minutes for changed rules, with two pages, and with under two minutes left; a silent background tab; the "opened as homework" words; minutes given on a covered page. Every other row is read, not run. Nothing was run in Chrome or on a laptop.
- In tables with numbered rows, the first row that fits wins.

## 1. Numbers

| What | Value | Where |
|---|---|---|
| Warning points (`warnAt`) | 10 and 3 minutes. Allowed: up to 5 values, each a whole number 1 to 60, in any order, repeats allowed | `contract/src/rules.ts`:65, `parent/src/saving.ts`:42 |
| How long a note stays | 12,000 ms. No sound. Takes no key or tap | corner:4, 21-32 |
| Page looks at its own clock | Every 500 ms | main:92 |
| Page may still say its own warning after the point | Under 20,000 ms late | main:70 |
| Page asks the worker again while it has a deadline | Every 20 s | main:94 |
| Worker's regular look | Every 30 s, and at the next change of hours or deadline, plus 50 ms | worker:199-205 |
| Two minutes to finish (`graceMs`) | 120,000 ms | worker:42 |
| Wait for home after a clock jump (`doubtMs`) | 10,000 ms | worker:44 |
| "In use" lasts after the last key or mouse | 120 s | look:18 |
| Page waits for the worker | 4,000 ms | main:30 |
| Worker waits for a page | 2,000 ms | deliver:68-71 |
| Check-in held open while the laptop is in use | 25 s. Otherwise no hold, once a tick | worker:232-234 |
| Old server answers "not found" | No check-in for 10 minutes | worker:237 |
| Day of play turns | 04:00 at home | `contract/src/times.ts`:11 |

## 2. Is the page shut, and what does it spend

`case.at`, case:63-82. Help sites and Chrome's own pages are never judged: always open, spend nothing (decide:14-15, judge:52-53). With no saved rules nothing is shut, counted or said (decide:17, judge:54).

Inputs: kind of page (school, neutral, either, play, just-play, ask, closed); hours (table 2a); the child's button; free ("trust") seconds left; fun seconds left; `schoolPastTrust` (stays-free or uses-fun). "Home" means school or neutral. "For school" counts only on either or play (case:15), "Just finding out" only on either.

| # | Kind | Hours | Button | Trust left | Past trust | Fun left | Outcome | Spends |
|---|---|---|---|---|---|---|---|---|
| 1 | closed | any | any | any | any | any | shut: closed | none |
| 2 | other | laptop-closed | any | any | any | any | shut: laptop-closed | none |
| 3 | ask | not laptop-closed | any | any | any | any | shut: ask | none |
| 4 | school, neutral | not laptop-closed | any | any | any | any | open (homework) | free |
| 5 | either, play | not laptop-closed | for school | over 0 | stays-free | any | open (homework) | trust |
| 5b | either, play | not laptop-closed | for school | over 0 | uses-fun | any | open | trust |
| 6 | either, play | not laptop-closed | for school | 0 | stays-free | any | open (homework) | free |
| 7 | either, play, just-play | stopped | any other case | any | any | any | shut: stopped | none |
| 8 | either, play, just-play | fun-closed | any other case | any | any | any | shut: fun-closed | none |
| 9 | either | open | finding out | over 0 | any | any | open | trust |
| 10 | either, play, just-play | open | any other case | any | any | over 0 | open | fun |
| 11 | either, play, just-play | open | any other case | any | any | 0 | shut: no-time-left | none |

### 2a. Hours

case:46-61. `fun-until` here means the newest such order (by when it was made) whose start has passed in this day of play; it counts only while "now" is before its end. Every "from" is included and every "to" is not.

| # | Laptop hours | Live `fun-until` | Live `stop-fun` of today | Clock within fun hours | Hours |
|---|---|---|---|---|---|
| 1 | outside | no | any | any | laptop-closed |
| 2 | inside, or a live fun-until | any | yes | any | stopped |
| 3 | inside or outside | yes | no | any | open |
| 4 | inside | no | no | yes | open |
| 5 | inside | no | no | no | fun-closed |

- Laptop hours are `laptopOpens <= clock < laptopCloses`. null means no limit on that side. If close is not after open, both are ignored (case:55-56).
- Fun hours are `funOpens <= clock < funCloses`.
- The night's closing times are those of a night before school if tomorrow is a school day (`contract/src/rules.ts`:91-94).
- Fun left = (day's `funMinutes` + gifts and corrections for that day) x 60, not below 0, minus seconds used. Trust left = `trustMinutes` x 60 minus trust seconds used (`contract/src/pot.ts`:35-42).

### 2b. What uses the seconds

| Input | Outcome | Where |
|---|---|---|
| Laptop locked | Nothing is in use | look:22 |
| Active (input in the last 120 s) and page showing | In use | look:22 |
| Idle or active, page makes sound or floats a video, showing or not | In use | look:22, 67 |
| Idle or active, page showing with a playing video, or a controller touched in the last 120 s | In use | look:44, 67, 112 |
| Neutral page, or a page whose address may not be pictured (such as a bank) | Nothing counted. If it is not homework it still has a deadline and is warned | decide:35-36 |
| Several pages in use | One second is counted once: fun before trust before homework | worker:149-151 |
| Page is shut, including during the two minutes | Not counted | worker:149 |
| Gap between two looks over 60 s (sleep) | 60 s charged, to what was in use before it | minutes:8, 18 |
| Two laptops in the same minute | At most 60 s for that minute, fun first | minutes:62-90 |

## 3. When a page will end

`stopsAt` (outlook:15-20) walks forward from now to 04:00, spending the current kind of time, and returns the first moment the page would shut and why. Help, Chrome's pages and no rules: no end. A page that is not homework and is still open at 04:00 ends then, "fun-closed" (case:117).

| Page now | `deadline` given to the page (decide:22) | Who warns |
|---|---|---|
| Homework (rows 4, 5, 6) | none, even if the laptop will close | The worker only |
| Not homework, open | the end above | The page and the worker |
| Already shut | now | Nobody |

**Two ends at the same moment** (table 2 and 2a order): laptop-closed beats stopped, which beats fun-closed, which beats no-time-left.

**Trust running out** (`trust-ends`, case:123-129): only for a page spending trust that is not homework, and only if the page does not shut at or before that moment. It does not shut the page; the page then spends fun. The worker only.

## 4. The worker's warnings

`warnings()` worker:161-179 and `warn()` warn:19-40. Run at every look.

**Which page is asked.** Pages that are showing or making sound or video, and not shut. Of those, the one with the soonest deadline (no deadline sorts last). Only that page is put to `warn()`. What it says goes to **all** of them, homework included (worker:162-173). Help pages and Chrome's pages are then dropped (worker:145). Idle or active is not looked at.

**Two ends at most are tried:** the shutting end first, then trust-ends.

| # | Rules | Seconds to the end, rounded up | A point at or above it (`seconds <= m x 60`) not yet told for this reason | Said | Remembered |
|---|---|---|---|---|---|
| 1 | none | any | any | nothing | unchanged |
| 2 | yes | 0 or less | any | nothing | unchanged |
| 3 | yes | over every point | none due | nothing | this reason's list is emptied |
| 4 | yes | at or under a point | no | nothing | the list becomes the points now due |
| 5 | yes | at or under a point | yes | one message, unless one was already chosen this look | the list becomes the points now due |

- Lists are kept per reason per day of play, and saved (warn:10, 22-23; `state.ts`:36). A reason with no end at this look keeps its old list.
- Row 5: if both ends are newly due, only the shutting one is said, and trust-ends is still marked told (warn:36-37).
- Two points passed at once (sleep) give one message.
- More time empties the list, so the points are said again.
- The list is saved whether or not any page heard it.
- Homework pages have no 20 s ping (main:94), so their warning waits for the 30 s tick or a tab event.

## 5. The page's own warnings

deliver:36-37, main:70. Only where there is a deadline.

| Input | Value | Outcome |
|---|---|---|
| Time to deadline when the worker speaks to the page | strictly over `m x 60 s` | A warning for point m is put in the page's diary |
| Same | at or under | None for that point |
| Page's time left | at or under `m x 60 s` and over that less 20 s | Said |
| Same | lower | Not said by the page |
| Text | | The point, "About 10 min" or "About 3 min", never the true figure. No "opened as homework" wording |

The page's time left is the smaller of two clocks: time since it was told, and the laptop's wall clock against the deadline (main:66).

**Both channels name a message `warn-<point>-<reason>`.** A page shows a name once (corner:22-24). Each time it hears a new order, names still in its diary are forgotten, so more time brings them back (main:49, corner:35).

## 6. Every message, word for word

`warning()`, words:11-21. "N" is minutes rounded up, as "N min", "H hr" or "H hr N min".

| # | Opened as homework | Reason | Words |
|---|---|---|---|
| 1 | yes | not laptop-closed | "About N until this page stops being open as homework. Finish what you are doing." |
| 2 | any | no-time-left | "About N of fun left today." |
| 3 | any | trust-ends | "About N of free time left. After that this page uses fun time." |
| 4 | any | laptop-closed | "About N until the laptop closes. Finish what you are writing." |
| 5 | no | fun-closed or stopped | "About N until fun closes." |
| 6 | no | ask or closed | "About N until this site closes." |

"Opened as homework": the soonest page is school or neutral now, but would not be by the lists alone (worker:172, 181). N is then the time until the page would **shut**, which is not the end of the opening: an opening that ends with fun left gives N = time to the end of the opening plus the fun left. Once the opening has ended, later messages use the ordinary words.

**News of a parent's order** (words:30-39), "by" being the parent's name:

| Order | Condition | Words |
|---|---|---|
| give | | "{by} gave you {n} more minutes of fun." |
| stop-fun | starts over 30,000 ms from now | "{by} will stop fun at {time}." |
| stop-fun | otherwise | "{by} has stopped fun until {time}." |
| fun-until | | "{by} says fun can stay open until {time}. That adds no minutes." |
| open-site | | "{by} opened {domain}{path} until {time}." |
| correct | above 0 | "{by} gave you back {n} minutes." |
| correct | below 0 | "{by} moved {n} minutes. Not right? Go and say so." |
| answer to an ask | | "{by} said yes." or "{by} said not this time." plus any note (`link.ts`:140) |

{time} is "16:00", "16:00 tomorrow" or "09:00 on Saturday". News goes to showing pages, covered ones too, at each look until one page has heard it (worker:130, 175-177). An order taken back or over takes its news away (`link.ts`:174).

## 7. The two minutes to finish

`noticeFor`, worker:184-195. Granted only if **every** column is met.

| No other grace running | Page is now shut for | At the last look this page was to stop | Showing or making sound | Time since last look | Clock in doubt | Outcome |
|---|---|---|---|---|---|---|
| yes | no-time-left or fun-closed | at any time, but there was one | yes | any | yes | Until the doubt ends (at most 10 s). No words if 10 s or less remain |
| yes | no-time-left or fun-closed | more than 120 s from now | yes | under 120 s | no | 120 s. "About 2 min until fun closes." |
| yes | no-time-left or fun-closed | 120 s or less from now | yes | any | no | Shut at once |
| yes | no-time-left or fun-closed | more than 120 s from now | yes | 120 s or more | no | Shut at once |
| any | stopped, laptop-closed, ask, closed or fault | any | any | any | any | Shut at once |
| any | any | never (not open before, or worker restarted, or the child has just pressed a button or "Finished") | any | any | any | Shut at once |
| any | any | any | no | any | any | Shut at once |
| no | any | any | any | any | any | Shut at once |

- While it runs: no cover, the deadline is its end, the words are named `notice-<until>` and are always the "fun closes" ones, also when the reason is no-time-left (worker:126). Nothing is charged.
- The notice is sent again at each look with the figure then, under the same name, so the page shows the first only.
- "For school" on trust time after fun hours ends with reason fun-closed, so the words are "until fun closes".
- It stays with one tab at one address. It ends when time is up, when the page is open again, or if the end lies over 120 s ahead (worker:186, 194). A `stop-fun` while it runs shuts the page at once.
- "Last look" times are in memory only (worker:53). The grace itself is saved (`state.ts`:41).

## 8. The end

**The page's own clock reaches zero** (main:68-75):

| Worker's answer within 4 s | Outcome |
|---|---|
| Still open, with more time | Carries on with the new deadline |
| Shut | The cover it sends |
| None | The cover it was given with the deadline (no buttons) |

A homework page has no clock of its own: it is covered when the worker next looks, which is set for the closing time (worker:199-202).

**Covered or left** (main:53-61). "Game" means the parents listed the site as just-play and never opened it as homework (deliver:33).

| Typed words still in a box, or the child was in a frame, ticked or picked something | Page was already open | Game | Outcome |
|---|---|---|---|
| yes | any | any | Covered; page stays underneath |
| no | yes | no | Covered; page stays underneath |
| no | yes | yes | Sent to "not open" page |
| no | no | any | Sent to "not open" page |

With a cover: the tab is muted (deliver:56, 79-87), video and audio paused, floating video closed, full screen left, the page made deaf to keys and taps (curtain:19-24, 97-103). A new visit to a shut address is redirected to `not-open.html` by Chrome's own list (`network.ts`:36-82).

**Words on the cover** (`cover-words.ts`:7-15). Every cover also says "This page is still here underneath, just as you left it." and gives Childline.

| Reason | Title | Body | Ask button |
|---|---|---|---|
| no-time-left | "Today's fun time is used up" | "Homework still works, and never uses fun time." | 15 more minutes |
| fun-closed | "Fun is closed now" | "Homework still works." | 15 more minutes |
| stopped | "A grown-up has stopped fun for now" | "Homework still works. If you are not sure why, go and ask." | none |
| laptop-closed | "The laptop is closed for the night" | "What you were doing is kept here." | none |
| ask | "This site needs a yes first" | "Nobody has said no. It is not on the list yet." | this site |
| closed | "This site is closed" | "If you need it for school, or it looks like a mistake, you can ask." | this site |
| fault | "Leftajar has gone wrong" | "It is not your fault. Homework still works. Please tell a grown-up, and try turning the laptop off and on." | none |

- A button ("For school", "Just finding out") is on the cover only if pressing it would open the page (decide:28). The cover the page holds in advance has none (deliver:35).
- Typed words are repeated in a read-only box.
- A "fault" cover is ignored by a page still inside its time (main:44).

**The "not open" page** (our-page:49-84) adds "It opens at {time}." (searched up to 14 days; not for ask or closed sites; outlook:26-42, `view.ts`:20) and "Fun left today: X. Free time for finding out: Y."

## 9. The strip in the corner

deliver:15-22, 39; corner:40-63.

| Page | Showing | Full screen | Shut | Strip |
|---|---|---|---|---|
| school, neutral, ask, closed, help, Chrome's | any | any | any | none |
| either, play, just-play | no | any | any | none |
| either, play, just-play | yes | yes | no | none |
| either, play, just-play | yes | any | yes | none |
| either, play, just-play | yes | no | no | yes |

Its figure: "N of fun left" when spending fun, "N free left" when spending trust, else "Free". N is the minutes left in the pot, rounded up. It takes no account of closing time or a coming stop.

## 10. The child's own page of time

`parent/src/fun.ts`:41-66, `cards.ts`:10-27. Minutes here round **down** ("under 1 min" below 60 s), unlike sections 6 and 9 (`say.ts`:9-12). Shown only if rules exist. It asks about an unlisted site as if it were just-play.

| # | Fun allowed today | A game would be shut for | Stop live now | Before opening | Big figure and line |
|---|---|---|---|---|---|
| 1 | 0, and not stopped | any | any | any | "None of fun today": "No fun time is allowed today" |
| 2 | any | nothing (open) | any | any | "N of fun left": "Fun shuts at T", or "Stops at T, by X"; plus "Only N of it fits" if under fun left less 59 s |
| 3 | any | no-time-left | any | any | "0 min of fun left": "All used" |
| 4 | any | other | yes | any | "Stopped until T, by X": "N of fun kept" ("the end of today" if 04:00) |
| 5 | any | other | no | yes | "N of fun today": "Fun opens at T" |
| 6 | any | other | no | no | "Shut for fun today": "It shut at T" |

The page also lists parents' orders and asks. Its standing promise: "When your fun time is gone, or it is late, fun pages shut. You are told before. Help pages never shut." (`parent/src/words.ts`:33).

## 11. What a parent can do to the end

| Press | Values offered | Limits in the server | Effect |
|---|---|---|---|
| Stop fun | In 5 min (preset), 10 min, now; for 30 min, 1 h (preset), 2 h, rest of today | start 0 to 60 min ahead (`contract/src/routes.ts`:20); never past 04:00 | stop-fun from, to (`parent/src/sheets/stop.ts`:9-16, `server/src/control/orders.ts`:40-45) |
| Give minutes | | 1 to 240 (`contract/src/routes.ts`:18) | adds to that day's fun (`server/src/control/orders.ts`:39) |
| Fun until | | a moment ahead, not past 04:00 (`server/src/control/orders.ts`:46-48) | open hours, no minutes |
| Open a site | | a moment ahead (`server/src/control/orders.ts`:49-51) | changes its kind until then (case:37-42) |
| Take it back | | not a correction (`server/src/control/orders.ts`:64-75) | the order is left out next time |

Child's ask: 15 minutes, one time question waiting at once, five questions of all kinds (`worker`:275, `my-time.ts`:23-31).

## 12. Cases with no warning, or less than 10 and 3

Each follows from the rows above.

| Case | What happens | From |
|---|---|---|
| "Stop now" | No warning, no two minutes. News only | 7, 6 |
| Stop taken back and pressed again the same day | A point already said for "stopped" is not said again | 4 |
| Stop in 5 | News, then at once "About 5 min until fun closes." (the 10 point, said with the true figure), then at 3 | 4, 5 |
| Stop in 5 first heard after its start | Shut at once | 7 |
| Under 3 minutes left when a page opens, nothing yet told for that reason | Worker says the true figure once, rounded up; the page's own diary is empty | 4, 5 |
| Another laptop or changed rules end fun with over 2 minutes expected | Two minutes and one notice | 7 |
| Same with 2 minutes or less expected | Shut at once | 7 |
| Changed rules close the laptop or the site | Shut at once | 7 |
| Page in the background and silent | The worker says nothing to it. It still has its deadline and diary, and its own 500 ms check has no test for being hidden (deliver:25-38, main:70). A note it says while hidden counts as said (corner:22-24), so the worker's message of the same name would not show there later. How Chrome slows timers in hidden tabs was not checked | 4, 5 |
| Homework with no closing time set | Nothing about fun on its own; it hears a fun warning only beside a fun page | 4 |
| Help page | Nothing ever | 4 |
| Worker dead | The page's diary still warns and covers. Homework is not told | 5, 8 |
| No rules ever received | Nothing | 2 |

**Clock changes** (clock:18-24, worker:92-97): put back, time at home carries on unchanged. Put forward by over 60 s, or sleep: believed until home answers, asked at once; a grace may stand for up to 10 s meanwhile.

## 13. Fingerprints (first 12 of SHA-256)

| File | Hash |
|---|---|
| `rules/src/case.ts` | 77501e572d34 |
| `rules/src/clock.ts` | ac3b025cbae4 |
| `rules/src/decide.ts` | 6aa08b3da7c8 |
| `rules/src/minutes.ts` | c2fad1a5fb3d |
| `rules/src/outlook.ts` | b678c96608ef |
| `rules/src/warn.ts` | 46f8443f4a2e |
| `extension/src/enforce/worker.ts` | bc0bd60fde08 |
| `extension/src/enforce/deliver.ts` | 573906d7c32d |
| `extension/src/enforce/words.ts` | 000c3eb0e8ed |
| `extension/src/enforce/cover-words.ts` | 56b5b26dbea0 |
| `extension/src/enforce/judge.ts` | 2ae75a1adda0 |
| `extension/src/enforce/look.ts` | 4fdd2fef1602 |
| `extension/src/enforce/view.ts` | 0fcdd291382f |
| `extension/src/enforce/state.ts` | cf184272e522 |
| `extension/src/enforce/network.ts` | aa459200a33a |
| `extension/src/enforce/link.ts` | 2bfdbbdd23b7 |
| `extension/src/enforce/my-time.ts` | 6fa7fceec2f9 |
| `extension/src/enforce/address.ts` | 293bca8d7922 |
| `extension/src/enforce/our-page.ts` | 9f0dd8bb6138 |
| `extension/src/enforce/page/corner.ts` | 8ef8c7b42839 |
| `extension/src/enforce/page/curtain.ts` | bbd421d88f46 |
| `extension/src/enforce/page/main.ts` | 932d1fd9f0ee |
| `extension/src/enforce/page/typed.ts` | 4b97b105d0c3 |
| `contract/src/rules.ts` | 235682afe9fc |
| `contract/src/pot.ts` | 1a325c104bc2 |
| `contract/src/times.ts` | bc15442c92d8 |
| `contract/src/orders.ts` | ef69e9742332 |
| `server/src/control/orders.ts` | 4b9223533d62 |
| `parent/src/words.ts` | 61eebf418d98 |
| `parent/src/say.ts` | 662558c88bc3 |
| `parent/src/fun.ts` | e09f7aeaa658 |
| `parent/src/cards.ts` | 524ab39f5bae |
| `parent/src/saving.ts` | b0dc047fe811 |
| `parent/src/sheets/stop.ts` | 15524a90abc7 |
