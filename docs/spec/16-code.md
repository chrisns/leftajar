# What counts as use: what the code does

23 December 2026. `git status` showed no change in `leftajar/` or `leftajar-next/trial/`. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/` (0.3).
- "T look:22" is `extension/src/enforce/look.ts` line 22. Short names are in section 10.
- Tables are tried from the top and the first row that fits wins, unless they say otherwise.
- **PROVEN** by reading the source, unless a row says otherwise. What Chrome itself means by "idle", "locked", "audible" or "hidden" is not decided by this code, and here each is "as Chrome reports it".
- Not repeated here: gap names, sleep and restarts (`3-code.md`), which pages may be pictured (`2-code.md`), clocks and days (`13-code.md`), pot sizes, buttons and adding up (`15-code.md`).

**The code asks two different questions.** Pictures ask "is the laptop in use?" (section 2). The fun clock (T only) asks "is this tab in use?" (section 4). They share the 2 minute idle limit and not the rest (section 5).

## 1. Numbers

| What | Value | Where |
|---|---|---|
| Untouched for this long is "idle", pictures | 120 s | L minute:12, T minute:12 |
| Same, fun clock | 120 s | T look:18 |
| Same, holding a check-in open | 120 s | T ew:233 |
| Same, holding back an update restart | 60 s | L update:41, T update:42 |
| A window counts as showing | more than 1% of its on-screen area uncovered | L and T windows:39 |
| A video counts as playing | `readyState` above 2 | L page:64, T page:58, T look:104 |
| A game controller counts | last change under 120,000 ms ago | T look:112 |
| Patience looking inside a page, pictures | 4,000 ms | L page:29-30, T page:24-25 |
| Patience looking inside a page, fun clock | 2,000 ms | T look:19, 62 |
| Pictures: minute timer | 1 min | L lw:78, T worker:84 |
| Fun clock: regular look | 0.5 min | T ew:205 |
| Most time given to one gap between looks | 60 s | T minutes:8, 18 |
| Most seconds in one minute | 60 | T pot:19, minutes:24, 86-87 |
| Least that is sent | 1 whole second, rounded down | T minutes:36-37 |
| Claim ends, page not used | after more than 10 min | T claims:8, 47 |
| Claim ends, other fun used meanwhile | after more than 15 min of it | T claims:9, 54-55 |

## What a touch is

The code has no key, pointer or touch listener that feeds "in use". (The listeners in `enforce/page/curtain.ts` swallow input on a covered page, and do not report use.) A touch is only:

- Chrome's idle state not being `idle` or `locked`, asked with a limit of 120 s; and
- on the fun clock only, a game controller's own timestamp, read on a looked-into, `showing` tab.

What Chrome counts as input for the idle state is not decided here.

## 2. Pictures: is the laptop in use? (L and T alike)

`takeMinute`, L minute:32-44, T minute:27-39. Asked once, at the start of each minute's work.

### 2.1 Which windows are "showing"

All of these must hold. Only the active tab of each window is looked at.

| # | Condition | Where |
|---|---|---|
| 1 | Window type is normal, popup, app, panel or devtools | L minute:149, T minute:137 |
| 2 | It has an active tab, is not minimised, and has an id, left, top, and a width and height above 0 | L minute:151-153, T minute:139-141 |
| 3 | The top frame of that tab does not say it is hidden. If the page could not be looked into, it is taken as not hidden | L minute:40, page:33; T minute:35, page:28 |
| 4 | More than 1% of the part on a screen is left after taking away every window in front. In front means: always-on-top first, then focused, then most recently focused. If Chrome gives no screens, the whole window counts as on screen | windows:32-41; L minute:160, T minute:148 |

### 2.2 The answer

| Idle state (120 s) | A showing window's active tab is playing | Any tab in the whole browser is audible | In use? | Outcome |
|---|---|---|---|---|
| locked | either | either | no | gap `not-in-use` (L minute:35, T minute:30). Nothing else is looked at |
| active | either | either | yes | pictures go on |
| idle | yes | either | yes | pictures go on |
| idle | no | yes | yes | pictures go on |
| idle | no | no | no | gap `not-in-use` (L minute:44, T minute:39) |

- "Any tab is audible" is `chrome.tabs.query({ audible: true })`: background tabs, minimised windows and help pages included. No controller is asked about.
- "In use" does not mean a picture. After "yes": at least one picture gives a minute; else L gives `asleep` if over 60 s passed; else `failed` if a capture failed; else `other-app` if no Chrome window is focused, else `not-pictured` (L minute:61-64, T minute:53-55).
- Looking runs a script in every frame of every candidate tab, help pages included (T page:24-25). The answer for a help page is still "do not picture" (`2-code.md`).
- No minute is started at all if the laptop has not joined, or the last one began under 30 s ago (L lw:133, T worker:142).

## 3. What "playing" means, per frame

A tab is playing if any frame says so. Videos inside open and closed shadow roots count.

A `<video>` element:

| Paused | Ended | `readyState` | Muted | Loops | Playing? |
|---|---|---|---|---|---|
| yes | any | any | any | any | no |
| no | yes | any | any | any | no |
| no | no | 2 or less | any | any | no |
| no | no | 3 or 4 | yes | yes | no |
| no | no | 3 or 4 | yes | no | **yes** |
| no | no | 3 or 4 | no | any | **yes** |

Other things:

| Thing | Pictures (L page:51-71, T page:45-65) | Fun clock (T look:99-116) |
|---|---|---|
| Picture-in-picture video (`document.pictureInPictureElement`) | counts as playing, paused or not | `floating`, paused or not |
| Document picture-in-picture window | not asked about | `floating` |
| Game controller changed in the last 120 s | not asked about | `touched`. A page that forbids the question counts as not touched |
| `<audio>`, Web Audio, sound of any kind | only through the tab's `audible` flag | only through the tab's `audible` flag |
| Canvas animation or other movement | not counted | not counted |

## 4. Fun clock: is this tab in use? (T only)

### 4.1 The answer, every combination

`isUsed`, T look:22.

| Idle state (120 s) | Tab `showing` | Tab `busy` | In use? |
|---|---|---|---|
| locked | either | either | no |
| active | yes | either | yes |
| active | no | yes | yes |
| active | no | no | no |
| idle | either | yes | yes |
| idle | either | no | no |

### 4.2 Which tabs are looked into

| # | The tab | Looked into? | Where |
|---|---|---|---|
| 1 | No id or no address | not listed at all | T look:51 |
| 2 | Discarded or frozen | no | T look:54, 61 |
| 3 | Its judged address is a help site | no | T look:61 |
| 4 | Address is not web, not `about:blank`, and not a saved web page or another extension's page | no | T look:61, ea:50-53 |
| 5 | In front in its window, or audible, or its page has a deadline, or a second there would be counted | yes | T look:61 |
| 6 | Anything else | no | |

"In front" is the active tab, or the other half of the active tab's split view (T look:53). A tab not looked into, or not answering in 2 s, is taken as not hidden, not playing, not floating and not touched. It can still be `showing`, so a discarded tab in front, or a page that cannot be looked into, counts while the idle state is `active`.

### 4.3 How `showing` and `busy` are made

| Name | True when | Where |
|---|---|---|
| `showing` | in front, and not hidden, and its window passes 2.1 row 4. The window must not be minimised and must have at least one tab in front and not hidden. **No screens are passed, so being off screen is not noticed** | T look:35-45 |
| `busy` | audible (muted or not, as Chrome reports it), or floating in any frame | T look:67 |
| `busy` also | `showing`, and playing or touched in any frame | T look:44 |

A silent video or a controller therefore counts only on a showing tab. Sound and floating count wherever the tab is, minimised windows included.

## 5. Where the two answers differ

| Case | Pictures | Fun clock |
|---|---|---|
| Controller only, keyboard and mouse idle | not in use | that showing tab is in use |
| Silent document picture-in-picture, idle | not in use | in use |
| Silent picture-in-picture from a background tab or minimised window, idle | not in use (not looked at) | in use, if the tab is looked into (4.2 row 5) |
| Silent video in the other half of a split view, idle | not in use (only the active tab is asked) | in use |
| Silent video in a window wholly off every screen, idle | not in use | in use |
| Audible help page, idle | in use, and pictures of other windows go on | the help tab is "in use" but nothing is counted for it (6.1) |
| Silent video on a showing help page, idle | in use | not looked into, so not in use |
| Page slower than 2 s and under 4 s to answer, silent video, idle | in use | not in use at that look |
| Active, nothing showing (for example an Android app in front of minimised windows) | in use; gap `other-app` or `not-pictured` if nothing is pictured | no tab is in use unless one is audible or floating |

## 6. What a used tab costs (T only)

### 6.1 Does a second on this tab count?

| # | Page | `uses` | Where |
|---|---|---|---|
| 1 | Chrome's own, our own, a local file (other than those judged as a saved game) | nothing | T judge:52 |
| 2 | Help site | nothing | T judge:53 |
| 3 | No rules on the laptop yet | nothing | T judge:54 |
| 4 | Rules held but unreadable | nothing (the page is left open if homework by the lists, else shut) | T judge:56-63 |
| 5 | Shut | nothing | T decide:36 |
| 6 | A `neutral` site | nothing | T decide:36 |
| 7 | `mayPicture` says no by address alone (frames are not considered) | nothing | T decide:36 |
| 8 | Time there takes from nothing | `school` (recorded, never costs) | T decide:37 |
| 9 | Otherwise | `fun` or `trust` (`15-code.md`) | T decide:37 |

A blank tab somebody filled, a discarded tab's address and a page made elsewhere are first turned into the address they are judged as (T look:55-57).

### 6.2 Several tabs in use at once

| Among tabs that are in use and not shut | What the next stretch of time is given to |
|---|---|
| any is `fun` | `fun` |
| else any is `trust` | `trust` |
| else any is `school` | `school` |
| else | nothing |

(T ew:149-151.) Focus does not matter. A second is given to one kind only. The time carries the id of the claim that covers the chosen tab's address, if any: a general claim covers any web address, so homework and `just-play` time can carry it too (T judge:32-35, ew:151).

### 6.3 From looks to seconds

| Step | Rule | Where |
|---|---|---|
| When is a look? | Every 30 s; at a page's next deadline; when a tab is activated, closed, or changes address, sound or loading; when focus moves; on navigation; when Chrome reports that the idle state changed (the code sets no interval for that report, so its timing is Chrome's); when a page or our own page sends a message | T ew:198-206, 298-333 |
| Who gets the time since the last look? | **What was in use at the last look**, not now. So time after a touch limit or a stop is still given until the next look | T ew:99-100 |
| Longest stretch given | 60 s, however long since the last look (a shut lid, or a closed browser, costs a minute at most: what was in use before is given up to 60 s at the next look) | T minutes:18 |
| Split | By clock minute; each minute and kind holds at most 60 s | T minutes:19-26 |
| Sent | Only when the minute is over, whole seconds, rounded down; under 1 s is dropped | T minutes:31-38 |
| Total for a day | Per minute: fun = the smaller of 60 and all fun seconds; trust = the smaller of what is left of 60 and all trust seconds; school adds nothing. Over all laptops on the server | T minutes:71-88, used:17-31 |

Because kinds are added separately, one minute can hold both `fun` and `trust`; the total charged is still at most 60 s.

## 7. Use also keeps a button press alive (T only)

A page's claim is "used" when its tab is in use, not shut, and the site is `either` or `play` (T ew:153). Checked at each look, only when there are rules (T ew:152-155). For each unfinished claim, first row wins (T claims:43-56):

| # | Since | Outcome |
|---|---|---|
| 1 | It began on another day of play (day turns at 04:00) | finished, at the earlier of now and when last used |
| 2 | Not used for more than 10 min | finished, at when last used |
| 3 | Used now | stays; the 15 minute count goes back to 0 |
| 4 | Not used now, and time is going to `fun` | the count grows by this stretch (at most 60 s); above 15 min it is finished, at when last used |
| 5 | Not used now, anything else | stays; the count does not move |

With a clock that nobody changes, row 2 always fires before row 4 can: the count is made of time since the page was last used, so it cannot pass 15 minutes while that time is still 10 minutes or less. The 15 minute limit is in the code and is not reached (arithmetic on T claims:47-55; in the run below the claim ended by row 2).

## 8. Other places that ask "is it in use?"

| Question | Rule | Outcome | Where |
|---|---|---|---|
| Hold a check-in open? | idle state is `active` (120 s), or any tab was `busy` at the last look. A locked laptop with a busy tab counts | yes: held 25 s. No: 0 s | T ew:233-234 |
| Restart into an update? (L and T) | waited under 1 hour and `active` within 60 s | not yet | L update:41, T update:42 |
| Restart into an update? (T also) | waited under 24 hours, and either a tab in use has a deadline, or some tab holds typed words or does not answer in 2 s | not yet. If the question itself fails or takes over 10 s: go ahead only after 1 hour | T update:44, ew:337-345 |
| Give a page 2 minutes to finish? | the tab is `showing` or `busy` (lock not considered), among other conditions | see `15-code.md` | T ew:188 |
| Server's `inUse` on a day page | the laptop is not removed and the date is today. **It says nothing about use**: it only keeps the laptop listed on today's page when it has no minutes and no gaps | | L and T day-view:25, 29 |

Which picture was the window in use: `front` is the focused showing window (L minute:47, T minute:42). If none is focused, no picture is marked, and T's suggestions count that minute for nothing (T find/src/suggest.ts:36). The parent page words the `not-in-use` gap "Not in use: the laptop was shut, locked or left alone" (L and T words:11).

## When the code cannot tell

| What fails | Pictures | Fun clock |
|---|---|---|
| Asking Chrome for the idle state, the windows or the tabs throws | the minute becomes a `failed` gap, not `not-in-use` (T worker:175-180; L lw:164-176, `no-room` if the error says quota) | the look stops before counting. What was in use at the last good look stays, and each later look, failed or not, gives it the time, up to 60 s each (T ew:99-100, 113-118) |
| Asking for the screens throws or takes over 1.5 s | no screens: every window counts as on screen | does not ask |
| A page cannot be looked into, or is too slow | not hidden, not playing. Idle with no audible tab gives `not-in-use` | not hidden, not playing, floating or touched. A showing tab still counts while `active`, and an audible one still counts |

## 9. L and T

- L has no fun clock, claims or counting: only sections 2 and 3 (pictures column) and the update row in section 8.
- Section 2 is the same in both. What follows the answer differs: L has, and T lacks, an `asleep` outcome, a second look when a page changes, and leaving our own server's pages unpictured. None of these changes "in use".

## 10. Short names, and what was run

| Short | File under `extension/src/` unless said |
|---|---|
| minute, page, windows, update | `minute.ts`, `page.ts`, `windows.ts`, `update.ts` |
| worker (T), lw (L) | `worker.ts` |
| look, ew, judge, claims | `enforce/look.ts`, `enforce/worker.ts`, `enforce/judge.ts`, `enforce/claims.ts` |
| ea | `enforce/address.ts` |
| words | `parent/src/words.ts` |
| minutes, decide | `rules/src/minutes.ts`, `rules/src/decide.ts` |
| pot | `contract/src/pot.ts` |
| used, day-view | `server/src/control/used.ts`, `server/src/day-view.ts` |

**Run**, on a copy of T: a scratch probe (not kept), 23 cases, fake Chrome and the real rules engine, **fun clock only**. All 23 ran without error (they print values and assert nothing). Each case lasted 10 minutes unless said.

| Case | Seconds counted |
|---|---|
| Game in a window that is not focused; game off every screen; game tab discarded; game that cannot be looked into (idle state `active`) | 600 `fun` |
| Minimised window, audible | 600 `fun` |
| Minimised window, silent video or controller | nothing |
| Cannot be looked into, idle, video playing | nothing |
| `data:` page; locked with a floating video | nothing |
| Homework window over a game, leaving 1.5% of the game showing | 600 `fun` |
| Same, leaving 1% showing | 600 `school` |
| Audible help tab behind homework | 600 `school` |
| 10 minutes awake with no look | 60 `fun` |
| Goes idle 1 s after a look, 5 minutes pass (the fake Chrome sends no idle event, so the next regular look finds it) | 30 `fun` |
| Shut in use, no fun left | nothing |
| 60 s of fun left, game in use for 5 minutes | 60 `fun` |
| General claim, then a YouTube video page (`play`) for 20 minutes | claim still running |
| General claim, then a `just-play` page | claim finished after 10 minutes, dated when last used |

Sections 2 and 3 were **not** run. The other rows are from reading.
