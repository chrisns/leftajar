# The queue: order, retry, expiry

What the code does today, as decision tables. No opinions. Read on 22 December 2026.

**A** is `leftajar/` (0.1). **B** is `leftajar-next/trial/` (0.1, 0.2 and 0.3 joined). Where one column says "same", the behaviour is the same and only the line differs.

Short paths: `ext/` is `extension/src/`, `enf/` is `extension/src/enforce/`, `srv/` is `server/src/`, `ctl/` is `server/src/control/`, `con/` is `contract/src/`, `par/` is `parent/src/`, `rul/` is `rules/src/`. So `A:ext/send.ts:60` is line 60 of `leftajar/extension/src/send.ts`.

Every table is read top to bottom: the first row that fits wins, unless it says "all that fit". Everything is PROVEN by reading the source, except where a row is marked GUESS or DOCUMENTED. Nothing here was run.

Not covered: why a minute becomes a gap, what a page may be, sign-in and join-code limits, how rules are fetched, and how long saved rules last.

## 1. What waits, and where

| Thing | Kept in | Key | Most kept | Sent by | A | B |
|---|---|---|---|---|---|---|
| Minute (with its pictures) | laptop database, stores `minutes` and `waiting` | minute id | 3,000 pictures or 300,000,000 characters, for each place (section 4) | `sendMinute`, one at a time | `A:ext/shelf-database.ts:11` | `B:ext/shelf-database.ts:8` |
| Gap | laptop database, store `gaps` | gap id | no limit in the code | `sendGaps`, up to 500 | `A:ext/shelf-database.ts:13` | `B:ext/shelf-database.ts:10` |
| Gap on its way to the database, or that it would not take | `chrome.storage.local`, `gapsToShelve` | gap id | newest 200 | goes to the database first, 5 s each: `A:ext/gaps.ts:54` | `A:ext/gaps.ts:46` | does not exist: `B:ext/worker.ts:203` |
| Time that may be sleep or a clock jump | `chrome.storage.local`, `unsure` | none | newest 200 | becomes a gap after a heartbeat reply | does not exist | `B:ext/worker.ts:153` |
| Words of a page | laptop database, store `words` | picture id | 1,000 pages, all places together | `sendPageWords`, up to 8 | does not exist | `B:ext/shelf.ts:42` |
| Counted minute | `enforce.unsent` | minute and kind | no limit in the code | `sendCounted`, up to 500 | does not exist | `B:enf/state.ts:32` |
| Homework button claim | `enforce.claims`, `unsent: true` | claim id | no limit in the code | `sendClaims`, up to 100 | does not exist | `B:enf/link.ts:81` |
| Question to a parent | `enforce.asks`, `unsent: true` | question id | newest 30, sent or not | `ask`, one at a time | does not exist | `B:enf/my-time.ts:31` |
| "Done" or "cannot" for an order | `enforce.toAnswer` | order id | no limit in the code | `checkIn`, first 200 | does not exist | `B:enf/link.ts:114` |
| A parent's order | server table `orders` | order id | no limit in the code | all live ones in every `checkIn` reply | does not exist | `B:ctl/orders.ts:78` |
| A parent's tap | memory of the open page | id made at the tap | the steps of one tap | one step at a time | does not exist | `B:par/sender.ts:17` |

"Place" means the `deviceId` the server gave at joining. It is one laptop with one child (`A:srv/laptops.ts:46`, `B:srv/laptops.ts:48`).

## 2. When sending is tried

### 2.1 One pass a minute

The order inside one alarm. Steps 3 to 6 share one `try`: if one throws, the later ones are skipped until the next minute.

| Step | A | B |
|---|---|---|
| 1. Drop what is too old (section 4.2) | yes, before the picture `A:ext/worker.ts:85` | not here |
| 2. Take this minute's picture | `A:ext/worker.ts:96` | `B:ext/worker.ts:111` |
| 3. Heartbeat, time limit 20 s | `A:ext/worker.ts:103`, `A:ext/send.ts:44` | `B:ext/worker.ts:118`, `B:ext/send.ts:45` |
| 3b. On its reply: put right wrong dates, then drop what is too old | not here | `B:ext/send.ts:53` |
| 4. Ask Chrome for an update if there is one | `A:ext/worker.ts:103` | `B:ext/worker.ts:119` |
| 5. Turn `unsure` time into gaps | not here | `B:ext/worker.ts:120` |
| 6. Send what waits, unless a send is still running | `A:ext/worker.ts:104` | `B:ext/worker.ts:121` |
| 7. Restart into a waiting update, only if nothing is being pictured or sent | `A:ext/worker.ts:125` | `B:ext/worker.ts:135` |

| State | Outcome | A | B |
|---|---|---|---|
| Not joined | No heartbeat, nothing sent | `A:ext/worker.ts:84` | `B:ext/worker.ts:107` |
| Heartbeat throws, for any reason | Nothing is sent this minute | `A:ext/worker.ts:108` | `B:ext/worker.ts:125` |
| Heartbeat says `unauthorised` | `refused` becomes true. Nothing sent this minute. The heartbeat is tried again every minute | `A:ext/send.ts:29` | `B:ext/send.ts:30` |
| Any call succeeds | `refused` becomes false | `A:ext/send.ts:26` | `B:ext/send.ts:27` |
| A send from an earlier minute is still running | This minute sends nothing | `A:ext/worker.ts:104` | `B:ext/worker.ts:121` |
| A send has run for 5 minutes | Counted as over, so the next minute may start another. The old one is not stopped. Noted as "Sending: Took too long" | `A:ext/worker.ts:106`, `A:ext/worker.ts:26` | no such limit: `B:ext/worker.ts:123` |

### 2.2 How soon again

| Question | Answer | A | B |
|---|---|---|---|
| Wait before the next try | The next alarm, 1 minute apart | `A:ext/worker.ts:78` | `B:ext/worker.ts:84` |
| Does the wait grow after failures | No | `A:ext/worker.ts:103` | `B:ext/worker.ts:118` |
| Most tries for one thing | No limit. `tries` only changes the order | `A:ext/shelf.ts:53` | `B:ext/shelf.ts:77` |
| Alarm does not come | A waits for its alarm | `A:ext/worker.ts:232` | A browser event or a 20 s pulse starts the pass once 75 s are quiet (58 s if already doing without alarms), or the clock is over 90 s past or 5 s before the last minute: `B:ext/worker.ts:98` |
| Asleep or browser shut | Nothing runs. What waits stays on the disk | `A:ext/shelf-database.ts:9` | `B:ext/shelf-database.ts:6` |

### 2.3 Time budget of one send

| Limit | Value | Meaning | A | B |
|---|---|---|---|---|
| Start no new minute after | 50 s from the start of the send | Looked at only before each minute, so a call begun at 49.9 s runs on | `A:ext/send.ts:60`, `A:ext/send.ts:68` | `B:ext/send.ts:63`, `B:ext/send.ts:76` |
| Gaps, each call | 20 s | Not under the 50 s check | `A:ext/send.ts:101` | `B:ext/send.ts:133` |
| Minute, each call | 120 s | | `A:ext/send.ts:78` | `B:ext/send.ts:86` |
| Page words, each call | 60 s | Under the same 50 s check as minutes | does not exist | `B:ext/send.ts:114`, `B:ext/send.ts:108` |
| Keep-awake call to Chrome | every 20 s | A stops it 290 s after the send began (50 s and 4 minutes). B goes on until the send ends | `A:ext/send.ts:62` | `B:ext/send.ts:65` |

## 3. Order

### 3.1 Across kinds

| Place | A | B |
|---|---|---|
| First | gaps, one batch of up to 500 `A:ext/send.ts:66` | the same `B:ext/send.ts:67` |
| Second | minutes, one at a time `A:ext/send.ts:68` | the same `B:ext/send.ts:68` |
| Third | nothing | page words `B:ext/send.ts:69` |

If gaps throw, no minute is sent in that pass. In B, if gaps or minutes throw, no words are.

Counted minutes, claims, questions and order answers go by their own line, separate from pictures (section 7).

### 3.2 Within a kind

| Kind | Order | A | B |
|---|---|---|---|
| Minutes | 1. Fewest `tries`. 2. Oldest `at`. 3. Ties: order of the id in the store | `A:ext/shelf.ts:53`, `A:ext/shelf-database.ts:85` | `B:ext/shelf.ts:77`, `B:ext/shelf-database.ts:97` |
| Gaps | By id, not by time. Ids are random, or "lost-" and the minute's id. The rest over 500 wait for the next pass | `A:ext/shelf-database.ts:106` | `B:ext/shelf-database.ts:118` |
| Page words | 1. Fewest `tries`. 2. First saved. Only of minutes no longer waiting | does not exist | `B:ext/shelf.ts:76`, `B:ext/shelf-database.ts:136` |

- That a store keeps its rows in rising key order is DOCUMENTED: Indexed Database API 3.0, working draft of 30 October 2026, https://www.w3.org/TR/IndexedDB-3/ . `getAll` reads in that order unless told otherwise: https://developer.mozilla.org/en-US/docs/Web/API/IDBObjectStore/getAll (read 22 December 2026).
- `tries` starts at 0 and goes up by one at each put-back. Nothing sets it back to 0 (`A:ext/shelf.ts:37`, `A:ext/shelf-database.ts:95`; `B:ext/shelf.ts:50`, `B:ext/shelf-database.ts:107`). So a minute put back once goes after every minute never put back, including ones taken later.
- A gap dated in the future is left out of the batch in A until its time comes (`A:ext/send.ts:66`). The 500 are chosen before that check. B sends them.

## 4. Leaving the laptop's queue without being sent

### 4.1 No room, when a minute is added

Add up from the newest to the oldest, the new one included, for this place only. A minute goes if any of these is true at its turn.

| Test | Limit | A | B |
|---|---|---|---|
| Pictures so far, this one included | more than 3,000 | `A:ext/shelf.ts:50` | `B:ext/shelf.ts:73` |
| Characters so far (full and small pictures), this one included | more than 300,000,000 | `A:ext/shelf.ts:50` | `B:ext/shelf.ts:73` |
| Distance from now, either way | more than 7 days | `A:ext/shelf.ts:42` | not tested here |

Exactly 3,000 or exactly 300,000,000 stays. Once a sum is over, every older minute goes too, as sums only grow. The new minute itself can be the one that goes (`A:ext/shelf-database.ts:76`, `B:ext/shelf-database.ts:68`).

### 4.2 Too old

| | A | B |
|---|---|---|
| When | every minute while joined, online or not `A:ext/worker.ts:85` | only after a heartbeat reply `B:ext/send.ts:53` |
| Whose clock | the laptop's, with the last known correction `A:ext/worker.ts:120` | the same, corrected a moment before by that reply `B:ext/send.ts:50` |
| Limit | the smaller of 7 days and the household's `keptDays`; 7 if not yet known `A:ext/worker.ts:119` | always 7 days `B:ext/shelf.ts:54` |
| Test | more than the limit away, in the past **or the future** `A:ext/shelf.ts:42` | more than 7 days in the past `B:ext/shelf.ts:54` |
| Exactly at the limit | stays | stays |
| Which places | all `A:ext/shelf-database.ts:137` | this one `B:ext/shelf-database.ts:74` |
| Out of reach of home for a month | goes at the limit | stays until home answers |
| Time limit for the job | 5 s, then a note and carry on `A:ext/worker.ts:120` | none |

### 4.3 Dated in the future

| Case | A | B |
|---|---|---|
| Minute, laptop side | Stays as it is. Sent, refused with `conflict`, tried again until its time comes (section 5) | After a heartbeat: moved back by as much as the clock ran ahead, and never later than now `B:ext/shelf.ts:58` |
| Minute more than 7 days ahead (or `keptDays`, if smaller), laptop side | Dropped as too old: `A:ext/shelf.ts:42` | Moved back, as above |
| Gap, laptop side | Held back until its start has come `A:ext/send.ts:66` | Moved back by the same amount, if the clock ran ahead `B:ext/shelf.ts:62` |

### 4.4 What is left behind (all that fit)

| Why it left | Gap left in its place | Page words | Note for a grown-up |
|---|---|---|---|
| No room | `no-room`, id "lost-" and the minute's id, 60 s long `A:ext/shelf.ts:55` `B:ext/shelf.ts:79` | deleted `B:ext/shelf-database.ts:57` | yes `A:ext/worker.ts:162` `B:ext/worker.ts:167` |
| Too old | the same `A:ext/shelf-database.ts:138` `B:ext/shelf-database.ts:85` | deleted | yes `A:ext/worker.ts:121` `B:ext/send.ts:54` |
| This version cannot read it | `failed` `A:ext/send.ts:73` `B:ext/send.ts:81` | deleted | yes |
| Server said `bad-request` | `failed` `A:ext/send.ts:82` `B:ext/send.ts:90` | deleted | yes |
| Joined to another place | none (section 6) | deleted `B:ext/shelf-database.ts:162` | no |

The minute goes and its gap appears in one database step: both or neither (`A:ext/shelf-database.ts:50`, `B:ext/shelf-database.ts:41`).

### 4.5 Things on the laptop that no age removes

| Thing | Leaves only when | A | B |
|---|---|---|---|
| Gap | sent, refused by itself, or joined to another place | `A:ext/send.ts:108` | `B:ext/send.ts:140` |
| Page words | sent, refused, over 1,000 (oldest saved go), its minute was dropped, or joined to another place | does not exist | `B:ext/shelf-database.ts:130` |
| Counted minute | the server answered with new totals, or joined to another place | does not exist | `B:enf/link.ts:66` |

## 5. One minute, one try: what each answer does

### 5.1 What the laptop makes of a reply

| Reply | Read as | A | B |
|---|---|---|---|
| Success with a body of the right shape | success | `A:con/client.ts:23` | `B:con/client.ts:23` |
| Success with a body that is not JSON or has the wrong shape | an error with no code | `A:con/client.ts:23` | `B:con/client.ts:23` |
| Failure with our own error body | that code | `A:con/client.ts:36` | `B:con/client.ts:36` |
| 413 without our body | `bad-request` | `A:con/client.ts:38` | `B:con/client.ts:38` |
| Any other failure without our body, a proxy's 401 included | `internal` | `A:con/client.ts:39` | `B:con/client.ts:39` |
| No connection | `TypeError` | `A:ext/send.ts:86` | `B:ext/send.ts:94` |
| Our time limit ran out | `TimeoutError`, which is not a `TypeError` | `A:ext/worker.ts:110` | `B:ext/worker.ts:127` |

That Chrome gives those two names is DOCUMENTED: https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch (read 22 December 2026) and https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static (changed 1 September 2026).

### 5.2 What happens to the minute and to the pass

"Miss" is a count for this pass. It starts at 0 and a success does not set it back (`A:ext/send.ts:67`, `B:ext/send.ts:75`).

| Answer | The minute | `tries` | The pass | A | B |
|---|---|---|---|---|---|
| Nothing waits for this place | | | ends quietly | `A:ext/send.ts:70` | `B:ext/send.ts:78` |
| It is listed but its pictures are missing from the store | stays listed | same | ends quietly, and the same one is next again | `A:ext/shelf-database.ts:86` | `B:ext/shelf-database.ts:98` |
| Fails this version's own check before sending | dropped, gap `failed` | | goes on | `A:ext/send.ts:72` | `B:ext/send.ts:80` |
| Success | deleted | | goes on | `A:ext/send.ts:79` | `B:ext/send.ts:87` |
| `bad-request` | dropped, gap `failed` | | goes on, no miss | `A:ext/send.ts:81` | `B:ext/send.ts:89` |
| `TypeError` | stays | same | ends at once | `A:ext/send.ts:87` | `B:ext/send.ts:95` |
| `unauthorised` | stays | same | ends at once, `refused` true | `A:ext/send.ts:87` | `B:ext/send.ts:95` |
| `too-many` | stays | same | ends at once | `A:ext/send.ts:87` | `B:ext/send.ts:95` |
| `conflict`, first miss | put back | +1 | goes on | `A:ext/send.ts:88` | `B:ext/send.ts:96` |
| `conflict`, second miss | put back | +1 | A ends quietly. B ends with an error | `A:ext/send.ts:92` | `B:ext/send.ts:98` |
| Anything else, first miss: `internal`, `forbidden`, `not-found`, `TimeoutError`, unreadable success, the laptop's database failing to delete a sent minute | put back | +1 | goes on | `A:ext/send.ts:88` | `B:ext/send.ts:96` |
| Anything else, second miss | put back | +1 | ends with an error | `A:ext/send.ts:92` | `B:ext/send.ts:98` |

In A the second miss alone decides quiet or not: `conflict` then `internal` ends with an error, `internal` then `conflict` ends quietly.

If only one minute waits and it is put back, it is next again at once, so it is tried twice in one pass.

### 5.3 Is the end of a pass noted for a grown-up?

| It ended with | Noted | A | B |
|---|---|---|---|
| `TypeError` or `TimeoutError` | no | `A:ext/worker.ts:110` | `B:ext/worker.ts:127` |
| Anything else thrown | "Sending: ..." | `A:ext/worker.ts:111` | `B:ext/worker.ts:128` |

The newest 20 notes are kept. In A the same words replace the older note (`A:ext/worker.ts:61`). In B they add another (`B:ext/worker.ts:64`).

### 5.4 Gaps

| Answer | Outcome | A | B |
|---|---|---|---|
| None waiting | no call | `A:ext/send.ts:99` | `B:ext/send.ts:131` |
| Success | each is deleted, unless its end changed since it was read: then it stays and is sent again with the later end | `A:ext/shelf-database.ts:110` | `B:ext/shelf-database.ts:122` |
| `bad-request`, more than one gap | all sent again one by one, 20 s each | `A:ext/send.ts:105` | `B:ext/send.ts:137` |
| `bad-request`, one gap | deleted, with a note | `A:ext/send.ts:106` | `B:ext/send.ts:138` |
| Anything else, the laptop's own check of the batch included | all not yet confirmed stay, and the whole pass ends | `A:ext/send.ts:103` | `B:ext/send.ts:135` |

How a gap grows while it waits: the same id gets a later end if the reason is the same, the new piece starts within 45 s of the old end in A (`A:ext/gaps.ts:42`) or 30 s in B (`B:ext/worker.ts:199`), and the whole stays under 6 hours (`A:ext/gaps.ts:43`, `B:ext/worker.ts:200`). Otherwise it is a new gap.

### 5.5 Page words (B only)

Up to 8 pages in one call, and up to 400,000 bytes. A page too big alone loses a fifth of its messages at a time until it fits (`find/src/copy.ts` lines 32 and 39 to 48).

| Answer | Outcome | B |
|---|---|---|
| Success | deleted, goes on | `B:ext/send.ts:115` |
| `bad-request` (or fails the laptop's own check), more than one page | nothing deleted; the rest of this pass goes one page at a time | `B:ext/send.ts:118` |
| `bad-request`, one page | deleted, with a note, goes on | `B:ext/send.ts:119` |
| `not-found` (a server older than 0.2) | deleted, no note, goes on | `B:ext/send.ts:121` |
| `internal`, first in this pass | put behind the others, goes on | `B:ext/send.ts:123` |
| `internal`, second in this pass | put behind the others, pass ends with an error | `B:ext/send.ts:125` |
| Anything else | stays as it was, pass ends at once | `B:ext/send.ts:122` |

## 6. Joining again: what happens to the queue

"Same place" is the same `deviceId`. "Same child" is the same `childId`, and is false if either side did not say (`A:ext/worker.ts:209`).

| Case | Minutes and gaps waiting | A | B |
|---|---|---|---|
| Joined, and the server still knows it | joining is refused, nothing changes | `A:ext/worker.ts:185` | `B:ext/worker.ts:208` |
| Same place | kept and sent | `A:ext/worker.ts:212` | `B:ext/worker.ts:218` |
| New place, same child | A moves them to the new place and sends them | `A:ext/worker.ts:211` | B deletes them: `B:ext/worker.ts:218` |
| New place, other child or not known | deleted, no gap left | `A:ext/worker.ts:212` | `B:ext/worker.ts:218` |
| The database fails or takes over 10 s | A joins anyway, with a note. What is left there stays, and is never sent as the new place's | `A:ext/worker.ts:213` | If the database fails, B stops joining, though the code is used up. No time limit: `B:ext/worker.ts:218` |

At a new place A also empties `gapsToShelve` and the growing gap (`A:ext/worker.ts:205`). B empties `unsure` and the growing gap (`B:ext/worker.ts:225`), and everything in section 7 (`B:enf/state.ts:86`).

## 7. The second line: counts, claims, questions and orders (B only)

### 7.1 When it talks

| Event or result | Outcome | B |
|---|---|---|
| The worker starts | start a talk | `B:enf/worker.ts:330` |
| Alarm every 30 s, or at the next change of rules | start a talk, unless one is running or an old server was met in the last 10 minutes | `B:enf/worker.ts:321`, `B:enf/worker.ts:227` |
| A page says it is in use | start one if 25 s have passed since the last began, and 10 s since home was last found away | `B:enf/worker.ts:247` |
| Laptop active in the last 120 s, or a page is playing | home may hold the check-in 25 s, otherwise 0 s | `B:enf/worker.ts:233` |
| Talk ended well, and it had asked for a hold | next talk 1 s later | `B:enf/worker.ts:242` |
| Talk ended well, no hold | next alarm | `B:enf/worker.ts:240` |
| `not-found` from any call | counted as an old server: quiet for 10 minutes, everything kept | `B:enf/link.ts:43`, `B:enf/worker.ts:237` |
| Any other error | counted as away: next alarm. A `TypeError` leaves no note, others do | `B:enf/link.ts:44` |

### 7.2 Order inside one talk

One call at a time. An error at any step ends the talk (`B:enf/link.ts:40`).

| Step | Call | Time limit | B |
|---|---|---|---|
| 1. Only if home has not told the time since this worker started, since the clock last jumped, or since a talk failed | `checkIn`, no hold | 20 s | `B:enf/link.ts:34` |
| 2 | `sendCounted`, first 500, again until none are left | 20 s each | `B:enf/link.ts:60` |
| 3 | `sendClaims`, first 100, one batch | 20 s | `B:enf/link.ts:81` |
| 4 | `ask`, each unsent question in turn | 20 s each | `B:enf/link.ts:103` |
| 5 | `checkIn`, held 0 or 25 s. Carries up to 200 order answers | the hold and 20 s | `B:enf/link.ts:116` |

A question or a claim from the child's own page also goes at once, outside this order (`B:enf/worker.ts:266`, `B:enf/worker.ts:307`).

### 7.3 What each answer does

| List | Success | `bad-request` | Anything else | B |
|---|---|---|---|---|
| Counted minutes | dropped in the same save as the new totals | kept, talk ends. Tried again first thing next talk, after the check-in of step 1 | kept, talk ends | `B:enf/link.ts:64` |
| Claims, more than one | marked sent, if unchanged since | sent one by one. The bad ones are noted and all are marked sent | stay unsent, talk ends | `B:enf/link.ts:85` |
| Claims, one | marked sent, if unchanged since | noted and marked sent | stays unsent, talk ends | `B:enf/link.ts:93` |
| Question | marked sent | marked sent, no note. `conflict` does the same | stays unsent, talk ends | `B:enf/link.ts:105` |
| Order answers | dropped | kept, talk ends | kept, talk ends | `B:enf/link.ts:132` |

- "Noted" in this section is one line, `trouble`. The next good check-in wipes it (`B:enf/link.ts:131`).
- What the laptop's own check refuses counts as `bad-request` for claims and questions. A question then also leaves a note (`B:enf/link.ts:54`, `B:enf/link.ts:106`).
- If the laptop became another child's while a call was out, the answer changes nothing here (`B:enf/link.ts:56`).

### 7.4 Expiry on the laptop

| Thing | Rule | B |
|---|---|---|
| Counted minute not yet over | not sent. Kept as a note | `B:rul/minutes.ts:32` |
| Counted minute under 1 s | let go | `B:rul/minutes.ts:37` |
| Counted minute or note dated after now, once home has said the time | moved to the last free minutes before now | `B:rul/minutes.ts:44` |
| Claim: no use of its page for over 10 minutes | ended at its last use | `B:enf/claims.ts:47` |
| Claim: over 15 minutes of play meanwhile | ended at its last use | `B:enf/claims.ts:55` |
| Claim: the day of play turned (04:00) | ended at its last use | `B:enf/claims.ts:45` |
| Claim still running and in use | sent again once its end has moved 1 minute | `B:enf/claims.ts:52` |
| Claim ended and sent | forgotten 24 hours after its end | `B:enf/claims.ts:58` |
| Claim ended and not sent | kept | `B:enf/claims.ts:58` |
| Question for time, no answer | stops counting as waiting at 04:00. It is still sent if unsent | `B:enf/my-time.ts:10` |
| Question for a site, no answer | stops counting as waiting after 7 days (exactly 7 is over) | `B:enf/my-time.ts:10` |
| New question while 5 are waiting, or the same one is | refused on the laptop | `B:enf/my-time.ts:29` |
| 31st question | the oldest goes, sent or not | `B:enf/my-time.ts:31` |
| Totals of a day (`used`) | newest 4 days, none after today | `B:enf/link.ts:75` |

### 7.5 Orders reaching a laptop

| Case at a check-in reply | Outcome | B |
|---|---|---|
| Order not seen before, readable | obeyed list, answer `done`, news for the child | `B:enf/link.ts:167` |
| Order not seen before, not readable | answer `cannot`, not obeyed | `B:enf/link.ts:167` |
| Order seen before | no new answer, no news | `B:enf/link.ts:165` |
| Order held but not in the reply (ended or taken back) | no longer held, no news shown | `B:enf/link.ts:170` |
| No reply | the list held stays | `B:enf/link.ts:40` |

| How long the server holds a check-in (first that fits) | Wait | B |
|---|---|---|
| No hold asked, laptop has gone, server stopping, or something changed since this laptop was last told | 0 s | `B:ctl/news.ts:29` |
| An order not confirmed by this laptop, or newer rules than it holds and it gave no reason | the smaller of the hold and 2 s | `B:ctl/check-in.ts:28` |
| Otherwise | the hold, at most 25 s | `B:con/routes.ts:39` |
| Meanwhile a parent changes something, the laptop asks again, or it goes | ends at once | `B:ctl/news.ts:25` |

## 8. The server's side: what each thing sent gets back

### 8.1 Before the minute is looked at (first that fits)

| Check | Answer | A | B |
|---|---|---|---|
| Said size over the limit | `bad-request` 400 | `A:srv/family.ts:75` | `B:srv/family.ts:93` |
| Name of the call not known (B's new calls to an A server) | `not-found` 404 | `A:con/handler.ts:36` | `B:con/handler.ts:40` |
| Not POST, or not JSON by its heading | `bad-request` | `A:con/handler.ts:57` | `B:con/handler.ts:61` |
| Token missing or not known, or its child is no longer in the household | `unauthorised` 401 | `A:con/handler.ts:72` | `B:con/handler.ts:76` |
| A parent, not a laptop | `forbidden` 403 | `A:con/handler.ts:61` | `B:con/handler.ts:65` |
| Body not JSON, or it ran over the limit without saying its size | `bad-request` | `A:con/handler.ts:62` | `B:con/handler.ts:66` |
| Wrong shape | `bad-request` | `A:con/handler.ts:64` | `B:con/handler.ts:68` |

| Size limits, bytes | A | B |
|---|---|---|
| `sendMinute` | 17,000,000 `A:con/laptop.ts:50` | 17,000,000 `B:con/laptop.ts:43` |
| `sendGaps` | 200,000 `A:srv/family.ts:97` | 200,000 `B:srv/family.ts:117` |
| `checkIn` 60,000; `sendCounted` 200,000; `sendClaims` 400,000; `sendPageWords` 400,000 | does not exist | `B:con/routes.ts:95` |
| `heartbeat`, `ask` | 20,000 (A has no `ask`) `A:srv/family.ts:74` | 20,000 `B:srv/family.ts:92` |

### 8.2 `sendMinute` (first that fits)

| Case | A | B |
|---|---|---|
| Dated more than 10 minutes ahead of the server | `conflict`, nothing kept `A:srv/minutes.ts:20` | dated "now" and goes on down this table `B:srv/minutes.ts:21` |
| Dated `keptDays` ago or earlier | success, nothing kept `A:srv/minutes.ts:21` | the same `B:srv/minutes.ts:22` |
| This laptop sent this id before | success, the first is kept `A:srv/minutes.ts:21` | the same `B:srv/minutes.ts:22` |
| No window left that may be pictured | success, kept as a `not-pictured` gap of 60 s `A:srv/minutes.ts:27` | the same `B:srv/minutes.ts:26` |
| A picture that is not a JPEG | `bad-request` `A:srv/minutes.ts:28` | the same `B:srv/minutes.ts:27` |
| Minutes received from this laptop in the last 24 hours | 2,880 or more: `too-many` `A:srv/minutes.ts:30` | 4,500 or more: `too-many` `B:srv/minutes.ts:29` |
| A picture id used before | `bad-request`, files removed `A:srv/minutes.ts:75` | the same `B:srv/minutes.ts:74` |
| The same minute arrived twice at once | success for both, one kept `A:srv/minutes.ts:68` | the same `B:srv/minutes.ts:67` |
| A disk or database error | `internal` 500, files removed `A:srv/minutes.ts:44` | the same `B:srv/minutes.ts:43` |
| Otherwise | written to disk, then success `A:srv/minutes.ts:42` | the same `B:srv/minutes.ts:41` |

The 24 hours go by when the server received a minute, not by when it was taken. Exactly 10 minutes ahead is taken as it is.

### 8.3 The others

| Sent | Case | Outcome | Where |
|---|---|---|---|
| Gap | ends after now and 10 minutes | end cut to that | `A:srv/minutes.ts:86` `B:srv/minutes.ts:85` |
| Gap | then ends at or before its start, or `keptDays` ago or earlier | skipped, still success | `A:srv/minutes.ts:87` `B:srv/minutes.ts:86` |
| Gap | same id again | the later end wins. Start and reason stay as first said | `A:srv/minutes.ts:89` `B:srv/minutes.ts:88` |
| Counted minute | more than 10 minutes ahead, or `keptDays` ago or earlier | skipped, still success, so the laptop drops it | `B:ctl/counted.ts:17` |
| Counted minute | same laptop, minute and kind again | the larger number of seconds wins | `B:ctl/counted.ts:19` |
| Claim | ends more than 10 minutes ahead | end cut to that | `B:ctl/claims.ts:15` |
| Claim | then ends at or before its start, or `keptDays` ago or earlier | skipped, still success | `B:ctl/claims.ts:16` |
| Claim | an earlier end than held, or running when held as finished | skipped, still success | `B:ctl/claims.ts:19` |
| Claim | otherwise again | end, words and page replaced; start, button and press time stay | `B:ctl/claims.ts:21` |
| Question | `keptDays` old or older | skipped, still success | `B:ctl/asks.ts:25` |
| Question | same id, same laptop | success, the first is kept | `B:ctl/asks.ts:29` |
| Question | same id, other laptop | `bad-request` | `B:ctl/asks.ts:28` |
| Page words | picture not held, not this laptop's, or past its days | skipped, still success | `B:ctl/flags.ts:14` |
| Page words | same picture again | the first is kept | `B:ctl/flags.ts:14` |
| Order answer | order no longer held | skipped, still success | `B:ctl/orders.ts:88` |
| Order answer | older than the one held | skipped. The same time or later replaces it | `B:ctl/orders.ts:89` |

## 9. A parent's order (B only)

### 9.1 The tap on the page

| State | `start` | "Try again" | B |
|---|---|---|---|
| `idle` | sends | does nothing | `B:par/sender.ts:37` |
| `busy` | ignored | does nothing | `B:par/sender.ts:37` |
| `lost` | ignored | the same steps, same ids, from the one that failed | `B:par/sender.ts:38` |
| `refused` | sends the new choice | does nothing | `B:par/sender.ts:37` |

| Answer | New state | B |
|---|---|---|
| All steps succeed | `idle` | `B:par/sender.ts:24` |
| `unauthorised` | page signs out. The state is left at `busy` | `B:par/sender.ts:27` |
| `bad-request`, `conflict`, `not-found`, `forbidden` | `refused` | `B:par/sender.ts:29` |
| Anything else: `too-many`, `internal`, no connection | `lost` | `B:par/sender.ts:31` |

No tap is sent again by itself. The code that makes these calls sets no time limit (`B:par/control.ts:98`). Closing the page loses the waiting tap, as it is only in memory (`B:par/sender.ts:18`).

### 9.2 At the server

| Case | Outcome | B |
|---|---|---|
| Order id seen before: same child, same parent, same press | success, no second order, even if it was taken back since | `B:ctl/orders.ts:21` |
| Order id seen before, anything differs | `conflict` | `B:ctl/orders.ts:22` |
| "Until" is now or earlier | `bad-request` | `B:ctl/orders.ts:37` |
| Take back, id not known | `not-found` | `B:ctl/orders.ts:67` |
| Take back twice | success, first one stands | `B:ctl/orders.ts:68` |
| Take back a correction | `conflict` | `B:ctl/orders.ts:71` |
| Answer to a question already answered: same parent, same answer | success, the first answer again | `B:ctl/asks.ts:41` |
| Answer to a question already answered, otherwise | `conflict` | `B:ctl/asks.ts:42` |
| Answer to a question `keptDays` old or not known | `not-found` | `B:ctl/asks.ts:37` |

### 9.3 When an order stops

| Kind | Allowed | Ends | B |
|---|---|---|---|
| `give` | 1 to 240 minutes | 04:00 after the day it was given | `B:con/routes.ts:18`, `B:ctl/orders.ts:57` |
| `correct` | not 0, at most 1,440 either way | 04:00 after its day | `B:con/orders.ts:22`, `B:ctl/orders.ts:57` |
| `stop-fun` | starts in 0 to 60 minutes, for 1 to 1,440 or not said | the earlier of start and length, and the next 04:00 after the start | `B:con/routes.ts:20`, `B:ctl/orders.ts:43` |
| `fun-until` | after now, not after the coming 04:00 | the moment said | `B:ctl/orders.ts:47` |
| `open-site` | after now, no upper limit here | the moment said | `B:ctl/orders.ts:51` |

| Question | Rule | B |
|---|---|---|
| Which orders go to a laptop | end after now, not taken back; all of them, oldest first | `B:ctl/orders.ts:80` |
| Which a parent sees | end after 24 hours ago, not taken back | `B:ctl/orders.ts:98` |
| What a parent is told for one laptop (first that fits) | 1. its answer. 2. `too-late` if ended. 3. `laptop-too-old` if below 0.2. 4. `waiting` | `B:con/orders.ts:59` |
| Laptop that joined at or after the end | not listed | `B:ctl/orders.ts:104` |
| Taken back before its end, and this laptop has not checked in since | shown as not yet heard, until its end | `B:ctl/orders.ts:115` |
| How often the page looks while one is `waiting` | every 4 s for up to 2 minutes after a tap, otherwise every minute while on show | `B:par/control.ts:93`, `B:par/control.ts:101`, `B:par/parent-page.ts:117` |

## 10. Expiry on the server

`keptDays` is a whole number from 1 to 30 (`A:srv/household.ts:25`, `B:srv/household.ts:25`). "The line" is now less `keptDays` times 24 hours (`A:srv/core.ts:14`, `B:srv/core.ts:14`). A thing exactly on the line is past it.

| When | Outcome | A | B |
|---|---|---|---|
| Server starts | clean-up runs before anybody is answered. If it fails, the server does not start | `A:srv/family.ts:47` | `B:srv/family.ts:65` |
| Every hour | clean-up runs. If it fails: a log line, and again in an hour | `A:srv/family-main.ts:21` | `B:srv/family-main.ts:27` |
| Between those | reads leave out what is past the line | `A:srv/handlers.ts:49` | `B:srv/handlers.ts:50` |

| Thing | Deleted when | A | B |
|---|---|---|---|
| Picture | taken on or before the line. File first, then row | `A:srv/clean-up.ts:15` | `B:srv/clean-up.ts:15` |
| Minute | on or before the line, and it has no picture row left | `A:srv/clean-up.ts:20` | `B:srv/clean-up.ts:20` |
| Gap | its end is on or before the line | `A:srv/clean-up.ts:21` | `B:srv/clean-up.ts:21` |
| Picture file with no row | 1 hour old or more. Any age at start | `A:srv/picture-files.ts:44`, `A:srv/family.ts:15` | `B:srv/picture-files.ts:44`, `B:srv/family.ts:17` |
| Record of who did what | 90 days | `A:srv/clean-up.ts:24` | `B:srv/clean-up.ts:24` |
| Page words | with their picture | does not exist | `B:ctl/tables.ts:48` |
| Counted minute | on or before the line | does not exist | `B:ctl/clean-up.ts:16` |
| Claim | its end is on or before the line | does not exist | `B:ctl/clean-up.ts:17` |
| Order, taken back or not, with its answers | its end is on or before the line | does not exist | `B:ctl/clean-up.ts:21` |
| Question | on or before the line | does not exist | `B:ctl/clean-up.ts:22` |
| Answer to a question | 7 days, whatever `keptDays` is | does not exist | `B:ctl/clean-up.ts:23` |
| Correction | its end is on or before the line **and** its day is over | does not exist | `B:ctl/clean-up.ts:20` |
| Flag | on or before the line **and** a parent has opened it. Unopened: never | does not exist | `B:ctl/clean-up.ts:26` |

## 11. Where A and B differ, in one place

| Point | A | B |
|---|---|---|
| Old minutes go while out of reach of home | yes, at the smaller of 7 days and `keptDays` | no, only after home answers, at 7 days |
| Minute from the future at the server | `conflict`, tried again later | taken, dated now |
| Most minutes in 24 hours from one laptop | 2,880 | 4,500 |
| New place, same child | the queue moves | the queue is deleted |
| Database will not take a gap | up to 200 wait elsewhere | `B:ext/worker.ts:203` throws, so the reason of that minute is lost. The next minute that can save files it as `failed`: `B:ext/worker.ts:148`. `unsure` time stays and is tried again: `B:ext/worker.ts:193` |
| A send that never ends | another may start after 5 minutes | no other starts while the worker lives |
| Same note again | replaces the old one | takes another of the 20 places |
| Database made by a newer version | opened as it is: `A:ext/shelf-database.ts:30` | does not open: `B:ext/shelf-database.ts:37` |
