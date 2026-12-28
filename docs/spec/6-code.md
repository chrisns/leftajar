# Joining, rejoining and removing a laptop: what the code does

Read on 22 December 2026 from two trees, with no uncommitted change in either. Checked again on 23 December: neither tree had changed, and every line number was looked up.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. T grew from an older L, so it lacks some of what L has now (section 13).
- A place is written "lap:39 / 41": the L line, then the T line. One number alone is the same in both, unless the row says L or T. File names are in section 14.
- In every table the rows are tried from the top and the first that fits wins, unless it says "all of these happen".
- Everything was read from the source. Section 15 lists what was also run, against the pretend Chrome and the real server code of each tree's own tests. The rest was read only.
- What Chrome itself does is only as the code expects it. Nothing here was tried on a Chromebook.

## 0. The words used

| Word | Exactly |
|---|---|
| Install id | A random id the extension makes the first time it finds none saved, and keeps (state:18 / 13) |
| Place | One row in the server's `laptops` table: one install id with one child. The pair is unique (sdb:16 / 17). Its id is `deviceId` |
| Token | 32 random bytes. The laptop keeps it. The server keeps only its SHA-256 (secrets:5). It has no end date |
| Joined | The laptop has a saved place and token |
| Refused | Joined, and the last call that settled it was answered `unauthorised` (send:29 / 30) |
| Removed | The place has no token hash and has a `removed_at` time. The row itself is never deleted: neither tree has any code that does |

## 1. A parent makes a code

### 1.1 The page

| Input | Outcome | Where |
|---|---|---|
| The child has no laptop that is not removed | The button says "Join a laptop" | ppage:170 / 187 |
| The child has one or more | "Join another laptop" | the same |
| T: limits have not yet been asked for once | The whole Laptops section, with the button, is not drawn. It is drawn once that try ends, well or badly | ppage:184 |
| The button is pressed | A box opens saying "Making a code". A code is asked for at once | ppage:134 / 146 |
| The server answers | "When the laptop asks for a code, type this one:", then the code as XXXX-XXXX, "It works once, until HH:MM" and "Everything that laptop pictures will be kept under NAME's name." | ppage:139 / 151 |
| `unauthorised` | Back to the sign-in page: "You have been signed out. Sign in again." | in the catch after it |
| Any other failure at all | "The server at home did not answer. Close this and try again." | ppage:144 / 156 |
| Done is pressed | The box closes and the page is read again. The code still works | ppage:136 / 148 |

The box does not notice when the laptop joins, and does not count down.

### 1.2 The server

| Input | Outcome | Where |
|---|---|---|
| The caller is not a signed-in parent | A laptop: `forbidden`. Nobody known: `unauthorised` | handler:61 / 65, handler:72 / 76 |
| The child id is not in the household file | `not-found`, "No such child" | lap:11 |
| Otherwise | A new code. It replaces that child's last one, used or not. The other child's code is left alone. "made-code" goes in the record with the parent's name | lap:21 |

| The code | Value | Where |
|---|---|---|
| Letters and numbers | 8, from 32: no 0, 1, I or O. 40 bits | secrets:9 |
| Life | 600,000 ms. It must be used before that moment: at exactly 600,000 ms it is dead | lap:7, lap:39 / 41 |
| Uses | 1 | lap:39 / 41 |
| At most alive | One for each child | sdb:18 / 19 |
| Kept as | SHA-256 only. Dead ones go at the next clean-up: at each start and each hour | cleanup:22, fmain:23 (L), fmain:29 (T) |

## 2. What the laptop shows before joining

### 2.1 What opens, and when

| Event | Joined | Refused | Outcome | Where |
|---|---|---|---|---|
| Installed for the first time | No | - | The set-up page opens by itself | worker:235 / 250 |
| Installed for the first time | Yes | - | Nothing opens | the same |
| Updated, or the browser starts | Any | Any | Nothing opens | the same |
| The sign is pressed | No | - | Set-up page | worker:224 / 239 |
| The sign is pressed | Yes | No | My pictures | the same |
| The sign is pressed | Yes | Yes | Set-up page | the same |
| My pictures is opened by its own address | No | - | Goes to the set-up page | xday:12 / 13 |
| My pictures is opened by its own address | Yes | Yes | Stays there: "This laptop is not joined up any more. Please tell a grown-up." and up to 30 minutes not yet sent | child:67 / 74, xday:23 / 24 |

If the page is already open in a tab, that tab comes forward. If there is no window, one is made (worker, `openOurPage`).

### 2.2 The set-up page

| Input | Outcome | Where |
|---|---|---|
| Chrome has not yet given the managed settings | "One moment...". It asks again for ever: each try is given 3,000 ms | setup:8, addr:11 |
| Joined and not refused | "This laptop has joined. It belongs to NAME." and a button to the pictures. No form | setup:16 |
| Joined and refused | A card: "The server no longer knows this laptop. Join it again with a new code. Pictures not yet sent are kept if it is for the same child." Then the notice and the form | setup:18 |
| Not joined | The notice and the form | setup:19 |
| Any notes are saved | Also shown, folded, newest first. At most 20 are kept | setup:23, worker:61 / 64 |

The state is read once, when the page opens. It does not follow later changes.

| Field | Shown | Filled with | Where |
|---|---|---|---|
| Server address | Only if there is no managed `serverUrl`, or it is empty | Nothing | setup:39 |
| A name for this laptop | Always | The managed `laptopName`, or nothing. It can be changed | setup:40 |
| Code from the parent page | Always | Nothing | setup:41 |

All three must be filled in for the page to send. The button is dead while a try is under way. There is no tick or timer for having read the notice.

## 3. "Join" is pressed: the checks on the laptop, in order

| # | Check | If it fails, the words | Where |
|---|---|---|---|
| 1 | The message comes from one of our own pages | No answer at all | worker:250 / 267 |
| 2 | Not joined, or refused | "This laptop has already joined." | worker:185 / 208 |
| 3 | Chrome gives the managed settings within 3,000 ms | "Chrome is still getting this laptop's settings. Try again in a moment." An error, unlike a silence, counts as "no settings" | addr:12 |
| 4 | With no managed address, the typed one is an address | "That is not a web address." | addr:20 |
| 5 | ...and is https, or http to `localhost`, `127.0.0.1` or `[::1]` | "The address must start with https." | addr:22 |
| 6 | The code, in capitals and with spaces and hyphens taken out, is 8 of the 32 letters | "The code is 8 letters and numbers. Check it and try again." | worker:189 / 212, claptop:11 |
| 7 | The name is not blank | "Give the laptop a name." | worker:191 / 214 |
| 8 | A managed address passes checks 4 and 5 | The same words as 4 and 5 | worker:192 / worker:215 |
| 9 | The name is 300 characters or fewer | The check's own technical text, cut at 200 characters | prim:12, client:19 |

| The address | Outcome |
|---|---|
| Typed with no `https://` | It is put in front |
| Has a path, "?" or "#" | Only the scheme, name and port are kept |
| Managed and typed both there | The managed one is used. The typed one is ignored and not saved |

Where: addr:20 , addr:23, worker:187 / 210.

Nothing makes two joins wait for each other. If two set-up pages press Join before either has finished, both pass check 2, both codes are used up, and the laptop ends as the one that finished last (T run, L read).

Then one call, `pair`, with the code, the name, the install id and the version. It is given 20,000 ms and is not tried again by itself (worker, `call('pair'`).

## 4. The server answers a join

### 4.1 Is the request taken?

| # | Input | Outcome | Is the code used up? | Where |
|---|---|---|---|---|
| 1 | Body over 20,000 bytes | `bad-request` | No | family:74 / 92 |
| 2 | Not POST, not JSON, or a field missing or misshapen: code not 8 of the 32 in capitals, install id not 1 to 64 of `A-Za-z0-9_-`, name blank or over 300, version not one Chrome takes | `bad-request` | No | handler:63 / 67, claptop:13 |
| 3 | **T only:** the limit on tries, shared by everybody, has been reached | `too-many`. This one is not counted | No |
| 4 | No live code matches | `not-found`, "That code is wrong, used or too old" | - | lap:33 |
| 5 | It matches, but its child is no longer in the household file | The same `not-found` | **Yes** | lap:41 / 43 |
| 6 | It matches | Joined (4.2) | Yes | lap:39 / 41 |

L has no limit on wrong codes. T has one limit shared by everybody, which has a weakness of its own (lap:34).

Nobody has to be signed in, and the laptop's address or network is not looked at (capi:21 / 22).

### 4.2 Which place it gets

All of a row's outcomes happen in one step, with the code being used up. If any part fails, none of it happened and the code still works (lap:32 / lap:32).

| This install id with this child | This install id with the other child | Outcome |
|---|---|---|
| Never seen | Never seen, or removed | A new place. New token |
| Never seen | Live | A new place. New token. The other child's place is removed |
| Live | Any | **The same place.** New token, and the old one stops at once |
| Removed | Never seen, or removed | **The same place, live again.** New token |
| Removed | Live | The same place, live again. New token. The other child's place is removed |

Where: lap:43 / 45 removes, lap:46 / 48 to lap:48 / 50 makes or revives.

A place is never matched by the laptop's name, its account, or its hardware. A lost install id always means a new place, and the old one stays live in the list until it is removed by hand.

| Kept in the place | On a new place | On a join to a known place |
|---|---|---|
| Id | New | The same |
| Name, version | As sent | As sent now |
| Token | New | New |
| First joined | Now | **Not changed** |
| Removed at | None | Cleared |
| Last heard, last picture, waiting, "pictures failing" | None, none, 0, no | **Not changed until the next heartbeat or picture** |
| Its pictures, minutes and gaps | None | All still there, until their days are up |
| T: its counted minutes, claims, order answers, last check-in | None | All still there |

"joined-laptop" goes in the record, with the child and the place, and no word on whether it was new, again or handed over (lap:49 / 51).

### 4.3 What it is told

| Field | L | T |
|---|---|---|
| Place id, token, child's name, days kept | Yes | Yes |
| Child id, server's time, household time zone | Yes | **No** |

lap:50 / lap:52. Which folder of releases the laptop's policy follows is not asked or compared. From then on it is told the newest version in the folder named for its child in the household file (family:57 / 75).

## 5. When joining fails: what the laptop says

| What came back | Words on the set-up page | Where |
|---|---|---|
| The network failed, or nothing in 20,000 ms | "The server did not answer. Check the address and that the laptop is online." | worker:260 / 277 |
| Our `internal` error, or any other error status without our error shape | "Something answered, but it does not look like our server." | worker:261 / 278 |
| `too-many` | "Too many wrong codes. Wait a few minutes." L's own server never sends this for a code | worker:262 / 279 |
| `not-found`, `bad-request`, status 413, or any other error of ours | "That code did not work. Make a new one on the parent page." | worker:263 / 280 |
| Status 200 that is not JSON, or not our shape | The technical text, cut at 200 characters, addresses taken out | worker:264 / 281, small:14 |

| Case | State afterwards |
|---|---|
| Any row above | Not joined, or still refused, as before. Waiting pictures untouched. The same install id next time |
| The server joined it but the reply was lost | The code is used up. The server shows a live laptop. The laptop has no token and says "did not answer". A second try with the same code: "That code did not work". With a new code for the same child it gets the same place |

## 6. When joining works: what the laptop does, in order

| Step | L | T |
|---|---|---|
| 1 | Saves the place, token, child's name, child id, typed address, address used, time zone | Deletes everything waiting that is not this place's (worker:218) |
| 2 | Moves or deletes what was waiting (section 7) | Tells the limits whose laptop it is, for up to 5,000 ms (section 10) |
| 3 | Sets the sign | Saves the place, token, child's name, typed address |
| 4 | Tries a minute at once | Sets the sign, then tries a minute at once |

L worker:199 to worker:215. T worker:218 to worker:228.

| Saved | Same place as before | Another place, or none before | Where |
|---|---|---|---|
| Refused | No | No | worker:201 / 224 |
| Days kept | As told | As told | the same |
| Failures in a row | 0 | 0 | the same |
| Last minute, open gap | Kept | Cleared | worker:205 / 225 |
| Gaps not yet shelved (L), half-done minute and unsure times (T) | Kept | Cleared | the same |
| Notes for a grown-up | Kept | Kept | not touched |
| Install id | Kept | Kept | not touched |

| The first picture's time | L | T |
|---|---|---|
| Laptop's clock more than 2,000 ms from the server's | Put right from the join reply, before the first picture | Put right by the first heartbeat, which comes after the first picture |
| 2,000 ms or less | Counted as no difference | As above |

L worker:204. T send:50.

If a minute is still being pictured when the laptop joins, L does not start another (worker:86), nor does T (worker:108). That picture is saved under the place it began with.

### 6.1 When the laptop cannot save

| Input | L | T |
|---|---|---|
| Chrome will not save the place | It has joined in memory and takes pictures. The page says "This laptop has joined and is taking pictures, but Chrome could not save that. Free some space, restart it, and see if it still knows." Tried again at each later save (worker:216) | The page shows Chrome's own error. It has joined in memory only. The place is marked as written, so it is not tried again (state:79, before the write). No first minute is started, and pictures suffer too while saving fails (worker:158). The sign still says "Leftajar is not set up yet" (worker:227 is not reached). When there is room again the place is still not saved. When the worker stops it is forgotten. The code is used up |
| Join is pressed again before the worker stops | "This laptop has already joined." | The same words |
| The waiting pictures cannot be cleared | Joined all the same. A note: "Clearing what was waiting before: ..." (worker:213) | **Not joined.** The page shows the error. The code is used up |
| The limits do not answer in 5,000 ms | - | Joined all the same. A note: "Clearing the last limits: ..." (worker:220) |

## 7. Pictures still waiting on the laptop when it joins again

Each waiting minute and gap carries the place it was taken for.

| The place it gets | The child | L | T |
|---|---|---|---|
| The same place | The same | Kept, and sent with the new token | The same |
| A different place, both child ids known and equal | The same | Moved to the new place, and sent | **Deleted** |
| A different place, and the old child id is not known (joined before L sent it, or what was saved could not be read) | Either | Deleted | Deleted |
| A different place | The other child | Deleted, not sent as anybody's | Deleted |
| No place before | - | Anything not of the new place is deleted | The same |

L worker:209, worker:211, worker:212, 10,000 ms for each. T worker:218. T also deletes the words copied from pages. No gap and no note is left for what is deleted here, and nobody is asked first.

When does the same child get a different place? Only if the server no longer has the old one, such as after its database was made again. Removing a laptop does not do it (4.2).

## 8. The ways a laptop loses its place

| Event | Server | Laptop |
|---|---|---|
| `node admin.mjs remove-laptop ID`, for a live place | Token gone, `removed_at` is now. "Removed. It can only come back with a new pairing code." | Not told. Refused at its next call |
| The same, for an unknown or removed id, or none given | Error: "No such laptop, or it is already removed". Nothing changes | - |
| It joins as the other child | As if removed, in the same step | Already has the new place |
| It joins again as the same child | Same place, new token | A copy still using the old token is refused |
| The child is taken out of the household file, and the server restarted | The row and token stay. The caller is not known while the child is missing. Put back, the old token works again | Refused, then well again at the next heartbeat |
| The server's database is replaced by an empty one | No place | Refused. A new code gives a new place |
| The extension or the account is taken off the laptop | **Not told. Nothing changes.** The place stays live and falls silent | - |
| What was saved about joining cannot be read | Nothing changes | Not joined. A note: "What was saved about joining could not be read. Join this laptop again." The install id is kept if it can be read, so it gets the same place back (state:80 / 65) |

Where: admin:28 to admin:31, lap:56 / 58. The household file is read only at start (fmain:17 / 22).

There is no button or call for removing. `admin.mjs` uses the computer's own clock, asks for no confirmation, names no person, and writes nothing in the record. It has no other place to be undone from: only a new code brings a laptop back.

A call already let in when the laptop is removed is finished: who is calling is settled once, before the body is read (handler:60 / 64). **T's check-in is the exception:** it looks again before it answers (section 10).

## 9. A removed laptop, until it is joined again

### 9.1 On the laptop

| Question | Answer | Where |
|---|---|---|
| When does it find out? | At its next call, so within about a minute if it is awake and online | send:29 / 30 |
| Offline? | It does not find out. Being offline never makes it refused | the same |
| Are pictures still taken? | **Yes**, one a minute, kept on the laptop | worker:84 / worker:107 |
| Are they sent? | No. The heartbeat goes first and is refused, so sending is not tried | worker:103 / worker:118 |
| How long are they kept? | L: 7 days or the household's days, if fewer, checked each minute. T: until there are 3,000 pictures or 300,000,000 characters. T's 7-day limit is only applied after a heartbeat that works | worker:119 (L), send:53 (T), shelf:32 / 45 |
| The sign | "!" and "Pictures are not working. It is not your fault." | sign:17 / 16 |
| Does anything open by itself? | No | section 2.1 |
| Notes | "Sending: Unknown or missing sign-in". L keeps one, with the latest time. T adds one each minute, so after 20 minutes it fills the 20 there is room for | worker:61 / worker:64 |
| Is it told of new versions? | No: that comes in the heartbeat's answer. It then has only Chrome's own looks | worker:103 / worker:119 |
| How does it become well by itself? | Any heartbeat, minute or gap that is answered clears "refused" (T: words from pages too). T's talk about limits neither sets nor clears it | send:26 / 27, index:21 (T) |

### 9.2 What a parent sees

| Place | Live | Removed |
|---|---|---|
| The list of laptops, and the count behind "Join another laptop" | Shown | Not shown (lap:73 / 75) |
| Today | Shown, even if empty | Shown only if it has minutes or gaps today (dayview:29) |
| An earlier day | Shown if it has minutes or gaps, or was silent then | The same |
| "No word" | From when it first joined, up to now | From when it first joined, up to the moment it was removed (dayview:57) |
| Which days are offered | L: every kept day on which a place was live for part of it, even with nothing sent. T: only days with a minute, a gap or a search | L: the same, up to its removal. T: the same as live (dayview:81 / dayview:82) |
| Its pictures | Until their days are up | The same. Removing deletes none |
| Sent late, after it is live again | Taken, if not past their days | - |

No page says that a laptop was removed, or when. The parent page has no card for "refused". It shows only "Last heard from" getting older, for a laptop that is refused without being removed.

### 9.3 After it is live again

"First joined" is not moved, and "removed at" is cleared. So **the whole time it was removed, or was the other child's, is shown as "no word"** on the first child's days (4.2, dayview:60). It is not marked as anything else. Pictures taken meanwhile and sent later fill it in, when they were for this place.

## 10. T only: limits, orders and minutes

### 10.1 On the laptop

| Input | Outcome | Where |
|---|---|---|
| Not joined, no rules held | Nothing is timed, covered or shut, and Chrome is given no list of sites | ejudge:54, enet:37 |
| Joined for the first time | The place is noted. Nothing is wiped | ework:217 |
| Joined again to the same place | Nothing changes: rules, orders, minutes, asks and claims stay | ework:216 |
| Joined to a different place, whoever's | **All of it is wiped**: rules, orders, minutes counted and not yet sent, claims, asks, news. Only the clock is kept. Chrome's list of sites is taken away at once, so all is open until the new child's rules arrive | ework:218, estate:86 |
| The limits were not told when it joined | They find out at their next talk with home, and do the same then | elink:31 |
| Refused | The rules and orders held go on being obeyed, with no end date of their own. Minutes go on being counted and kept. "Talking to home: Unknown or missing sign-in" is noted. It tries again at each half-minute tick | elink:44, ework:205 |
| An answer arrives for a place it no longer has | Ignored | elink:56 |

### 10.2 On the server

| Item | Another laptop, or the other child, joins | The place is removed |
|---|---|---|
| Rules | Belong to the child. The laptop asks for them at its first check-in | Not changed |
| Orders still in force | Belong to the child. A laptop that joins gets all of them (chk:33) | Not changed. No longer shown against this laptop (ctl:50) |
| "Has it arrived?" for an order | Asked of every live laptop that first joined before the order ended (orders:104) | With no live laptop: "No laptop has joined yet" (cards:81) |
| What a laptop said of an order before it was removed or handed over | - | Kept. If it joins that child again the order says "done" at once, before the laptop has checked in, though its own copy may have been wiped (orders:99, 10.1) |
| An order taken back | Still "waiting for the laptop" for those that had first joined by then and have not checked in since (orders:117) | Left out |
| Minutes used today | Added up over all the child's places. A new laptop starts with what is already used (chk:34) | **Still counted** (counted:27) |
| Asks not answered | Stay with the child who asked | Still shown, and can be answered (asks:87) |
| "What was this for?" and corrections | - | Can still be answered for it (answers:66) |
| Searching | Needs one live laptop of version 0.3 or later | It no longer counts (search:20) |
| Number of the next rules | Above any that a laptop of this child has said it holds | Removed ones count too (rules:84) |

| Version it joined with | Outcome |
|---|---|
| Below 0.2 | Pictures only. The parent is told it is too old to count or stop anything (cards:66, corders:45) |
| 0.2 or above | Obeys |

A check-in held open while the laptop is removed or handed over is not cut short. It ends when its wait does, at most 25,000 ms, and is then answered `unauthorised` with nothing in it (chk:30). What it said on the way in has already been saved.

## 11. Moving the server, with laptops joined

| The managed address | Where the next call goes | Where |
|---|---|---|
| Set | There, at the next call. No joining again | addr:34 |
| Not set, and it was typed at joining | To the typed one. It can only be changed by joining again, which is only offered once refused | the same |
| Not set, and it was managed at joining | Nowhere. A note: "No server address. Check the managed settings." Not refused, so no form | addr:35 |
| Chrome does not say within 3,000 ms | To the address last used | addr:32 |

The token goes with it: a new address is not checked to be the same server.

## 12. Every number in one place

| What | L | T |
|---|---|---|
| Code: length, letters to choose from, life | 8, 32, 600,000 ms | the same |
| Join tries allowed | No limit | A limit, shared by everybody |
| Biggest join request | 20,000 bytes | the same |
| Laptop's name | 1 to 300 characters | the same |
| Token | 32 random bytes, no end | the same |
| Chrome gives the managed settings | 3,000 ms | the same |
| The join call | 20,000 ms | the same |
| Moving, then deleting, what waits | 10,000 ms each | no limit |
| The limits change hands | - | 5,000 ms |
| Clock difference that counts | over 2,000 ms | the same, but from the heartbeat |
| Held check-in after removal | - | up to 25,000 ms |
| Silence shown: before now, up to now | 45,000 ms, 150,000 ms | the same |
| Notes kept on the laptop | 20 | 20 |
| Record of codes made and laptops joined | 90 days | 90 days |
| Laptops for one child | No limit | No limit |

Where not given above: dayview:9, dayview:11, cleanup:6.

## 13. Where L and T differ, in short

| | L | T |
|---|---|---|
| Limit on join tries | None | One, shared by everybody |
| Child id, time and time zone in the reply | Yes | No |
| Same child, new place: what was waiting | Moved and sent | Deleted |
| Order on the laptop | Saves its place, then clears | Clears, then saves its place |
| Saving fails | Says so, tries again | Shows the raw error, does not try again |
| First picture with a wrong clock | Right | Wrong until the first heartbeat |
| Old pictures on a refused laptop | Dropped after their days | Dropped only for room |
| The same note again | Replaces the last | Added, up to 20 |
| A silent day in the list of days | Offered | Not offered |
| Limits, orders, minutes | None | Section 10 |

## 14. The files

Short name, then file. All are the same path in both trees unless marked T.

| Short name | File |
|---|---|
| lap | `server/src/laptops.ts` |
| admin | `server/src/admin.ts` |
| secrets | `server/src/secrets.ts` |
| family | `server/src/family.ts` |
| fmain | `server/src/family-main.ts` |
| dayview | `server/src/day-view.ts` |
| cleanup | `server/src/clean-up.ts` |
| sdb | `server/src/db.ts` |
| handler | `contract/src/handler.ts` |
| client | `contract/src/client.ts` |
| capi | `contract/src/api.ts` |
| claptop | `contract/src/laptop.ts` |
| prim | `contract/src/primitives.ts` |
| setup | `extension/src/setup.ts` |
| addr | `extension/src/address.ts` |
| worker | `extension/src/worker.ts` |
| state | `extension/src/state.ts` |
| send | `extension/src/send.ts` |
| sign | `extension/src/sign.ts` |
| shelf | `extension/src/shelf.ts` |
| small | `extension/src/small.ts` |
| xday | `extension/src/day.ts` |
| ppage | `parent/src/parent-page.ts` |
| child | `parent/src/child-page.ts` |
| chk | `server/src/control/check-in.ts` (T) |
| ctl | `server/src/control/control.ts` (T) |
| counted | `server/src/control/counted.ts` (T) |
| orders | `server/src/control/orders.ts` (T) |
| asks | `server/src/control/asks.ts` (T) |
| rules | `server/src/control/rules.ts` (T) |
| answers | `server/src/control/answers.ts` (T) |
| search | `server/src/control/search.ts` (T) |
| ework | `extension/src/enforce/worker.ts` (T) |
| estate | `extension/src/enforce/state.ts` (T) |
| elink | `extension/src/enforce/link.ts` (T) |
| ejudge | `extension/src/enforce/judge.ts` (T) |
| enet | `extension/src/enforce/network.ts` (T) |
| cards | `parent/src/cards.ts` (T) |
| corders | `contract/src/orders.ts` (T) |
| index | `extension/src/index.ts` (T) |

## 15. What was run, on 23 December

Made-up children, pretend Chrome, real server code. Every answer agreed with the tables, except that T's side of "Chrome will not save" in 6.1 was incomplete and has been filled in.

| Section | Run in L and T unless marked |
|---|---|
| 1.2 | A new code kills the child's last one and not the other child's. Still good 1 ms before its end |
| 3 | Checks 3 to 9 and their words, and which comes first when several fail. http to localhost. A managed address that is http, empty, or never given |
| 4.1 | Lower case, blank name, 301 characters, version 0, 21,000 characters: refused, code still good. Child gone from the household: code used up. T: the limit on tries, before and after it is reached, badly shaped tries not counted |
| 4.2, 9.3 | Removed and joined again; first child, other child, first child again; a second laptop. Place, tokens, "last heard", "no word" |
| 5 | Every row of the first table |
| 6.1 | Cannot save; cannot clear |
| 7 | Same place; new place for the same child (L moved it, T deleted it). T: the other child |
| 8 | Child out of the household and back; what was saved cannot be read |
| 9 | Five minutes refused: pictures, sign, notes, no look for a version. The day while removed, and after eight days |
| 10.2 (T) | Orders, asks, minutes and a held check-in at a handover; the same on return, with a 0.1 laptop, and with all removed |
| 11 | A managed address taken away |

Not run: 10.1, the pages in a browser, and anything on a Chromebook.

