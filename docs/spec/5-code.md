# Deletion after seven days: what the code does

Read on 22 December 2026. Checked again on 23 December: neither tree had changed. This file says only what the code does. It does not judge it.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/` (0.3.0).
- Short names, server (`server/src/`): `clean` clean-up, `core`, `family`, `main` family-main, `house` household, `files` picture-files, `view` day-view, `min` minutes, `hand` handlers, `lap` laptops, `sign` sign-in, `db`, `admin`. T only: `c/x` is `server/src/control/x.ts`.
- Short names, laptop (`extension/src/`): `shelf`, `sdb` shelf-database, `worker`, `send`, `day`, `gaps`. T only: `e/x` is `extension/src/enforce/x.ts`.
- "clean:15" is line 15, the same in L and T. "min:21 / 22" is L, then T. "none" means that tree has no such code.
- Every row is what the source says. Rows with a test behind them are in section 11.
- Rows are tested from the top. The first that fits wins, unless a table says otherwise.

## 1. The numbers

| Name | Value | L | T |
|---|---|---|---|
| `keptDays`, server | A whole number, 1 to 30. No default: the server will not start without it. The example file says 7 | house:24-25 | same |
| One day | 86,400,000 ms. Hours, not calendar days, so clock changes do not alter it | core:10 | same |
| **The line** | now - `keptDays` x 86,400,000 ms. At 7 that is 604,800,000 ms ago. "Now" is the server's clock | core:14 | same |
| Clean-up, how often | At every start, then every 3,600,000 ms (1 hour) | family:47, main:21-23 | family:65, main:27-29 |
| A stray file's least age | 0 at a start, 3,600,000 ms (1 hour) at the hourly run | family:15, 47, 88 | family:17, 65, 107 |
| Clock slack for what laptops send | 600,000 ms (10 minutes) | min:8 | min:8, c/counted:6, c/claims:6 |
| Record of who looked | 90 days, fixed | clean:6 | same |
| Answers to asks | none | none | 7 days, fixed. c/asks:13 |
| Rules | none | none | 90 days, the same number as the record. c/clean-up:27 |
| Pairing code | 10 minutes | lap:7 | same |
| Parent's sign-in | 30 days | sign:8 | same |
| Laptop's shelf, age | The smaller of 7 and `keptDays` (7 if not yet told) | worker:119 | 7, fixed. shelf:45, 54 |
| Laptop's shelf, room | 3,000 pictures or 300,000,000 characters | shelf:32 | shelf:45 |

### 1.1 `keptDays` in the household file

| Value | Outcome | Line |
|---|---|---|
| Missing, or the file has an unknown key | Server does not start | house:21, 45-47 |
| A whole number 1 to 30 | Used | house:24-25 |
| Something JavaScript turns into one: "7", "7.0", [7]. `true` becomes 1 | Used as that number | house:24-25 |
| 0, 31, 7.5, "week", "", null | Server does not start | house:25 |

It is read only at a start (main:15-20 / 18-26).

| Changed between starts | Outcome at the next start |
|---|---|
| Lowered | Everything past the new line is deleted before anybody is answered |
| Raised | What is still on the disk stays until the new line, and is shown again if it was past the old line but not yet deleted. What is deleted stays deleted |

Laptops hear the number at joining and in every heartbeat reply (lap:50 / 52, hand:18 / 19, send:49 / 51).

## 2. At what moment is a thing past its days?

"Age" is the server's now minus the time in the second column of section 4.

| Age | Shown? | Deleted by the next clean-up? |
|---|---|---|
| Under 7 days, by even 1 ms | Yes | No |
| Exactly 604,800,000 ms | No | Yes |
| More | No | Yes |

Reads use "later than the line" and deletes use "at or before the line", so there is no overlap and no space between (core:13-14, clean:15, hand:49 / 50). A day therefore goes minute by minute, at the same time of day that each minute was taken, not all at midnight.

## 3. When the server cleans

| Event | Outcome | L | T |
|---|---|---|---|
| Server starts | Full clean-up with stray age 0, before any request, health checks included. This covers a restored backup | family:44-51 | family:62-69 |
| That first clean-up throws | Database closed, error thrown, server does not start | family:48-51 | family:66-69 |
| Every hour after | Full clean-up with stray age 1 hour | main:21-23 | main:27-29 |
| An hourly one throws | Logs "Old pictures were NOT all deleted. Trying again in an hour". The server goes on answering | main:22 | main:28 |
| The one before is still running after an hour | A second one starts beside it. Nothing checks | main:21-23 | main:27-29 |
| Told to stop during a clean-up | Waits for it, then closes the database | family:89-92 | family:108-112 |
| Server is off | Nothing is deleted until the next start | | |
| Start takes over 60 checks, 5 seconds apart (about 300 seconds) | The cluster is set to give up on that start. DOCUMENTED setting, not tried | deploy/family.yaml:75-80 | same block, 79-84 |

**Longest a thing stays on the disk after it is hidden:** about 1 hour, plus the time the clean-up takes, while the server runs and each run succeeds. No upper limit while it is off or failing.

### 3.1 The order inside one clean-up

| Step | What | If it throws | Line |
|---|---|---|---|
| 0 (T only) | All rows of section 4.2, in one transaction | None of step 0 is kept, and steps 1 to 5 do not run | T c/clean-up:14-28, family:61 |
| 1 | For each picture past the line: full file, small file if any, then its row. One picture at a time | Pictures already done stay done. This one keeps its row, so it is tried again. Steps 2 to 5 do not run | clean:15-18 |
| 2 | Minutes, gaps, codes, sessions and record, in one transaction | None of step 2 is kept. Steps 3 to 5 do not run | clean:19-25 |
| 3 | Stray files (3.2) | Steps 4 and 5 do not run | clean:26 |
| 4 | The write-ahead log is emptied | Clean-up counts as failed | clean:28 |

| At step 4, another connection to the database | Outcome |
|---|---|
| None is reading | The log file is cut to 0 bytes |
| One is in the middle of a read | Waits up to 5,000 ms (db:42 / 43), then goes on with **no error**. The log is not emptied, so it can still hold deleted rows. SQLite says `busy: 1` in a result row, which the code does not read (clean:28). The clean-up counts as done. The next one tries again |

PROVEN on 23 December with a throwaway database and Node 26.8.2, not with the server itself: no error, 5.3 seconds, 16,512 bytes left in the log, and 0 bytes once the reader had gone.

| A picture's file, in step 1 | Outcome | Line |
|---|---|---|
| There | Deleted | files:34 |
| Already gone | No error. The row is deleted | files:34 |
| Cannot be deleted for another reason | Throws, as in step 1 above | files:34 |

Deleted rows are overwritten in the database file: `secure_delete = ON` (db:44 / 45). Picture files are only unlinked. They were sealed before they were written (files:10-21), so what is left on the disk is sealed bytes.

### 3.2 Stray files

A stray is a name in the pictures folder that no picture row holds, unfinished `.part` files included. Its age is by the file's own time and the computer's real clock (files:38-46).

| The file | At a start | At the hourly run |
|---|---|---|
| Named in a picture row | Left | Left |
| A folder | Left | Left |
| Not named, changed under 1 hour ago | Deleted | Left |
| Not named, changed 1 hour ago or more | Deleted | Deleted |

A minute that fails to save removes its own files at once (min:43-45 / 42-44).

## 4. What goes, by which time, and when

"Line" is now - `keptDays`. All tests are "at or before".

### 4.1 Both versions

| Thing | Time that counts | Deleted when | Line |
|---|---|---|---|
| Picture: full file, small file, row | The minute's start, as saved by the server. Not when it arrived, and not each picture's own `takenAt` | At or before the line | clean:15-18, min:73-74 / 72-73 |
| Minute: addresses, titles, places of windows | The minute's start | At or before the line, and none of its pictures has a row left | clean:20 |
| Gap | Its **end** | At or before the line | clean:21 |
| Pairing code | Its expiry | At or before now. Also when used, or replaced by a new one for that child | clean:22, lap:21, 39 / 21, 41 |
| Parent's sign-in | Its expiry, 30 days after signing in | At or before now. Also at sign-out | clean:23, sign:55, 64 / 33, 41 |
| Record of who looked | When they looked | 90 days old | clean:24 |
| Laptop row: name, id, when joined, last heard, last picture | | **Never**, removed laptops included | lap:43-48 / 45-50, admin:28 |

What a record row keeps for those 90 days: who, what they did, which child, and a detail. For an opened day the detail is its date. For an opened picture it is the picture's id (hand:24, 36, 54 / 25, 37, 55). T adds, among others: the exact start and end of time a parent answered for (c/answers:29), the id of a flagged picture (c/flags:58) and which rules changed, with sites only as a number (c/rules:88, 93-107).

### 4.2 T only

| Thing | Time that counts | Deleted when | Line |
|---|---|---|---|
| Words copied from a page; words read from a picture | Their picture's | With the picture's row, by cascade | c/tables:48, 59 |
| Counted minutes | The minute | At or before the line | c/clean-up:16 |
| Claims (the child's buttons) | The claim's end | At or before the line | c/clean-up:17 |
| A parent's answers about time | The end of that time | At or before the line | c/clean-up:18 |
| Corrections | The end of that time | At or before the line, **and** the day of play it changes is over | c/clean-up:20 |
| Orders, and laptops' replies to them | The order's own end, or 04:00 after its day for "give" and "correct" | At or before the line. The replies go by cascade. Taken back or not makes no difference | c/clean-up:21, c/orders:57, c/tables:19 |
| Asks | When asked, or when it arrived if that is earlier | At or before the line, answered or not | c/clean-up:22, c/asks:24 |
| Answers to asks | When answered | 7 days old, whatever `keptDays` is | c/clean-up:23 |
| Searches | When searched | At or before the line | c/clean-up:24 |
| Flag that a parent has opened, or raised | The picture's minute. Without a known picture, when it was raised | At or before the line | c/clean-up:26, c/flags:39-41, 54-57 |
| Flag that no parent has opened | | **Never**, until one opens it. Then the row above, at the next clean-up | c/clean-up:26, c/flags:75-77 |
| Rules | When saved | 90 days old, and neither today's nor the newest | c/clean-up:27, c/rules:115-120 |
| A laptop's last check-in | | Never. One row for each laptop, written over | c/check-in:23-25 |
| The family's own words | | Never. One row, written over | c/flags:86 |

A play day turns at 04:00 (c/shared:18-19).

### 4.3 How `keptDays` other than 7 changes asks (T)

| `keptDays` | An ask | Its answer, on the server | The laptop is told the answer |
|---|---|---|---|
| Under 7 | Goes at `keptDays` | Stays to 7 days | For 7 days |
| 7 | Goes 7 days after asking | Goes 7 days after answering | For 7 days |
| Over 7 | Goes at `keptDays` | Goes at 7 days. The ask, if still held, then shows as not answered | For 7 days |

c/asks:80-91, c/clean-up:22-23. The last cell of the third column is already known (NC4 in FIX-QUEUE.md).

### 4.4 Things that do not change when something is deleted

| Input | Outcome | Line |
|---|---|---|
| A parent looked at it, or nobody did | No difference | clean:15-24 |
| Child taken out of the household file | Their things still go by the same times. No query asks which child | clean:15-24, T c/clean-up:16-26 |
| Laptop removed, or handed to the other child | Old things stay under the first child until their time | lap:42-44 / 44-46, admin:15, 28 |
| A parent wants to keep or delete one picture early | No call exists | |
| Disk filling | Nothing goes early | |

## 5. What is shown past the line, before the files are gone

| Asked for | Past the line | L | T |
|---|---|---|---|
| A picture, by its address | 404 "No such picture", the same as one that never was, or another child's | hand:47-53 | hand:48-54 |
| A picture whose row is there but file is gone | The same 404 | files:24-31, hand:53 | hand:54 |
| A day's minutes | Left out | view:21, 34-38 | same |
| A gap that ends after the line but began before it | Shown, cut to start 1 ms after the line | view:21, 46 | same |
| "No word" stretches | Not before the line, nor before the laptop joined | view:55-60 | same |
| A date wholly past the line, or never held | 200 with nothing in it, and written in the record | view:16-31, hand:33-38 | same view, hand:34-39 |
| Counts, claims, answers, corrections, words, searches | Left out | none | c/counted:27, c/claims:30, c/answers:59-61, c/flags:19-22, c/search:36-39 |
| A claim, answer or correction that ends after the line but began before it | Shown whole, not cut | none | the same lines |
| An ask | Left out. A parent who answers it gets 404 | none | c/asks:36-37, 87 |
| A flag on its day | Left out | none | c/flags:73-74 |
| A flag no parent has opened, in the parent's list | Still shown, however old | none | c/flags:75-77 |
| Orders | A laptop gets only those not over. A parent also sees those that ended in the last 24 hours. Neither waits for the line | none | c/orders:78, 98 |
| Flagging a picture past the line | 404 "No such picture" | none | c/flags:54-55 |
| The program that reads pictures | Skips it. Read already but deleted meanwhile: the words are thrown away | none | c/reading:32-39 |
| `admin.mjs record [days]` | Rows newer than that many days, 90 if not said. It does not clean | admin:33-38 | same |

Every reply under `/api` says `cache-control: private, no-store` (contract/src/handler.ts:30 / 34).

**A page left open.** A picture it has already fetched stays in that page's memory: up to 16 full and 800 small ones, the least recently used going first, but not one still on the page. Age is not checked. All go at sign-out or when the page closes (parent/src/pictures.ts:5, 28-35, 55-59). The page asks for the day again every minute while it is on show, and minutes past the line then drop out of the strip (parent-page:105-106 / 117-118).

### 5.1 Which dates are listed

A date is a candidate while its last moment is after the line (view:73-84).

| Condition | Listed? L | Listed? T |
|---|---|---|
| A minute, or part of a gap, is still held on it | Yes | Yes |
| A parent's search is still held on it | none | Yes (view:82) |
| Nothing held, but a laptop was joined on some of it, after the line | Yes (view:81) | No |
| None of these | No | No |

With `keptDays` 7 there are 8 candidate dates: today, six whole days, and what is left of the eighth. In the days after a clock change, close to midnight, there can be 9 (spring) or 7 (autumn), because the line counts hours.

## 6. Things that arrive late, or dated wrongly

"Taken, not kept" means the laptop gets a success and drops its copy.

### 6.1 A minute of pictures

| Its start, by the server's clock | L | T |
|---|---|---|
| More than 10 minutes ahead | Refused with `conflict`. The laptop keeps it and tries later. min:20 | Kept, dated the moment it arrived, so its 7 days run from then. min:20-21, 32-34 |
| Up to and including 10 minutes ahead | Kept with its own time, so it stays up to 7 days and 10 minutes from arrival. min:20 | Same. min:20 |
| After the line | Kept for what is left of its 7 days, however late it came. min:21 | min:22 |
| At or before the line | Taken, not kept. No gap is made on the server. min:21 | min:22 |
| Sent again after its deletion | The row above | same |

### 6.2 The rest

| Thing | Dated ahead | At or before the line | Line |
|---|---|---|---|
| Gap | Its end is cut to now + 10 minutes. Left out if it then ends no later than it starts | Judged by its end. Left out | min:85-87 / 84-86 |
| Gap that grew after its row was deleted | | New end after the line: a new row, with the old start | min:88-89 / 87-88 |
| Counted minute (T) | Over 10 minutes: left out | Left out. The reply still names its day, so the laptop drops it | c/counted:15-17, c/used:6-8 |
| Claim (T) | Its end is cut to now + 10 minutes | Judged by its end. Left out | c/claims:15-16 |
| Ask (T) | Dated now | Left out | c/asks:24-25 |
| A child's flag (T) | Dated now | **Kept**, whatever its age | c/flags:33-42 |
| Words from a page (T) | Kept only if their picture is held and after the line | Left out | c/flags:10-18 |
| A parent's answer about time (T) | Ends over 2 minutes ahead: `bad-request` | `bad-request`, "That time is past its days" | c/answers:25-26 |

If the server's own clock is wrong, all of sections 2 to 6 follow the wrong clock. Only stray files do so by the file times as well.

## 7. On the laptop

Pictures wait on a shelf only until the server has them. Then the laptop's copy goes at once (send:78-79 / 86-87). This section is about those not yet sent.

### 7.1 Age

| Question | L | T |
|---|---|---|
| When is it checked? | Every minute that the laptop is awake and joined, online or not, before the picture. worker:81-85 | Only after a heartbeat the server answered. send:43-53 |
| By whose clock? | The laptop's, plus the last known difference from the server. worker:120 | The server's, heard a moment before. send:46-53 |
| The limit | The smaller of 7 and `keptDays`. worker:119 | 7, whatever `keptDays` is. shelf:45, 54 |
| Exactly at the limit | Stays. shelf:42 | Stays. shelf:54 |
| Older by 1 ms | Goes. shelf:42 | Goes. shelf:54 |
| Dated ahead by more than the limit | Goes. shelf:42 | Moved back to no later than now, never dropped for this. shelf:56-60, sdb:75-79 |
| Whose? | Every place on the shelf. sdb:135-141 | Only the place it is joined as. sdb:74, 84 |
| What is left behind | A 1 minute gap, reason `no-room`, and a note for a grown-up | The same. The words of its pages go too. sdb:56-61 |
| Database slow or broken | Given up after 5 seconds, noted, tried next minute. worker:120 | Ignored, tried after the next heartbeat. send:53 |
| Also checked on adding a minute? | Yes, always at 7 days. shelf:44-51, sdb:74 | No, room only. shelf:67-75 |

| The laptop is | L | T |
|---|---|---|
| Off, asleep, or Chrome is shut | Nothing goes until it is awake again | Same |
| On and offline for over 7 days | Goes at the limit in 7.1 | Stays until home answers. Only room (7.2) can drop it first |
| Refused by the server (token no longer known) | Goes at the limit in 7.1 | Stays, as a refused heartbeat does not count as answered |
| Never joined | Nothing is on the shelf | Same |

The server judges by "at or before" and the laptop by "over", so a minute aged exactly 7 days may be sent, and is taken but not kept.

### 7.2 Room

| Waiting, counted from the newest back | Outcome |
|---|---|
| Up to 3,000 pictures and 300,000,000 characters | All stay |
| Over either | The oldest go, each leaving a `no-room` gap. This can include the one being added |

L shelf:44-52, sdb:71-79. T shelf:67-75, sdb:63-71.

### 7.3 Other ways things leave the shelf

| Event | L | T |
|---|---|---|
| Server says `bad-request`, or the saved minute cannot be read | Goes, leaving a `failed` gap. send:72-84 | send:80-93 |
| Joined again, same place | Stays | Stays |
| Joined again, same child, new place | Moved to the new place. worker:209-212 | Deleted. worker:218 |
| Joined as another child | Deleted, gaps too, no gap left. worker:212 | Deleted, with words. worker:218 |

### 7.4 What has no age limit on the laptop

| Thing | Goes when | L | T |
|---|---|---|---|
| Gaps not yet sent | The server has them, or refuses one alone, or another place is joined | send:98-109, sdb:108-112 | send:130-141, sdb:120-124 |
| Words of pages whose minute has been sent | Sent, refused, or over 1,000 are held (oldest go) | none | sdb:125-141, shelf:42 |
| Counted minutes not yet sent | The server has answered for them | none | e/link:58-69 |
| Claims | 24 hours after they end, if sent and finished. Otherwise they stay | none | e/claims:58 |
| Asks | Only the newest 30 are held | none | e/my-time:31 |
| Is an ask for a site still "waiting"? | Until under 7 days becomes 7 days, fixed. The row stays | none | e/my-time:6-11 |
| News for the child | Only the newest 30 are held | none | e/link:159-161 |
| Sites a parent opened as homework | 7 days after the order's end, fixed. It is dropped when that moment comes | none | e/worker:46, 136-142 |
| Minutes used, by day | The newest 4 days | none | e/link:71-76 |

Joining as another child empties all the T rows from "Counted minutes" down (e/state:85-90, e/worker:215-221).

### 7.5 The child's page while home cannot be reached

| Input | Outcome | Line |
|---|---|---|
| `keptDays` not known, or nothing waiting | No day is shown from the laptop | day:25 / 26 |
| Otherwise | The newest 30 waiting minutes. The page itself checks no age | day:23-31 / 24-32 |

## 8. The words about it

| Where | `keptDays` known | Not known |
|---|---|---|
| The list read to the child, and the child's page | "The pictures are kept for 7 days. Then they go." (the number is `keptDays`) | "The pictures are kept for a while and then go." |
| Foot of the parent's page | "Pictures are kept for 7 days, then deleted. The children can see the same ones." | Not shown |

parent/src/words.ts:30 / 31, parent-page:172 / 189, extension/src/dom.ts:22-25, child-page:40 / 46.

## 9. Outside what the code can delete

| Thing | What the project says |
|---|---|
| Snapshots and backups of `/var/lib/leftajar` | Not touched. deploy/README.md:22 says to leave the folder out of them |
| A copy made before moving to T | Not touched. T c/README.md:19 says to delete it within `keptDays` |
| Old blocks on a solid-state disk | Not touched. server/README.md:51 / 56 |
| The disk used | It should be the node's own disk, not network storage that keeps what it is told to delete. deploy/family.yaml:100-108 / 104-112 |
| Screenshots and saved pictures | Not touched |

## 10. L and T side by side

| | L | T |
|---|---|---|
| An offline laptop's pictures at 7 days | Go | Stay until home answers |
| Laptop's limit when `keptDays` is under 7 | `keptDays` | 7 |
| A minute dated over 10 minutes ahead | Refused, sent again later | Kept from when it came |
| Same child, new place | Waiting pictures move | Waiting pictures are deleted |
| A silent day | Listed | Not listed |

## 11. What tests show

Run on 23 December 2026 in copies of both trees. L: 4 files, 53 tests, all passed. T: 10 files, 116 tests, all passed. These are the ones about this area. Every other row rests on reading the source.

| Shown by a test (`server/test/` unless said) | L | T |
|---|---|---|
| 1 ms before 7 days a clean-up leaves the picture. At exactly 7 days it is a 404 before any clean-up, then the files, minute and gap go, and the sealed bytes are gone from the database and its log | days:83 | days:62 |
| A late copy of a deleted minute is taken and not kept | days:83 | days:62 |
| A restored backup and a stray `.part` file are cleaned at the start | days:116 | days:95 |
| Counts, claims, answers, corrections, orders, asks, opened flags and page words go | none | control/notes:96 |
| An ask goes 7 days after asking, its answer 7 days after answering | none | control/asks:68 |
| The laptop drops what is over 7 days old by home's time, and leaves a gap | none | extension/test/mended:53 |
| What goes from the shelf by number, size and age (L), or by number and size (T) | extension/test/parts:33 | extension/test/parts:33 |

The shelf checks in `extension/test/shelf-spec.ts` ran as part of `parts.test.ts`, against the stand-in kept in memory. The same checks on the real browser database (L extension/scripts/browser.ts:280, T :235) were not run.
