# Messages found beside pictures: what the code does

Read on 23 December 2026. No opinions: inputs, values, outcomes.

- **L** is an earlier copy of 0.1. **It has none of this:** no `find/` folder, and no match for `PageWords`, `sendPageWords`, `page_words`, `picture_words` or `searchWords` in its source (searched). Everything below is **T**, `leftajar-next/trial/`, 0.3.0.
- "copy:18" is line 18 of `find/src/copy.ts`. Short names are listed in section 15.
- PROVEN means read in our source. "(run)" means also covered by the tests in section 14. Nothing was tried in a real Chromebook, Google Doc or with a real family.
- In tables with numbered rows, the first row that fits wins.

## 1. The three sources of words

| Source | Made by | From | Has a name? | Marked with listed words? |
|---|---|---|---|---|
| Page words | The laptop, just after a picture | Google Docs, Sheets, Slides | If the page shows one | Yes |
| Picture words | The home server, reading the saved picture (tesseract) | Every picture | No | No (marks:13, marks:24) |
| Page name | Sent with the picture | Every picture | No | No. Searched only |

A parent sees messages in the day page's "To look at" section, not inside the picture viewer (plook:24; no other drawing of `.messages` in `parent/src` or `extension/src`).

## 2. Which page, and what counts as the same page

| Input | Outcome | Where |
|---|---|---|
| Host is exactly `docs.google.com` and path starts `/document/`, `/spreadsheets/` or `/presentation/` | Words are copied | day:62-63 (run) |
| Any other page | Nothing copied, nothing sent | copy:18 (run) |
| The address kept | Origin and path only, at most 2000 characters. No query, no `#` part, no name or password | address:45-52 |
| The title kept | First 300 characters | private:99 |
| Same page | Same kept address. `?tab=` and `#gid=` are not part of it | day:51-54 |
| Same page, `youtube.com/watch` | Address plus title (a leading "(3) " removed) | day:51-54 (run) |
| Pages where people may write to each other | The three above, `classroom.google.com`, `chat.google.com`, `mail.google.com` | day:65 |

## 3. Copying on the laptop

### 3.1 When (`copyWords`)

Runs only after a picture was taken and kept by the minute (minute:99-105). It reads the tab's main frame and clicks nothing.

| # | Step or case | Outcome | Where |
|---|---|---|---|
| 1 | Page not one of section 2 | No words | copy:18 |
| 2 | The same judge as the camera now says no, or the address differs | No words | copy:19-20, minute:109-112 (run) |
| 3 | The script runs, limit 2000 ms | | copy:11, copy:21 |
| 4 | Judge says no or address differs after the script | No words, whatever was read | copy:22 (run) |
| 5 | No answer in 2000 ms, an error, or an answer that does not fit the shape | Comments "unreadable", chat "unreadable" | copy:23-24 (run) |
| 6 | Otherwise | The words, cut to fit 400,000 bytes (3.4) | copy:24, words:32 |
| 7 | Anything throws | No words. The picture is unaffected, no note | minute:103 |

Each judge look has its own 4000 ms limits (page:23-26), so one document can add up to about 10,000 ms. No picture starts after 40,000 ms into the minute (minute:11, minute:71). At most 8 pictures a minute (laptop:39).

### 3.2 Comments panel (`readDocs`)

`in-docs.ts` says of itself that the class names came from a public sample Doc read signed out, and that it was "NOT TRIED on a real signed-in Doc with real comments" (in-docs:1-3).

| # | What the page shows | State | Where |
|---|---|---|---|
| 1 | At least one visible message body with text, inside a known thread | `read` with the messages | in-docs:44 |
| 2 | None, but something that looks like a message is not understood | `unreadable` | in-docs:30, 42, 45 |
| 3 | None, and the "no comments" panel is visible | `read`, empty | in-docs:46 |
| 4 | None, and the comment button exists | `shut` | in-docs:48 |
| 5 | None, and no button | `unreadable` | in-docs:48 |

`read` is marked `cutShort` if any of: a body without text or thread; a message with no author; an unknown message-like element; text over 5000 characters; folded replies or "show more" visible; over 300 messages (in-docs:30-44). Folded replies are not opened (in-docs:43).

### 3.3 Fields of one message

| Field | Value | Where |
|---|---|---|
| `kind` | `suggestion` if it is one; else `comment` for the first body in its thread; else `reply` | in-docs:31-33 |
| `author` | As shown, first 200 characters, or none | in-docs:34, words:11 |
| `timeShown` | The page's own words, first 100 characters, or none | in-docs:34, words:13 |
| `text` | 1 to 5000 characters | in-docs:35, words:14 |
| A box being typed in | Left out | in-docs:13-14, in-docs:25 |
| Same author, time and text twice on one page | Kept once (margin and side panel) | in-docs:39 |
| Chat panel | `shut` if Google's chat marker element exists and nothing else chat-like is visible; else `unreadable`. **Never `read`**, so this code produces no `chat` message | in-docs:49-55 |

### 3.4 Too big

| Limit | What is dropped | Where |
|---|---|---|
| One page over 400,000 bytes as JSON | 20% of comments from the end and of chat from the start, repeated; marked `cutShort` | copy:39-48 (run) |
| One send | At most 8 pages and 400,000 bytes | copy:28-35 (run) |

## 4. Waiting on the laptop

| Event | Outcome | Where |
|---|---|---|
| Minute saved, then words saved | Two steps. If saving words fails the picture stays: note "The words of a page could not be saved: ..." | worker:163-169 (run) |
| Saving the minute fails | No words saved | worker:163-173 |
| More than 1000 pages waiting (all children's, counted together) | Oldest dropped. No note | shelf:42, shelf-database:125-131 |
| Their minute is dropped (no room, over 7 days, unreadable, refused by the server) | Words dropped with it | shelf-database:56-61 |
| Laptop rejoined as another device | Old device's words deleted | shelf-database:160-166 (run) |
| Order of sending | Fewest failed tries, then oldest | shelf:76 |
| Held back | While their own minute is still waiting | shelf-database:133-137 (run) |

## 5. Sending

Words go last, after gaps and minutes, inside the same 50 s budget (send:58-70). If gaps or minutes throw, no words go that time. Each send has a 60 s limit (send:114). After a success the pages are removed (send:115).

| # | Result of a send | Outcome | Where |
|---|---|---|---|
| 1 | `bad-request` (or HTTP 413), more than one page in the batch | Same pages again one at a time, for the rest of this run | send:118, client:38 (run) |
| 2 | `bad-request`, one page, or it fails the shape check before sending | Dropped. Note "The words of a page could not be sent, so they were dropped." | send:113, send:119-121 (run) |
| 3 | `not-found` (a server older than this) | Whole batch dropped, no note | send:120-121 (run) |
| 4 | `internal` (includes any other HTTP error from a proxy) | Tries +1, goes behind the rest. On the second such miss the run stops | send:122-125, client:39 (run) |
| 5 | Any other error code, no network, or 60 s passed | Run stops. Pages stay, tries unchanged | send:122 |

A run that stops with `TypeError` or `TimeoutError` writes no note; anything else writes "Sending: ..." (worker:126-128).

## 6. Saving on the server

| Input | Outcome | Where |
|---|---|---|
| Body | 1 to 8 pages, at most 400,000 bytes. Bigger: `bad-request` | routes:66, routes:95, family:92-93, family:120-121 |
| Picture is held, sent by this laptop, for this child, newer than `keptDays` | Words sealed and kept | flags:11-17 |
| Any of those not true | Dropped. Reply is still success | flags:14 (run) |
| Second copy for the same picture | First one stays | flags:14 (run) |
| Words naming a help service | **No filter here or on the laptop:** kept as copied | flags:11-17, in-docs:22-48 |

## 7. Reading words out of pictures

### 7.1 Whether and when

| Input | Outcome | Where |
|---|---|---|
| `tesseract` with English data present at start | Reading is on | ocr:29-34, family-main:18 |
| Missing | Server starts anyway, logs "... Carrying on without". Reading off | family-main:17-18 |
| Order | One at a time, newest first, only pictures not read and within `keptDays` | reading:27-33 (run) |
| Nothing to read | Look again in 2000 ms | reading:9, reading:34 |
| One picture | Full size, one thread, low priority, `--psm 11`, limit 30,000 ms | ocr:13-18, ocr:29, ocr:40 |
| Exit not 0, no table, timed out, or the file cannot be opened | Stored as `could-not-read`. Never tried again | ocr:41, reading:32-39 |
| The code throws | Nothing stored, wait 60,000 ms, same picture again | reading:10, reading:40-43 |
| Picture deleted while being read | Nothing stored | reading:38-39 (run) |

### 7.2 Which lines are kept

| Input | Outcome | Where |
|---|---|---|
| A line with at least one word at confidence 50 or more that has two letters or digits together, or is a lone "I" or "u" | Kept | ocr:69 |
| Any other line | Dropped | ocr:69 |
| A line naming a help service (section 9.3) | The help rule applies | ocr:71 |
| A lone upright bar | Read as "I" | ocr:60 |

### 7.3 Which lines count as messages: "under a time"

| Rule | Value | Where |
|---|---|---|
| A time line | Ends in "4:12" (am/pm optional) or "4.12 pm" (am/pm required), optionally then today, yesterday, "12 December" or "December 12"; at most 7 words | messages:85, messages:91 (run) |
| Lines taken | Below the time, left edge within 1.5 heights of the time's | messages:95 |
| Largest gap | 4 heights to the first line, 3 heights between lines | messages:98 |
| Next time line reached | Stop. If it is within 3 heights, the line above it is removed (taken to be a name) | messages:97 (run) |
| Result | Joined with spaces, at most 300 characters. Empty is ignored | messages:101-102 |

## 8. Gathering: what is listed

Worked out each time a day is opened, never stored (notes:16-29, index:10-21). Per picture:

| Page words for the picture | Lines under a time used? | Counted "not read" for the page? | Where |
|---|---|---|---|
| Comments `read`, chat `shut` (or `read`) | No | No | messages:23, 30 |
| Comments `read`, chat `unreadable` | Yes | Yes | messages:23, 29-30 (run) |
| Comments `shut`, chat `shut` | Yes | Only if a line is found. **With none, silent** | messages:22-31 (run) |
| Comments `unreadable`, any chat | Yes | Yes | messages:30 (run) |
| Comments `shut`, chat `unreadable` | Yes | Yes | messages:30 |
| None sent; page where people may write (section 2) | Yes | Yes | messages:30 (run) |
| None sent; any other page | Yes | Only if a line is found | messages:29-30 (run) |

"Lines used" needs the picture to have been read. Not yet read or `could-not-read` gives no lines (messages:24-25).

| Case | Outcome | Where |
|---|---|---|
| Page has no message and nothing not read | Not listed | messages:40 (run) |
| Otherwise | Listed with its messages (oldest first seen first) and a "not read" count; the newest title seen | messages:37-42 |
| Same page on two laptops | Messages kept apart by laptop | messages:38 (run) |
| Same kind, author and text on later pictures | One row: all picture ids, first and last time. Shown time is ignored | messages:13-14, 56-65 (run) |
| Several at once in one picture (differing shown time) | `copies` = the most seen at once | messages:56-63 (run) |
| A later picture whose panel is `read`, not cut short, without it | "Later it was not showing." Cleared if seen again | messages:67-71, plook:67 (run) |
| Later panel `shut`, `unreadable` or cut short | Says nothing | messages:70 (run) |
| Picture line with the same plain words as an earlier picture line | One row | messages:73-77 |
| Picture line with the same plain words as a copied message's text | Dropped. The match is on the whole text | messages:80-81 |
| Copied message naming a help service | **Listed like any other** (run: probe) | messages:57-65 |

"Plain words" means lower case, no accents, apostrophes removed, punctuation as gaps (text:17-20).

## 9. Marks and the family's words

### 9.1 Marks

| Mark | Condition | Where |
|---|---|---|
| Listed word | In a copied message, not a picture line. Once per page, kind, author and text | marks:24-27 (run) |
| New name | Author not on any earlier day still kept. Once per name a day | marks:28-29 (run) |
| New site | Host (without `www.`) not on an earlier day, not a help site | marks:31-32 (run) |
| No earlier page words, or no earlier minutes | Nothing is called new | notes:49-57 |

A mark never changes the order and sends nothing (words:56, look:19-22).

### 9.2 Matching a listed word

| Input | Outcome | Where |
|---|---|---|
| Entry is whole words, in order | Matches whole words only | text:49-56 (run) |
| `*` | Any one word. An entry of only `*` is ignored | text:45, 54 |
| Three or more single letters in a row ("p a t h e t i c") | Joined; entries of 4 letters or more match inside the join | text:29-33, 46 (run: probe) |
| "u", "r", "ur", "youre", "im" | Expanded | text:13, 36-37 |
| 0 3 4 5 7 8 @ $ ! and 1 in a word with a letter | Read as o e a s t ate a s i, and i or l | text:12, 39 |
| A letter repeated 3 or more times | Squeezed | text:46 (run) |
| Message text with help wording | A gap, named only here | text:50 (run) |

### 9.3 "Names a help service"

A fixed list of help site addresses, names and numbers (text:3-10).

### 9.4 The two lists

| Input | Value or outcome | Where |
|---|---|---|
| Unkind words | 0 to 500 entries of 1 to 300 characters, trimmed. Starts empty | words:94, flags:92 |
| School topics | 0 to 60 entries | words:94 |
| Start list | Button "Start with our list of 50", shown when the unkind list is empty | wsheet:32, wsheet:38, word-list:7-18 |
| Scope | One list for the household, every child | flags:81-93 |
| Save | Refused `conflict` if the other parent changed it since; the page re-reads and tries 3 times | flags:81-88, wsheet:15-23 |
| Who sees the list | The parent sheet draws it. The child's copy of the day carries it (notes:20), but their page draws only the words that matched | wsheet:31, plook:68 |

## 10. What is shown

Parent (`notes`) and child (`myNotes`) get the same object from the same function (control:30, control:37) (run). The page reads it again each 60 s while visible (ppage:117, childpage:90). Every read is written in the server record as `opened-notes` (notes:27). If `myNotes` fails, the child's page shows pictures without it (child-now:69-73). A day whose date differs from the notes draws none (child-now:162, control-page:153).

### 10.1 Words on the page

| Case | Text | Where |
|---|---|---|
| No rows, no messages, no searches | Section not shown | plook:16 |
| Reading off | "No computer reads the words in the pictures here. Only the messages copied from Google documents are listed. Look at the pictures for the rest." | plook:30 |
| Reading on | "A computer at home reads the words in the pictures, and it misses some. Chat in games is not listed." then "N pictures not read yet.", "N pictures could not be read." or "All of these have been read." | plook:31-32 |
| A page with "not read" above 0 | "Not read in N pictures, so there may be more. Look at them." | plook:55 |
| Copied message | Name or "No name shown"; text; "Comment", "Reply", "Suggested change" or "Chat"; shown time; "In a picture from HH:MM."; "There N times."; "Later it was not showing." | plook:59-67 |
| Listed word | "On the family's list: ..." on every row with the same text and author | plook:65, 68 |
| Picture line | The line; "Read from a picture at HH:MM, so nobody knows who wrote it." | plook:63 |
| "See it" | Opens the viewer at the minute of the first of its pictures that is in the day | plook:36-45, 62 |
| Child's notice | "On Google documents it copies the comments that are showing, so that your grown-ups can read them. It does not copy what you have not sent yet." and "A computer at home reads the words in the pictures. It does not send them to anybody else." | pwords:25-26 |

### 10.2 Rows in "To look at"

Order by kind, then time: flags, messages, "said school", "nobody said", new, 3 at random, the rest (views:11, look:85) (run). The school-guess kinds are in `19-code.md` and `suggest.ts`, not here.

| Rule | Value | Where |
|---|---|---|
| Message rows | One per page per laptop with a message or a not-read picture. No cap | look:43-46 |
| Row text | In order: "N messages on (title)" or "Messages on (title) could not be copied"; "Not read in N pictures, so look at them"; "N lines read from a picture, so with no name"; "Some were folded away in N pictures"; "N messages no longer on the page"; "Names shown: ..."; "Words on your list, somewhere in these: ..." | look:89-107 |
| Names and words listed | Up to 5, then "and N more"; each cut to 30 characters; whole row cut to 300 | look:94-96, 30 |
| "New" rows | At most 5; the rest counted as "New: N more, not shown here. They are in the pictures below." | look:10, 63-71, plook:22 |
| Random picks | The help rule applies to titles | look:75 |

With no message finder (`findInDay` missing) the server lists each page with no messages and all its pictures not read (notes:35-46) (run). The shipped server always has it (family-main:25).

## 11. Searching

Off unless `LEFTAJAR_SEARCH` is "on". The deploy file says "off" (family.yaml:47-48). Button "Search (name)'s days" only when on (control-page:155). Sheet says "(name) will see that you looked, and for what." (ssheet:18).

### 11.1 Refusals, in order

| # | Input | Outcome | Where |
|---|---|---|---|
| 1 | Words empty or over 300 characters | `bad-request` by shape | routes:86, primitives:12 |
| 2 | Searching off | `not-found`; page: "Searching is not turned on at home." | search:16, ssheet:12 (run) |
| 3 | No letter or digit | `bad-request`; page: "Type a word to look for." | search:17 |
| 4 | No such child | Refused | search:18 |
| 5 | No laptop of this child, not removed, last reporting 0.3 or newer | `conflict`: "(name)'s laptop cannot show them your searches until it takes its next update, so there is no searching yet". One such laptop is enough | search:19-22, orders:49 |
| 6 | Otherwise | Search written down (words sealed) and recorded, **then** run | search:23-27 (run) |

### 11.2 Matching

| Input | Value or outcome | Where |
|---|---|---|
| Days | Every day still held, newest first | search:28, view:73-84 |
| Lines looked at | Page titles; "author: text" of copied messages; **every** picture line, not only those under a time | fsearch:28-32 |
| Match | Every word asked for starts some word of the same line | fsearch:35 (run) |
| Dodge-undoing of 9.2 | Not used | fsearch:34-35 |
| Help wording | The help rule applies | fsearch:35 |
| Repeats | Once per day, page and plain line | fsearch:36-38 (run) |
| Limit | First 100; "There are more than these. Add a word to find fewer." | fsearch:8, 42, ssheet:22 |
| "N pictures not read, so it may still be there." | N = pictures with no read picture words, whatever their page words | fsearch:26-27, ssheet:20 (run) |
| Result line | The line (at most 300), source "Name of a page", "A message" or "Read from a picture", and date. No link to the picture | ssheet:8, 21 |
| Child sees | "(parent) searched for "(words)" at HH:MM." on the day of the search, for both sorts of user. A day with only a search is listed | plook:25, search:36-39, view:82 (run) |

## 12. Flags beside a picture

The server and contract have these. **No parent page or extension code calls `raiseFlag`, `flagPicture` or `sawFlag`** (searched outside tests), so there is no button.

| Call | Rule | Where |
|---|---|---|
| `raiseFlag` (child) | One of five set choices, no typing. Time is the earlier of the laptop's and the server's. Kept even if its picture is not held. Same id again from this laptop: nothing; from another: `bad-request` | words:113, flags:34-43 (run) |
| `flagPicture` (parent) | 1 to 300 characters on a held picture; else `not-found`. Counted as seen by that parent | flags:45-60 (run) |
| `sawFlag` | First parent to open it is kept | flags:61-67 (run) |
| Which day | The day of the picture it is about | flags:72-74 (run) |
| Row | "(child) told you: ..." or "(parent) flagged this: (words)", then ". Opened by (name)" or ". Nobody has opened it yet". Shows that laptop's pictures within 5 minutes either side | look:11, 34-41 (run) |

## 13. Deleting and versions

| Thing | Kept | Where |
|---|---|---|
| Page words, picture words | Deleted with their picture (hourly job). Reads of page words also check the age | tables:48, 59; family-main:27-29; flags:19-22 (run) |
| `keptDays` | 1 to 30; the example file says 7 | household:25, household.example.json:3 |
| Searches | Deleted after `keptDays` | cclean:24 |
| Flags | Deleted after `keptDays` only if a parent has opened them. An unopened one stays, though the day view no longer returns it past `keptDays` | cclean:25-26, flags:72-77 (run) |
| The two word lists | Until changed | flags:81-93 |
| Database | `secure_delete` on | db:44-45 |

| Mix | Outcome | Where |
|---|---|---|
| 0.1 laptop, T server | No page words ever. Its Docs pictures count as not read; picture reading still applies | words:27, messages:30 (run) |
| T laptop, older server | Words dropped on `not-found`; pictures still sent | send:120-121 (run) |
| Server before 0.3 | No `searches` in the day | views:30-31 |

## 14. What was run

In a throwaway clone, one worker: `find/test/find.test.ts`, `find/test/copy.test.ts`, `extension/test/words.test.ts`, `server/test/control/reading.test.ts`, `server/test/control/notes.test.ts`: **61 of 61 passed**. One throwaway probe on `find/` also passed: it showed the help-wording gap; a Docs picture with both panels `shut` listed nothing; "p a t h e t i c", "1d10t" and "stuuupid" matched ("run: probe"). These use made-up pages and stand-ins for Chrome and the reader; `find.test.ts` itself names a case "NOT CAUGHT": nothing tells a parent that a game or chat with no times on show holds messages. `ocr.test.ts` and the browser scripts were not run, so nothing about `tesseract` or `in-docs.ts` on a real page was run.

## 15. Short names

| Short | File under `leftajar-next/trial/` |
|---|---|
| copy, in-docs, day, messages, text, marks, look, fsearch, ocr, index, word-list | `find/src/` (`fsearch` is `search.ts`) |
| words, address, private, routes, views, primitives, client, laptop, orders | `contract/src/` (`views` is `control-views.ts`) |
| minute, page, worker, send, shelf, shelf-database | `extension/src/` |
| flags, notes, search, reading, control, cclean, tables | `server/src/control/` (`cclean` is `clean-up.ts`) |
| family, family-main, db, household, view | `server/src/` (`view` is `day-view.ts`) |
| plook, pwords, wsheet, ssheet, control-page, ppage, childpage, child-now | `parent/src/`: `look.ts`, `words.ts`, `sheets/words.ts`, `sheets/search.ts`, `control.ts`, `parent-page.ts`, `child-page.ts`, `child-now.ts` |
| family.yaml, household.example.json | `deploy/` |
