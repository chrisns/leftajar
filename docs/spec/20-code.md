# Asking and answering: what the code does

Read on 23 December 2026. `leftajar/` and `leftajar-next/trial/` had no uncommitted change. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`, version 0.3.0. Line numbers are T's unless marked.
- "asks:13" is `contract/src/asks.ts` line 13. "sasks:23" is `server/src/control/asks.ts`. All short names are in section 12.
- PROVEN means read in our source. "(run)" means also run (section 11). Nothing was tried in a real Chrome.
- In tables with numbered rows, the first row that fits wins.

## 1. L and T

| Version | Asking and answering | Where |
|---|---|---|
| L | None. No ask, answer or ask route. Its calls are pair, signIn, heartbeat, sendMinute, sendGaps, myDay, overview, makePairingCode, day, signOut | L `contract/src/api.ts`:20-40 |
| T | All that follows | |

Not covered here: a parent saying what some past time was (`answers.ts`, claims); a parent's press that answers no question (`17-code.md` 11); the child's "tell a grown-up" flag (`raiseFlag`, routes:68).

## 2. What can be asked

| Field | Time ask | Site ask | Line |
|---|---|---|---|
| `id` | 1 to 64 of letters, digits, `_`, `-` | The same | asks:7, primitives:7 |
| `at` | A UTC moment | The same | asks:7, primitives:9 |
| `words` | null, or 1 to 300 characters after trimming | The same | asks:7, primitives:12 |
| `minutes` | A whole number, 1 to 120 | - | asks:13 |
| `title` | - | 0 to 300 characters | asks:15 |
| `url` | - | Already cut down (no query or fragment, at most 2,000 characters), and not a help site | asks:16, address:46-52 |

No other kind of thing can be asked for (asks:12-18). A help site is one of 18 domains or any part of one, also reached through a Google link (private:7-12, private:28, address:31).

## 3. The three doors

| | Cover over a page | "Not open" page | The child's own page |
|---|---|---|---|
| Offered when | The cover's reason has an ask (3.1) | The cover's reason has an ask; or no page is named after "#" | Rules exist |
| Time choices | 15 only | 15 only | 5, 10, 15, 30. 15 at first |
| Site | This page's cut-down address. Title is the tab's | This page's cut-down address. Title is empty | A typed site and part of it. Title is empty |
| Why | Always null | Up to 300 characters | Up to 300 characters |
| `at` | Laptop's clock plus the server offset | The same | Server time at the last `my-time`, plus time since |
| Button | "Ask for 15 more minutes" or "Ask for this site" | The same two | "Ask for more time", "Ask for a site", then "Ask for N min" or "Ask" |
| Said on success | "Asked. The answer will pop up here." | The same | The sheet shuts. The ask is listed |
| Line | curtain:55, worker:266-276 | our:59-63, our:75, worker:301-310 | child:76-113, child:152 |

The corner strip has no ask button (corner:40-63).

### 3.1 Which cover offers an ask (cover-words:7-15)

| Reason the page is shut | Ask offered |
|---|---|
| `no-time-left` | Time |
| `fun-closed` | Time |
| `ask` (not on the list) | Site |
| `closed` | Site |
| `stopped` (a parent's stop) | None |
| `laptop-closed` | None |
| `fault` | None |

The "not open" page with no page after "#" offers a time ask whatever the rules say, even "No limits have been set." (our:59, our:73).

### 3.2 A typed site, child's page (typed-site:6-22, child:92-107)

| Typed | Outcome |
|---|---|
| Nothing | Button off, no words |
| Not an address | "That is not the address of a site. Try something like bbc.co.uk/bitesize". Button off |
| A help site, or as wide as one | "You do not need to ask. That one is always open, and it is not noted." Button off. The address is not stored |
| A YouTube video | All of youtube.com is the only choice |
| Anything else | Up to 3 choices: the whole domain, the first path part, the whole path. The narrowest is chosen at first (pick-site:8-11) |

## 4. Pressing the button on the laptop

First row that fits. my-time:25-32, worker:271-278, worker:304-307.

| # | Case | Outcome | Words raised |
|---|---|---|---|
| 1 | Cover or "not open" page, site ask: the address is not a web page, or is a help site | Refused | "That page cannot be asked for." (worker:274) |
| 2 | Does not fit section 2 | Refused | "That page cannot be asked for." (worker:276). From the child's page, the schema's own error (worker:305) |
| 3 | An ask with this id is held | Nothing changes. Success | |
| 4 | Child's page, site is a help site | Never reached: row 2 refuses it first (asks:16, worker:305) | (my-time:27) |
| 5 | A time ask while a time ask of any size is waiting | Refused | "You have asked already. It is waiting for an answer." (my-time:29) |
| 6 | A site ask while exactly the same address is waiting | Refused | The same |
| 7 | 5 or more asks are waiting | Refused | "A lot of questions are waiting already." (my-time:30) |
| 8 | Otherwise | Saved, marked not sent, then sent at once. At most the newest 30 are kept, sent or not | (my-time:31) |

- On the child's page a refusal from the laptop shows "This may not have got through." with "Try again", not the words above (sender:29-31).
- From the cover, "why" words are trimmed and cut at 300 (worker:272). The title is cut at 300 (worker:275).

- A worker that does not answer: from the cover, after 4,000 ms, "Leftajar did not answer. Try again in a moment." (main:30-32). From the "not open" page, after 4,000 ms, "Leftajar did not answer. Please tell a grown-up. It is not your fault." (our:22-23). From the child's page, after 5,000 ms, "This may not have got through." (my-controls:8-9, sender:31).

### 4.1 When is an ask "waiting"? (my-time:8-11)

| Ask | Answered | Test | Waiting? |
|---|---|---|---|
| any | Yes | | No |
| Time | No | Same day of play as now (turns 04:00 household time) | Yes. Otherwise no |
| Site | No | Asked under 7 x 24 h ago | Yes. Otherwise no |

An ask the server refused or skipped as too old (5.1, 5.2) is still waiting by this rule: it blocks a new time ask until 04:00, or the same address for 7 days.

This is the laptop's rule only. The server and the parent page have another (section 6).

## 5. From laptop to server

### 5.1 Sending

| Input | Value | Line |
|---|---|---|
| Sent at once after saving | Yes, also while home is thought to be away | worker:266, worker:307 |
| Sent again | At each talk with home, after counted minutes and claims, before the check-in | link:34-38 |
| Order | One at a time, oldest first | link:103 |
| Time limit for one call | 20,000 ms | link:104 |
| Talks start | Every 30 s tick; from a page in use if none began for over 25 s | worker:205, worker:247, worker:321 |
| Laptop not joined | Not sent. Stays unsent | link:102 |

| Result of the call | The ask | Also | Line |
|---|---|---|---|
| Success | Marked sent | | link:108 |
| The laptop's own check of the ask fails (before sending) | Marked sent, so never retried | Grown-up line: "A question could not be sent: ..." | client:19, link:106 |
| Server says `bad-request` or `conflict` (also HTTP 413) | Marked sent | No words | link:105, client:38 |
| `not-found` (server older than 0.2) | Stays unsent | The talk ends "old-server": talks pause 10 min. A press still sends directly | link:43, worker:237 |
| Network failure | Stays unsent | Inside a talk, later asks and the check-in are not tried. The direct send after a press drops the error | link:44-45, worker:266, worker:307 |
| Any other error (`unauthorised`, `internal`, `too-many`, timeout) | Stays unsent | Inside a talk: the same, and it is noted as trouble. After a press: dropped, not noted | link:105, link:44, worker:266, worker:307 |

### 5.2 The server saves it (sasks:23-31)

| # | Case | Outcome | Line |
|---|---|---|---|
| 1 | Body over 20,000 bytes, or wrong shape, or a help site | `bad-request` | `10-code.md` 2.2, asks:16 |
| 2 | `at` (cut to now if ahead) is `keptDays` x 24 h old or older | Success, nothing saved (run) | sasks:24-25 |
| 3 | Same id from another laptop | `bad-request` "That id was used before" | sasks:28 |
| 4 | Same id from the same laptop | Success, the first is kept | sasks:29 |
| 5 | Otherwise | Saved sealed, under the laptop's child. `at` is the earlier of the ask's and now | sasks:29 |

- `keptDays` is 1 to 30, from the household file (household:25).
- No count limit on the server (`10-code.md` 2.3). The 5-waiting limit is the laptop's only.
- Saving an ask writes no record line and wakes nothing (sasks:23-31, scontrol:27).

## 6. What a parent sees

| Question | Behaviour | Line |
|---|---|---|
| How does a parent find out? | Only by having the page open. No notification, mail or message of any kind exists in `parent/`, `server/` or `extension/` | searched |
| When does the page look? | Every 60,000 ms while not hidden; when it becomes visible; after a parent's own action | page:117-118, control:101 |
| Which does the server send? | Unanswered asks held within `keptDays`, oldest first, then those answered since 04:00 today | sasks:84-91 |
| Which are shown? | Unanswered only, all children together, oldest first, above everything else | cards:89-91, page:176 |
| Server older than 0.2 | No ask section | control:77, control:135 |
| Reading failed | The last list stays on show | control:72-78 |

A card (cards:94-99):

| | Time ask | Site ask |
|---|---|---|
| Line | "(child) asks for (N min) more", and when | "(child) asks for (host without www)", and when |
| Words | In quotes, if any | The same |
| Buttons | "Give N min", "Other", "No" | "Look and answer", "No" |

A time ask does not leave this list at 04:00. A yes given next day adds the minutes to the day of the answer (sasks:59) (run).

## 7. Answering

### 7.1 The shape of an answer (asks:22-28)

| Field | Values |
|---|---|
| `says` | `yes` or `no` |
| `note` | null, or 1 to 300 characters |
| `minutes` | null, or 1 to 240 |
| `open` | null, or a site, a kind (`school`, `neutral`, `either`, `play`, `just-play`) and `until` (a moment, or null for always) |
| Rule | `yes` has minutes or open, or both. `no` has neither |

### 7.2 What each control sends

| Control | Sends | Line |
|---|---|---|
| "Give N min" | First reads home afresh. If it needs a look (below), opens the give sheet and sends nothing. Otherwise yes, the asked minutes | control:116-130, control:181-186 |
| "Other" | Give sheet: 5, 10, 15, 30, 45, 60 and the asked number. The asked number is chosen. Sends yes with those minutes | control:187, give:9, give:41, give:67 |
| "Look and answer" | Site sheet. Kinds offered: "Homework", "Could be either", "Fun". None chosen at first. Length "1 hour", "Today" (chosen), "Always". Sends yes, no minutes, the site and kind. `until` is now + 3,600,000 ms, or the end of the day of play, or null | open:12, open:20-22, open:55-60 |
| "No" | Sheet with "Not today", "After tea", "Come and talk to me", or own words up to 300. None is needed. Sends no and the note | open:71-85 |

The site sheet's button is off until a kind is chosen (it reads "Say what it is first"), and off when the child has no rules (open:24-28, open:47). The page never sends a note with a yes.

"Needs a look" (only when the child has rules): minutes were given under 10 min ago, or fun is stopped, or what is left plus these minutes does not fit before fun shuts (control:116-121, cards:57-58). The give sheet may then also move "fun until", as a second call after the answer (give:66-70). If home's orders or rule versions changed while it was checking, the tap sends nothing and the sheet is redrawn (give:54-63).

### 7.3 The server's answer, first row that fits (sasks:34-77)

| # | Case | Outcome | Line |
|---|---|---|---|
| 1 | Not a signed-in parent, or wrong shape | `unauthorised`, `forbidden` or `bad-request` | `10-code.md` 2.1 |
| 2 | No ask with this id newer than `keptDays` | `not-found` "No such question" | sasks:36-37 |
| 3 | Answered; same parent; byte-for-byte the same answer | Success: the first answer again. Nothing done twice | sasks:41 |
| 4 | Answered otherwise | `conflict` "(first parent) has already said yes" (or no) | sasks:42 |
| 5 | No | Saved (go to "Then") | sasks:44 |
| 6 | Yes to a site ask, with no `open`, or `open` not covering the asked address | `bad-request` "A yes must open the page they asked for" | sasks:55 |
| 7 | Yes to a time ask with no minutes | `bad-request` "A yes must give some minutes" | sasks:56 |
| 8 | Yes, and no rules in force today | `conflict` "There are no rules yet for today, so nothing is timed or shut. Save some first" | sasks:57-58, rules:71 |
| 9 | Yes with minutes | A "give" order for today (the day of the answer), then rows 10 to 12 if `open` is there | sasks:59-60 |
| 10 | `open`, always | New version of the rules with this site, for today and for any waiting to start. `bad-request` "Another rule would still shut the page they asked for" if another listed site fits the address more closely, whatever its kind; also if the rules would be wrong (help site, homework) | sasks:62-65, rules:53-65 |
| 11 | `open`, until a moment not after now | `bad-request` "That time has passed" | sasks:67 |
| 12 | `open`, until a moment | `bad-request` if the rules would be wrong; for a site ask also if the address would still be `closed` or `ask`: "Another rule would still shut the page they asked for". Otherwise an "open-site" order from now to then | sasks:68-76, rules:68-70 |

- Rows 5 to 12 are one database step: a refusal leaves nothing behind, and the ask still waits (sasks:35).
- **Then:** the answer is saved; a record line "answered-ask" is written with yes or no, the minutes, and "a site as (kind)" but never which site (sasks:45-48); "always" also writes a "saved-rules" line (rules:88); the child's laptops are told at once (scontrol:35).
- A yes to a time ask may also carry `open`, and a yes to a site ask may also carry minutes. Both are done. The page sends neither.
- An answer can be neither changed nor taken back. The order it made can be taken back, and rules it changed can be saved again (no route changes `ask_answers`; `17-code.md` 11).
- The ask's age, the laptop being removed and the day it was asked are not tested, beyond row 2.

### 7.4 What the answering parent sees if it fails (sender:25-32)

| Error | Page state | Words |
|---|---|---|
| `conflict`, any reason, from a card | Refused | "This has been answered already. Nothing was changed." (control:49) |
| `conflict`, give sheet | Refused | "This has been answered already. Nothing was added." (give:14) |
| `conflict`, site or no sheet | Refused | "This has been answered already. Nothing was changed." (open:17, open:72) |
| `not-found` | Refused | "The server at home is too old for this, or it has gone. Nothing was changed." |
| `bad-request`, `forbidden` | Refused | "Home would not do this: (server's words)" |
| `unauthorised` | Signed out | |
| Anything else | Lost | "This may not have got through." and "Try again", which sends the very same answer |

- Row 8 of 7.3 (no rules) is a `conflict`, so it reads "This has been answered already" although nobody has answered.
- If the card's question turns out to be answered, the top of the page says "(parent) had already said (yes or no) to (child). Your tap changed nothing." with "OK" (control:106-113).

## 8. The child hears

### 8.1 Travel

| Step | Value | Line |
|---|---|---|
| Held check-in | Up to 25 s when the laptop was active in the last 120 s or a tab is busy; else 0 | worker:233-234 |
| Parent answers | A waiting check-in is let go at once | news:23-25 |
| Laptop not confirmed all orders, or behind on rules | Held 2,000 ms at most | cin:15, cin:27-28 |
| Next talk after a held one | 1 s | worker:240-242 |
| Answers in each reply | All for this child answered under 7 x 24 h ago, whatever `keptDays` | cin:34, sasks:80-81 |

### 8.2 On the laptop (link:136-141)

| Case | Outcome |
|---|---|
| The laptop holds no ask with this id (another laptop asked, or it was dropped) | Ignored. Orders and rules still arrive |
| It already has an answer | Ignored |
| Otherwise | Answer kept. News "(parent) said yes." or "(parent) said not this time.", then the note |

News is shown on every showing tab that can be spoken to, covered pages too, for 12,000 ms, once per page. It stays unsaid until some tab has heard it. At most 30 are kept. Help sites and Chrome's pages are never spoken to. With no rules, or rules that cannot be read, no news is popped up at all: an answer then stays unsaid and shows only in the lists (worker:122, worker:129-130, worker:144-145, worker:175-177, corner:4, corner:22-32, link:159-160).

### 8.3 What a yes does on screen

| Yes gives | Also said to the child | Effect | Line |
|---|---|---|---|
| Minutes | "(parent) gave you N more minutes of fun." | A cover for no time lifts at the next look, if nothing else shuts the page | link:168, words:33 |
| A site until a moment | "(parent) opened (site) until (time)." | The same for that site | words:36 |
| A site, always | No second line | New rules are fetched (`myRules`) | link:142-144 |
| Nothing (no) | - | The cover stays. The child may ask again at once | my-time:9 |

So a yes with minutes or a timed site makes two pop-ups.

### 8.4 The words, by place

| Place | Waiting | Yes | No | Shown while | Line |
|---|---|---|---|---|---|
| Pop-up | - | "(parent) said yes." + note | "(parent) said not this time." + note | 12 s | link:140 |
| "Not open" page, "What you asked for" | "(N more minutes or host): no answer yet" | "...: (parent) said yes. note" | "...: (parent) said not this time. note" | Waiting (4.1), or answered this day of play. Last 5 | view:24-25, our:78 |
| Child's own page, not sent | "Not sent yet. It goes when this laptop is back in touch with home. You can go and ask." | | | The same | child:181, my-time:19 |
| Child's own page, sent | "Your grown-ups have it. No answer yet? Go and ask them." | "(parent) said yes." + note in quotes | "(parent) said no." + note in quotes | The same | child:181-183 |

- "Sent" includes refused by the server (5.1).
- A time ask drops from both lists at 04:00 with no words. A site ask drops after 7 days with no words.

### 8.5 When the lists redraw

| Page | When | Line |
|---|---|---|
| "Not open" | 300 ms after asks, orders, rules, news or claims change, and every 30 s. Not while the why box holds words and has the cursor | our:55, our:99-100 |
| Child's own | At each refresh of the page and after asking (`9-code.md` 4) | child:64-73 |

## 9. How long things are kept

| Thing | Where | Goes when | Line |
|---|---|---|---|
| Ask | Server | `at` is `keptDays` old or older, at a clean-up | clean:22 |
| Answer | Server | 7 days after it was given, at a clean-up | sasks:13, clean:23 |
| Ask and answer | Laptop | Pushed out by 30 newer asks, or the laptop becomes another child's | my-time:31, state:86-90, worker:215-220 |
| Half-typed words | Child's page | Ask sent with success, or another child's laptop | child:35-47, child:113 |

**The two server limits differ.** An answered ask outlives its answer when it was answered less than `keptDays` minus 7 days after it was asked (so never at `keptDays` of 7 or less). The server stops sending it to the parent page's list at the 04:00 after the answer. After the clean-up that deletes the answer, 7 days on, it is sent as unanswered, shows again, and can be answered again: a second yes gives its minutes again, on the day of that answer (sasks:39, sasks:59, sasks:86-88) (run, `keptDays` 14). The laptop ignores the second answer's words, because it already has one, but obeys its order.

## 10. Numbers

| Number | What | Line |
|---|---|---|
| 1 to 120 | Minutes in a time ask | asks:13 |
| 1 to 240 | Minutes in an answer | asks:25 |
| 300 | Characters of why, note, title | primitives:12, asks:15 |
| 2,000 | Characters of address | address:44 |
| 5 | Waiting asks on a laptop | my-time:23 |
| 1 | Waiting time ask at once | my-time:29 |
| 30 | Asks kept on a laptop | my-time:31 |
| 5 | Asks listed to the child | my-time:19, view:24 |
| 04:00 | A time ask stops waiting | my-time:10 |
| 7 days | A site ask stops waiting | my-time:6 |
| 7 days | An answer is kept and sent | sasks:13 |
| 20 s | One `ask` call | link:104 |
| 25 s / 30 s | Longest held check-in / tick | worker:234, worker:205 |
| 60 s | Parent page looks again | page:117 |
| 12 s | A pop-up | corner:4 |

## 11. What was run

On a copy of T: `server/test/control/asks.test.ts` and a short probe (not kept) for: `keptDays` 14 (section 9), yesterday's time ask answered today (section 6), and an ask dated 8 days ago (5.2 row 2). 2 files, 8 tests, all passed, each of those three behaviours asserted. Every other row is from reading. The extension and the parent page were not run.

## 12. Short names and fingerprints

- asks, routes, primitives, sites, address, private, client: `contract/src/`.
- sasks `server/src/control/asks.ts`; scontrol (`control.ts`), cin (`check-in.ts`), news, clean (`clean-up.ts`): `server/src/control/`. household: `server/src/household.ts`.
- rules, orders: `server/src/control/`. my-controls: `extension/src/`. main: `extension/src/enforce/page/`.
- worker, link, my-time, view, our (`our-page.ts`), cover-words, words, state: `extension/src/enforce/`. curtain, corner: `extension/src/enforce/page/`.
- control `parent/src/control.ts`; child (`child-now.ts`), cards, sender, page (`parent-page.ts`), typed-site: `parent/src/`. give, open (`open-site.ts`), pick-site: `parent/src/sheets/`.

First 12 characters of SHA-256, T:

| File | SHA-256 |
|---|---|
| contract/src/asks.ts | 92f0540e1914 |
| contract/src/routes.ts | 11fb25ede5bf |
| contract/src/primitives.ts | 95d8f36e3060 |
| server/src/control/asks.ts | 970ed93069d7 |
| server/src/control/control.ts | f7f52cae3619 |
| server/src/control/check-in.ts | 7b780b792465 |
| server/src/control/news.ts | 790885cdd0f5 |
| server/src/control/clean-up.ts | c8c128f42413 |
| server/src/household.ts | 67ef28d765a6 |
| extension/src/enforce/my-time.ts | 6fa7fceec2f9 |
| extension/src/enforce/link.ts | 2bfdbbdd23b7 |
| extension/src/enforce/worker.ts | bc0bd60fde08 |
| extension/src/enforce/view.ts | 0fcdd291382f |
| extension/src/enforce/our-page.ts | 9f0dd8bb6138 |
| extension/src/enforce/cover-words.ts | 56b5b26dbea0 |
| extension/src/enforce/words.ts | 000c3eb0e8ed |
| extension/src/enforce/state.ts | cf184272e522 |
| extension/src/enforce/page/curtain.ts | bbd421d88f46 |
| extension/src/enforce/page/corner.ts | 8ef8c7b42839 |
| parent/src/child-now.ts | 0805b814f142 |
| parent/src/cards.ts | 524ab39f5bae |
| parent/src/control.ts | be706d50b339 |
| parent/src/sender.ts | ea08572d1dcb |
| parent/src/parent-page.ts | 949d485321ed |
| parent/src/typed-site.ts | 2e919ae93825 |
| parent/src/sheets/give.ts | e888b666779d |
| parent/src/sheets/open-site.ts | 83b0b1e8ff60 |
| parent/src/sheets/pick-site.ts | 825dc552c065 |
| contract/src/address.ts | 7c21df5826ca |
| contract/src/private.ts | 6ed084e6f4d0 |
| contract/src/client.ts | 37f0f90fd6ae |
| server/src/control/rules.ts | cd9307641b0a |
| server/src/control/orders.ts | 4b9223533d62 |
| extension/src/my-controls.ts | 03e8686a2123 |
| extension/src/enforce/page/main.ts | 932d1fd9f0ee |
