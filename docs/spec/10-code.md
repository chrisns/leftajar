# Who can see and do what on the server: what the code does

Read on 23 December 2026 in both trees as last changed, with no uncommitted change in either. No opinions: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. **LT** means both, at the same line. "fam:64 / 82" is L line 64, T line 82. Short names are in section 14.
- In every table the first row that fits wins, unless it says "all that fit".
- **(run)** means the answer was also seen from the real server code, with made-up people, on 22 December. The source has not changed since: the copies were compared byte for byte. **(L run)** means seen in L only, on 23 December, with a wider list and proper bodies. The same list was not run for T, so for T those rows are read. Everything is **PROVEN** by reading the source, and rows marked (run) or (L run) by running it too. Section 11 is **PROVEN** only as what the deploy files say. Nothing was tried on a laptop, a phone or a home network.
- Juniper and Rowan are made-up children, Alex and Sam made-up parents.
- **Not repeated here:** which pages are private (`2-code.md`), each upload's own checks and each order's length (`4-code.md` 8 and 9), how long things are kept (`5-code.md`), joining and removing (`6-code.md`), releases (`7-code.md`), what the pages draw (`9-code.md`).

| Answer | Status | Where |
|---|---|---|
| `bad-request` | 400 | api:52 / 55 |
| `unauthorised` | 401 | the same |
| `forbidden` | 403 | the same |
| `not-found` | 404 | the same |
| `conflict` | 409 | the same |
| `too-many` | 429 | the same |
| `internal` | 500, "Something went wrong" | hdl:40 / 44 |

## 1. Who is calling?

| `Authorization` | Cookie `__Host-leftajar` | The caller is | Where |
|---|---|---|---|
| `Bearer ` and the key of a laptop not removed, whose child is in the household file | Any. It is not looked at | That laptop, for that child. **Also with a good parent cookie** (run) | fam:64 / 82, lap:53-57 / 55-59 |
| There, but anything else: a removed laptop's key, an unknown key, `Basic`, `bearer` in small letters, or empty | Any. It is not looked at | Nobody. **Also with a good parent cookie** (run: `Basic` with a cookie; an unknown key and `bearer` without one. L run: a removed laptop's key, and an empty one, each with a good parent cookie) | the same |
| Not there | A session that is known, not over, whose parent is in the household file under exactly that name and with the same passphrase hash | That parent | sign:71-78 / 48-55 |
| Not there | Anything else, or none | Nobody (run) | the same |

- Nothing else says who is calling. No network address, `Host`, `Origin`, `Referer` or browser name is read anywhere in the server or contract source (searched). A call with a parent's cookie and another site's `Origin` was answered (L run).
- The caller is settled once, before the body is read (hdl:60 / 64). A call already let in is finished, even if the sign-in or key ends meanwhile. **The one exception is T's check-in** (section 7.2).
- No kind of caller exists besides laptop and parent. Both parents have the same powers.

## 2. What is asked, and in what order it is checked

### 2.1 Every request to the family server

| # | Request | Outcome | Where |
|---|---|---|---|
| 1 | Cannot be read as a web request | 400, empty | http:13 / 15 |
| 2 | `/health`, any method | 200, "ok", to anybody (run: DELETE) | fam:72 / 90 |
| 3 | Not under `/api/`: not a page in the built list. That list holds only `/` | 404, "Not found", to anybody (run) | page:16, build:26 |
| 4 | `/` with GET or HEAD | The parent page, to anybody. It holds no names and no data | page:18 |
| 5 | `/` with another method | 405, "Use GET" | page:17 |
| 6 | Under `/api/`, and it says it is over its size limit | `bad-request` "Too big". Before the name, method or caller is looked at (run) | fam:75 / 93 |
| 7 | `/api/picture/ID/SIZE` | Section 5 | hdl:34 / 38 |
| 8 | `/api/NAME`, not a known call, or with a slash after it | `not-found` "No such call", to anybody (run) | hdl:36 / 40 |
| 9 | Not POST | `bad-request` "Use POST" (run) | hdl:57 / 61 |
| 10 | The content type does not begin `application/json`. Capitals do not matter | `bad-request` "Send JSON" (run) | hdl:59 / 63 |
| 11 | `pair` or `signIn` | The caller is not looked at. On to row 14 (run) | hdl:60 / 64 |
| 12 | The caller is nobody | `unauthorised` "Unknown or missing sign-in" (run) | hdl:72 / 76 |
| 13 | The wrong kind of caller | `forbidden` "Only a laptop may do this", or "Only a parent may do this" (run) | hdl:61 / 65 |
| 14 | The body is not JSON, or ran over its limit without saying its size | `bad-request` "Body is not JSON" (run) | hdl:62 / 66 |
| 15 | The wrong shape | `bad-request`, saying which field | hdl:64 / 68 |
| 16 | Otherwise | The call is done (section 3) | hdl:67 / 71 |

- Anything after "?" is ignored. Unknown fields are ignored: `myDay` with `childId: rowan` from Juniper's laptop gives Juniper's day (run).
- Every reply made in rows 7 to 16 says `cache-control: private, no-store` and `nosniff` (hdl:30 / 34). Row 6 says only the first.

### 2.2 Size limits, bytes

| Call | Limit | Where |
|---|---|---|
| `sendMinute` | 17,000,000 | laptop:50 / 43 |
| `sendGaps` | 200,000 | fam:97 / 117 |
| T: `checkIn` | 60,000 | routes:95 |
| T: `sendCounted` | 200,000 | routes:95 |
| T: `sendClaims`, `sendPageWords` | 400,000 | routes:95, words:32 |
| T: `saveRules`, `saveWords` | 2,000,000 | routes:96 |
| Everything else under `/api/` | 20,000. Exactly 20,000 is let in (run) | fam:74 / 92 |

### 2.3 How often may it be asked?

| Call | Limit |
|---|---|
| `signIn` | Section 4 |
| `pair` | L: none. T: has a limit (`6-code.md` 4.1) |
| `sendMinute` | Minutes from one laptop in 24 hours: L 2,880, T 4,500 (`4-code.md` 8.2) |
| T: `checkIn` | One held at a time for each laptop. A second lets the first go (news:28) |
| Anything else, wrong keys and refused pictures included | None |

## 3. Every call

"Whose" says how the server knows the child. "Key": from the laptop's own key, so the laptop cannot name one. "Named": the caller gives `childId`. Every call but a parent's `signOut` was run with an empty body for each kind of caller. That shows who is let in, not that the work was done. In L every call was also run with a proper body, and gave the same (L run).

### 3.1 In both

| Call | Who | Whose | What it gives or does | Written in the record |
|---|---|---|---|---|
| `pair` | Anybody with a live code | The code's | Joins a laptop | "joined-laptop" |
| `signIn` | Anybody | - | Section 4 | "signed-in", if right |
| `heartbeat` | Laptop | Key | Saves version, number waiting, pictures failing, and when. Gives the time, newest version for this child, days kept. L: time zone too | No |
| `sendMinute` | Laptop | Key | Saves pictures | No |
| `sendGaps` | Laptop | Key | Saves 1 to 500 gaps | No |
| `myDay` | Laptop | Key | One day of its own child, from every laptop of theirs | "opened-day" |
| `overview` | Parent | All children | Names, every laptop not removed, newest version on any channel | No |
| `makePairingCode` | Parent | Named | A code | "made-code" |
| `day` | Parent | Named | One day of that child | "opened-day" |
| `signOut` | Parent | - | Ends this session | No |
| a picture | Parent, or laptop | The picture's own | Section 5 | "opened-full" or "opened-small" |

Where: api:20-40 / 21-41, hand:12-40 / 13-41.

### 3.2 T only

| Call | Who | Whose | What it gives or does | Written in the record |
|---|---|---|---|---|
| `checkIn` | Laptop | Key | Orders, minutes used yesterday and today, answers of the last 7 days | No |
| `myRules` | Laptop | Key | Today's rules, and the newest if they start later | No |
| `sendCounted` | Laptop | Key | Saves 1 to 500 counted minutes | No |
| `sendClaims` | Laptop | Key | Saves 1 to 100 "For school" or "finding out" | No |
| `ask` | Laptop | Key | Saves a question | No |
| `sendPageWords` | Laptop | Key | Saves words from 1 to 8 pages | No |
| `raiseFlag` | Laptop | Key | Saves a call for help | No |
| `myNotes` | Laptop | Key | What was said and found on one day | "opened-notes" |
| `control` | Parent | All children | Section 6.2 | No |
| `press` | Parent | Named | Gives, stops, moves the end of fun, or opens a site | "pressed" |
| `takeBack` | Parent | Named | Takes an order back | "took-back" |
| `answerAsk` | Parent | The question's own. No child is named | Yes or no | "answered-ask", and "saved-rules" if a site is opened for always |
| `saveRules` | Parent | Named | New rules | "saved-rules" |
| `notes` | Parent | Named | The same as `myNotes` | "opened-notes" |
| `answer` | Parent | Named | Says what some time was | "answered-time" |
| `correct` | Parent | Named | Gives minutes back, or takes them | "corrected" |
| `saveWords` | Parent | The household's | The lists of marked words and topics | "saved-words", with no child |
| `search` | Parent | Named | Searches the days kept | "searched" |
| `flagPicture` | Parent | Named | A parent's own flag | "flagged" |
| `sawFlag` | Parent | Named | Says a flag was seen | "saw-flag", the first time only |

Where: routes:32-89, ctl:22-44.

### 3.3 A parent names a child who is not in the household file

| Call | Outcome | Where |
|---|---|---|
| `makePairingCode`, `day`; T: `press`, `saveRules`, `notes`, `answer`, `correct`, `flagPicture` | `not-found` "No such child" (run for `day`, `press`, `saveRules`, `notes`) | lap:11, ans:65, flags:46 |
| T: `takeBack` | Looks only for an order with that child's id. None: "No such order" (run) | orders:66 |
| T: `sawFlag` | Looks only for a flag with that child's id. None: "No such flag" | flags:63 |
| T: `search`, turned off | "Searching is not turned on". The child is not looked at (run) | search:16 |
| T: `search`, turned on | "No such child", if the words hold a letter or number (run) | search:18 |

## 4. Signing in

### 4.1 One try

| # | Input | Outcome | L | T |
|---|---|---|---|---|
| 1 | Name blank or over 300 once spaces at the ends are cut. Passphrase empty or over 500 | `bad-request` (L run). Not counted | api:23 | api:24 |
| 2 | 10 tries on this count in the last 600,000 ms | `too-many` "Too many wrong tries. Try again in ten minutes". The passphrase is not checked, and this try is not counted (run). Still so 599,999 ms after the tries, and over at 600,000 (L run) | sec:49, sign:47 | sec:47, sign:26 |
| 3 | L only: a browser not known (4.3), and 50 tries are being checked or waiting | `too-many` "Too many people are signing in. Try again in a minute". Counted | sign:35 | none |
| 4 | No parent has the name | `unauthorised` "That name and passphrase do not match", after the same work as for a real name. Counted (run) | sign:48-50 | sign:27-28 |
| 5 | The passphrase is wrong | The same words. Counted (run) | sign:50 | sign:28 |
| 6 | Right | In. That count goes back to 0 (run). A new session, "signed-in" in the record | sign:51-57 | sign:29-35 |

- **Name:** capitals do not matter, and spaces at the ends are cut (run). **Passphrase:** compared exactly. One space after it is wrong (run). Different ways of storing the same accented letter are the same (sec:21).
- L checks tries from unknown browsers one at a time (sign:34-40). T checks all at once.
- A try is counted before it is checked, so right tries under way count too.

### 4.2 Which count does it go on?

| The name | L | T |
|---|---|---|
| A parent's, from a browser known for that parent | That browser's own count, from its cookie | Counted differently (its `sign-in.ts`) |
| A parent's, otherwise | The typed name's count, in small letters | Counted differently (its `sign-in.ts`) |
| Not a parent's | The typed name's count. An 11th made-up name in a row is still `unauthorised` (run) | Counted differently from L, and not as a parent's name is (run) |
| Counts held | At most 10,000, then the oldest go (sec:47) | Not the same as L (its `sign-in.ts`) |

L sign:43-47. T sign:24-26. Counts are in memory: a restart wipes them. Sam's full count did not stop Alex (L run). A session that already exists goes on working while its parent's count is full.

### 4.3 The two cookies

| | `__Host-leftajar` | `__Host-leftajar-known` |
|---|---|---|
| In | LT | L only |
| Given | At each right sign-in | At each right sign-in |
| Holds | 32 random bytes. The server keeps only its SHA-256 | A sealed note of the parent's name and passphrase hash |
| Lasts | 2,592,000 s (30 days) from signing in. Use does not lengthen it | 34,560,000 s (400 days) |
| Does | Signs in | Only chooses the count in 4.2. By itself it opens nothing |
| At sign-out | Cleared | Left |
| Stops working | Section 4.4 | When the passphrase, name or picture key changes |
| Marked | `Path=/; HttpOnly; Secure; SameSite=Strict` | The same |

L sign:7-12, 25-30, 59. T sign:7-9, 36.

### 4.4 When a session ends

| Event | This session | The parent's others | The other parent's | Laptop keys |
|---|---|---|---|---|
| Sign out | Ends. The cookie is cleared | Go on (run) | Go on | Go on |
| Sign out, with a session already over | `unauthorised` (L run), and the cookie is not cleared | - | - | - |
| 30 days since signing in | Works at 1 ms before. Ends at the very moment (run) | Each has its own 30 days | The same | Go on (run) |
| No use for any time | Goes on | Go on | Go on | Go on |
| A new passphrase hash in the household file, and a restart | Ends | End | Go on | Go on |
| The parent is taken out, and a restart | Ends (run) | End | Go on | Go on |
| The parent's name is changed in the file, even one capital, and a restart | Ends | End | Go on | Go on |
| The same name and hash are put back, and a restart | Works again, if its 30 days are not up | The same | - | - |
| The household file is changed, with no restart | Goes on. The file is read only at start | The same | The same | The same |
| The server restarts, nothing changed | Goes on | Go on | Go on | Go on |

sign:62-66, 74-77 / 39-43, 51-54; fmain:17 / 22. There is no limit on how many sessions a parent has, and no list of them.

### 4.5 When a laptop's key ends

| Event | From when |
|---|---|
| Removed by command | The next call (run: 401) |
| The same install joins again, for either child | The next call |
| Its child is taken out of the household file, and a restart | The next call (run). Put back, the same key works again |
| Age | Never. It worked after 4,000 days (run) |

lap:43-49, 53-57 / 45-51, 55-59. More in `6-code.md` 8.

## 5. One picture

`GET /api/picture/ID/full` or `/small`. No link opens one without a caller.

| # | Input | Outcome | Where |
|---|---|---|---|
| 1 | Not GET, HEAD included | `bad-request` "Use GET", to anybody (run) | hdl:46 / 50 |
| 2 | The caller is nobody | `unauthorised` (run) | hdl:47 / 51 |
| 3 | The id is not 1 to 64 of `A-Za-z0-9_-`, or the size is not `full` or `small` | `not-found` "No such picture" (run) | hdl:49 / 53 |
| 4 | No such picture | The same | hand:48-53 / 49-54 |
| 5 | `keptDays` old or older, file still there or not | The same. With 7 days it opens at 1 ms before, and not at 7 days (run) | the same |
| 6 | The caller is a laptop, and the picture is filed under the other child | The same, word for word (L run). Nothing is noted | hand:50 / 51 |
| 7 | `small`, and the laptop never made one | The same | hand:51 / 52 |
| 8 | The file is gone | The same | pf:27 |
| 9 | The file cannot be opened with our key | `internal` | pf:30 |
| 10 | The look cannot be written in the record | `internal`. **The picture is not given** (L run) | hand:54 / 55 |
| 11 | Otherwise | The picture | hand:55 / 56 |

| Who asks | Filed under Juniper | Filed under Rowan |
|---|---|---|
| Alex or Sam | Opens (run) | Opens (L run) |
| Juniper's laptop, whichever of their laptops took it, removed ones too | Opens (run) | Row 6 |
| A laptop that took it for Juniper, and was then joined to Rowan | Row 6 | Opens |
| Alex or Sam, when Juniper is no longer in the household file | **Opens** (run). `day` for Juniper gives `not-found` (run) | Opens |

A picture is filed under the child its laptop belonged to when it arrived (min:71-74 / 70-73). The household file is not asked about a picture (hand:48-50 / 49-51).

## 6. What each may see

### 6.1 A day, and what was said about it

| Question | Answer | Where |
|---|---|---|
| Is the child's day the same as the parents'? | Yes, one function gives both. Byte for byte the same (run) | hand:22-37 / 23-38 |
| T: are the child's notes the same as the parents'? | Yes, the same (run) | ctl:30, 37 |
| Which laptops are in it? | All of that child's, removed ones too if they have anything on that day | dv:22-30 |
| Which dates may be asked for? | Any real date. One too old or still to come gives a day with nothing kept in it, not an error (run: 0001 to 9999). 30 February is `bad-request` (run) | hdl:63 / 67 |
| No date given | Today, by the household's time zone | dv:19 |

A day holds: the child's name, the date, days held, time zone, days kept, and for each laptop its id, name, minutes (addresses, titles, where windows were, picture ids) and gaps with a reason (views:7-14, laptop:75-84 / 68-77).

T's notes hold: buttons pressed with the child's words, parents' answers and corrections, counted minutes, messages found, marks, suggestions, flags, what is worth a look, what was not shown, how much was read, both lists of family words, and searches made on that day (cviews:19-32).

### 6.2 Who is given what

"Laptop" is the child's own. The other child's laptop is given nothing in any row but those marked *.

| Thing | A parent | Laptop | Where |
|---|---|---|---|
| Pictures, addresses, titles, gaps | Every child's | Its own child's | 5, 6.1 |
| Children's names | All | Its own, at joining and in a day | hand:30 / 31, dv:31 |
| Laptops: name, version, last heard, last picture, number waiting, pictures failing | All not removed | Not given. A day has names and ids only | lap:72-77 / 74-79 |
| Days kept, time zone * | In a day | In a day and each heartbeat | hand:18 / 19 |
| A removed laptop, as removed | Not said | Not said | lap:73 / 75 |
| Who looked, and at what | **No call gives it** | **No call gives it** | section 9 |
| Who has a sign-in | No call gives it. `signIn` gives back your own name | No call gives it | api:23 / 24 |
| T: rules, with who saved them and when | Today's, and the newest if later | The same | rules:31-34 |
| T: orders in force, with the parent's name | With how each laptop answered. Also those that ended in the last 24 hours | In force only | orders:78, 97 |
| T: orders taken back | Those a laptop may still be obeying, and who took them back | Only left out | orders:114 |
| T: fun and trust time used | Today | Yesterday and today | ctl:53, chk:34 |
| T: questions | All waiting, and those answered since 04:00 | Not given back | asks:84-91 |
| T: answers to questions, note and parent's name | With the question | The last 7 days' | asks:80 |
| T: a call for help | Unseen ones however old, and in that day's notes | In that day's notes, with who has seen it and when | flags:73-77 |
| T: a parent's flag, and its words | In that day's notes | The same (run) | flags:73 |
| T: what a parent searched for, who and when | In the notes of the day they searched | The same (run) | search:36 |
| T: the lists of marked words and topics * | The household's | The household's: **every child is given the same lists** (run) | flags:90, notes:20 |
| T: is searching on? | Yes | Not given | ctl:32 |
| Newest version * | The newest on any channel | Its own child's channel | fam:57 / 75 |
| T: why a laptop refused its rules, last check-in | Yes | Not given | chk:43 |
| Why a picture was left out | Not held. The reason is `not-pictured` for all | The same | laptop:101-116 / 94-109 |

### 6.3 What the server refuses to keep, whoever sends it

| Input | Outcome | Where |
|---|---|---|
| A window whose address may not be pictured, by the server's own list | Kept as "not pictured", with only where the window was. The answer is success | min:24-25 / 24 |
| L: a title that repeats a search for a help service | The same | min:24 |
| L: a page on the family server's own address | The same | min:24 |
| T: a page on the family server's own address | **No such check.** It is kept if the list allows it | min:24 |
| T: a question about a help site | `bad-request` | asksc:16 |
| T: rules or an order that name a help site | `bad-request` | rulesc:105, rules:67-79 |

## 7. What a laptop may do

### 7.1 T: when it names something of the other child's

| Rowan's laptop sends | Outcome | Where |
|---|---|---|
| "Done" for Juniper's order | Success, nothing kept. The same as for an order that does not exist | orders:88 |
| Words from Juniper's picture | Success, nothing kept (run) | flags:14 |
| A question with an id Juniper's laptop used | `bad-request` "That id was used before" (run) | asks:28 |
| A call for help with an id Juniper's laptop used | The same (run) | flags:37 |
| A call for help about Juniper's picture | Success. Kept under Rowan, with that picture's id (run). The picture still does not open for Rowan | flags:39-41 |
| LT: a minute with a picture id already used by any laptop | `bad-request` "A picture id was used before" | min:75 / 74 |
| LT: a minute or gap id used by another laptop | No clash. Those ids belong to one laptop | db:21, 31 / 22, 32 |

An id used before by another laptop **of the same child** gets the same answers as in rows 3 and 4.

### 7.2 T: the check-in that waits

| Input | Outcome | Where |
|---|---|---|
| `waitSeconds` 0 to 25, 0 if not said | The most it is held | routes:39 |
| Something is not yet confirmed: an order, or newer rules | Held 2,000 ms at most | chk:15, 27-28 |
| There is news this laptop was not told, or the server has restarted | Answered at once | news:29 |
| A parent does `press`, `takeBack`, `answerAsk`, `saveRules`, `answer` or `correct` for this child | Answered at once | ctl:33-39 |
| A parent does `saveWords`, `flagPicture`, `sawFlag` or `search` | Not woken | ctl:40-43 |
| It is removed by command while held | Not woken. When the wait ends: `unauthorised` | chk:30 |
| It joins again while held | The same: `unauthorised` for the old key | chk:30 |

What it said in that call, such as "done", is saved before the wait, and stays saved (chk:21-26).

### 7.3 What no laptop call can do

Change rules, orders, answers, corrections, words or flags already raised, or withdraw a question. Each of those calls is `forbidden` for a laptop (run), or does not exist.

## 8. T: what a parent may do, and the other parent

### 8.1 Before it is done (all must hold)

| Call | Needs | If not | Where |
|---|---|---|---|
| `press`, a yes, `correct` | Rules in force for the child on that day | `conflict` "There are no rules yet for today..." (run for `press`) | rules:71 |
| `saveRules` | The household's time zone. Nothing that shuts or charges for the built-in homework pages. No help site. At most 240 fun minutes a day | `bad-request` | rules:73-79, rulesc:104-115 |
| `answer`, `correct` | The laptop is or was this child's | `not-found` "No such laptop" (run) | ans:66 |
| `answer` | Ends no more than 120,000 ms ahead, and less than `keptDays` ago | `bad-request` | ans:25-26 |
| `flagPicture` | A picture of this child's, not past its days | `not-found` "No such picture" (run) | flags:54-55 |
| `search` | `LEFTAJAR_SEARCH` is "on". The deploy file says "off" | `not-found` (run) | search:16, family.yaml:47 |
| `search` | A letter or a number in the words | `bad-request` "Nothing to search for" (run) | search:17 |
| `search` | A laptop of this child, not removed, that last reported 0.3 or newer | `conflict` (run: 0.2.9 no, 0.3.0 yes) | search:20 |

### 8.2 Alex, then Sam

| Alex has | Sam then | Outcome | Where |
|---|---|---|---|
| Pressed something | Presses something of their own | Both stand, each with its own name | orders:15-27 |
| Pressed something | Sends the same press with the same id | `conflict` (run) | orders:21-22 |
| Pressed something | Takes it back | Done (run). An order that is over can be taken back too | orders:64-74 |
| Taken it back | Takes it back again | Success. Alex's name stays | orders:68 |
| Answered a question | Answers it, even the same way | `conflict` "Alex has already said yes" (run) | asks:42 |
| Said no to a question | Presses `give` | Done: a press does not look at questions | orders:15 |
| Saved rules | Saves rules begun from the older ones | `conflict` (run) | rules:46 |
| Saved rules | Saves rules begun from Alex's | Done. Any parent may change any rule | rules:48 |
| Saved words | Saves words, saying what they began from, and it is out of date | `conflict` (run) | flags:85 |
| Saved words | Saves words, not saying what they began from | Done. Alex's are replaced (run) | flags:83-86 |
| Said time was school | Says it was their own interest | Both are kept (run). In the sum of minutes, "school" stands | ans:19-32, claims:48 |
| Given an answer | Makes a correction from it | `bad-request` "First say what it was" (run) | claims:75 |
| Seen a flag | Says they have seen it | Success, and Alex's name stays. It left both parents' lists when Alex saw it | flags:67, 77 |
| Raised a flag | Opens the page | It is not in the unseen list: Alex counts as having seen it (run) | flags:57 |

The same call sent again by the **same** parent, with nothing changed, is a success and does nothing more: `press`, `takeBack`, `answerAsk`, `answer`, `correct`, `flagPicture`, `saveRules`, and `saveWords` when it says what it began from. It is not recorded twice.

### 8.3 `correct`: giving back or taking minutes, in order

| # | Input | Outcome | Where |
|---|---|---|---|
| 1 | There is no such answer, or it is not this parent's, or not this child's | "First say what it was" (run) | claims:75 |
| 2 | Another laptop, or outside the time answered for | "Outside the time you answered for" | claims:76 |
| 3 | A day of play before today | "That day is over" | claims:77 |
| 4 | Give back, and the answer was not "school" | "Only time for school is given back" | claims:84 |
| 5 | Give back more than the fun minutes counted there, less any given back already | "More than was used" (run) | claims:85 |
| 6 | Give back, otherwise | Done (run) | claims:85 |
| 7 | Take, and the rules say never | "You chose never to take minutes" | claims:87 |
| 8 | Take, and the answer was not "own interest" | "Only their own interest can cost minutes" | claims:88 |
| 9 | Take more than was counted as trust time under "For school", less any taken already | "More than was called school" | claims:91 |
| 10 | Take, making more than half of that day's fun minutes, rounded down | "Never more than half of a day" | claims:93 |
| 11 | Take, otherwise | Done | claims:93 |

Each refusal is `bad-request`. A correction cannot be taken back: `conflict` (run, orders:71).

## 9. The record of who did what

### 9.1 One line

| Field | Value |
|---|---|
| When | The server's clock |
| Who | A parent's name, or a laptop's id |
| What, child, detail | 9.2 |
| Kept | 90 days, whatever `keptDays` is (clean:6, 24) |
| Read by | `admin.mjs record` only. No call and no page gives it |

### 9.2 What is written as the detail

| Line | Detail | Where |
|---|---|---|
| signed-in, made-code, joined-laptop | None | sign:56 / 34, lap:22, lap:49 / 51 |
| opened-day; T: opened-notes | The date | hand:24, 36 / 25, 37; notes:27 |
| opened-full, opened-small; T: flagged | The picture's id | hand:54 / 55, flags:58 |
| T: pressed, took-back | Kind, minutes and day or times. For a site: what as, and until when, not which site | orders:125-131 |
| T: answered-ask | Yes or no, minutes, "a site as ...", not which site | asks:47 |
| T: answered-time | What was said, from and to | ans:29 |
| T: corrected | Way, minutes, day | ans:53 |
| T: saved-rules | Version, start day, each number or choice changed from and to, and how many sites were added, removed or changed | rules:88-107 |
| T: saved-words | How many of each. No words, no child | flags:87 |
| T: searched | Nothing. The words are kept apart, sealed, for `keptDays` | search:25-26 |
| T: saw-flag | The flag's id | flags:64 |

### 9.3 When

| Event | Written? | Where |
|---|---|---|
| A day is given, with pictures in it or not | One line each time it is asked for. An open parent page asks for each child every 60,000 ms | hand:24, 36 / 25, 37; parent:88, 105 / 98, 117 |
| A picture is given, small ones too | One line each | hand:54 / 55 |
| `overview`; T: `control`, `checkIn`, `myRules` | No | hand:28 / 29, ctl:23-32 |
| A wrong passphrase, a wrong code, a wrong key, a refused picture, any refusal | No | sign:50 / 28 |
| Signing out | No | sign:62 / 39 |
| Anything a laptop sends to be kept, a call for help included | No | hand:16-21 / 17-22, ctl:25-29 |
| Anything done with `admin.mjs` | No | admin:19-41 |
| The line cannot be written | The call is `internal`, and what was asked for is not given or not done (L run: a day, a picture, a sign-in, a code). `overview` and `sendMinute` still work, as they write no line (L run). In one step with the change for all but looking at a day, notes or a picture, which change nothing | sign:53-57 / 31-35, orders:17-27 |

## 10. The person at the server

### 10.1 Commands. No name or passphrase is asked for

| `node admin.mjs` | Does | Needs |
|---|---|---|
| `new-key` | Prints a new picture key | Nothing |
| `passphrase` | Turns a typed passphrase of 12 characters or more into a hash for the household file | Nothing |
| `laptops` | Lists every laptop, removed ones too: id, child's id, name, version, last heard | The data folder |
| `remove-laptop ID` | Ends its key (`6-code.md` 8) | The data folder |
| `record [days]` | Prints the record, newest last. 90 days if not said. Any number over 0 | The data folder |
| Anything else | Prints this list, ends with 2 | - |

admin:11-48, sec:24. The same in L and T.

### 10.2 Only by changing a file and restarting

| Thing | Where it is | Limits |
|---|---|---|
| Who the parents are | Household file | 1 or more. No upper limit. No two the same, capitals aside |
| A parent's passphrase | Household file, as a hash | Section 4.4 |
| The children | Household file | 1 or more. No two ids the same |
| Days kept | Household file | 1 to 30 whole days |
| T: searching on or off | `LEFTAJAR_SEARCH` | "on" or "off". Not set is off. Anything else: does not start |

house:20-41 (LT), settings:13-17 (T). A file with a missing or an extra field stops the server from starting (house:43-48).

### 10.3 With the disk but not the picture key

| Can be read | Cannot be read |
|---|---|
| Laptop names, ids, versions and times; children's ids; when each minute and gap was, and the gap's reason; picture ids; sessions, codes and keys as hashes only; the whole record | Pictures, addresses, titles, where windows were |
| T: who gave each order, answer and correction, and when; days, minutes and "school", "own interest" or "not sure"; counted minutes and kinds; when questions, flags and searches were made, and who saw a flag | T: the orders themselves, rules, questions, notes on answers, the child's words, words from pages and pictures, flags' words, searches, the family's lists |

db:10-39 / 11-40, tables:8-62. The key comes from the environment, and the household file is separate. Data folder: `pictures` 0700, database 0600 (fam:41-45 / 50-63).

The log holds the kind of a fault and up to 8 lines of where in the code. It holds no message, name or address (serve:5-9).

## 11. Where a call can come from

From the deploy files as they are in both trees. Whether the cluster obeys them was not tried.

| From | To | Outcome | Where |
|---|---|---|---|
| The cluster's front door (Traefik) | Family server, port 8080, every path | Let through | net:11-21, ingress:16-23 |
| Any other program in the cluster, the public side too | Family server | Not let through | net:7-21 |
| The Cloudflare tunnel | Family server | Not named, so 404. Not let through either | tunnel:7-10 |
| The Cloudflare tunnel | Update server: `/update/`, an optional folder of 1 to 20 of `a-z0-9-`, then `update.xml` or `leftajar-NUMBERS.crx` | Let through, to anybody | tunnel:8 |
| The Cloudflare tunnel | Any other path | 404 | tunnel:10 |
| Family server or update server | Anywhere | Not let out | net:22, 41 |

The update server knows no caller. It gives the same to everybody (`7-code.md` 8.3). It does not start if it is given the picture key, data folder or household file (umain:7-9). The family server has no `/update/` page of its own (page:16).

## 12. Not in the code

No call or command does any of these, in L or T: sections 3 and 10 are the whole list.

| Thing | What there is instead |
|---|---|
| A sign-in for a child | The laptop's key |
| Different powers for the two parents, or a third kind of person | Every parent in the file has all of section 3 |
| Sign out everywhere | A new passphrase hash and a restart |
| A lock after a quiet spell | 30 days from signing in |
| Removing a laptop from the page | `admin.mjs remove-laptop` |
| Seeing the record on a page | `admin.mjs record` |
| Keeping, locking away, removing or exporting one picture | Pictures go when their days are up |
| A picture on demand, or a live view | One a minute, from the laptop |
| Withdrawing a question or a call for help | None |

## 13. Where L and T differ, and every number

| Thing | L | T |
|---|---|---|
| Calls | 10 | 30 |
| Made-up names at sign-in | A count each | One count for all |
| A browser that has signed in before | Has its own count | Counted differently |
| Line for checking passphrases | One at a time, 50 at most | None |
| Limit on codes | None | Has one |
| Our own pages in an upload | Refused | Not checked |
| Time zone in the heartbeat's reply | Yes | No |

| Number | What |
|---|---|
| 10 in 600,000 ms | Sign-in tries on one count |
| 50; 10,000 | L: waiting to be checked; counts held |
| 30 days; 400 days | A session; L: a known browser |
| 1 to 500; 1 to 300 | Characters in a passphrase at sign-in; in a name |
| 12 | Fewest characters when a hash is made |
| 32 bytes | A session or laptop key |
| 90 days | The record |
| 1 to 30 days | `keptDays` |
| 25 s; 2,000 ms | T: longest check-in; when something is not confirmed |
| 24 hours; 7 days | T: ended orders shown to a parent; answers shown to a child |
| 120,000 ms | T: how far ahead an answer may end |
| 240 minutes | T: most fun in a day's rules |
| Half, rounded down | T: most that can be taken from a day |

## 14. Short names

Contract, in `contract/src/`: api, hdl `handler.ts`, laptop, views, routes (T), words (T), asksc `asks.ts` (T), claims `claims.ts` (T), rulesc `rules.ts` (T), cviews `control-views.ts` (T).

Server, in `server/src/`: fam `family.ts`, fmain `family-main.ts`, umain `updates-main.ts`, sign `sign-in.ts`, sec `secrets.ts`, lap `laptops.ts`, hand `handlers.ts`, min `minutes.ts`, dv `day-view.ts`, db, http, page `parent-page.ts`, pf `picture-files.ts`, house `household.ts`, clean `clean-up.ts`, settings, serve, admin.

T only, in `server/src/control/`: ctl `control.ts`, chk `check-in.ts`, news, orders, asks, rules, ans `answers.ts`, flags, notes, search, tables.

Others: parent `parent/src/parent-page.ts`, build `parent/scripts/build.ts`, net `deploy/network-policy.yaml`, ingress `deploy/family-ingress.yaml`, tunnel `deploy/cloudflared-config.yaml`.

One number is given where the file or line is the same in both, or the row is T only.
