# Homework list and claims: what the code does

Read on 23 December 2026, with no uncommitted change in `leftajar/` or `leftajar-next/trial/`. No opinions: inputs, values, outcomes. Fingerprints are in section 15.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0.
- **L has no homework list and no claims.** Searching `src/` of its contract, extension, server, parent and release for "homework" and "claim" finds one sentence to the child (`parent/src/words.ts`:23, homework is pictured too) and the package signature check. Everything below is T.
- Paths: **C:** `contract/src/`, **E:** `extension/src/enforce/`, **R:** `rules/src/`, **S:** `server/src/control/`, **P:** `parent/src/`. All end `.ts`. "C:sites:86" is line 86 of `contract/src/sites.ts`.
- PROVEN here means read in our source. **No row was run** for this file, and nothing was tried in Chrome or on a laptop.
- In tables with numbered rows, the first row that fits wins.

## 1. Numbers

| What | Value | Where |
|---|---|---|
| Site kinds | school, neutral, either, play, just-play, ask, closed | C:sites:17-32 |
| Domain | up to 253 characters, lower case, at least one dot and one letter, no leading "www." | C:sites:5-7 |
| Path | null (whole site), or up to 500 characters starting "/", no trailing slash, no "?", "#" or space | C:sites:8, 10 |
| Sites in one child's rules | 0 to 2,000; the same domain plus path once only | C:rules:51, 68-69 |
| A site on no list | either, just-play or ask; first rules offer either | C:rules:53, P:saving:37 |
| Free button minutes a day | 0 to 1,440 in the rules; first rules 30; the parent's stepper stops at 120 in steps of 5 | C:rules:59, P:saving:42, P:sheets/limits:104 |
| For school after those | stays-free (first rules) or uses-fun | C:rules:61, P:saving:42 |
| May a parent take minutes | yes or no; first rules no | C:rules:63, P:saving:42 |
| Day of play turns | 04:00 at home | C:times:11, 25-28 |
| A stretch of time | includes "from", excludes "to" | C:times:30-32 |
| A claim reaches back | up to 5 minutes | E:claims:7, 25 |
| Claim left alone | ends after more than 10 minutes | E:claims:8, 47 |
| Claim left for play | ends after more than 15 minutes counted (see section 7: the 10 minute test is reached first) | E:claims:9, 55 |
| A claim's "to" is moved along | when at least 60 s behind | E:claims:52 |
| Finished, sent claims kept on the laptop | 24 hours after "to" | E:claims:58 |
| Child's words | trimmed, up to 300; blank is null | C:primitives:12, E:claims:38 |
| Claims in one send | 1 to 100; body up to 400,000 bytes | C:routes:64, 95 (table in section 10), E:link:81 |
| Server allows a claim or minute ahead of its clock | 10 minutes | S:claims:6, S:counted:6 |
| Server keeps claims, minutes, answers | household `keptDays`, 1 to 30 | `server/src/household.ts`:25, S:clean-up:16-18 |
| Opened-as-homework remembered | 7 days after the order's end | E:worker:46, 137-141 |

## 2. What is on the list before a parent adds anything

C:sites:45-61. "alone" means that host and its "www." only; every other entry covers all subdomains (C:sites:77).

| Host and path | Kind |
|---|---|
| docs.google.com `/document`, `/spreadsheets`, `/presentation`, `/forms` | school |
| docs.google.com `/document/d/e`, `/spreadsheets/d/e`, `/presentation/d/e` (published to the web) | either |
| docs.google.com `/` (front page, also `/u/N`) and `/open` | school |
| drive.google.com, classroom.google.com, slides.google.com, sheets.google.com, forms.google.com, forms.gle (all paths) | school |
| accounts.google.com, accounts.youtube.com (all paths) | neutral |
| google.com and google.co.uk, alone: `/search`, `/url`, and the front page | neutral |
| Any other path of these hosts, for example docs.google.com `/drawings`, google.com `/maps` | on no list |

`/forms/d/e/...` has no "either" entry, so it falls under `/forms`: school (C:sites:46-47).

**Never shut** (`neverShut`, C:sites:63): every built-in entry in lines 45-53 except the three "either" ones. The front doors (lines 55-60) are not in it.

## 3. From an address to a kind

### 3a. Before any list

| # | Input | Outcome | Where |
|---|---|---|---|
| 1 | A google.com or google.co.uk `/url?q=` or `url=` link to a web address | judged by where it goes, followed at most 4 times | C:address:31-42, E:judge:50 |
| 2 | about:, chrome:, chrome-extension:, chrome-untrusted:, devtools:, file: (as it reaches the judge) | "ours": never shut, no button, not counted | C:address:3, E:judge:52 |
| 3 | A help site or a subdomain of one | "help": the same. No rule can name it | C:private:7-12, 28, E:judge:53, C:sites:91-92 |
| 4 | A local file ending htm, html, xht, xhtml, svg, mht, mhtml or xml, or another extension's page | swapped for a stand-in on no list before judging | E:address:45-53, E:look:56-57 |
| 5 | A discarded or frozen tab | its own address, or the stand-in of row 4 | E:look:54, 57 |
| 6 | about:blank | judged as the strictest of its opener and framed sites; a help-site opener wins; an empty one stays blank | E:look:55, 75-90 |
| 7 | No rules saved, and none broken | built-in kind, else neutral. Nothing shut, counted or offered | E:judge:54 |
| 8 | Saved rules unreadable, or judging throws | school or neutral by built-ins, the parents' list (only what could be salvaged, if unreadable) and live "open" orders: open. Else shut, "Leftajar has gone wrong" | E:judge:29, 55-64, E:address:56-59, E:state:68-71 |
| 9 | A path a server might read differently (`..`, codes) | judged as written and as straightened; the stricter wins: help, ours, school, neutral, either, play, just-play, ask, closed, and any shut beats any open | E:address:10-25, E:judge:19-20, 57-58 |
| 10 | data:, view-source:, unreadable addresses | no list entry can cover them, so the "on no list" kind | C:address:9-10, C:sites:74, R:case:31 |

### 3b. Does a list entry cover the address? (C:sites:72-84)

| Input | Rule |
|---|---|
| Scheme | http and https only (also inside blob:) |
| Host | trailing dot dropped; equal to the domain, or a subdomain of it; youtube-nocookie.com counts as youtube.com |
| Entry without a path | every path |
| Entry with path `/` | front page only: `/`, `/u/0`, `/u/12/` |
| Entry with another path | that path, or anything under it by whole parts; `/games` does not cover `/gamesroom`; case matters |
| Codes | codes for letters, digits and `. _ ~ -` are decoded on both sides first (C:sites:66-69) |
| docs.google.com | a leading `/a/<name>` is ignored |
| Query and "#" | ignored |

**Closest wins** (C:sites:86-89): score is domain length x 1000 plus path length. Equal scores: the later entry. Order given: built-ins, then the parents' (R:case:30). So a parent's entry with the same domain and path as a built-in replaces it, where the save is allowed (section 4).

**On no list:** the rules' `unlisted` value (R:case:31). With no rules: neutral (E:judge:54, R:decide:17). The picture-guess code falls back to `either` (`find/src/suggest.ts`:33).

### 3c. A parent's "open for a while" (R:case:37-42)

| Usual kind (list) | Live order says | Outcome |
|---|---|---|
| school or neutral | school or neutral | the order's, if its entry is as close or closer |
| school or neutral | either, play, just-play | the usual kind stays |
| anything else, listed or not | any of the five | the order's, if its entry is as close or closer; a closer listed entry stays |

Two orders for the same site: the newer (by when made, R:case:29). An order can name school, neutral, either, play or just-play, never ask or closed (C:orders:14). The order lasts from "from" up to, not including, "to". It does not lift laptop hours.

## 4. Changing the list: what is accepted

The server checks before saving, and the laptop again before believing (C:rules:104-115, S:rules:73-79, E:link:185-190). The parent's page asks the same (P:judge:78-81).

| # | Draft | Outcome |
|---|---|---|
| 1 | Breaks a shape or limit in section 1, or fun closes at or before it opens | refused with that message (C:rules:66-73) |
| 2 | Server only: time zone is not the household's | refused (S:rules:77) |
| 3 | An entry names a help site, a subdomain of one, or a parent domain such as org.uk | refused (C:rules:105-106, C:sites:91-92) |
| 4 | For a never-shut entry, its path (or `/` for a whole host) would now be other than school or neutral | refused, "This would shut or charge for homework" |
| 5 | For a never-shut docs.google.com entry, `<path>/d/any-document/edit` would be other than school or neutral | refused, same words |
| 6 | Any day type has more than 240 fun minutes | refused |
| 7 | Anything else | accepted |

Worked out from rows 4 and 5, not run (C:rules:107-111): these are **accepted**, because only the listed address is tried: one document by its own address (`/document/d/<id>`); `/document/d/e`; a path under a whole-host entry, such as classroom.google.com `/c` or drive.google.com `/drive`; docs.google.com or google.com as a whole host (the longer built-in paths still win); any front door (slides, sheets, forms, forms.gle, accounts.youtube.com, docs `/open`).

| Save | Behaviour | Where |
|---|---|---|
| From | today or tomorrow (day of play) | S:rules:40 |
| Somebody else saved since | "conflict", unless it is the same parent's same save again | S:rules:41-46 |
| Version | above the newest and above the highest any of the child's laptops reports | S:rules:81-85 |
| Which rules a day uses | highest version whose start day has arrived; none: nothing is stopped | C:rules:88-89 |
| Laptop refuses or cannot read them | keeps what it had, reports why, does not fetch that version again | E:link:142, 177-191 |
| "Always", in answer to a child's ask | replaces the same domain and path, in today's rules and in waiting ones; refused if another entry would still win for that page | S:rules:53-65 |

### 4a. Ways a parent reaches the list

| Door | Choices | Where |
|---|---|---|
| "Homework and other sites" | any of the seven kinds, or remove; which children; from today (default) or tomorrow. Kind starts as Homework when opened with an address | P:sheets/sites:13-15, 63-66, 86 |
| "Open a site" or answering an ask | Homework, Could be either, Fun; 1 hour, Today (default), Always (today's rules) | P:sheets/open-site:12, 21-22, 58-62 |
| Under a session called school: "Put X on the homework list" | first site in the stretch that is not already school and does not end google.com | P:sheets/session:96, 105, 124 |
| Order by `press` | refused if "to" is past, or the rules with that entry would be refused | S:orders:49-51 |
| Yes to an ask | the site must cover the asked address; a time-limited one is refused if the page would still be closed or ask | S:asks:53-75 |

Typed text (P:typed-site:6-22): `https://` is added; "www." and query are dropped; offers the whole site, the first path part, and the full path. A YouTube video address offers all of youtube.com. A help site gets no choices.

## 5. Kind to outcome, with and without a button

R:case:63-82; hours R:case:46-61. Same table as `17-code.md` sections 2 and 2a. "Trust" is the free button time.

| # | Kind | Hours | Button | Trust left | For school after trust | Fun left | Outcome | Spends |
|---|---|---|---|---|---|---|---|---|
| 1 | closed | any | any | any | any | any | shut: closed | none |
| 2 | other | laptop-closed | any | any | any | any | shut: laptop-closed | none |
| 3 | ask | not laptop-closed | any | any | any | any | shut: ask | none |
| 4 | school, neutral | not laptop-closed | any | any | any | any | open | free |
| 5 | either, play | left out here | for school | over 0 | any | any | left out here: how this button stands against the parents' hours and orders is still to be decided (R:case:63-82) | trust |
| 6 | either, play | left out here | for school | 0 | stays-free | any | as row 5; counts as homework where open | free |
| 7 | either, play, just-play | stopped | other | any | any | any | shut: stopped | none |
| 8 | either, play, just-play | fun-closed | other | any | any | any | shut: fun-closed | none |
| 9 | either | open | finding out | over 0 | any | any | open | trust |
| 10 | either, play, just-play | open | other | any | any | over 0 | open | fun |
| 11 | either, play, just-play | open | other | any | any | 0 | shut: no-time-left | none |

A button counts only if the kind allows it (either: both; play: for school, and only a claim made for that page), and not once the claim's finish time has come (R:case:15, 18-21).

Trust left = rules' trust minutes x 60 minus trust seconds used that day, never below 0. One shared amount; no order adds to it (C:pot:40-42). Homework and neutral take nothing from fun or trust.

### 5a. Laptop hours, which can shut homework (R:case:53-58)

| # | Laptop opens / closes that day | Live fun-until | Now | Homework |
|---|---|---|---|---|
| 1 | closes at or before opens (both set) | any | any | open: the hours are ignored |
| 2 | any | yes | any | open |
| 3 | opens set | no | before it | shut: laptop-closed |
| 4 | closes set | no | at or after it | shut: laptop-closed |
| 5 | otherwise, including both null | no | any | open |

## 6. Which buttons are offered, and pressing one

| Page | Buttons | Where |
|---|---|---|
| either, open | For school, Just finding out | R:case:15 |
| play, one page | For school | R:case:15, E:judge:44 |
| play, a page that shows or runs through many videos | none | E:judge:44, E:address:37-42 |
| school, neutral, just-play, ask, closed, help, ours, no rules, fault | none | R:case:15, E:judge:37-38, R:decide:14-17 |
| any shut page | only a button that would open it now | R:decide:27-28 |

So on a shut either or play page a button shows only where it would open the page; when that is so for For school is left out here, as in rows 5 and 6 of section 5. Just finding out shows only when fun hours are open, fun is used up and trust is left.

**YouTube** (`isAlone`, E:address:37-42; applies to youtube.com and youtube-nocookie.com only):

| Path | Button on a "play" page |
|---|---|
| `/`; `/tv`, `/playlist`, `/feed`, `/gaming`, `/shorts` and anything under them, except the next row | no |
| `/shorts/<id>` with nothing after it | yes |
| `/embed/<id>` without list or playlist | yes |
| `/embed/videoseries`, `/embed/live_stream`, or with list or playlist | no |
| any other path, including `/watch`, `/results`, `/@name`, `/channel/...` | yes |

**What counts as "one page"** (`onePage`, E:address:28-35): `/watch?v=X`, `youtu.be/X` and `/embed/X` are all video X. Anything else is host (without www. or m.), path, query and "#".

**Press** (E:claims:18-31, E:worker:250-269):

| # | Input | Outcome |
|---|---|---|
| 1 | Button not offered for this page | error "That does not go with this page." |
| 2 | play page that may not be described (money or sign-in address) | same error (C:private:41, 48) |
| 3 | play page | running page claims end now; a new claim for this page only. A running general claim goes on |
| 4 | either page | the running general claim ends now; a new general claim. Running page claims go on |

| Field of the new claim | Value |
|---|---|
| from | the latest of: now minus 5 min; when this page came to the front (all "either" pages count as one stretch); the latest "to" of any claim held. Never after now (E:claims:24-25, E:worker:156-158, 261) |
| to | now, or "from" plus 1 s if later |
| pressedAt | now |
| finishedAt, words | null |
| page | play: address without query, "#" or credentials (cut to 2,000) and title (cut to 300). either: null |

Minutes already counted are not changed by a press (E:claims:14-17). The reply is "OK. A grown-up can look at the pictures later." or "Enjoy it." (E:worker:262). A press or "Finished" also cancels any two minutes to finish about to start (E:worker:256-257).

**Words and Finished** act on the claim in force for the page (page claim first, else general; E:judge:32-36). With none, nothing happens, and the reply is still "Thank you." or "Finished." (E:worker:264-265).

**The corner strip** (E:deliver:15-22, E:page/corner:55-75): on either, play and just-play pages that are showing and open. Time line: "N of fun left", "N free left" or "Free". It shows the claim in force (either: any; play: only a page claim), else the buttons. A "What is it for?" box shows only for a For school claim with no words. "Finished" shows with any claim shown.

## 7. How long a claim lasts

Checked at each look, for every running claim, in this order (E:claims:43-57, E:worker:148-154).

| # | At this look | Outcome |
|---|---|---|
| 1 | The day of play has turned since "from" | ends, dated min(now, last used) |
| 2 | More than 10 minutes since last used (asleep, locked, away, on pages it does not cover) | ends, dated last used |
| 3 | It is the claim in force on an either or play page that is in use and open | last used = now, play count = 0, "to" = now once 60 s behind |
| 4 | Else, and a fun page is being counted | play count grows by the time since the last look (at most 60 s a look) |
| 5 | Play count over 15 minutes | ends, dated last used |

- Worked out, not run: last used does not move in rows 4 and 5, so while the laptop's clock does not step back, row 2 is reached at 10 minutes, before row 5's 15.
- "In use": not locked, and either (a) audible or a floating video, showing or not; or (b) showing, with a video playing or a controller touched in the last 120 s; or (c) showing, with the keyboard or mouse touched in the last 120 s (E:look:17-22, 44, 67).
- A general claim is also "in force" on a play page with no claim of its own (E:judge:35, E:worker:153). There it does not change what is spent (R:case:19: fun), but it is kept alive and its play count is reset.
- Other ends: Finished; another press of the same sort (section 6); the laptop joining for another child, which forgets all claims (E:worker:215-220, E:state:86-87).
- A change of rules, orders or site kind does not end a claim.
- An ended claim's "to" is at least "from" plus 1 s (E:claims:32-36).

While a claim for one page is running and that page would be open, Chrome's list is given an allow for just that page (the video, or the exact address), over the "shut" rules (E:network:73-80).

## 8. What is counted, and which claim it carries

One second is counted once over all open pages: fun first, else trust, else school (E:worker:147-151).

| Page | Counted as |
|---|---|
| Shut; neutral; Chrome's own; help | not counted |
| Any address that may not be pictured (banks, password managers, sign-in paths, help) | not counted (R:decide:35-38) |
| school; either or play under For school once trust has gone and it stays free | school |
| either or play on free button time | trust |
| either, play, just-play otherwise | fun |

The minute carries the id of the claim in force on the counted page, whatever it is counted as. A running general claim is therefore attached to school and just-play minutes too (E:judge:32-36, E:worker:151). A minute holds at most 60 s of each kind; a gap between looks costs at most 60 s (R:minutes:8, 18, 24).

## 9. "What was this?": saying it afterwards

The child's page offers it on their own laptop's stretches only, once limits exist (P:child-now:126-135, 159).

| Field | Value |
|---|---|
| button | For school or Just finding out; "Tell them" is off until one is chosen |
| from, to | the whole stretch, or a chosen part (up to 3 longest sites of 2 minutes or more; P:sheets/session:142-155) |
| pressedAt, finishedAt | now |
| words | asked for For school only; what was typed is sent even if the button is then changed |
| page | null |

The laptop refuses one with no finish, ignores a repeated id, and keeps it as already finished (E:my-time:34-38). It changes no count. Either kind of afterwards claim is shown to the parent as "said afterwards" when pressed after "to" (P:told:8-11).

## 10. Sending claims home

Order each time: counted minutes, claims, asks, check-in (E:link:27-39).

| Case | Outcome | Where |
|---|---|---|
| Unsent | up to 100 a time | E:link:81 |
| Server says bad request, or the laptop's own shape check fails | tried one at a time; "The server would not take what was said about homework." is noted; all of that batch marked sent | E:link:83-97 |
| Changed while being sent | stays unsent | E:link:96-97 |
| Laptop clock found ahead of the server's | claim times after server-now are moved back and sent again | E:link:124-126, 147-157 |

Route and size limits: `sendClaims` in `contract/src/routes.ts`:64 and 95.

**Server, each claim** (S:claims:12-26):

| # | Input | Outcome |
|---|---|---|
| 1 | "to" is cut to server now plus 10 min | |
| 2 | then "to" not after "from", or older than `keptDays` | dropped, no error |
| 3 | known id, "to" earlier than held, or held is finished and this is not | ignored |
| 4 | known id otherwise | "to" and finish updated; words and page replaced; button, "from", "pressedAt" stay as first sent |
| 5 | new id | stored; words and page sealed |

**Which claims a day shows:** those overlapping the picture day, midnight to midnight at home, not the 04:00 day of play, and still within `keptDays` (S:claims:29-35, S:notes:16-20).

## 11. Whose word stands (C:claims:41-54)

For one laptop at one moment; only claims and answers whose stretch holds that moment.

| # | Parents' newest answer each | Claim (latest pressed) | Stands |
|---|---|---|---|
| 1 | any says school | any | school, that parent |
| 2 | none says school, one says own-interest | any | own-interest, that parent |
| 3 | none, or only "not sure" | for-school | school, the child |
| 4 | none, or only "not sure" | finding-out | own-interest, the child |
| 5 | none, or only "not sure" | none | nobody |

**Effect on the day's totals:** trust seconds count as nothing only where a **parent** says school (S:used:19-20, R:minutes:74-77). A child's claim never changes a total. School minutes never count; fun minutes are only returned by a correction. One real minute costs at most 60 s over all laptops, fun first (S:used:25-30).

## 12. A parent's answer and correction

**Answer** (S:answers:19-32): school, own-interest or not sure, for one laptop's stretch.

| Input | Outcome |
|---|---|
| Same id, same content | accepted, no second copy |
| Same id, other content | "That id was used for something else" |
| "to" more than 2 min ahead | "Only time that has been can be answered for" |
| "to" older than `keptDays` | "That time is past its days" |
| Laptop not that child's | "No such laptop" (S:answers:66) |

On the server first (S:answers:36-42): the laptop must be that child's; an id sent again with the same content returns the first, other content is "That id was used for something else"; with no rules for the named day, "There are no rules yet for today..." (S:rules:71).

**Then** (C:claims:70-93), in this order. Minutes are 1 to 1,440.

| # | Test | Outcome |
|---|---|---|
| 1 | No answer with that id by this parent for this child | "First say what it was" |
| 2 | Other laptop, or outside the answer's stretch | "Outside the time you answered for" |
| 3 | Day before today | "That day is over" |
| 4 | give-back, answer is not school | "Only time for school is given back" |
| 5 | give-back, minutes plus earlier overlapping give-backs over the fun seconds in the stretch (rounded up to minutes) | "More than was used" |
| 6 | take, rules say never | "You chose never to take minutes" |
| 7 | take, answer is not own-interest | "Only their own interest can cost minutes" |
| 8 | take, more (with earlier overlapping takes) than the trust seconds under For school claims in the stretch, rounded up | "More than was called school" |
| 9 | take, minutes plus all takes for that day over half that day's fun minutes, rounded down | "Never more than half of a day" |
| 10 | Otherwise | allowed |

So homework (school) minutes, Just finding out, and fun minutes can never be taken.

| On the parent's sheet | Value | Where |
|---|---|---|
| Give back | today's day of play; offered ticked, for the most allowed | P:sheets/session:31, 43, 82, 133 |
| Take | from tomorrow; starts at 0; choices No, 5, 10, 15 and the most, none above the most | P:sheets/session:32, 83, 134 |
| Other parent's latest answer says school | own-interest moves nothing | P:sheets/session:47-55, 130 |
| Effect of a correction | that day's fun allowance moves by plus or minus the minutes, never below 0 | S:answers:52, C:pot:38-39 |

## 13. Lasting effects of having opened a site as homework

| Fact | Where |
|---|---|
| An order opening as school, neutral or either is remembered until its "to" plus 7 days | E:worker:136-141 |
| While remembered, a shut page there is not moved away, even if the list calls it just-play | E:deliver:32-33, E:page/main:53-59 |
| The memory does not open the page or change its kind | E:judge:48 |
| A warning on a page that is homework only by such an order says "until this page stops being open as homework" | E:worker:172-173, E:words:13 |

Chrome holds two sets of rules (E:network:9-12). The "floor" outlives the browser and keeps open only school and neutral entries of the built-in and parents' lists, not orders (E:network:42, 81). The set for what is open now lies over it, orders included, and goes when the browser closes; so with the worker dead the floor stands alone only after a browser restart. Each rule layer takes the first 900 entries that have a path (E:network:18, 55).

## 14. What no code does

Checked by reading the files above.

- No software path makes a claim, answer or correction: claims come from a child's press or sheet, the others from a parent's sign-in (C:claims:8, S:control:26-39).
- Nothing moves fun minutes because of a child's claim.
- `whereItLands` (R:correct:17), which would pick the day a correction lands on, has no caller outside `rules/src`.
- Nothing decides school work from a page's content. The kind comes from address lists, orders, the unlisted setting and the child's button. The guess in `find/` is shown only and has no minutes (C:words:71-76, not one of the files hashed below).

## 15. Fingerprints (first 12 of SHA-256)

| File | Hash |
|---|---|
| `contract/src/sites.ts` | 1df7677efb06 |
| `contract/src/claims.ts` | aa14f2271717 |
| `contract/src/rules.ts` | 235682afe9fc |
| `contract/src/pot.ts` | 1a325c104bc2 |
| `contract/src/private.ts` | 6ed084e6f4d0 |
| `contract/src/address.ts` | 7c21df5826ca |
| `contract/src/times.ts` | bc15442c92d8 |
| `contract/src/orders.ts` | ef69e9742332 |
| `extension/src/enforce/claims.ts` | 34f599339405 |
| `extension/src/enforce/address.ts` | 293bca8d7922 |
| `extension/src/enforce/judge.ts` | 2ae75a1adda0 |
| `extension/src/enforce/look.ts` | 4fdd2fef1602 |
| `extension/src/enforce/worker.ts` | bc0bd60fde08 |
| `extension/src/enforce/deliver.ts` | 573906d7c32d |
| `extension/src/enforce/link.ts` | 2bfdbbdd23b7 |
| `extension/src/enforce/my-time.ts` | 6fa7fceec2f9 |
| `extension/src/enforce/network.ts` | aa459200a33a |
| `rules/src/case.ts` | 77501e572d34 |
| `rules/src/decide.ts` | 6aa08b3da7c8 |
| `rules/src/minutes.ts` | c2fad1a5fb3d |
| `server/src/control/claims.ts` | 31269109152f |
| `server/src/control/rules.ts` | cd9307641b0a |
| `server/src/control/answers.ts` | 72e725dad471 |
| `server/src/control/used.ts` | 0d06b6105905 |
| `server/src/control/orders.ts` | 4b9223533d62 |
| `server/src/control/asks.ts` | 970ed93069d7 |
| `parent/src/sheets/sites.ts` | 9ec8d287cfb7 |
| `parent/src/sheets/open-site.ts` | 83b0b1e8ff60 |
| `parent/src/sheets/session.ts` | 186ac14a4da7 |
| `parent/src/typed-site.ts` | 2e919ae93825 |
| `parent/src/child-now.ts` | 0805b814f142 |
| `parent/src/saving.ts` | b0dc047fe811 |
