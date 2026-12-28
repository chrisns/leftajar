# The parent home screen, which state is shown when: what the code does

Read on 23 December 2026, with no uncommitted change in either tree. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0.
- A place is "pp:186 / 203": the L line, then the T line. One number alone is the same in both, unless the row or section says L or T. Short names are in section 12.
- In every table the first row that fits wins, unless it says "all that fit". NAME, HH:MM and N stand for the real ones.
- Everything is **PROVEN by reading** the source. The ages in 4.1, the choice of picture in 4.2 and the time part (6.2 to 6.6) were also **run** on 23 December: the page's own functions with made-up times, 39 time cards, 7 ages in each tree and 3 choices of picture (T). No browser, no server. How the whole page moves between states (sections 1 to 3) was only read.
- **Not repeated here:** signing in and out (`11-code.md` 7), joining (`6-code.md` 1.1), what a gap means and the strips of a day (`3-code.md`, `9-code.md` 6), what a tap does at home and on the laptop (`4-code.md` 9), when things are deleted (`5-code.md`).

## 1. Which whole page is up

| # | Input | What is shown | Where |
|---|---|---|---|
| 1 | Opened, or "Try again" on row 3, and `overview` has not answered | "One moment". For as long as it takes: the page sets no time limit | pp:32 / 37, entry:5 |
| 2 | `overview` answers 401 | The sign-in form | pp:35 / 40 |
| 3 | `overview` fails in any other way | "Cannot reach home", "The server at home did not answer. It may be off, or this phone may be offline." and "Try again" | pp:38 / 43 |
| 4 | `overview` answers | The home screen, drawn at once, before any day has been read (section 3) | pp:33 / 38, pp:108 / 120 |
| 5 | Home screen up, and a later refresh gets 401 | The sign-in form, "You have been signed out. Sign in again." | pp:98 / 110 and the line after |
| 6 | Home screen up, and drawing it throws | One line in place of everything: "This page has gone wrong, so do not trust what is not here. It is a fault of ours. Reload it to try again." The next redraw tries again | pp:81 / 91, pp:105 / 117 |

T: if the limits were still being asked for when the sign-in form came up, the home screen is drawn over it (`11-code.md` 7).

"Fails in any other way" is all of these alike: no connection, any other status, a reply from a proxy, and a reply that does not fit the contract. client:23, client:39.

## 2. Keeping it fresh

### 2.1 When it asks again

| Event | Asks home? | Redraws? | Where |
|---|---|---|---|
| Straight after the first `overview` | Yes: today for each child. The `overview` just read is used again | Once before asking, once after | pp:87 / 97 |
| Every 60,000 ms, page showing | Yes | When it ends | pp:105 / 117 |
| Every 60,000 ms, page hidden | No | No | the same |
| The page is shown again | Yes, at once. The 60,000 ms beat is not moved | When it ends | pp:106 / 118 |
| "Day before", "Day after" | Yes | At once, with the days at half strength, and again when it ends | pp:123 / 135, css:73 |
| "Try again" in the banner | Yes | When it ends | pp:124 / 136 |
| "Done" in the joining box | Yes | When it ends | pp:136 / 148 |
| "Show N earlier strips" | No | At once | pp:122 / 134 |
| T: the limits and the notes have been read, or have failed | - | Yes, if no newer refresh has begun | pp:108 |
| T: a tap on a time button, a question or "Take back" | Limits and notes only, not `overview` or the days | Several times: when it is sent, when it ends, when the limits are read | ctl:66, sender:19 |
| T: for 120,000 ms after such a tap, while any order waits for a laptop | Limits and notes only, 4,000 ms after the last answer | Each time | ctl:93, ctl:101 |
| Time simply passes | No | No. "just now", "12 min ago" and minutes left stay as drawn until one of the rows above | |

### 2.2 What one refresh asks for

| Day on show | Calls, for each child | Where |
|---|---|---|
| Follows today | `day` with no date, once | pp:90 / 100 |
| Any other date | `day` for that date, and `day` with no date for the card | the same |
| T, once those are in | `control` once for all, then `notes` for the date on show | ctl:57, ctl:83 |

"Day after" onto today goes back to following today, past midnight too. day:68 / 69, pp:14 / 15. What day it is, is the server's answer in the household's zone. dv:18

### 2.3 What comes of it

| Input | `overview`, days, today's pictures | Banner | Where |
|---|---|---|---|
| A newer refresh has begun meanwhile | Dropped, good or bad. No redraw | As it was | pp:91 / 101, pp:98 / 110 |
| Everything answered | All replaced together | None | pp:92 / 102 |
| 401 from any of them | Section 1, row 5 | - | |
| Any one of them fails otherwise, even one child's day | **None** is replaced: what was there stays, for every child | "Cannot reach home. This is how things were at HH:MM." and "Try again" | pp:101 / 113 |
| No answer at all, for under 60,000 ms | Stays | As it was | |
| No answer at all, for longer | Each new refresh makes the one before it out of date, so an answer that takes over 60,000 ms is never used and no banner comes from it | As it was | pp:84 / 94 |

| About the banner | Value | Where |
|---|---|---|
| HH:MM | The server's time in the last `overview` that was kept. A clock time only, with no date | pp:160 / 174 |
| Goes when | The next refresh that fully works | pp:92 / 102 |
| Also comes when | "Sign out" fails, for any reason | pp:126 / 138 |
| A failed change of date | The banner. The date and pictures stay those of the earlier day. The next refresh asks for the new date again | pp:123 / 135, pp:101 / 113 |

### 2.4 "Now" on this page

| Item | Value | Where |
|---|---|---|
| Now | The server's time in the last kept `overview`, plus what `performance.now()` has moved since that refresh ended (for the first `overview`, since it came) | pp:155 / 165 |
| While refreshes fail | It goes on, so ages grow at each failed refresh | the same |
| The phone's own clock | Not used | the same |
| Zone | The one in the first child's day. Before any day is in: the phone's | pp:151 / 163 |

## 3. What is on the home screen, from the top

All that fit. pp:153 / 167 on.

| # | Piece | Drawn when | L | T |
|---|---|---|---|---|
| 1 | A banner line across the top | Only the practice page gives one. The real page never does (entry:6) | Yes | Yes |
| 2 | "Cannot reach home..." | 2.3 | Yes | Yes |
| 3 | "No children yet. They are added on the server at home." | `overview` lists no child. The real server does not start with none (hh:51) | Yes | Yes |
| 4 | "NAME had already said yes to NAME. Your tap changed nothing." | Section 7.1 | - | Yes |
| 5 | Children's questions | Section 7 | - | Yes |
| 6 | One card for each child, side by side, in the order of the household file | Always | Yes | Yes |
| 7 | "Changed today" | Section 8 | - | Yes |
| 8 | Date bar, each child's day, "What the gaps mean" | At least one day has been read since the page was opened | Yes | Yes |
| 9 | "Limits and sites" | Section 9 | - | Yes |
| 10 | "Laptops" | L: always. T: once the limits have been asked for, well or badly, or a refresh has failed (pp:108, pp:113) | Yes | Yes |
| 11 | "Pictures are kept for N days, then deleted. The children can see the same ones." | As 8 | Yes | Yes |
| 12 | "Sign out" | Always | Yes | Yes |

Order of the cards: hand:30 / 31. It does not change with what is on them.

### 3.1 The first seconds

| Moment | Cards | The rest |
|---|---|---|
| `overview` is in, no day yet | Name, "Last heard from" and any red line, as 4.1 and 4.3. The picture's place says **"No pictures yet today"**, whatever there is | L: Laptops and Sign out. T: Sign out only |
| Days are in | The picture | Date bar, days, the line on keeping. T: Laptops still missing |
| T: limits and notes are in, or failed | The time part | Everything |
| A day fails the first time | Still "No pictures yet today", for every child, with the banner above | No date bar and no days. Laptops, both |

pp:73 / 78, pp:186 / 203, pp:108 / 120.

## 4. A child's card

From the top: name, 4.1, 4.2, 4.3, then in T the time part (section 6).

### 4.1 "Last heard from"

| # | Input: the child's laptops that are not removed | Words | Where |
|---|---|---|---|
| 1 | None | "No laptop joined" | pp:182 / 199 |
| 2 | Some, and none has ever sent a heartbeat | "Not heard from yet" | the same |
| 3 | Any has | "Last heard from" and the age of the newest heartbeat of them all | the same |

| Age | Words | Where |
|---|---|---|
| Below 0, or up to 149,999 ms | "just now" | times:32 |
| 150,000 to 3,599,999 ms | "2 min ago" to "59 min ago", rounded down | times:33 |
| 3,600,000 ms or more, same date at home | "at 14:05" | times:35 |
| The date before | "Yesterday at 14:05" | the same, times:21 |
| Earlier | "Saturday 19 December at 14:05". No year | the same |

| What moves it | Moves it? | Where |
|---|---|---|
| A heartbeat, by the server's clock | Yes | lap:60 / 62 |
| Pictures or gaps arriving | No | min:77 / 76 |
| T: the laptop asking for orders, or sending counts or questions | No | schk:23 |
| Joining | No | lap:46 / 48 |

There is no length of silence that changes the colour, adds words or adds a line.

### 4.2 The picture's place

| # | Input | Shown | Where |
|---|---|---|---|
| 1 | No day read yet since the page was opened | "No pictures yet today" | pp:178 / 195 |
| 2 | Today, as last read, has at least one minute with a picture | That minute (below) | pp:184 / 201 |
| 3 | Today has only gaps, of any kind | "No pictures yet today" | strips:89 |
| 4 | Today has nothing | "No pictures yet today" | the same |

| Which picture | Value | Where |
|---|---|---|
| Which day | Today at home, midnight to midnight, whatever date is chosen below. From the first refresh after midnight it is the new day | dv:18 |
| Which laptops | All with minutes today, removed ones too. So a picture can stand under "No laptop joined" | dv:29 |
| Which minute | The one that began last, not the one that arrived last | strips:90 |
| Two at the same moment | The laptop that comes later in the list: joined later, then by id | the same, lap:70 / 72 |
| Which window | The one in front, if it was pictured. Else the first pictured one in the list | strips:31 |
| Gaps after it | Change nothing: no words, no mark, no limit of age | strips:89 |
| While refreshes fail | The last one read stays, past midnight too | 2.3 |

| Under the picture, from the top | Value | Where |
|---|---|---|
| Bold | The page's title. If it has none, the site | pp:185 / 202 |
| Small | The site, without "www." | the same, strips:21 |
| Small | The time the minute began, HH:MM. No word before it, no date | the same |
| Nothing says | That other windows were open, or that something outside Chrome was in front (the day and the viewer do) | the same |

| The picture itself | Shown | Where |
|---|---|---|
| Not within 200 px of the view | Not fetched. An empty frame | pics:15 |
| Being fetched | An empty frame, with the title, site and time already under it. No time limit | pics:38 |
| Arrived | The full-size picture | pp:185 / 202 |
| The server no longer has it (404) | "This picture could not be opened". Not tried again | pics:40 |
| Any other failure, 401 too | The same words. Tried again at each redraw | pics:50 |
| A newer picture takes its place | The old one goes at once, then as "Being fetched" | html:48 |

A tap opens that minute in the viewer, over today's stops. pp:115 / 127.

### 4.3 The red line

| Input | Shown | Where |
|---|---|---|
| Any laptop of this child, not removed, whose **last** heartbeat said pictures are failing. However old that heartbeat is | "Pictures are not working" | pp:187 / 204 |
| None | Nothing | the same |

| The laptop says so when | L | T |
|---|---|---|
| Failures in a row | 10 or more | 10 or more |
| Its own settings could not be saved to disk | Yes, at once | Not looked at |

send:14, send:44. What adds to the count is in `1-code.md` 6.1. It goes at the first refresh after a heartbeat that says otherwise. No tap clears it. Joining again does not change it (lap:47 / 49). Its ground is `#fbe3dc` by day and `#4a261d` in the dark (css:13).

### 4.4 Together

The three parts do not look at each other. The red line needs a heartbeat from a laptop that is not removed, so it cannot be there in the first four rows.

| Laptops not removed | A picture today | Failing | The card |
|---|---|---|---|
| None | No | - | "No laptop joined", "No pictures yet today" |
| None | Yes, from a removed one | - | "No laptop joined", the picture |
| Never heard | No | No | "Not heard from yet", "No pictures yet today" |
| Never heard | Yes | No | "Not heard from yet", the picture |
| Heard | No | No | The age, "No pictures yet today" |
| Heard | Yes | No | The age, the picture |
| Heard | No | Yes | The age, "No pictures yet today", the red line |
| Heard | Yes | Yes | The age, the picture, the red line |

Removed means `removed_at` is set: by hand (admin:28), or because the laptop joined for another child (lap:43 / 45).

## 5. "Laptops"

One block for each child, then one for each laptop that is not removed, oldest joined first. pp:167 / 184, lap:73 / 75.

| Line | Input | Words | Where |
|---|---|---|---|
| Red, first | Failing, as 4.3 | "Pictures have not worked for at least ten minutes. Try restarting the laptop." | pp:194 / 211 |
| Last heard from | Never | "not yet" | pp:195 / 212 |
| | Else | As the ages in 4.1 | the same |
| Last picture | None ever | "none yet" | pp:196 / 213 |
| | Else | The latest beginning of any picture minute taken in, any day, as the ages in 4.1. It stays after the picture is deleted | the same, min:77 / 76 |
| Version | No newest version is known | The number alone | pp:197 / 214 |
| | The newest is higher than this | "0.1.0, 0.1.1 is on its way" | the same |
| | Else, higher than the newest too | "0.1.0, the newest" | the same |
| Still to arrive | The last heartbeat said 0 or 1 waiting | No line | pp:198 / 215 |
| | 2 or more | "N minutes of pictures" | the same |
| Button | No laptop / one or more | "Join a laptop" / "Join another laptop" | pp:170 / 187 |

- "Newest" is one number for the household: the highest over all children's channels. hand:29 / 30, fam:57 / 75.
- The number waiting is counted before that minute is sent. If the laptop cannot count, it says 0. send:40 / 41.
- A laptop never says here that it was refused, that its children's sign is off, or that it was removed.

## 6. T only: the time part of a card

### 6.1 Has home told the page about limits?

| State | Comes from | Where |
|---|---|---|
| asking | The start | ctl:39 |
| on | `control` answered | ctl:64 |
| lost | `control` or **`notes`** failed, not with 401 or 404. If only `notes` failed, the new limits have been kept | ctl:77, ctl:134 |
| old | Either answered 404 (a server from before 0.2) | the same |
| Signed out | Either answered 401: the form | ctl:75 |

If `overview` or a day fails, limits are not asked for and this state stays as it was. pp:108.

All that fit. "Earlier" means what the last good `control` said.

| Piece | asking | on | lost, never read | lost, read before | old, never read | old, read before |
|---|---|---|---|---|---|---|
| Questions | - | Yes | - | Earlier | - | - |
| Time part | - | Yes | "Time left could not be read just now." | The same line, then the earlier one | - | - |
| "Changed today" | - | Yes | - | Earlier | - | Earlier |
| "To look at" over a day | - | Yes, if the notes are for the date on show | - | The same | - | - |
| Words under a strip | - | The same | - | The same | - | The same |
| "Limits and sites" | - | Yes | - | Earlier | - | Earlier |

ctl:135, ctl:137, ctl:139, ctl:141, ctl:145, ctl:153, ctl:157.

The one exception to "asking": a message from 7.1 is drawn in every state but old.

### 6.2 What is in force

| # | Input | The card | Where |
|---|---|---|---|
| 1 | No limits saved | "No limits", "Nothing is counted or shut.", any "too old" line (6.4), "Set limits". No other button | cards:34 |
| 2 | Saved, and the first start tomorrow | The same, with "NAME set some. They start tomorrow." | cards:67 |
| 3 | Any in force today | 6.3 to 6.5 | |

"In force" is the highest version whose start is this day of play or earlier (rul:89). A day of play runs from 04:00 to 04:00 at home (ctimes:11); the picture above it turns at midnight. So from 00:00 to 03:59 the card has the new day's picture and the old day's time.

### 6.3 The big number

| # | State, first that fits | Big | Small | Line under it |
|---|---|---|---|---|
| 1 | 0 minutes today after gifts and takings, and not row 4 | None | of fun today | "No fun time is allowed today" |
| 2 | Fun can be used now | Left | of fun left | "Fun shuts at HH:MM". If a stop is still to come: "Stops at HH:MM, by NAME" |
| 3 | Fun hours open, no stop running, nothing left | 0 min | of fun left | "All used" |
| 4 | Not usable, and a stop is running | Stopped | until HH:MM, by NAME | "LEFT of fun kept". With nothing left: "0 min of fun kept" |
| 5 | Before fun opens | Left | of fun today | "Fun opens at HH:MM" |
| 6 | Otherwise | Shut | for fun today | "It shut at HH:MM" |

cards:14 to cards:20, fun:61. The hours are looked at before the minutes: outside them it is row 4, 5 or 6 even with 0 left (case:79).

| Detail | Value | Where |
|---|---|---|
| Left | Minutes allowed, plus given, less taken, less those home has been told were used. Never below 0. The laptop's unsent minutes are not in it | pot:39, sctl:53 |
| A gift or a "take off" | In the number as soon as home has it, before any laptop does | cards:40 |
| How it is written | Rounded down. 1 to 59 s: "under 1 min". 5,400 s: "1 h 30 min" | say:10 |
| Row 2, one more line | "Only N min of it fits", if what fits before fun shuts, stops taken off, is over 59 s less than Left | cards:22, outlook:48 |
| Opens | The later of "fun opens" and "laptop opens" | fun:49 |
| Shuts | The earlier of "fun closes" and "laptop closes", or the newest "fun until" begun today, if later | fun:53 |
| "Laptop closes" at or before "laptop opens" | Both ignored | fun:48 |
| Two stops running | The one that ends last is named. None running: the first to come | fun:55, fun:56 |
| A stop until 04:00 | "until the end of today" | cards:27 |
| A stop to come, while fun is not open yet or has shut | Not named here. Only the button in 6.5 changes | cards:17 |
| Drawn after 04:00 from limits read before 04:00, as when home is away | Clock times and minutes stay those of the day that ended. Open or shut goes by now, so it reads "Shut" until the new day's fun hours | fun:58, fun:49 |
| Always, next | "Homework at any time." or "Homework from HH:MM until HH:MM.", or only one of the two | say:81 |

### 6.4 The lines after it

All that fit, in this order.

| Input | Words | Red? | Where |
|---|---|---|---|
| The newest check-in, over the child's laptops of version 0.2 or later, is over 300,000 ms old | "Counted up to HH:MM". At 43,200,000 ms or more, the age as in 4.1 follows the words, so on the same day it reads "Counted up to at 04:00" | No | cards:39, cards:44 |
| No such laptop has ever checked in | No line | - | the same |
| For each laptop below version 0.2 | "LAPTOP is too old to count or stop anything. It takes pictures, and must update first." | Yes | cards:66, ord:45 |
| For each laptop that refused the limits at its last check-in | "LAPTOP did not take the new limits: WHY. It keeps the old ones." | Yes | cards:45 |
| The last tap for this child was refused | Its words (6.6) | Yes | cards:46 |
| The last tap may be lost | "This may not have got through." and "Try again" | Yes | the same, sender:31 |
| Any of the three below | "Not on the laptop yet" | No, bold | cards:47 |

| "Not on the laptop yet", any one is enough | Where |
|---|---|
| A laptop of 0.2 or later, which has refused nothing, last said it holds a lower version than the one in force today. One that has never checked in counts as holding 0 | cards:63 |
| An order was taken back, and a laptop of 0.2 or later has not checked in since. Only until the order would have ended | cards:41, sord:117 |
| An order whose end, if it has one, is still to come, and one laptop has not answered it | the same, ord:62 |

Limits that start tomorrow and have not arrived add no line. With limits in force and no laptop joined, the card has its minutes and buttons, and no line here. With two laptops, one that is behind is enough, and the line does not say which.

### 6.5 The buttons

| Button | Input | It says | Greyed out | Where |
|---|---|---|---|---|
| Give | Somebody gave this child minutes under 600,000 ms ago | "Give 15 min". A tap opens the sheet | While the last tap is being sent, or may be lost | cards:56, cards:58 |
| | Otherwise | "Give 15 min". A tap sends, after asking home how things are | The same | ctl:169 |
| | While it is being sent | "Sending" | Yes | cards:56 |
| Another amount | Always | "…" Opens the sheet | As Give | the same |
| Stop | A stop is running or still to come, and fun is "Stopped" | "Start fun again" | As Give | cards:49 |
| | One is to come, or is running where the big number is not "Stopped" | "Do not stop" | As Give | the same |
| | None | "Stop fun" | Never | cards:50 |
| Open a site | Always | "Open a site" | Never | cards:51 |

"Give 15 min" opens the sheet instead of giving, once home has answered, if: somebody gave within 600,000 ms, or fun is "Stopped", or what would then be left is more than the fun hours still to come today. ctl:120.

### 6.6 Words after a tap

| Answer | Words | Until | Where |
|---|---|---|---|
| Home did it | None | | sender:24 |
| `conflict` | "This has been answered already. Nothing was changed." | The next tap on the same thing is sent, or the page is loaded again | ctl:49 |
| `not-found` | "The server at home is too old for this, or it has gone. Nothing was changed." | The same | sender:30 |
| `bad-request`, `forbidden` | "Home would not do this: " and home's own words | The same | the same |
| 401 | The sign-in form | | sender:27 |
| Anything else | "This may not have got through." and "Try again" | It gets through or is refused | sender:31 |

On a card that says "No limits" these words are not shown (cards:35 ends that card before them).

## 7. T only: a child's questions

Above the cards, oldest first, all children's in one list, on `#fdf0cf` (dark: `#40351a`). cards:89, css:180.

| Input | Shown | Where |
|---|---|---|
| Not answered, and asked under `keptDays` days ago | "NAME asks for 15 min more", or for the site's name without "www.", then how long ago as in 4.1 | cards:97, sasks:87 |
| Answered | Not shown | cards:89 |
| The child wrote words | They follow in quotation marks | cards:98 |
| It is for time | "Give 15 min" (their number), "Other", "No" | cards:95 |
| It is for a site | "Look and answer", "No". The page they asked for is not named, only the site | cards:96 |
| A tap on "Give" here is being sent | "Sending", and all three are grey. "Other", "No" and "Look and answer" open a sheet, which shows its own sending | cards:93 |
| That tap was refused, or may be lost | 6.6, under that question | cards:99 |

### 7.1 When the other parent was first

| Input | Outcome | Where |
|---|---|---|
| A tap on "Give" or its "Try again" was refused, or was held back for a look, and the question turns out to be answered | The question goes. At the top, in red: "NAME had already said yes to CHILD. Your tap changed nothing." (or "said no") and "OK" | ctl:111 |
| "OK", or any other tap on a button of the page | It goes | ctl:166 |

## 8. T only: "Changed today"

Under the cards, all children's in one list. Not drawn if it would be empty. cards:76.

| Row | Input | Words | Where |
|---|---|---|---|
| First, child by child, oldest first | Taken back, not yet over, and a laptop has not checked in since | "CHILD: ORDER, taken back", "waiting for the laptop" for each such laptop, and who took it back | cards:76 |
| Then, newest first | Pressed in this day of play, not taken back | "CHILD: ORDER", a line for each laptop, then who and when | cards:72 |
| Not shown | One this page cannot read, one pressed on an earlier day of play, one taken back that every laptop has heard of | | the same |

| A laptop's line | Input, first that fits | Where |
|---|---|---|
| "on the laptop" | It answered that it is done | ord:60, say:60 |
| "the laptop could not do this" | It answered that it cannot | say:61 |
| "too late, the laptop never heard" | No answer, and the order has ended | ord:61 |
| "waiting for the laptop" | No answer, version 0.2 or later | say:59 |
| "not done, this laptop is too old. It must update first" | No answer, below 0.2 | say:63 |
| "No laptop has joined yet" | No laptop had joined before it ended | cards:81 |

The laptop's name comes before its line only if there is more than one. "Take back" is there unless the order is over or is a correction. It is grey as Give is. A gift is over at 04:00. cards:83, sord:57. The words for each order are in `9-code.md` 7.3.

## 9. T only: "Limits and sites"

Under the days, once `control` has been read. ctl:157.

| Part | Input | Words | Where |
|---|---|---|---|
| Each child | In force today | The day's minutes, hours and homework hours | cards:112 |
| | None in force | "No limits today. Nothing is counted or shut." | the same |
| | Any saved, and tomorrow comes out the same | "Tomorrow, a school day, and the same." | cards:121 |
| | Any saved, and it differs | "Tomorrow, " and tomorrow's in full | cards:121 |
| | In force today | Free button minutes, and what a site on no list is | cards:114 |
| | The newest saved start tomorrow and say something else on either | "From tomorrow: " and the new words | cards:115 |
| | Button | "Set NAME's limits" if none are saved, else "Change NAME's limits" | ctl:159 |
| Household | Always | "Homework and other sites", "Words to point out", each with its button | ctl:160, ctl:161 |

"To look at" and the words under a strip belong to the day: `9-code.md` 9 has the same functions. For a parent there is also "What was it?" under each strip, if any limits are saved (ctl:148), and "Search NAME's days", if the server allows searching (ctl:155).

## 10. What an open home screen writes down

Each line has who, when and which child. It is kept 90 days (`5-code.md`).

| Event | Lines in the record | Where |
|---|---|---|
| Each refresh, so each minute it is showing | One "opened-day" for each child. Two if another date is on show | hand:36 / 37 |
| T, after each refresh and each 4,000 ms look | One "opened-notes" for each child | snotes:27 |
| A card's picture comes near the view | One "opened-full" for each new picture. Not again while the page keeps it | hand:54 / 55, pics:5 |
| A small picture in the days comes near the view | One "opened-small" | hand:54 / 55 |
| `overview`, or T's `control` | None | hand:28 / 29, sctl:32 |

## 11. Known to the page or to home, and not on this screen

Each was searched for in `parent/src` of the tree named.

| Thing | Tree | What there is |
|---|---|---|
| Something a child flagged and no parent has opened (`unseenFlags`) | T | Sent with `control` (sctl:54). No line in `parent/src` reads it |
| How long nobody has opened the page | L, T | Not asked for |
| A sound, a phone alert, a count on the tab | L, T | No code |
| A laptop that is removed, or has not joined | L, T | `overview` does not hold it (lap:73 / 75) |
| "Still to arrive" and "Last picture" | L, T | Under Laptops only, not on the card |
| A checked "all is well" | L, T | No such words, and no green |

## 12. Differences, numbers and files

### 12.1 L and T

| Subject | L | T |
|---|---|---|
| Name, age, picture, red line, banner | Sections 2 to 4 | The same code, on other lines |
| Red line when the laptop cannot save its settings | Yes | No |
| "Laptops" in the first seconds | There at once | After the limits have been asked for |
| Questions, time, "Changed today", limits | None | Sections 6 to 9 |
| Redraws between minutes | None by itself | Every 4,000 ms or so for 120,000 ms after a tap, while an order waits |

### 12.2 Every number in one place

| Number | What |
|---|---|
| 60,000 ms | Between refreshes, while showing |
| No limit | Wait for home |
| 150,000 ms | "just now" ends |
| 3,600,000 ms | "min ago" ends |
| 10 | Failures in a row for the red line |
| 2 | Fewest minutes waiting that are told |
| 200 px; 16 | A full picture is fetched this far ahead; kept in memory |
| 4,000 ms for 120,000 ms | T: looking again after a tap |
| 300,000 ms | T: "Counted up to" begins |
| 43,200,000 ms | T: it is no longer only a clock time |
| 600,000 ms | T: "just given" |
| 15 | T: minutes in one tap |
| 59 s | T: slack before "Only N min of it fits" |
| 0.2 | T: first version that can hold limits |
| 00:00 and 04:00 | A day of pictures turns; a day of play turns (T) |

### 12.3 Short names

- `parent/src/`: pp `parent-page.ts`, entry `entry-parent.ts`, times, strips, html, day, pics `pictures.ts`, css `style.css`. T only: ctl `control.ts`, cards, fun, say, sender.
- `server/src/`: hand `handlers.ts`, fam `family.ts`, lap `laptops.ts`, dv `day-view.ts`, min `minutes.ts`, hh `household.ts`, admin. T only, in `control/`: sctl `control.ts`, sord `orders.ts`, sasks `asks.ts`, schk `check-in.ts`, snotes `notes.ts`.
- `contract/src/`: client. T only: rul `rules.ts`, ord `orders.ts`, pot, ctimes `times.ts`. `rules/src/` (T): case, outlook. `extension/src/`: send.
