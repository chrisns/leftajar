# Referee: job 13, moving day from Family Link

23 December 2026. Neutral ruling on 31 hits. I read all four entries, the cited plans and guide, the guide's git history, the 0.2 order code and Chrome 158.0.8127.138 source, and ran B's script once. No real account or laptop was touched, so nothing about a real Chromebook is PROVEN.

**Serious** = following the entry as written would fail at the job it is for: work stranded or files deleted, an unpictured door left open, or limits that do not hold. **Small** = real, but found early, easily put right, or narrow. Hits that name the same fault get the same ruling.

## The faults that matter

- **B:** the way back never returns homework edited in the new account (three hits). Step 7's "old and new accounts only" can delete another person's local files (two hits).
- **C:** the homework account stays on the allowed list after Friday, so it can be added back, unpictured (three hits).
- **D:** the same open door after step 3 (one hit). The way back from step 4 leaves two play allowances (two hits).
- **A:** nothing serious. Its gaps are a missing record of the old limits and a missing "allow it first".

## The point to settle before using A or D

Both plans add the homework account inside the new one. `leftajar/INSTALL.md:192` now blocks that, with an exception only for a school account. The block was added after A and D were saved, so both read the guide correctly. But `docs/knowledge/14.md` and `6.md` had already settled on blocking before either was saved. I ruled it small because one setting puts it right, the rehearsal finds it before a child is touched, and both entries list the open door as a cost. **It is still a real choice for a parent: neither plan works unless that block is lifted for the child.**

## Rulings

| # | By | On | Fault | Ruling | Why |
|---|---|---|---|---|---|
| 1 | A | B | Way back strands schoolwork: live work is copied into the new account and edited there, and no step returns it. | **serious** | Confirmed. Section 5 step 4 copies in; section 6 steps 1 to 7 never copy documents out. Step 7 only says it is in Drive and a parent's copy, up to a week old. Stranded rather than destroyed while the new account lives. |
| 2 | A | B | Rehearsal T5 rewrites the real Family Link settings before anyone records them. | **small** | Confirmed. T5 zeroes seven days and clears a list; the only photograph is section 5, morning step 1. T6 and T9 come first, and the cleared list is never restored. One line mends it, and limits can be typed again. |
| 3 | A | B | "Stop fun" on the way back lapses at 04:00, so a double allowance starts the next day. | **small** | Confirmed in orders.ts: the stop is capped at endOfDay of the play day. The card has no next-day step. The first evening is covered, both accounts are still limited, and a parent can press again. |
| 4 | A | B | "All, or no move" gates omit "Keep this", "Lock this away", and the birthday and extra services settings. | **small** | Confirmed absent from parts 3 and 4, though the first two were required. B does gate on 0.2, on accepting suspension, and on "every setting" being on the unit, which the joined guide now fills in. |
| 5 | A | C | On a parent-owned laptop the old homework account can be added back after Friday. | **serious** | Confirmed in code. GetUsersList appends everyone present once the limit is on; only RemoveUser in that page clears the name. C has the child remove it and never checks the list. It reopens an unpictured account. |
| 6 | A | C | Homework day is meant to run on 0.1, but its gate demands a list that starts with 0.2 having passed. | **small** | Confirmed. C asks for "the rest of the real-child list", whose line 1 is 0.2 with two weeks alone. C also asks a parent's yes to use 0.1, so the intent is clear. The text contradicts itself, but it fails safe. |
| 7 | A | D | Way back from step 3 omits re-allowing the homework address on a parent-owned laptop. | **small** | Confirmed as an omission. If the name is off the list, the add is refused until the owner allows it. If the name was left on, the add works but the door was never shut. A parent can fix it in Settings in a minute. |
| 8 | A | D | Way back from step 4 leaves two play allowances running. | **serious** | Confirmed. Step 4.2 puts the limits in Leftajar and lifts the game block. The way back restores Family Link only and keeps the new account in use. Nothing stops fun there, even the first evening. D itself warns that two clocks add. |
| 9 | A | D | Step 2 puts a real child on a managed account with no birthday, extra services or parent's acceptance gate. | **small** | Confirmed absent, and the ages plan says no real child moves before that gate. The harm is limited: D keeps homework outside the account and has a suspension row. Stored pictures are on the home server, not in it. |
| 10 | B | A | The guide now blocks second accounts, so adding a personal homework account is refused. | **small** | Confirmed at INSTALL.md:192; VM refusal proven. True when A was saved, and A says the door must stay open and not to apply the block. Our notes had settled on blocking. It needs one setting reversed, and rehearsal step 1 catches it. |
| 11 | B | D | The guide now blocks second accounts, so T1 and step 2 fail. | **small** | Confirmed at INSTALL.md:192. D cited an older guide, correctly then, and lists "second accounts stay allowed" as a cost. T1 catches it before any child is touched. The plan needs that security setting reversed. |
| 12 | B | C | The homework account removed on Friday stays on the allowed list and can be added back. | **serious** | Confirmed in Chrome 158 code; same fault as A's hit. One overstatement: C's "no lock is needed" is about signing in to it inside the new account, not at the sign-in screen. The main point stands. |
| 13 | B | D | Step 3 does not shut the old homework door on a parent's laptop: the name stays on the allowed list. | **serious** | Confirmed. The guide turns the limit on before joining, with everyone listed. D says only to remove the person, then turn the limit on. Removal at the sign-in screen leaves the name. Safe only if done inside the page, which D never says. |
| 14 | B | D | Way back from step 4 gives two lots of play. | **serious** | Confirmed, same fault as A's hit. Only the Family Link numbers go back. Leftajar's copy and the lifted game block stay in the new account. |
| 15 | C | D | The guide blocks second accounts, and D's fallback is a copy D says has nowhere to go. | **small** | Confirmed, including the dead end: T1 says copy, while D says copies have no home on an unpaid domain. C fairly notes D was right when written. One setting restores the plan, and it is found in rehearsal. |
| 16 | C | A | "No new Google setting" no longer holds, because the guide now blocks second accounts. | **small** | Confirmed from git: old line 169 left it open, and a later change blocked it, after A. A openly said the block must not be applied for this child. It is found at rehearsal step 1. |
| 17 | C | B | Way back loses homework: edits made in the new account are never brought back. | **serious** | Confirmed, same fault as A's hit. "Loses" is a little strong: the work is still in the new account's Drive unless Google shuts it. But the old account opens stale versions and no step mends that. |
| 18 | C | B | A school-issued homework account is said to be used inside the new account, but no step or test adds it. | **small** | Confirmed: no add step in T1 to T9 or section 5, and morning step 7 takes it off the sign-in screen. The baseline says a school may refuse. It applies only if the school issued the account, and it can be added back. |
| 19 | C | B | T5 zeroes the real account before any record is taken, and ignores B's own tablet warning. | **small** | Both parts confirmed. The move step repeats the tablet exception but T5 does not, so a rehearsal could shut a tablet. Reversible the same day, and easily mended. |
| 20 | C | B | Step 7's "old and new accounts only" strikes off anyone else on the laptop and deletes their local files. | **serious** | Confirmed as written. RemoveUser in Chrome 158 also removes the person from the laptop. B warns that removal wipes files, but does not say to keep other people. Another person's local files could go for good. |
| 21 | C | A | Way back step 1 restores limits that A never told anyone to record. | **small** | Confirmed: no record step anywhere in A. Step 10 points only to exit plan step 2a, and the photograph is in step 5. One line mends it, and limits can be set again by hand. |
| 22 | C | A | On a parent-owned laptop, way back step 2 fails because the old account was taken off and is never re-allowed. | **small** | Confirmed where a parent chose to shut it. Step 2 just says sign in. A gives the remedy one line later, but only for the homework account, and the cited step 2a has it too. A minute's fix by the owner. |
| 23 | C | D | The game-site block on the child's unit would replace the inherited blocked list. | **not proven** | D does not mention the inherited entries. But no source shows the list is lost: the guide only says a unit can have its own value, and platform/29.md marks list replacement a GUESS. The box may start with the old lines in it. |
| 24 | C | D | Way back from step 3 fails on a parent-owned laptop because the address is not re-allowed. | **small** | Confirmed as an omission, same fault as A's hit. The refusal happens only if the name came off the list. The owner can put it back with Add user. |
| 25 | D | A | The guide blocks second accounts for every child, so moving day stops at step 4. | **small** | Confirmed, though it would stop earlier, at rehearsal step 1. The hit gives the wrong time for the change. A was right when saved and said not to apply the block. D admits sharing the fault. |
| 26 | D | B | Step 7's "old and new accounts only" crosses off others on the laptop and deletes their files. | **serious** | Confirmed, same fault as C's hit. The guide and Chrome's RemoveUser both show that removal takes local files. B's wording leaves no room for anyone else on the laptop. |
| 27 | D | B | Way back loses homework done since the move, because copies are never returned. | **serious** | Confirmed, same fault as A's and C's hits. migration.md, "Going back", step 5, says that week's work must be shared and copied back. B's card leaves this out. |
| 28 | D | B | "Sign in with Google" sites are missed. | **small** | Confirmed: B never names them, and migration.md calls them the easiest thing to forget. B does list every school and club login and signs in to each once from the new account days before, which may show the problem in time. |
| 29 | D | B | The rescue checker crashes when a zip holds a file and a folder of the same name. | **small** | Proven by my own run: FileExistsError at makedirs, exit 1, one file written, no manifest. It fails loudly, the zip is untouched, and the case is rare. |
| 30 | D | C | Friday's removal does not keep the homework account off a parent-owned laptop. | **serious** | Confirmed, same fault as A's and B's hits. The name was listed all week and is never crossed off. As with B, the "no lock is needed" quote is about use inside the new account. |
| 31 | D | C | The way back for new work relies on filing it in one folder and on outward sharing that no test tries. | **small** | Confirmed: tests A to D never share out of the managed account, and downloads cover only the two folders. A stray file stays in the new account, which is kept. C does say new files must be downloaded. |

## Count of hits against each entry (repeats included)

| Entry | Serious | Small | Not proven | False |
|---|---|---|---|---|
| A | 0 | 5 | 0 | 0 |
| B | 5 | 7 | 0 | 0 |
| C | 3 | 2 | 0 | 0 |
| D | 3 | 5 | 1 | 0 |

## What I checked myself

- **Allowed list (DOCUMENTED).** [users_private_api.cc](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ash/extensions/users_private/users_private_api.cc), read 23 December 2026: `GetUsersList` (lines 90 to 150) adds everyone on the laptop and saves the list back. `RemoveUser` (lines 223 to 244) takes a name off the list and the person off the laptop. In [user_manager_impl.cc](https://github.com/chromium/chromium/blob/158.0.8127.138/components/user_manager/user_manager_impl.cc) a search found no mention of the allowed list setting in the ordinary removal code. `docs/knowledge/21.md` adds that the list is drawn only while the limit is on, which is the case in C and in the guide.
- **Hits 7, 13 and 24 on D.** The refused add and the open door cannot both happen on one laptop. Which one does depends on where the person was removed. D does not say, so one of them follows.
- **Stop fun (code read, not run).** `leftajar-next/trial/server/src/control/orders.ts`: the end is never later than the end of that play day.
- **Double play, B against D.** B's card stops fun on the first evening and fails from the next day. D's has no stop at all. That is why one is small and the other serious.
- **B's script (PROVEN).** Copied unchanged and run on a zip holding `Drive/notes`, `Drive/notes/page.txt` and `Drive/zz.txt`: `FileExistsError`, exit 1, only `Drive/notes` written, no manifest. The copy is deleted.
- **Blocked list.** I found no Google page saying whether a child unit's own list drops the inherited lines. `docs/platform/29.md:124` marks it a GUESS. Look at the box on `Trial` before relying on either answer.
