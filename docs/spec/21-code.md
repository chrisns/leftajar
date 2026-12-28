# Gifts, stops and corrections: what the code does

Read on 23 December 2026. `leftajar/` and `leftajar-next/trial/` had no uncommitted change. No opinions here: only inputs, values and outcomes.

- **L** is an earlier copy of 0.1. **T** is `leftajar-next/trial/`. Line numbers are T's unless marked.
- "sorders:43" is `server/src/control/orders.ts` line 43. Short names are in section 12.
- In tables with numbered rows, the first row that fits wins.
- "(run)" means a test showed it (section 11). Everything else is PROVEN by reading the source only. Nothing was tried in a real Chrome or on a real phone.

## 0. L and T

| Version | Gifts, stops, corrections | Line |
|---|---|---|
| L | None. Its ten calls are pair, signIn, heartbeat, sendMinute, sendGaps, myDay, overview, makePairingCode, day, signOut | L `contract/src/api.ts`:20-40 |
| T | All that follows | |

Asking and answering an ask is in `20-code.md`. "Open a site" is a fourth press: it appears here only where it shares rules with the others (also `19-code.md` 3c).

## 1. Numbers

| What | Value | Line |
|---|---|---|
| Day of play | 04:00 to 04:00, household time zone | times:11, 25-28 |
| One gift | whole, 1 to 240 min. No limit on how many, or on the day's total | routes:18, pot:38-39 |
| Gift chips on the phone | 5, 10, 15, 30, 45, 60, plus the amount asked for. 15 chosen at first | give:9, 15, 41 |
| Stop starts in | 0 to 60 min. Phone offers 5 (chosen), 10, 0 | routes:20, stop:9, 16 |
| Stop lasts | 1 to 1,440 min, or to 04:00. Phone offers 30, 60 (chosen), 120, rest of today | routes:20, stop:10, 16 |
| Fun until | after now, and no later than the next 04:00 | sorders:46-48 |
| One correction | whole, 1 to 1,440 min | claims:61 |
| "Somebody just gave" | under 10 min old | cards:57-58, give:39 |
| Answer may end | at most 2 min ahead of the server, and after the oldest kept moment | answers:25-26 |
| Kept | `keptDays`, 1 to 30 | `server/src/household.ts`:25 |
| Laptop holds a check-in open | 25 s while in use, else not at all | worker:233-234 |
| Laptop tick | every 30 s | worker:205 |
| Server shortens the wait when something is unconfirmed | to 2 s | check-in:15, 27-28 |

## 2. Gifts

### 2.1 Ways to give

| Way | Sends | Conditions | Line |
|---|---|---|---|
| "Give 15 min" on the card | asks home first; then `press` give 15 | Opens the sheet instead if a gift is under 10 min old, fun is stopped, or 15 more would not fit before fun shuts. The button itself opens the sheet if a gift under 10 min old was known when drawn | control:116-130, 169, cards:56 |
| "…" on the card | the sheet | | cards:56, control:170 |
| "Give N min" on a time ask | asks home first; then `answerAsk` yes, N = minutes asked | Same three checks | control:181-184 |
| "Other" on a time ask | the sheet, then `answerAsk` yes | | control:187, give:66-67 |
| School correction | section 5 | | |

### 2.2 The gift sheet

| Input | Outcome | Line |
|---|---|---|
| No rules in force today | "has no limits yet", no button | give:35-36, 49 |
| A gift under 10 min old | "[parent] gave N at HH:MM. This would be on top." | give:39-40 |
| Minutes left after the gift fit before fun shuts | "will have N left today" | give:23, 43 |
| Do not fit, and fun not stopped, and "move" not chosen | adds "Only N of it fits", or "None of it can be used" if under 60 s fits | give:44 |
| Do not fit, and no stop runs to or past the later of now and closing | offers "Leave it at HH:MM" (chosen) or "Move it to HH:MM" | give:28, 42 |
| Fun stopped | "Fun is stopped until HH:MM. This does not start it again." | give:45 |
| On press, another order or rules version has appeared | nothing is sent; the sheet redraws | give:52-63 |
| "Move" chosen | gift, then a second press: `fun-until` | give:64-70 |

"Move it to" time: later of (now, closing), plus the seconds that do not fit, rounded up to the next 5 min, never past 04:00 (give:25-26).

### 2.3 What the server makes of a gift

| Input | Outcome | Line |
|---|---|---|
| `press` give, rules exist for today | order `{give, day: today, minutes}`; ends at 04:00 | sorders:39, 57 |
| Yes to an ask with minutes | the same order. Minutes 1 to 240 are the parent's, whatever was asked | asks:25, sasks:59 |
| No rules for today | 409 "There are no rules yet for today" | sorders:35, srules:71 |
| Pressed at 03:59 | counts for the old day; gone at 04:00 | sorders:39, 57, 80 |

Fun seconds for a day = max(0, plan minutes + all gifts and corrections for that day) x 60. Fun left = max(0, that minus used). Trust minutes are not touched. An order seen twice by id counts once (pot:35-42).

### 2.4 What a gift does and does not change

| State of the laptop | Effect of a gift | Line |
|---|---|---|
| Fun used up, inside fun hours | fun pages open at the next look | case:81 |
| Outside fun hours | minutes added, pages stay shut | case:79 |
| Stop running | minutes added, pages stay shut | case:59, 79 |
| Laptop closed for the night | minutes added, pages stay shut | case:74 |
| Homework | never spends it | case:76 |

## 3. Stops

### 3.1 The times the server makes (sorders:40-44)

| Input | Value |
|---|---|
| Start | server now + `inMinutes` |
| Last possible end | 04:00 that ends the day of play **of the start** |
| End, "rest of today" | the last possible end |
| End, a length | earlier of start + length and the last possible end |
| Where it applies | only on the day of play of its start (case:45, 59) |

| Press | Result | |
|---|---|---|
| 17:00, now, rest of today | stopped 17:00 to 04:00 | (run, orders test) |
| 17:00, in 5, 30 min | 17:05 to 17:35 | (run, orders test) |
| 03:55, in 10, rest of today | 04:05 to 04:00 next morning: the whole of the **new** day | (run) |
| 03:55, in 5, 1 h (the preset chips) | 04:00 to 05:00 on the new day | reading |

The sheet's preview works from the current day's 04:00 (stop:24-27). Where the start is past that, it says "stays off for the rest of today" and names no end. `17-code.md` 11 says "never past 04:00": it is the 04:00 after the start.

### 3.2 What a running stop shuts (case:73-81)

A stop counts from its start up to, not including, its end. Before the start nothing is shut. Trust = the free minutes for the two buttons.

| # | Page and button | Outcome |
|---|---|---|
| 1 | Site marked closed | shut, "closed" |
| 2 | Laptop hours closed, no fun-until in force | shut, "laptop-closed" |
| 3 | Site marked ask | shut, "ask" |
| 4 | School or neutral | open, free |
| 5 | "For school", trust left | open, spends trust (run) |
| 6 | "For school", no trust left, `schoolPastTrust` = stays-free | open, free |
| 7 | "For school", no trust left, uses-fun | shut, "stopped" |
| 8 | "Just finding out", with or without trust left | shut, "stopped" (run, with trust left) |
| 9 | Any other either, play or just-play page | shut, "stopped" (run) |

Help sites and Chrome's own pages are settled before any of this (`rules/src/decide.ts`:14-15). On a shut page only the buttons that would open it are offered (decide:28): during a stop that is "For school" where row 5 or 6 would apply, and none under row 7.

### 3.3 On the laptop

| Case | Outcome | Line |
|---|---|---|
| Cover | "A grown-up has stopped fun for now". "Homework still works. If you are not sure why, go and ask." No ask button | cover-words:10 |
| News, start more than 30 s ahead when heard | "[parent] will stop fun at HH:MM." | words:34 |
| News, otherwise | "[parent] has stopped fun until HH:MM." | words:34 |
| Two minutes to finish | never for "stopped" | worker:188, 194 |
| Stop with a start ahead | warnings at the rules' `warnAt` points (`17-code.md` 4 to 7) | |

### 3.4 Ending a stop

| Press | Sends | Line |
|---|---|---|
| "Start fun again" (stop running) or "Do not stop" (stop coming) | `takeBack` for **every** stop-fun not yet ended, whoever made it, one after another | cards:49, control:172-176 |
| "Take back" on one row of "Changed today" | that one only | cards:83, control:178 |
| Nothing | ends by itself at its end | case:59 |

Card while stopped: big word "Stopped", "until HH:MM" or "until the end of today", "by [parent]", "N of fun kept" (cards:16). With two running, the one that ends last is named (fun:55). With no allowance at all the card says "None" unless stopped (cards:14).

## 4. Fun until

The only control that makes one is "Move it to" on the gift sheet (give:69). The server takes it from any signed-in parent (routes:21).

| Input | Outcome | Line |
|---|---|---|
| `to` later than the next 04:00 | 400 "Later tonight, and not after 04:00" (run; exactly 04:00 is taken, run) | sorders:47 |
| `to` not after now | 400 "That time has passed" | sorders:37, 48 |
| Otherwise | order from now to `to`; adds no minutes | sorders:48 |
| Several today | the last **begun** one, in order pressed, stands alone, even once over, and even if it ends sooner (run) | case:51-52 |

While it is in force (case:52-60):

| Rule of the day | Outcome |
|---|---|
| Fun closing time | ignored: fun open to `to` |
| Fun opening time | ignored: fun open **before** `funOpens` (run: shut "fun-closed" at 05:00 without the order, open at 05:01 with it) |
| Laptop opening and closing times | ignored (closing: run) |
| A stop | the stop wins (run) |
| Minutes used up | still shut, "no-time-left" |

It never shortens: before `to`, or after it, the ordinary hours still open fun as usual (case:60). The parent card's "shuts" time is the later of the ordinary closing time and the newest begun fun-until (fun:52-53); its "opens" time does not look at fun-until (fun:49).

## 5. Corrections

### 5.1 First, the answer: "What was this?" (answers:19-32)

| # | Input | Outcome |
|---|---|---|
| 1 | Unknown child, or a laptop that is not that child's (a removed one counts) | 404 (answers:64-67, `server/src/laptops.ts`:9-12) |
| 2 | Same id, same content and parent | the first answer again |
| 3 | Same id, anything else | 409 "That id was used for something else" |
| 4 | `to` more than 2 min ahead | 400 |
| 5 | `to` older than `keptDays` | 400 |
| 6 | `says` = school, own-interest or not-sure | saved. An answer is never changed or removed |

Whose word stands at one moment, on one laptop (claims:41-54):

| # | Among each parent's newest answer covering it | Stands |
|---|---|---|
| 1 | Any says school | school |
| 2 | Any says own-interest | own interest |
| 3 | Only not-sure, or none | the child's latest press, if any |

Effect of an answer by itself: trust seconds standing as school **by a parent** stop counting against trust (used:20). Fun seconds, and any correction already made, stay. 

Trust seconds when a parent answers again (claims:43-51, used:20):

| That parent's earlier answer | New answer | Another parent's newest is school | Trust seconds there |
|---|---|---|---|
| school | own-interest or not-sure | no | count again |
| school | own-interest or not-sure | yes | stay free |
| any | school | either | free |
| none, or not school | own-interest or not-sure | yes | stay free |
| none, or not school | own-interest or not-sure | no | no change: they count |

### 5.2 What the phone offers (session:38-84, 103-135)

| Answer chosen | Offered | Day sent | Button |
|---|---|---|---|
| School, something can be given back | "Give N min back" (chosen) or "Leave it". N is the most allowed; no other amount | today | "School, and give N back" or "It was school" |
| School, nothing to give | no choice | | "It was school" |
| Own interest, something can be taken, and the other parent has not said school | No (chosen), 5, 10, 15, most: each only if not above most | tomorrow | "Own interest, and take N" or "It was own interest" |
| Own interest, other parent's latest answer on any minute here is school | no choice; "the kinder answer stands" | | "It was own interest" |
| Not sure | no choice | | "I am not sure" |
| No rules today, or nothing chosen | button off: "Say what it was first" | | |

Press: `answer`, then, if minutes move, `correct` (session:127-135). If the second is refused the answer stays saved.

### 5.3 What the server allows (claims:70-94, answers:35-55)

| # | Input | Outcome |
|---|---|---|
| 1 | Unknown child or laptop | 404 (answers:64-67) |
| 2 | Same id, same content and parent | the first correction again, no new order |
| 3 | Same id, different | 409 |
| 4 | No rules in force on the target day | 409 |
| 5 | The answer named is not this parent's, or not this child's | 400 "First say what it was" (claims:75) |
| 6 | Other laptop, or span outside the answer's | 400 "Outside the time you answered for" (76) |
| 7 | Target day before today | 400 "That day is over" (77) |
| 8 | Give back, answer not school | 400 (84) |
| 9 | Give back, minutes + already > fun counted | 400 "More than was used" (85; run) |
| 10 | Take, rules of the target day say never | 400 (87) |
| 11 | Take, answer not own-interest | 400 (88) |
| 12 | Take, minutes + already > trust counted under "For school" | 400 "More than was called school" (90-91; run) |
| 13 | Take, minutes + thatDay > half the target day's plan minutes, rounded down | 400 "Never more than half of a day" (92-93) |
| 14 | Otherwise | saved; order `correct`, + for give back, minus for take (answers:50-53) |

The three sums:

| Name | Which | Scope | Line |
|---|---|---|---|
| counted | seconds in minutes that start inside the span, added, rounded **up** to whole minutes | this laptop | claims:78-79 |
| already | earlier corrections of the same way whose span overlaps | this laptop, either parent | claims:80-82 |
| thatDay | earlier corrections of the same way for the same target day | any laptop, either parent | claims:92 |

| What is not checked | Line |
|---|---|
| The answer may have been overtaken: a take is accepted when the other parent has said school for the same minutes (run). The phone does not offer it (5.2) | claims:74-88 |
| No latest target day: 2030 is accepted (run) | claims:77 |
| The answer named need not be that parent's newest: it is found by its id | claims:74 |
| A take may target today if sent directly; the phone always sends tomorrow | claims:77, session:134 |

The phone works out "most" with **today's** rules (session:40, judge:57); the server uses the target day's (answers:41).

A correction cannot be taken back: 409 "A correction stays. Give minutes instead" (sorders:70-71; run). `whereItLands` and `orderFrom` (`rules/src/correct.ts`) are exported; the only caller found in T (without `node_modules`) is `rules/test/evening.test.ts`.

## 6. Pressing, repeating and taking back

### 6.1 A press (sorders:15-28)

| # | Input | Outcome |
|---|---|---|
| 1 | Unknown child | 404 "No such child" (`server/src/laptops.ts`:11) |
| 2 | Id seen: same child, same parent, same press | success, nothing new (also if since taken back) |
| 3 | Id seen, anything else, including the other parent | 409 |
| 4 | No rules for today | 409 |
| 5 | Otherwise | saved |

The phone makes a new id for each choice. A reply lost ("This may not have got through") can only be tried again with the same ids; a refusal can be changed (sender:13-39).

### 6.2 Take back (sorders:64-75)

| # | Input | Outcome |
|---|---|---|
| 1 | No such order for this child | 404 |
| 2 | Already taken back | success |
| 3 | A correction | 409 |
| 4 | Anything else | taken back |

Not checked: which parent made it, whether it is over (run), whether it came from a yes to an ask (the yes stays). No confirmation step on the phone. The row has no button once a timed order's end has passed (cards:79, 83).

| Taken back | Effect on the laptop when heard |
|---|---|
| Gift | allowance falls; if more was used, 0 left (pot:39, 42). A page in use may get two minutes (worker:187-191, `17-code.md` 7) |
| Stop | fun opens again if hours and minutes allow |
| Fun until | the one before it, if any, stands again |
| Open a site | the site goes back to its listed kind |
| Any | its news line is removed. No message says it was taken back (link:172-174) |

## 7. Getting to the laptop

| Step | Behaviour | Line |
|---|---|---|
| Parent presses | a waiting check-in for that child is answered at once | scontrol:33-39, news:23-26 |
| Each reply | every order not taken back and not yet ended, oldest first | sorders:78-82, check-in:33 |
| Laptop | replaces its whole list; answers "done", or "cannot" if unreadable, once per order | link:162-171 |
| Taken back | left out of the next reply; the laptop sends no answer for it | link:170-172 |
| Laptop away | keeps what it holds, gifts and stops included | link:40-45 |
| Server older than 0.2 | laptop asks again after 10 min | worker:236-237, link:43 |

What the parent reads under each row:

| # | State | Words | Line |
|---|---|---|---|
| 1 | Laptop answered done | "on the laptop" | corders:59-60, say:59-60 |
| 2 | Answered cannot | "the laptop could not do this" | say:61 |
| 3 | No answer, order's day or time over | "too late, the laptop never heard" | corders:61 |
| 4 | No answer, laptop 0.2 or later | "waiting for the laptop" | corders:62 |
| 5 | Older laptop | "not done, this laptop is too old. It must update first" | say:63 |

A laptop paired after the order ended is not listed (sorders:104). A taken-back order shows "waiting for the laptop" until each laptop of 0.2 or later, which had joined by then, has checked in since (sorders:114-121). The card shows "Not on the laptop yet" meanwhile (cards:41, 47). The phone looks again every 4 s, for 2 min after a press (control:88-102).

"Changed today" lists orders **pressed** on the current day of play, newest first (cards:72-73). One pressed yesterday for today or later is not listed.

## 8. Words

| Order | Child's pop-up (words:30-38) | Row, parent and child (say:38-48) |
|---|---|---|
| Gift | "[p] gave you N more minutes of fun." | "N more fun" |
| Give back | "[p] gave you back N minutes." | "N given back" |
| Take | "[p] moved N minutes. Not right? Go and say so." | "N taken off" |
| Stop | 3.3 | "Fun stops at HH:MM until X" or "Fun stopped until X" |
| Fun until | "[p] says fun can stay open until HH:MM. That adds no minutes." | "Fun may go on until HH:MM" |
| Open a site | "[p] opened S until HH:MM." | "S open as K until X" |

The row adds " tomorrow" to a gift or correction whose day is not today, whatever later day it is (say:40). The pop-up names no day. A pop-up is said once, on a showing tab, covered or not (worker:130, 175-177). Answers show under the pictures as "[p] said school at HH:MM, for HH:MM to HH:MM." and "[p] gave N back." or "[p] took N off." (told:16-19).

## 9. Kept

| What | Deleted once | Line |
|---|---|---|
| Orders | their end (own end, or 04:00 after their day) is older than `keptDays` | sorders:57, clean-up:21 |
| Answers | span end older than `keptDays` | clean-up:18 |
| Corrections | span end older than `keptDays` **and** target day before today | clean-up:20 |

## 10. Cases side by side

| Case | Outcome | Sections |
|---|---|---|
| Gift during a stop | minutes added, still stopped | 2.4 |
| Stop during fun-until | stopped | 4 |
| Fun-until in the morning | fun and laptop open before their opening times | 4 |
| Gift plus "Move it", second step lost | gift stays; "Try again" sends only the rest (sender:23, 38) | 2.2, 6.1 |
| Gift plus "Move it", second step refused | gift stays; pressing the button again sends a **new** gift as well (give:64-70) | 2.2, 6.1 |
| Two parents tap "Give 15" | the second asks home first and opens the sheet. By reading: if both checks finish before either gift arrives, there are two gifts | 2.1 |
| Open a site sent directly with an end weeks away | accepted (run). The phone offers 1 hour, today or always | `sorders`:49-51 |

## 11. What was run

A clone of T, `--maxWorkers=1`: `server/test/control/orders.test.ts`, `server/test/control/minutes.test.ts` and one throwaway probe file. 3 files, 27 tests passed. The probe printed outcomes and asserted nothing; "(run)" rows are read from that print or from the two existing tests. The clone was deleted. No browser and no phone page was run.

## 12. Short names and fingerprints (first 12 of SHA-256)

| Short | File | Hash |
|---|---|---|
| corders | `contract/src/orders.ts` | ef69e9742332 |
| pot | `contract/src/pot.ts` | 1a325c104bc2 |
| claims | `contract/src/claims.ts` | aa14f2271717 |
| routes | `contract/src/routes.ts` | 11fb25ede5bf |
| asks | `contract/src/asks.ts` | 92f0540e1914 |
| times | `contract/src/times.ts` | bc15442c92d8 |
| sorders | `server/src/control/orders.ts` | 4b9223533d62 |
| srules | `server/src/control/rules.ts` | cd9307641b0a |
| sasks | `server/src/control/asks.ts` | 970ed93069d7 |
| answers | `server/src/control/answers.ts` | 72e725dad471 |
| check-in | `server/src/control/check-in.ts` | 7b780b792465 |
| scontrol | `server/src/control/control.ts` | f7f52cae3619 |
| used | `server/src/control/used.ts` | 0d06b6105905 |
| news | `server/src/control/news.ts` | 790885cdd0f5 |
| clean-up | `server/src/control/clean-up.ts` | c8c128f42413 |
| case | `rules/src/case.ts` | 77501e572d34 |
| decide | `rules/src/decide.ts` | 6aa08b3da7c8 |
| correct | `rules/src/correct.ts` | c1dd23ef863e |
| link | `extension/src/enforce/link.ts` | 2bfdbbdd23b7 |
| worker | `extension/src/enforce/worker.ts` | bc0bd60fde08 |
| words | `extension/src/enforce/words.ts` | 000c3eb0e8ed |
| cover-words | `extension/src/enforce/cover-words.ts` | 56b5b26dbea0 |
| give | `parent/src/sheets/give.ts` | e888b666779d |
| stop | `parent/src/sheets/stop.ts` | 15524a90abc7 |
| session | `parent/src/sheets/session.ts` | 186ac14a4da7 |
| cards | `parent/src/cards.ts` | 524ab39f5bae |
| control | `parent/src/control.ts` | be706d50b339 |
| say | `parent/src/say.ts` | 662558c88bc3 |
| sender | `parent/src/sender.ts` | ea08572d1dcb |
| fun | `parent/src/fun.ts` | e09f7aeaa658 |
| judge | `parent/src/judge.ts` | 4d1c789bc80b |
| told | `parent/src/told.ts` | d24dee317a4b |
