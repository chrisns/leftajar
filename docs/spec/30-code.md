# 30. What is written in the record: what the code does

23 December 2026. "The record" is the server's table `record`: who did what, and when. Read from the files. Inputs, values and outcomes only.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0.
- Paths are T's `server/src/` unless they say otherwise. "(L 24)" means the same file in L, line 24.
- Claims are PROVEN by reading, and also by a run where marked.
- **run** means seen in a run of T (section 9). Everything else is read, not run. Nothing was run for L.
- This goes further than `10-code.md` section 9, which gives the same table in short.

## 1. One line of the record

Table `record`, db.ts:36-39 (L 35). Written only by `record()`, core.ts:19-22 (L 18-21).

| Column | Value | Where |
|---|---|---|
| `seq` | 1, 2, 3 and on. Never used twice | db.ts:37 |
| `at` | The server's clock, in milliseconds, at the write. Never a time sent by a laptop or phone | core.ts:21 |
| `who_kind` | `parent` or `laptop` | core.ts:19 |
| `who` | Parent: the name as spelt in the household file, not as typed. Laptop: its device id, not its name | sign-in.ts:34, handlers.ts:44-45 |
| `did` | One of 17 words in T, 6 in L | core.ts:16-17 (L 16) |
| `child_id` | The child's id from the household file, or empty | section 2 |
| `detail` | Text, or empty | section 2 |

The row is not sealed and not encrypted by this code. No length limit on `detail`.

## 2. The 17 kinds of line

"P" is a parent's name, "Lp" a laptop's id. L has the first six only.

| `did` | Written when | `who` | `child_id` | `detail` | Line |
|---|---|---|---|---|---|
| `signed-in` | Right name and passphrase | P | empty | empty | sign-in.ts:34 (L 56) |
| `made-code` | A parent makes a pairing code | P | the child | empty. Not the code | laptops.ts:22 (L 22) |
| `joined-laptop` | A right, unused code younger than 10 minutes | the new or returning Lp | the code's child | empty. Not the laptop's name. No mark for new, again or handed over | laptops.ts:51 (L 49) |
| `opened-day` | `day` or `myDay` answers | P or Lp | the child | the date shown, `YYYY-MM-DD`. Today by household time if none was asked | handlers.ts:25, 37 (L 24, 36) |
| `opened-full` | `GET /api/picture/<id>/full` succeeds | P or Lp | the picture's child | the picture's id | handlers.ts:55 (L 54) |
| `opened-small` | The same, `/small` | P or Lp | the picture's child | the picture's id | handlers.ts:55 (L 54) |
| `saved-rules` | A new version of rules is stored | P | the child | `version N from DATE: ` then section 3.1 | control/rules.ts:88 |
| `pressed` | A new order from a parent's button | P | the child | section 3.2 | control/orders.ts:26 |
| `took-back` | An order not yet taken back is taken back | P (who took it back) | the child | section 3.2, of the order taken back | control/orders.ts:73 |
| `answered-ask` | The first answer to a child's question | P | the question's child | section 3.3 | control/asks.ts:48 |
| `answered-time` | A new answer about a stretch of time | P | the child | `SAYS, FROM to TO`. SAYS is `school`, `own-interest` or `not-sure`. Times are UTC, such as `2026-12-08T16:00:00.000Z` | control/answers.ts:29 |
| `corrected` | A new correction | P | the child | `WAY N minutes for DATE`. WAY is `give-back` or `take` | control/answers.ts:53 |
| `saved-words` | The family's lists are stored | P | **empty** | `N marked, N topics`. Counts only | control/flags.ts:87 |
| `flagged` | A parent's new flag on a picture | P | the child | the picture's id. Not the parent's words | control/flags.ts:58 |
| `saw-flag` | A flag not yet seen is marked seen | P | the child | the flag's id | control/flags.ts:64 |
| `opened-notes` | `notes` or `myNotes` answers | P or Lp | the child | the date shown | control/notes.ts:27 |
| `searched` | A search is accepted | P | the child | **empty. Not the words searched for** | control/search.ts:26 |

## 3. How the built-up details are made

### 3.1 `saved-rules` (control/rules.ts:88, 92-112)

| Case | Text after the colon |
|---|---|
| The child's first rules | `the first` |
| A field outside sites and calendar differs | `path old > new` for each, such as `days.school.funMinutes 60 > 45`. A list is joined with commas: `warnAt 10,3 > 1` (run). A field not there before reads `none > new` |
| Sites added (domain plus path not there before) | `1 site added`, `N sites added` |
| Sites gone | `N sites removed` |
| Same site, another kind | `N sites changed` |
| Anything in the calendar differs | `the calendar` |
| None of the above | `nothing changed` (run) |

A null reads `null`. Parts are joined with `, `. No site name, day-off name or calendar date appears. `DATE` after "from" is the day the version starts.

### 3.2 `pressed` and `took-back` (control/orders.ts:125-131)

| Order | Detail | Times |
|---|---|---|
| Give | `give N minutes for DATE` | the day of play |
| Correction (cannot be taken back, so never seen here) | `correct N minutes for DATE` | - |
| Open a site | `open-site as KIND until TIME`. KIND: school, neutral, either, play, just-play. **No site** | TIME is UTC, as the phone sent it (control/orders.ts:51), so with or without seconds and milliseconds |
| Stop fun | `stop-fun from HH:MM to HH:MM` | household time, no date |
| Fun until | `fun-until from HH:MM to HH:MM` | household time, no date |

### 3.3 `answered-ask` (control/asks.ts:47-48)

Parts in this order, joined with `, `:

| Part | When | Text |
|---|---|---|
| 1 | Always | `yes` or `no` |
| 2 | Minutes given | `N minutes` |
| 3 | A site opened | `a site as KIND, always` or `a site as KIND, until TIME` (TIME as the phone sent it) |

The child's words, the parent's note, the address and the site are not in it.

## 4. Every call, and how many lines it writes

A call refused before its handler runs (wrong method, not JSON, not known, wrong kind of caller, body not as agreed) writes nothing (`contract/src/handler.ts`:59-71). `day`, `myDay`, `notes` and `myNotes` write a line for any well-formed date, days held or not (run for `day` with 2020-01-01).

### 4.1 Writes a line

| Call | Lines on success | Writes none when | Where |
|---|---|---|---|
| `signIn` | 1 | wrong name or passphrase (run); too many tries | sign-in.ts:24-35 |
| `makePairingCode` | 1, every time | no such child | laptops.ts:16-23 |
| `pair` | 1, every time | code wrong, used, old; T: too many wrong codes (L has no such limit) | laptops.ts:28-51 |
| `day` | 1, **every call** (run) | no such child (run); body refused; not signed in | handlers.ts:34-38 |
| `myDay` | 1, every call | laptop token not known; body refused | handlers.ts:23-27 |
| picture GET | 1 per fetch | no such picture, past `keptDays`, another child's (laptop), file gone; any method but GET, `HEAD` too (run) | handlers.ts:48-57, contract/src/handler.ts:49-57 |
| `notes`, `myNotes` | 1, every call | no such child (`notes`); body refused | control/notes.ts:16-28 |
| `press` | 1 | the same id, parent and press sent again (run); refused | control/orders.ts:17-26 |
| `takeBack` | 1 | already taken back (run); no such order; it is a correction | control/orders.ts:64-73 |
| `saveRules` | 1. A new save with the same draft on the newest version still makes a version and a line (run) | the same parent repeats the same call (run); somebody saved since `basedOn` (run); rules refused | control/rules.ts:36-49 |
| `answerAsk`, no or minutes only | 1 (`answered-ask`) (run) | the same parent repeats the same answer (run); the other parent answered first; refused | control/asks.ts:34-50 |
| `answerAsk`, yes with a site "always" | **2 or 3**: one `saved-rules`, two if tomorrow's rules differ from today's (run), then `answered-ask` | as above. A refusal part way leaves no lines at all | control/asks.ts:62-64, control/rules.ts:53-65 |
| `answer` | 1 | same id and content again (run); refused | control/answers.ts:19-31 |
| `correct` | 1. The order it makes gets no `pressed` line | same id and content again; refused | control/answers.ts:35-55 |
| `saveWords` | 1. **Every call** without `basedOn`, changed or not (run) | with `basedOn`: lists already as sent; or somebody changed them (`conflict`) | control/flags.ts:81-88 |
| `flagPicture` | 1 (`flagged`). Marks it seen with no `saw-flag` line | same id and content again (run); refused | control/flags.ts:45-59 |
| `sawFlag` | 1 the first time | already seen, by either parent or because a parent raised it (run); no such flag | control/flags.ts:61-65 |
| `search` | 1 | searching off; no letter or digit (run); no laptop of the child's at 0.3 or newer (`contract/src/orders.ts`:49; run: 0.2.0 refused, 0.3.0 accepted); no such child | control/search.ts:15-27 |

A yes with minutes also makes an order with no `pressed` line (control/asks.ts:59). A yes that opens a site for a while makes an order with no `pressed` line (control/asks.ts:66-76).

### 4.2 Never writes a line

| What | Note |
|---|---|
| `signOut` (run) | The session row is deleted |
| `overview`, `control` (run) | `control` gives rules, orders, questions and unseen flags |
| `heartbeat`, `sendMinute` (run), `sendGaps` | |
| `checkIn`, `myRules`, `sendCounted`, `sendClaims` (run, all but `myRules`) | |
| `ask`, `sendPageWords`, `raiseFlag` (run for `ask`, `raiseFlag`) | The child's question and call for help are not in the record |
| `/health`, the parent page's files | family.ts:90-91 |
| `admin.mjs`: `new-key`, `passphrase`, `laptops`, `remove-laptop`, `record` | Removing a laptop by hand leaves no line (admin.ts:27-32) |
| A child's page showing pictures still on the laptop, with home out of reach | No call reaches the server (`extension/src/day.ts`:45-48) |
| Clean-up, deleting pictures, a new release, a server start | |
| A laptop handed to another child | The old row is removed (laptops.ts:45-46); only `joined-laptop` for the new child |

## 5. Is the line written if the thing fails, and the other way round

| Lines | Tied to the act? | So | Where |
|---|---|---|---|
| `signed-in`, `made-code`, `joined-laptop`, all T control lines but `opened-notes` | One transaction | Both or neither | section 2 lines |
| `opened-day`, `opened-notes` | No transaction. Written after the view is built, before the reply is checked and sent | If the write fails, nothing is given. A line can stand for a reply that never arrived | handlers.ts:24-26, contract/src/handler.ts:71 |
| `opened-full`, `opened-small` | Written after the file is read, before the bytes are sent | The same | handlers.ts:53-56 |
| `searched` | Committed before the search runs | The line stays if the search then fails | control/search.ts:24-34 |

## 6. Lines the pages make by themselves

Read, not run: from the page code. Every path in this table is under T's `parent/src/`. A line shows that a page fetched something, not that a person looked at it.

| Situation | Lines | Where |
|---|---|---|
| Parent page on screen, today | every 60 s, for each child: 1 `opened-day` + 1 `opened-notes` (120 an hour for each) | parent-page.ts:24, 93-117; control.ts:79-86 |
| The same with an earlier date chosen | every 60 s, for each child: 2 `opened-day` (that date and today) + 1 `opened-notes` | parent-page.ts:98-100 |
| The page comes back into view | one extra round at once | parent-page.ts:118 |
| Page hidden | none | parent-page.ts:117 |
| After a tap, while an order waits to reach a laptop | `opened-notes` for every child every 4 s, for up to 2 minutes after the tap | control.ts:66-71, 89-101 |
| Child's page on screen | every 60 s: 1 `opened-day` + 1 `opened-notes` (L: `opened-day` only), `who` is the laptop | child-page.ts:66, 90-91; child-now.ts:64-73 |
| Latest-picture card for each child | `opened-full` each time there is a newer picture and the card is in view | parent-page.ts:202, pictures.ts:13-15 |
| Strips of small pictures | `opened-small` as each comes within 200 px of view. `opened-full` if it has no small one | day.ts:56, pictures.ts:13-15 |
| One minute open full screen | `opened-full` for it **and for the minutes before and after**, fetched ahead | viewer.ts:27-28, pictures.ts:54 |
| The same picture drawn again in one page | no new line while kept: 16 full, 800 small, or still on the page. After that, or after a reload, a new line | pictures.ts:5, 17-34 |

## 7. How long, and who can read it

| Question | Answer | Where |
|---|---|---|
| Kept | 90 days. Not `keptDays` (1 to 30) | clean-up.ts:6, 24 |
| Deleted when | `at` is 90 x 86 400 000 ms old or more (run: still there 1 ms before, gone at 90 days) | clean-up.ts:24 |
| Deletion runs | At server start, before anyone is answered, then every 3 600 000 ms | family.ts:65, family-main.ts:27-29 |
| Overwritten | `secure_delete` is on; the write-ahead log is emptied after | db.ts:45, clean-up.ts:28 |
| Read by | `admin.mjs record [days]` only. No call and no page reads the table, for parent or child | admin.ts:33-39 |
| `days` | 90 if not given. Must be over 0, else "days must be a number". Counted back from that computer's clock | admin.ts:34-36 |
| Order and form | By `seq`, oldest first. `at` (ISO, UTC), `who_kind`, `who`, `did`, `child_id`, `detail`, two spaces between (run) | admin.ts:36-37 |
| What can change or delete a line | Only the 90-day clean-up. No call, page or command edits one | clean-up.ts:24 |

What outlives the pictures in it: picture ids, laptop ids, child ids, parent names, dates, times, minute amounts, rule numbers. No address, title, site name, search words, note or child's words is put there by any of the 17 writes. Text from outside the server that does get in: a parent's name (household file), child ids (household file), picture and flag ids (made by the laptop or page, 1 to 64 of `A-Z a-z 0-9 _ -`, contract/src/primitives.ts:7) and the end time as the phone sent it, in `answered-ask` and in `pressed`/`took-back` for an opened site.

### 7.1 L's lines for the same things

L's writes work as T's do, for its six kinds. All paths are under `leftajar/`.

| What | L |
|---|---|
| Table and the one writer | `server/src/db.ts`:35, `server/src/core.ts`:16-21 |
| `signed-in` (in one transaction) | `server/src/sign-in.ts`:53-56. Guess limit first, line 47 |
| `made-code`, `joined-laptop` (in one transaction) | `server/src/laptops.ts`:20-22, 32 and 49 |
| `opened-day`, `opened-full`, `opened-small` | `server/src/handlers.ts`:24, 36, 54 |
| 90 days, deletion, log emptied | `server/src/clean-up.ts`:6, 24, 28 |
| When it runs | `server/src/family.ts`:47, `server/src/family-main.ts`:21 (hourly) |
| Overwritten | `server/src/db.ts`:44 |
| Reading it, and removing a laptop with no line | `server/src/admin.ts`:33-37, 27 |
| Parent page each 60 s | `day` per child, twice on an earlier date. No `notes`, no 4 s round (`parent/src/parent-page.ts`:19, 88, 105-106) |
| Child's page each 60 s | `myDay` only (`parent/src/child-page.ts`:59, 83-84) |
| Fetching pictures | Card `full` (`parent/src/parent-page.ts`:185), strips (`parent/src/day.ts`:55), fetched ahead (`parent/src/viewer.ts`:28), kept 16 and 800 (`parent/src/pictures.ts`:5) |

## 8. Who-did-what kept elsewhere (not the record)

| Kept | Holds | How long | Sent to the child's laptop? |
|---|---|---|---|
| `searches` (T) | parent, time, the words (sealed) | `keptDays` | Yes, on the day's page (control/search.ts:36-39) |
| `orders` (T) | who gave, who took back | `keptDays` after it ends (control/clean-up.ts:21) | Laptop receives who gave |
| `rules` (T) | who saved | versions over 90 days old go, except today's and the newest (control/rules.ts:115-119) | Laptop receives it |
| `ask_answers` (T) | who answered | 7 days (control/clean-up.ts:23) | Yes |
| `answers`, `corrections` (T) | who | `keptDays`; a correction for a day still to come stays | Yes |
| `flags` (T) | who saw | `keptDays`, only once seen (control/clean-up.ts:26) | Yes |
| Server's console log | "Internal error", its name, code and up to 8 code lines, never the message (serve.ts:5-9); "Problem: " lines about HTTPS, the picture reader, releases and clean-up (family-main.ts:12-28); one line at start (serve.ts:18). No line per call | Not set by this code | No |

Whether the web proxy in front logs requests was not checked. A picture's address holds its id and size only; every call is a POST to `/api/<name>`.

## 9. What was run

A throwaway test on a copy of T (`cp -Rc` into a temporary folder, one file, copy deleted). It made over 40 calls against a real local server with made-up children and printed the new lines after each. It passed. It backs the rows marked (run). It did not run the pages, L, or the failure cases in section 5.
