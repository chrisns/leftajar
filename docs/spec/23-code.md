# Two parents at once: what the code does

Read on 23 December 2026, no uncommitted change in `leftajar/` or `leftajar-next/trial/`. No opinions: inputs, values, outcomes. Fingerprints are in section 14.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/` (0.2 and 0.3). Paths are T unless marked L.
- **C:** `contract/src/`, **S:** `server/src/control/`, **P:** `parent/src/`, **E:** `extension/src/enforce/`, **R:** `rules/src/`. All end `.ts`.
- **Ran** = shown by a test on a copy of T: a probe of mine plus `asks`, `rules` and `mended` control tests (23 passed). **Read** = read in the source only. No phone, browser or laptop was used.
- "Parent A" acts first, "parent B" second. The server handles one write at a time (`server/src/db.ts`:55-66), so "at the same moment" means one of the two is first.

## 1. Numbers

| What | Value | Where |
|---|---|---|
| Parents in the household file | 1 or more, names unique ignoring case. All have the same powers | `server/src/household.ts`:26-38, C:routes:71-95 |
| Parent session | 30 days, one per sign-in. Sign-out ends that one only. A new passphrase ends all of that parent's at the next start | `server/src/sign-in.ts`:8, 39-55 |
| Page reads home again | every 60 s while visible, and on becoming visible | P:parent-page:117-118 (L: same page timer) |
| After this page's own press | every 4 s for up to 2 min, while any order is "waiting" | P:control:87-94, 101 |
| "Just given" | any "give" order, by anyone, under 10 min old | P:cards:57-58, P:sheets/give:39 |
| One give | 1 to 240 minutes. No limit on the day's sum of gives | C:routes:18, C:pot:35-42 |
| Stop fun | starts in 0 to 60 min, lasts 1 to 1,440 min or to 04:00 | C:routes:20, S:orders:40-44 |
| Laptop check-in held open | up to 25 s; 2 s while something is unconfirmed | C:routes:39, S:check-in:15, 27-28 |
| Pairing code | 10 min, one per child | `server/src/laptops.ts`:7, 16-25 |
| Answer to an ask kept | 7 days. The ask itself: household `keptDays`, 1 to 30 (example file: 7) | S:asks:13, S:clean-up:22-23 |

## 2. L (0.1): everything two parents can do at once

| Input | Outcome | Where |
|---|---|---|
| Both signed in | two sessions, neither affects the other | L `server/src/sign-in.ts` |
| Both look at days and pictures | same view. Each opening of a day or picture is recorded with the parent's name | L `server/src/handlers.ts`:33-38, 47-56 |
| Both make a pairing code for one child | B's code replaces A's. A's page still shows the old one. Typing it: "That code is wrong, used or too old" | L `server/src/laptops.ts`:15-25, 31-34 |
| Codes for two different children | both work | same |
| Wrong passphrases | counted per typed name, and apart for a browser that has signed in before. 10 in 10 min, then refused. One parent's tries do not count against the other | L `server/src/sign-in.ts`:21-51, L `server/src/secrets.ts` |
| Anything else that writes | none: L has no limits, orders, asks or answers | L `contract/src/api.ts`:36-40 |

In T the sign-in count is per parent's name (all unknown names share one), with no separate count for a known browser (`server/src/sign-in.ts`:22-29). Read.

## 3. Saved from two places: what the server does

| Call | Guard | B's call after A's | Proof |
|---|---|---|---|
| `press` (give, stop fun, fun until, open site) | the tap's own id | accepted. Both orders stand | Ran (two gives) |
| `press`, same id | same parent and same content: nothing happens. Else "That id was used for something else" | n/a | Read, S:orders:18-23 |
| `takeBack` of an order | none needed | success, nothing changes. A stays named as the one who took it back | Ran (success); Read, S:orders:68 |
| `takeBack` of a correction | refused | "A correction stays. Give minutes instead" | Ran |
| `answerAsk` | first answer wins | "[A] has already said yes" or "no". Same parent, identical body: the first answer again | Ran |
| `press` "give" while an ask waits | none | the ask stays unanswered. A later "yes" adds minutes on top | Ran (still unanswered); Read for the sum |
| `saveRules` | `basedOn` must be the newest version | "Somebody has changed the rules since you opened them", even if B's draft is identical to A's | Ran |
| `saveRules`, same parent, same `basedOn`, start day and draft | treated as a lost reply | the saved rules, no new version | Ran (rules test), S:rules:42-46 |
| "Always", as the answer to a site ask | no `basedOn` | added to the newest rules, and to today's if different. An entry for the same domain and path is replaced | Read, S:rules:53-65 |
| `saveWords` | the lists must equal `basedOn`, or already equal what is sent | "Somebody has changed the words since you opened them" | Ran (mended test), S:flags:81-89 |
| `answer` ("what was this") | none | accepted. Both answers are kept | Ran |
| `correct` | caps counted over both parents, section 8 | accepted if inside the caps | Read |
| `flagPicture`, `sawFlag` | first "seen" wins | both flags kept; "seen" stays with A | Read, S:flags:44-67. **P never calls either** |
| `search` | none | both run, each written down with the parent's name and shown to the child | Read, S:search:15-35 |

## 4. More time

### 4a. One tap: "Give 15 min", or "Give N min" on an ask

The card shows "Give 15 min" as one tap only if nothing was "just given" when it was drawn. Otherwise the tap opens the sheet (P:cards:56). On a tap the page first reads home again (P:control:123-130). First row that fits wins.

| State after that read | Sent? | What parent B sees |
|---|---|---|
| Ask already answered, and look needed (below) | no | at the top: "[A] had already said [yes/no] to [child]. Your tap changed nothing." |
| Ask already answered "no", nothing else changed | yes, refused | the same sentence |
| A gave under 10 min ago, or fun is stopped, or left plus N is more than fits before fun shuts | no | the give sheet opens |
| None of these | yes | the minutes |
| The read fails, or a newer read overtakes it | judged on what the page already held | as above (P:control:55-58, 66-70) |

All read. "Look needed" is P:control:116-121.

### 4b. The give sheet, at the big button (P:sheets/give:51-70)

| Since the sheet's last draw, home shows | Outcome |
|---|---|
| a different list of order ids, or of rule versions | nothing sent. Sheet stays, redrawn. B must tap again |
| the same | sent |
| only an ask answered "no" by A | sent, refused: "This has been answered already. Nothing was added." |

- If a give is under 10 min old the sheet says "[name] gave [n] min at [time]. This would be on top."
- "Move fun's closing time" sends a second order, `fun-until`, after the give (line 69).

### 4c. What the minutes come to

| A does | B does | Result | Where |
|---|---|---|---|
| give 15 | give 15 | 30 added | Ran; C:pot:37-39 |
| give 15, after B's phone last read | one tap | B's read finds it: sheet, nothing sent | 4a |
| give | gives in the instant between B's read and B's send | both added | Read: the server has no check, S:orders:15-28 |
| answers ask "yes, 20" | answers "yes, 10" | 20. B refused | Ran (asks test) |

## 5. Stop, start, later, and open a site

No sheet here re-checks for the other parent's change before sending, except where said.

| Case | Outcome on the laptop and page | Where |
|---|---|---|
| A stops fun, B stops fun | both held. Stopped while inside either. Ending the shorter leaves the longer | R:case:59 |
| A stops fun, B gives minutes | stays stopped. The minutes are added and kept | R:case:59, P:sheets/give:45 |
| A stops fun, B sets "fun until" | stopped wins | R:case:58-60 |
| A "fun until 21:00", B "fun until 20:00" later | 20:00. The newest begun today replaces older ones, also a longer one | R:case:49-52 |
| A opens a site, B opens the same domain and path | the newer one's kind and end apply while it runs | R:case:29, 37-41; C:sites `closest` |
| A opens a whole domain, B opens a path in it | the longer domain, then longer path, wins whatever the age | C:sites `closest` |
| A site on the homework or neutral list, opened as play | stays homework or neutral | R:case:41 |
| "Start fun again" or "Do not stop" | takes back every stop not yet over **that B's page holds**, one call each. A's stop made since the last read is not taken back | P:control:172-176 |
| "Take back" | offered to either parent on any order today that is not over and is not a correction | P:cards:71-83 |
| Taken back, laptop not yet checked in | page lists it as "taken back, waiting for the laptop", naming who took it back | S:orders:114-122, P:cards:74-77 |

## 6. Limits sheet (`P:sheets/limits`)

B's unsaved edits are kept one per field, and laid over the newest rules the page holds (lines 22-23). The page re-reads every 60 s with the sheet open.

| A saved, and B's page | B taps Save | Result |
|---|---|---|
| has read it | accepted | A's rules plus B's edits. Same field: B's value. No warning that A saved (a "has changed these, starting tomorrow" line shows only if A's start tomorrow) |
| has not read it | refused, then the page reads | "The other parent has just changed these limits. Your changes are still here, now on top of theirs. Look, then save again." |
| A's start tomorrow, B saves from today | accepted | tomorrow's rules, plus B's edits, start **today**. The sheet says "This starts everything set for tomorrow today." |
| A's start tomorrow, B saves from tomorrow | accepted | A's plus B's edits, from tomorrow |

First three rows: read (line 88 for the sentence, 123-126 for the send). Server side of the second: Ran.

Edits left unsaved stay on B's page after the sheet is shut (P:control:190) and are laid over later rules when reopened.

## 7. Homework and site list (`P:sheets/sites`, `P:saving`)

| Case | Calls B's page makes | If A saved in between |
|---|---|---|
| No rules waiting for tomorrow | one `saveRules` per chosen child | page has read A's: B's one change goes on A's list. Not read: "The other parent has just changed these. Nothing of yours was lost. Look, then save again." |
| Rules waiting, B chooses today | two per child: today's with the change, then tomorrow's with it | a refusal stops the rest. Calls already made stay |
| Rules waiting, B chooses tomorrow | one per child, on tomorrow's | as row 1 |
| Both add the same site as different kinds | as above | the later save's kind stands |
| "Open a site, Always" (no ask) | as above, from today (P:sheets/open-site:61) | refused: "The rules were changed a moment ago. Look again, then press once more." |

All read (P:saving:17-33, P:sheets/sites:35-38).

## 8. "What was this?" and moving minutes

### 8a. Whose word stands, per minute (C:claims:41-54)

Only each parent's newest answer covering that minute counts.

| Parents' newest answers | Standing |
|---|---|
| any says school | school |
| else any says own interest | own interest |
| all "not sure", or none | the child's newest button, or nothing |

A later "not sure" withdraws that parent's earlier answer. A school standing from a parent makes trust time free again (S:used:19-21). Read.

### 8b. Corrections (C:claims:69-94)

| Check | Counted over |
|---|---|
| The answer followed must be this parent's own | one parent. Ran (minutes test) |
| Give back: at most the fun minutes counted in the span, less earlier give-backs that overlap on that laptop | **both parents** |
| Take: only if rules allow; at most the trust minutes called "for school" in the span, less earlier takes that overlap | **both parents** |
| Take: at most half of that day's fun allowance | **both parents** |
| Take when the other parent's newest answer is "school" | **the server does not check.** Accepted. Ran |

| Case | Result |
|---|---|
| Both give the same time back | second refused: "More than was used" (page: "Home would not do this: ... Look at the minutes again.") |
| B picks "Own interest", page knows A said school for some minute in the span | page says "[A] said school, and the kinder answer stands. Nothing moves unless [A] changes it." The answer is saved, no minutes move (P:sheets/session:47-55, 130-134) |
| Same, but A's "school" has not reached B's page | the answer is saved, and the take is sent and accepted |
| A takes first, B says school afterwards | A's correction stays. It cannot be taken back (section 3) |
| Page does not know who is signed in | a parent's own earlier "school" counts as the other's (P:judge:47) |
| `correct` refused after `answer` went through | the answer stays |

The sheet does not read home again before sending. Read.

## 9. Asks

| Case | Result | Where |
|---|---|---|
| Both look, A answers | B's card goes at B's next read | P:cards:89 |
| A yes, B no (or the reverse) | A's stands | Ran |
| B's "No" sheet, already answered | "This has been answered already. Nothing was changed." | P:sheets/open-site:72 |
| B's "Look and answer" site sheet, already answered | the same sentence | P:sheets/open-site:17 |
| A's yes and B's page | child reads the answer with A's name | E:link:136-141 |
| Household keeps days for more than 7, ask older than 7 days | the answer is deleted and the ask is not: it shows as waiting and can be answered again | Read, S:clean-up:22-23, S:asks:83-90 |

## 10. Words list (`P:sheets/words`)

| Case | Result |
|---|---|
| A adds a word, B adds another | both kept. B's page retries on the new list, 3 tries in all (lines 15-23) |
| A removes a word, B adds another | removed, and the other added |
| Both add the same word | listed once |
| Third try still refused | the refusal is shown |

Read; the server guard was run.

## 11. Flags

| Case | Result |
|---|---|
| Child raises a flag | `unseenFlags` sent to both parents' pages (S:control:54). No file in P reads it |
| Either calls `sawFlag` | leaves the unseen list for both; "seen by" is the first |
| Who calls it | no file in `P` calls `sawFlag` or `flagPicture` |

Read.

## 12. How each side finds out

| Change | Other parent's page | Child's laptop |
|---|---|---|
| press, take back, answer to ask, save rules, answer, correction | next read (section 1) | woken at once if waiting (S:control:33-39, S:news:23-26) |
| words, flags, search | next read | not woken |
| Orders list "Changed today" | every order made today, with parent's name, time and whether each laptop has it (P:cards:71-85) | each order as a line naming the parent (E:words:30-39) |
| Order taken back | listed as such only until laptops check in | the line is removed, with no new message (E:link:170-175) |

A tap whose reply was lost is retried under the same id ("Try again"), and the sheet or card takes no new choice meanwhile (P:sender:17-38, P:sheet:36-38). Read.

## 13. Not covered

- Nothing was tried on two real phones. TEST-PLAN rows U53, U65, B10, V77 and RG4 are the planned checks.
- Timing inside one second (B's read, then A's write, then B's send) was not run.
- Two parents' effect on two laptops for one child is in the minutes spec, not here.
- Faults already listed in `docs/swarm/FIX-QUEUE.md` are not repeated as faults; rows above only say what the code does.

## 14. Fingerprints (first 12 of SHA-256)

| File | |
|---|---|
| T contract/src/routes.ts | 11fb25ede5bf |
| T contract/src/orders.ts | ef69e9742332 |
| T contract/src/asks.ts | 92f0540e1914 |
| T contract/src/claims.ts | aa14f2271717 |
| T contract/src/pot.ts | 1a325c104bc2 |
| T contract/src/rules.ts | 235682afe9fc |
| T contract/src/sites.ts | 1df7677efb06 |
| T rules/src/case.ts | 77501e572d34 |
| T server/src/sign-in.ts | 1d08d816a734 |
| T server/src/secrets.ts | ebf4679a4b97 |
| T server/src/laptops.ts | 898c0a635d9a |
| T server/src/control/orders.ts | 4b9223533d62 |
| T server/src/control/asks.ts | 970ed93069d7 |
| T server/src/control/answers.ts | 72e725dad471 |
| T server/src/control/rules.ts | cd9307641b0a |
| T server/src/control/flags.ts | f30dec36dc4b |
| T server/src/control/used.ts | 0d06b6105905 |
| T server/src/control/check-in.ts | 7b780b792465 |
| T server/src/control/news.ts | 790885cdd0f5 |
| T server/src/control/clean-up.ts | c8c128f42413 |
| T server/src/control/control.ts | f7f52cae3619 |
| T parent/src/control.ts | be706d50b339 |
| T parent/src/sender.ts | ea08572d1dcb |
| T parent/src/saving.ts | b0dc047fe811 |
| T parent/src/cards.ts | 524ab39f5bae |
| T parent/src/judge.ts | 4d1c789bc80b |
| T parent/src/parent-page.ts | 949d485321ed |
| T parent/src/sheet.ts | 9c05a40c78bb |
| T parent/src/sheets/give.ts | e888b666779d |
| T parent/src/sheets/stop.ts | 15524a90abc7 |
| T parent/src/sheets/limits.ts | 0ee99ab8134c |
| T parent/src/sheets/sites.ts | 9ec8d287cfb7 |
| T parent/src/sheets/open-site.ts | 83b0b1e8ff60 |
| T parent/src/sheets/session.ts | 186ac14a4da7 |
| T parent/src/sheets/words.ts | be9dc89d474f |
| T parent/src/sheets/search.ts | adb017adfbf5 |
| T extension/src/enforce/link.ts | 2bfdbbdd23b7 |
| L server/src/sign-in.ts | 1b4654ed9b5d |
| L server/src/secrets.ts | 588161a97657 |
| L server/src/laptops.ts | 9245afe566e2 |
| L server/src/handlers.ts | fb0c2fddfafe |
| L parent/src/parent-page.ts | 066f867f6347 |
| L contract/src/api.ts | 955adf4a40fe |
