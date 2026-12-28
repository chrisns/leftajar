# Two laptops at once: what the code does

Read on 23 December 2026. `leftajar/` and `leftajar-next/trial/` had no uncommitted change. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. Line numbers are T's unless marked L.
- "laps:45" is `server/src/laptops.ts` line 45. All short names are in section 14.
- "Two laptops" means two joined laptops of one child, called A and B.
- "(run)" means run on a copy of T (section 13). PROVEN means read in our source: every row is PROVEN as to the code. Nothing was tried in a real Chrome.

## 1. L and T

| Subject | L | T |
|---|---|---|
| Pictures, gaps, joining, parent's day | Yes | Yes |
| Shared time, orders, asks, claims, answers (sections 6 to 11) | None | All |
| Pictures a day, per laptop | 2,880 minutes (L mins:7) | 4,500 minutes (mins:7) |
| Minute dated over 10 minutes ahead | 'conflict', laptop keeps it and tries later (L mins:20, L send:91-92) | Kept at the time it arrived (mins:20-21) |
| Wrong pairing codes | Not counted (L laps:28-35) | 30 in 10 minutes for everybody (laps:29-31, secrets:41-49) |
| A past day on which only a joined, silent laptop existed | Listed (L dview:81) | Listed only if it has a minute, gap or search (dview:80-82) |
| Same child, new laptop id on rejoin | Waiting minutes are moved to the new id (L xworker:211) | No such step; other ids' waiting items are dropped (xworker:218) |

L and T are separate trees: "T" rows do not apply to a laptop or server running L.

## 2. Joining

No limit was found on the number of laptops per child. One code per child at a time, a new one replaces it, it lasts 10 minutes and works once (laps:7, laps:21, laps:41). A laptop is told apart by `installId`, made once and kept in its own extension storage (xstate:13). The server's rows are unique on (install id, child) (db:17).

| Install id already on the server | Code is for | Outcome | Line |
|---|---|---|---|
| No | Child X | New row, new id, new token. Other laptops of X are not touched | laps:48-50 |
| Yes, for X, live | X | Same row and id. New token; the old token stops. Name and version replaced, `paired_at` kept. No second laptop (run) | laps:49 |
| Yes, for X, removed | X | Same row and id, live again | laps:49 |
| Yes, live, for child Y | X | Y's row loses its token and is marked removed. X gets its own row (new, or its old one). Y's days stay under Y | laps:45-46 |

| On the laptop | Outcome | Line |
|---|---|---|
| Already joined and not marked refused | Join refused: "This laptop has already joined." | xworker:208 |
| After a join | Waiting minutes, gaps and words of every id but the new one are deleted | xworker:218, shelfdb:160-165 |
| New id differs, and limits held an id before | Rules, orders, used, notes, unsent minutes, claims, asks, news are dropped. The clock is kept | eworker:215-221, estate:86-90 |
| New id is the same | All kept | eworker:216 |

## 3. A laptop that is removed

Ways: `admin.mjs remove-laptop <id>` on the server (admin:27-31), or joining for another child (laps:45). No call in the server's interface removes a laptop (handlers:13-40, ctl:22-44). No code deletes a laptop's row.

| What | Outcome | Line |
|---|---|---|
| Its token | No call is accepted | laps:56-58 |
| (T) Check-in held open, also with the old token after a same-child rejoin | As below | laps:49, cin:30 |
| (T) Check-in already held open | Answered 'unauthorised', no orders, when it is next let go (parent's change, time up) (run) | cin:30 |
| Picture side, on 'unauthorised' | Marks itself refused. Keeps taking pictures and keeps them | send:30, xworker:107 |
| (T) Limits side, on 'unauthorised' | Counts as away: notes "Talking to home: ..." and goes on with the rules, orders and count it holds | link:40-45 |
| Other laptops of the child | Not touched | admin:28 |
| Its pictures and counted minutes | Stay until their days are up, and still count in the child's time | counted:26-28 |
| Parent's lists | Gone from Laptops. (T) Also from order arrivals and the check-in list | laps:75, ctl:50 |
| Parent's day | Its past minutes still show. No "no word" after the removal | dview:29, dview:57 |

## 4. Pictures and the day

| Input | Outcome | Line |
|---|---|---|
| Both laptops in use in one minute | Each sends its own minute; both are kept. Nothing merges them | db:21-23, mins:70 |
| Same minute id from the same laptop again | Ignored. From the other laptop it is a different minute | mins:22, mins:48 |
| A picture id already used by either laptop | 'bad-request'; that laptop drops the minute and leaves a gap | mins:74, send:89-92 |
| Daily cap | 4,500 minute rows received in 24 hours, counted per laptop | mins:7, mins:28-29 |
| Laptops in one day, order | By `paired_at`, then id | laps:72 |
| Which laptops a day shows | Any with a minute or a gap (silence counts), and every laptop still joined when the day is today | dview:25-29 |
| Silent stretch, "no word" | From the later of day start and joining, to the earliest of day end, now, removal. Shortest shown: 45 s; 150 s for the stretch that runs to now | dview:9, dview:11, dview:55-69 |
| B off all of a past day, after joining | B is shown on that day with one "no word" for the whole of it (run) | dview:57-68 |
| Headings on the day | Laptop names only when the day has more than one laptop | pday:23 |
| Strips at first | 4 for each laptop, "Show N earlier strips" per laptop (one press shows all for the child) | pday:9, pday:21, pday:25 |
| Top card, latest picture | The latest minute over all laptops; on a tie, the later-joined one | page:195-196, strips:88-91 |
| Top card, "Last heard from" | The newest of all laptops. A silent second one does not show here | page:197-199 |
| Top card, "Pictures are not working" | Any laptop | page:204 |
| Laptops section | One block each: last heard, last picture, version, "Still to arrive" if over 1 waiting | page:184-187, page:207-215 |
| Child's own page, home reachable | Both laptops' pictures, the same as a parent's | handlers:23-24, handlers:51 |
| Child's own page, home not reachable | Only this laptop's waiting pictures, under "This laptop" | xday:40 |
| (T) "What was it?" on the child's page | Only under this laptop's strips | childnow:159 |

## 5. Which things are per laptop, which per child

Only the first row's minutes, gaps and pictures exist in L.

| Thing | Belongs to | Line |
|---|---|---|
| Minutes, gaps, pictures; (T) claims, counted minutes | The laptop (kept with its id) | db:20-33, counted:19, sclaims:17 |
| A parent's answer or correction about a stretch | One laptop | cclaims:28-30, answers:64-67 |
| Pot of fun and trust time, rules, orders | The child | pot:35, orders:80, srules:31-34 |
| Ask | Made by one laptop; its answer is sent to all | sasks:29, sasks:80-81 |
| Order answer, check-in, rules refused | Each laptop | orders:88-90, cin:23-25 |
| Flags | Made on one laptop; the unseen list is per child | flags:41, flags:77 |
| Warnings said, pop-ups said, 2-minute notice, muted tabs | Each laptop, in its own storage | estate:36-41 |

## 6. Counting time on two laptops (T)

### 6.1 The server's sum for one clock minute

For each minute: fun = smaller of 60 and all fun seconds; trust = smaller of (60 minus fun) and all trust seconds. School is free (used:17-31). The day runs 04:00 to 04:00 (used:13).

| A in that minute | B in that minute | Fun charged | Trust charged |
|---|---|---|---|
| fun 60 | fun 60 | 60 | 0 |
| fun 30 | fun 30 (same or different half) | 60 (run) | 0 |
| fun 40 | trust 40 | 40 | 20 |
| fun 60 | trust 60 | 60 | 0 |
| fun 60 | school 60 | 60 | 0 |
| trust 60 | trust 60 | 0 | 60 |
| trust 60 | school 60 | 0 | 60 |
| school 60 | school 60 | 0 | 0 |

One laptop sending the same (minute, kind) again keeps the bigger of the two, not the sum (counted:18-19). A minute more than 10 minutes ahead, or past `keptDays`, is not kept (counted:6, counted:17). A parent's "school" answer drops trust seconds only for the laptop it names (used:20).

### 6.2 When one laptop hears of the other

| Step | When | Line |
|---|---|---|
| A notes time | At each look; only finished minutes are sent | minutes:31-34, eworker:101-106 |
| A starts a talk | On a 30 s tick, or 1 s after the last one ends while in use | eworker:205, eworker:240-242 |
| A's check-in while in use | Held up to 25 s (not in use: 0 s) | eworker:233-235 |
| Server is told of A's minutes | It does not wake B | ctl:25 |
| B hears | In its next check-in reply (yesterday and today), or in the reply to its own `sendCounted` | cin:34, link:62-67 |
| First check-in of a laptop since it joined or the server started | Never held | news:29 |

### 6.3 What a laptop thinks is used

| Case | Value | Line |
|---|---|---|
| Base | The server's last figure for today | minutes:98 |
| Plus | This laptop's own notes and unsent minutes, whether or not the base already holds that clock minute from the other laptop | minutes:99-100 |
| Both used the same minute, this one not yet sent | Up to 120 s shown used for it, until the server's reply replaces it with at most 60 | minutes:100, used:27-29 |
| Server out of reach | Each laptop spends from its own last figure; each can use what was left | minutes:96-101 |
| Total over the allowance | "Left" shows 0, never below | pot:42 |

### 6.4 Shut with no warning: the 2 minutes

For when something far away, such as B's minutes or changed rules, shuts A's page. All of these must hold (eworker:183-195):

| Condition | Value |
|---|---|
| Shut for | "no time left" or "fun closed". Not "stopped" |
| No notice running already | One at a time on a laptop |
| At the last look this tab had a stop time | Held in memory only (eworker:53, eworker:131-132) |
| The tab is | Showing or busy |
| That stop time was | Over 2 minutes away, and under 2 minutes have passed since the last look (eworker:42, eworker:191). If the clock is in doubt, neither is asked and the notice lasts what is left of the 10 s of doubt (eworker:44, eworker:189-190) |
| Outcome | Page stays open for 2 minutes |
| Words | "About 2 min until fun closes.", also when the reason is no time left. Said only while over 10 s remain (eworker:126, words:18) |
| How many tabs | One. Other shut tabs are covered at once, and so is the same tab on a new address |
| Counting during it | Nothing is counted for that page: a shut page is left out (eworker:149, decide:35-36) |
| Ends | Time up; page open again (eworker:186). A child's press of a button or "finished" clears the stop times (eworker:257) |

Warnings at the rules' `warnAt` points are worked out on each laptop from its own figure and said on each; points passed together are said once (warn:34-37).

## 7. A parent's press (T)

| Input | Outcome | Line |
|---|---|---|
| "Give 15 minutes" | One order, one shared pot: 15 once, not 15 per laptop | pot:37-39 |
| Any order | Sent to every laptop of the child; held check-ins of all are let go | orders:80, ctl:33, news:25 |
| A answers "done", B has not | Parent sees "done" for A, "waiting" for B (run) | orders:98-106 |
| B never heard and the order has ended | "too late" for B | corders:59-63 |
| B older than 0.2 | "laptop too old" for B | corders:46, corders:62 |
| B joined after the order ended | Not listed | orders:104 |
| B has not confirmed some order, or has older rules | B's check-in is held at most 2 s instead of 25 s | cin:15, cin:27-28 |
| Names beside arrivals | Only with more than one laptop | cards:81 |
| "Not on the laptop yet" | Any laptop waiting on an order not over, or unheard take-back, or older rules | cards:41, cards:47, cards:63 |
| One laptop done, one waiting | The same words as when none has it | cards:41, cards:47 |
| Page asks again every 4 s | While any laptop is waiting, for 2 minutes after a press | control:90-93, control:101 |
| "Counted up to" | From the newest check-in of any laptop that can obey; shown if over 5 minutes old. So a stale second laptop does not show it | cards:38-44 |
| Take-back | "waiting for the laptop" for each laptop that has not checked in since | orders:114-121 |
| New rules | Version is one above the newest saved and the highest any of the child's laptops holds | srules:83-85 |
| One laptop refuses the rules | A line naming it | cards:45 |
| Search switched on | Allowed if any joined laptop is 0.3 or newer | search:20-21 |

## 8. Asking from two laptops (T)

The ask itself is in `20-code.md`. What two laptops change:

| Input | Outcome | Line |
|---|---|---|
| Time ask on A, then on B | Both accepted: the "one waiting" rule is per laptop | mytime:28-29 |
| Parent's list | Both, under the child's name, no laptop name | cards:88-98 |
| Same ask id from B | 'bad-request' (run) | sasks:28 |
| Yes to both | Two "give" orders: the minutes add up | sasks:59 |
| One tap "Give N" within 10 minutes of a give | Opens a sheet saying who gave and when, before giving | control:115-130, cards:57-58 |
| Answer to A's ask | Sent to both; only A shows "X said yes" or "not this time" | sasks:80-81, link:136-140 |
| The minutes or site from a yes | Orders (or, for "always", new rules), so both get them | sasks:59, sasks:62-76 |
| An answer to one ask | B's own ask is still waiting | sasks:38-43 |

## 9. The child's buttons (T)

| Input | Outcome | Line |
|---|---|---|
| "For school" pressed on A | Covers A's pages only. B still asks, and uses fun or trust as if nothing was pressed | judge:30-35 |
| A on trust time, B on fun in the same minute | Fun is charged, trust is not (6.1) | used:27-29 |
| A claim left unused for over 10 minutes, or while over 15 minutes of fun is played elsewhere on A | Ends. Use on B is not seen | eclaims:47, eclaims:53-55 |

## 10. Saying afterwards, and moving minutes (T)

| Input | Outcome | Line |
|---|---|---|
| Parent says school or own interest | For one laptop and one stretch | cclaims:28-30 |
| Give back: the most | Fun minutes that **that laptop** counted in the stretch, less earlier give-backs for the same laptop and overlapping time | cclaims:78-85 |
| 10 minutes used on A and B at once, charged 10 | A give-back of 10 for A and another of 10 for B are both accepted: 20 given (run) | cclaims:81-85 |
| Take: the most | The "called school" time of that laptop; and half a day's fun for the day, over all laptops | cclaims:90-93 |
| Day the parent page sends | Give back: today. Take: tomorrow. Nothing about the other laptop changes it | session:133-134 |
| `whereItLands` (would move a give-back past today when over-spent by over 60 s, such as two laptops apart) | Present and exported; no call to it was found under any `src/` | correct:17, correct:24-33 |
| Parent's preview of freed trust time | Adds trust seconds over laptops, up to 60 a minute, without taking fun off first. So fun 60 on A with trust 60 on B is 60 trust there and 0 on the server | pjudge:27-36, used:27-29 |

## 11. Looking through a day (T)

| Input | Outcome | Line |
|---|---|---|
| Sittings (and so suggestions) | Worked out per laptop | fday:32-43 |
| The same message seen on a page on both laptops | Listed twice, once per laptop | fmsg:38, fmsg:47 |
| "Look at these" rows about messages | One per page per laptop | flook:43-46 |

## 12. Numbers

| Number | What | Line |
|---|---|---|
| 10 minutes | Life of a pairing code | laps:7 |
| 30 in 10 minutes | Pairing tries, everybody together | laps:29, secrets:41 |
| 4,500 / 2,880 | Minute rows a day for each laptop, T / L | mins:7, L mins:7 |
| 45 s / 150 s | Shortest "no word" | dview:9, dview:11 |
| 4 | Strips at first, each laptop | pday:9 |
| 60 s | Most charged for one clock minute | used:27-29 |
| 25 s / 1 s / 30 s | Held check-in / pause before the next talk / tick | eworker:234, eworker:242, eworker:205 |
| 2 s | Held check-in while something is unconfirmed | cin:15 |
| 2 minutes / 10 s | Notice / clock in doubt | eworker:42, eworker:44 |
| 10 / 15 minutes | A claim ends unused / with fun elsewhere | eclaims:8-9 |
| 4 s for 2 minutes | Parent page while a laptop is waiting | control:93, control:101 |
| 5 minutes | "Counted up to" is shown | cards:39 |
| 10 minutes | A give counts as just given | cards:58 |

## 13. What was run

A copy of T in a temporary folder (since deleted), `--maxWorkers=1`: `server/test/control/minutes.test.ts` (8 tests, passed, includes "two laptops at once cost one real minute, and each hears of the other") and a short probe, not kept (2 tests, passed): half minutes on two laptops add to 60; 10 shared minutes given back once per laptop; one laptop "done", the other "waiting"; an ask id reused by the other laptop refused; an answer in the other laptop's reply; a silent laptop on a past day and today; a same-child rejoin keeps the id and stops the old token; a held check-in ends 'unauthorised' after another child joins that laptop and a parent then presses. The extension and the parent page were not run.

## 14. Short names and fingerprints

| Name | File in T | SHA-256, first 12 |
|---|---|---|
| laps | server/src/laptops.ts | 898c0a635d9a |
| mins | server/src/minutes.ts | 878954cebd2d |
| db | server/src/db.ts | eade03a25ed8 |
| admin | server/src/admin.ts | 2b9de2d5d790 |
| secrets | server/src/secrets.ts | ebf4679a4b97 |
| dview | server/src/day-view.ts | f8643b633d1a |
| used | server/src/control/used.ts | 0d06b6105905 |
| counted | server/src/control/counted.ts | 37c8c354cc6f |
| cin | server/src/control/check-in.ts | 7b780b792465 |
| news | server/src/control/news.ts | 790885cdd0f5 |
| ctl | server/src/control/control.ts | f7f52cae3619 |
| orders | server/src/control/orders.ts | 4b9223533d62 |
| sasks | server/src/control/asks.ts | 970ed93069d7 |
| sclaims | server/src/control/claims.ts | 31269109152f |
| answers | server/src/control/answers.ts | 72e725dad471 |
| srules | server/src/control/rules.ts | cd9307641b0a |
| flags | server/src/control/flags.ts | f30dec36dc4b |
| search | server/src/control/search.ts | 783c70fc0680 |
| pot | contract/src/pot.ts | 1a325c104bc2 |
| cclaims | contract/src/claims.ts | aa14f2271717 |
| corders | contract/src/orders.ts | ef69e9742332 |
| minutes | rules/src/minutes.ts | c2fad1a5fb3d |
| warn | rules/src/warn.ts | 46f8443f4a2e |
| correct | rules/src/correct.ts | c1dd23ef863e |
| xworker | extension/src/worker.ts | 4d80f398f256 |
| send | extension/src/send.ts | 35c712df2158 |
| xstate | extension/src/state.ts | ff88155697de |
| shelfdb | extension/src/shelf-database.ts | 5e8238b64033 |
| xday | extension/src/day.ts | 1ab0891e20d7 |
| eworker | extension/src/enforce/worker.ts | bc0bd60fde08 |
| link | extension/src/enforce/link.ts | 2bfdbbdd23b7 |
| estate | extension/src/enforce/state.ts | cf184272e522 |
| judge | extension/src/enforce/judge.ts | 2ae75a1adda0 |
| mytime | extension/src/enforce/my-time.ts | 6fa7fceec2f9 |
| eclaims | extension/src/enforce/claims.ts | 34f599339405 |
| page | parent/src/parent-page.ts | 949d485321ed |
| pday | parent/src/day.ts | 8b2db8ba02c6 |
| strips | parent/src/strips.ts | f5ba8ad4e495 |
| cards | parent/src/cards.ts | 524ab39f5bae |
| control | parent/src/control.ts | be706d50b339 |
| childnow | parent/src/child-now.ts | 0805b814f142 |
| pjudge | parent/src/judge.ts | 4d1c789bc80b |
| fmsg | find/src/messages.ts | 1afc2f1ba3e0 |
| fday | find/src/day.ts | 6aaf38707ebb |
| flook | find/src/look.ts | 1c049f716bab |
| handlers | server/src/handlers.ts | 71f4ce0d9dc9 |
| decide | rules/src/decide.ts | 6aa08b3da7c8 |
| words | extension/src/enforce/words.ts | 000c3eb0e8ed |
| session | parent/src/sheets/session.ts | 186ac14a4da7 |

The L files cited:

| File in L | SHA-256, first 12 |
|---|---|
| server/src/minutes.ts | 96a0da9982f9 |
| server/src/laptops.ts | 9245afe566e2 |
| server/src/day-view.ts | 25e96ccde68b |
| extension/src/send.ts | ba44e5782b25 |
| extension/src/worker.ts | 522074e1302d |
