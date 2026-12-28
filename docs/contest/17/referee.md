# Referee: two parents who disagree

23 December 2026. All 36 hits were checked. I wrote my own probes and did not rely on the rivals' runs.

## How I checked

- Four fresh copies of `leftajar-next/trial`, each with one entry's patch. A is RT13, then section 5, then NP6, in the order A gives. B's patch is the one its entry names.
- The working copy of `two-NP6.patch` has uncommitted changes and did not apply. I used the committed version, which goes on cleanly. This is not held against A.
- One probe file per copy (`server/test/control/ref.test.ts`), driving the real server and the real sheets, plus one for C with the real laptop code. They print and never fail, so the rulings rest on the printed values.
- The probes and their output are not included.
- "Ran it" and "confirmed" mean PROVEN here on 23 December 2026. (read) means DOCUMENTED: read in the code, not run. How serious a fault is, is my judgement (GUESS).
- I shut only the same address as the opening. The code lets a closer line, such as one page, beat a wider opening (read).
- The table below shortens each fault. The full wording is in the hit itself.

## How I ruled

- **serious**: breaks a main promise of the entry in ordinary use, or leaves a bad page open or cuts a child's time without the parent meaning it.
- **small**: true, but narrow, harmless, already half admitted, or a wrong word on a screen.
- The same fault gets the same ruling whoever reports it. No hit was false, and none was left unproven.

## The faults, once each

| Fault | In | Ruling |
|---|---|---|
| Shutting a site does nothing while the other parent's opening runs | D (no way round at the same address if opened as homework), A and C (take back also needed) | serious |
| "Tighter limits start tomorrow" is not built | C | serious |
| Pressing + then Today cuts today | C | serious |
| The other parent's waiting cut is pulled into tonight | B | serious |
| A waiting cut blocks kinder changes today | A | serious |
| Take back after offline play brings the debt back | C | small |
| Clean-up removes the row the "not tighter" check needs | A | small |
| Same line overwritten after the page re-reads | A, C | small |
| Own rise lowered after play eats the other's gift | A | small |
| Retry after an undo; stale shut; hidden shut for tonight; "Always" ends an opening unsaid; wrong start day in the list | B | small |
| Ratchet undone in two taps; veto reads one answer; sheet's figures, refusals and names | D | small |

## Every hit

| By | On | Fault | Ruling | Why |
|---|---|---|---|---|
| A | D | A site one parent opened "for school" cannot be shut by the other: take back is refused, "closed" from today is saved but the page stays open, and Stop fun leaves it open. | **serious** | Ran it: refused, saved, shut=null on the laptop's own orders, still null after Stop fun. The two remedies D's own refusal names both fail. D's safety exception fails when parents differ. |
| A | C | A site put on "Closed" does not shut if the other parent had opened it for a while: the opening beats the list, with no warning. C's test A4 takes the opening back first. | **serious** | Ran it: save accepted, shut=null. C calls this "the tool for harm (built)". A4 does take back first. Take back plus Closed works, but nothing tells the parent that Closed alone did nothing. |
| A | B | "Trying again is safe" is false: a retry after a lost reply re-applies a change the other parent has since undone. | **small** | Ran it: closed, undone, same call again accepted, closed again. It breaks guard 3 as written, but needs a lost reply and an undo in the same gap. |
| A | B | Guard 1 fails for openings: "was" checks only the list, so a stale Shut ends the other parent's homework opening with no refusal or name. | **small** | Ran it: accepted, orders 0. The site sheet does warn once the page has re-read home, about every minute, so only a stale page misses it. B also says the later word stands. |
| A | B | "Save, from today" pulls the other parent's waiting cut into tonight under the saver's name. B does not list it; only an old one-line warning remains. | **serious** | Ran it on the real sheet: Alex pressed + for more, today went from 60 to 30, and Sam's waiting row was gone. It costs the child time in an ordinary case. The sheet warns in one line; the entry does not own up to it. |
| A | C | The headline rule "Tighter limits start tomorrow" is not built: either parent can cut today's time from the settings at once. | **serious** | Ran it: fun 0 from today accepted, in force today. The bold rule has no check on server or page. C only hints at it under "One debt is left". |
| A | C | Fault 2 is not mended if the laptop's minutes have not reached the server: the whole gift goes, the debt returns and the next gift is swallowed. | **small** | Ran it with the laptop cut off: orders empty, "30 minutes you had not used", next 15 worth nothing. Online it works (19 kept, 11 back). Needs a laptop out of reach during the extra play. |
| A | C | Fault 4 is not fully mended: with Sam's cut waiting, the stepper counts from tomorrow's value, so Alex pressing + then Today cuts today. | **serious** | Ran it on the real sheet: today 60 to 30 after pressing "more". It is the very case fault 4 claims to mend. The foot shows 30 but never says today was 60. |
| A | D | D's ratchet is undone in two taps: shut the site, then reopen it as anything. A homework site then uses fun time the same day though the direct change is refused. | **small** | Ran it: just-play refused, closed accepted, just-play accepted, page uses fun. A real hole in rule 1, but either parent may already shut that site outright, which is worse for the child. |
| A | D | The limits sheet refuses a parent who pressed + to give more while the other's cut waits, after previewing "30 min of fun". | **small** | Ran it: preview 30 min, then refused with "Tighter limits start tomorrow". Nothing is lost, other kinder changes still save, and D says this sheet was not exercised. |
| A | D | The school veto on taking minutes reads only the other parent's newest overlapping answer, so a later answer about another part of the span erases their "school". | **small** | Ran it: take 30 refused with one school answer, accepted after Sam's later answer on 16:20 to 16:30. Breaks rule 6, but needs a setting that is off by default and two part answers. |
| B | D | A page the other parent opened as school work cannot be shut by either remedy D offers; the shut saves but the page stays open. | **serious** | Same fault as A's, confirmed by my run and in kindAt() in rules/src/case.ts: an order comes after the list line of equal fit and wins. |
| B | C | "Only unplayed minutes go back" fails if the laptop is out of reach: whole gift removed, child told played minutes were unused, next gift swallowed. | **small** | Confirmed with the extension harness: used 4770 s, no orders left, cover stays after 15 more. Narrow case, but the line the child reads is false. |
| B | A | The "not tighter today" check is lost when clean-up deletes the row the day began with: fun 0 "from today" is then accepted. | **small** | Ran it: refused, refused after a site save, accepted after cleanUp(). Real and D avoids it. Needs limits over 90 days old and the same parent saving twice in one day. |
| B | A | While a tighter change waits for tomorrow, the other parent cannot make a kinder change today from the limits sheet: the whole save is refused. | **serious** | Ran it with NP6 on: a later shut and more free minutes, both kinder, were refused with "use Stop fun", as was + on fun (30 against today's 60). Breaks "kinder counts now" and A's own table in an ordinary case, and is not admitted. |
| B | C | Tapping + can cut today: the sheet starts from tomorrow's number, stores an absolute value and writes it over today's. | **serious** | Ran it: 60 today, 30 waiting, + gives 45 both days, saved by Alex. C's test C only types a closing time, so it misses this. |
| B | D | On the limits sheet minus can give more time today, and plus can be refused as tighter. The accidental rise cannot be undone until 04:00. | **small** | Ran both: minus from 90 made today 75, and 60 was then refused; plus was refused. The foot shows the true figure, the slip is in the child's favour, and D admits both limits. |
| B | A | "Time one parent gave stands" is not so: a parent may lower their own same-day rise after it was played, and the debt eats the other's gift. | **small** | Ran it: 15 left, then 0 after Alex's 90 went back to 60. A openly lets a parent put their own rise back, but does not say it can swallow the other parent's gift. |
| B | C | "Tighter limits start tomorrow" is not enforced: one parent can save fun 0 "from today" after the other gave 20 minutes. | **serious** | Ran it: accepted with Sam's 20 in place, leaving 20 in all, so 30 minutes of play uses it up. No code in the patch tells the child about changed limits (read). |
| C | D | A bad site the other parent opened as homework cannot be shut: take back refused, shut saved but beaten by the opening, Stop fun does not cover homework. | **serious** | Same fault, confirmed for school, either and play. For the last two only Stop fun works, which stops all fun. |
| C | B | One parent's cut for tomorrow lands on the child today when the other changes something else "from today". | **serious** | Ran it: one row left, today, Alex, fun 15, shuts 19:30. Contradicts guard 2. The hit fairly says the preview gives a warning; the entry's table and "gives up" do not. |
| C | A | While one parent's tighter limit waits, the other cannot make a kinder change today in the limits sheet, such as shutting fun later. | **serious** | Ran it: 19:30 from today refused, rules unchanged. A's table says kinder limits may start today. |
| C | A | "Never tighter today" switches itself off after hourly clean-up when limits are over 90 days old and the parent has saved anything today. | **small** | Same fault, confirmed. The hole is real and unadmitted, but the conditions are narrow and the change still carries a name. |
| C | B | The new "who changed what" list gives the wrong start day: it says Sam's cut starts tomorrow when it is already in force. | **small** | Ran it: Sam 60 to 15 "startsOn 2026-12-10" while today's only row has 15. Misleading, but it follows from the pulled-forward cut ruled on above. |
| C | D | The limits sheet preview is wrong when saving "from today" while the other's cut waits: it says 15 minutes today, the server keeps 60. | **small** | Ran it: foot says 15 min, saved row says 60. The save itself is right, and D says the sheet was not exercised. |
| C | A | For a bad site the other parent opened, A offers "take it back, or shut it from today". The second does nothing while the opening runs. | **serious** | Ran it for school, either and play: saved, shut=null. Take back works, but a parent who picks the other offered remedy is told it saved while the bad site stays open. |
| C | D | Sam's waiting cut is re-saved under Alex's name, so the sheet says "Alex has changed these, starting tomorrow". | **small** | Ran it: tomorrow's row savedBy Alex, and the reopened sheet says Alex. The card's line list still names Sam correctly. |
| D | C | Fault 2 is not mended if the laptop is offline: unsent play counts as unplayed, the debt returns and the child is told something false. | **small** | Same fault, confirmed: the child reads "30 minutes you had not used" and "gave you 15 more", and the cover stays. Needs the laptop cut off from home. |
| D | C | The headline "Tighter limits start tomorrow" is not in the patch: either parent can set fun to 0 mid-evening. | **serious** | Same fault, confirmed. The patch does not touch rules.ts and the server accepts the cut at once. |
| D | C | Fault 4 still cuts tonight: Sam's 15 waits, Alex taps + then Today, and today drops from 60 to 30. | **serious** | Same fault, confirmed with the same numbers. The foot gives 30 min for both days with no word that today was 1 h. |
| D | C | With limits waiting and "Today" picked, a change the other parent saves while the sheet is open is overwritten with no refusal or notice. | **small** | Ran it: accepted, both days 75, Sam's 15 gone, no message. Needs a page re-read between the two saves and the same line changed. C's rule is that the last save stands. |
| D | A | A kinder change for today is refused whenever tighter limits wait for tomorrow, even the parent's own. | **serious** | Ran it for Sam's and for Alex's own waiting cut: later shut refused in both, more free minutes refused. NP6 leaves the sheet as it was. |
| D | A | "Both save at once: the second is told" is false once the page has re-read: the other parent's save is silently overwritten. | **small** | Ran it: with no re-read the second is told; after one it saves 75 over Sam's 30 in silence. So the row holds only before a re-read. A's rule is that the last save wins, so what is missing is the telling. |
| D | B | A shut for tonight can be undone without warning, even from a fresh page, if a different line waits for tomorrow: setSite checks only the newest rules. | **small** | Ran it through the real site sheet: it lists only tomorrow's kind, the save is accepted and tonight's shut is gone. Needs an odd order of taps: shut today, then fun from tomorrow. |
| D | B | "Open a site, Fun, Always" silently ends the other parent's homework opening, and the child's homework page shuts after fun closes. | **small** | Ran it: no mention of Sam on the sheet, orders 0, page goes from school and open to fun-closed at 20:00. The later word is meant to win; the missing part is the warning. |
| D | B | With Sam's cut waiting, Alex making tonight kinder brings the cut onto tonight under Alex's name, 60 to 15; not listed by B. | **serious** | Same fault, confirmed: 9 Dec, Alex, fun 15, shuts 19:30. A kind tap takes 45 minutes, against B's guard 2. One warning line on the sheet, none in the entry. |

## Seen on the way, not scored

- D's limits sheet has the same silent overwrite as A and C (run: Sam's save replaced after a re-read). Nobody reported it. B's sheet refuses it by name.
- With A, a snow day saved from today while Sam's cut waits is accepted, and Sam's waiting row becomes today's under Alex's name (run). The child was not cut that day: it became a holiday with 2 h of fun.
- B lets either parent cut today to 0 (run). B never promises otherwise.
