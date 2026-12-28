# Build items from DESIGN.md, 23 December 2026

Trial code: ../swarm/patches/two-CX-clock-trial.diff (not a patch to join as it is).

## CX1

NOW. The switch, unset. On the bare base tree plus NR18. contract/src/rules.ts: optional unlistedAfter 'uses-fun' | 'stays-free'. rules/src/case.ts: one function undecided() as in DESIGN.md section 4; with the field set, an 'either' page has one button. contract/src/pot.ts: only for 'uses-fun', trust past the free minutes comes off funLeft. nextStop, trustEnds and decide.ts must agree. Failing test, new rules/test/cx.test.ts: 60 fun, 45 free, doodles 45 min, races 20, listed game from 17:05: game shuts 17:45 on uses-fun, 18:05 on stays-free; a press changes no minute while minutes are left. Field absent: every old rules test passes unedited.

## CX2

NOW, never split. Recount. addUp() in contract/src/pot.ts skips ANY minute a parent answered 'school', fun as well as trust. In the same change parent/src/sheets/session.ts stops sending 'correct' for minutes played today, and whatIsWrongWithCorrection refuses it. Its limit becomes the day's cost before this answer less the cost after, counting only earlier answers. Failing test (server/test/control/minutes.test.ts): 20 fun min, answer school: fun used 0, then 'correct' for today is refused. Alex and Sam both answer: 20 back, not 40. Rewrite the old correction test there and the 40-second case in parent/test/sums.test.ts.

## CX3

NOW, after CX2. The button names the day. rules/src/correct.ts: new splitLanding() returns {today, later: {day, minutes} | null}; today = min(minutes, room before fun shuts less fun left). session.ts shows it before the press and sends 'correct' only for the later part. Failing test in rules/test/evening.test.ts, fun shuts 19:00, 0 fun left, give 20: at 17:35 it is 20 today; at 18:50 it is 10 today and 10 tomorrow; at 19:05 it is 20 tomorrow; with 5 fun left at 18:50 it is 5 and 15. Words: 'Give 20 back: 10 tonight, 10 tomorrow'.

## CX4

NOW, after CX2. A pure function giveRows(day, notes, rules) in new parent/src/rows.ts, not drawn yet. One row for each unbroken stretch of one site not listed as homework: site, from, to, minutes, and what giving it back returns, from addUp() and pot(). Counted minutes with no picture make one row, 'Other counted time, no picture'. Failing test, parent/test/rows.test.ts: remove half the pictures and counted minutes still add up to the same total; swap every title and search for 'volcano facts' and rows are identical; add 20 minutes of a help site and nothing changes; two rows of one day never return more than the day cost.

## CX5

NOW. The lesson-site lesson (this is the lesson-site row in STATE.md, not a second item). Guard test in extension/test/enforce/counting.test.ts: two windows side by side, 45 minutes, each in front in turn. Both listed as homework: {school: 2700}. Only the homework site listed: today {fun: 2700}, which is why both go on the list. Homework site beside Cloudgame: 2700 fun. It passes today, so prove it by breaking count() once. Add to INSTALL.md 'list the school site AND any call site as homework', and a row in docs/FIRST-CHROMEBOOK.md: one real split screen with a test call, reading both addresses off the screen.

## CX6

NOW. Honest cover. extension/src/enforce/cover-words.ts: coverFor() gets the kind of page. Over an 'either' page, for no-time-left, fun-closed and stopped, never print 'Homework still works' or 'never uses fun time'. Say 'Fun time has ended', then 'What you were doing is kept here.' Listed fun keeps today's words. Pass the kind from deliver.ts (both calls), view.ts and any other caller. Failing test in extension/test/enforce/shutting.test.ts: an unlisted page with no fun left shows no 'Homework still works'; Cloudgame still does.

## CX7

NOW. parent/src/sheets/open-site.ts: when a parent picks 'Homework', the length starts on '1 hour', so a set game is not free all day. For a child whose rules say unlisted: 'ask' it stays on 'Today', or homework would be shut after an hour. 'Always' stays in sight. A length the parent has already tapped is never changed. Failing test in parent/test/pages.test.ts, or beside the other sheet tests: choose Homework for Juniper, the order ends 1 hour from now; for Rowan, at the end of today; tap Today and then Homework, it stays Today.

## CX8

NOW. 'Not looked at yet' on each strip of the day page until a parent has opened a picture in it. The server already records opened-full and opened-small, but pages load small pictures by themselves, so only a parent's own tap counts (a frame with no small copy loads the full one by itself: that must not count). Send an optional list of opened picture ids with DayNotes, so older pages still read it. It never hides a picture. Failing test in server/test/control/notes.test.ts: nothing opened, empty list; the child opens one, still empty; Alex opens one, its id is there. In pages.test.ts: the words show, then go. Giving minutes back does not clear them.

## CX9

AFTER Q1 and Q4. One press covers one site; on youtube.com, one video. extension/src/enforce/claims.ts and judge.ts: for an 'either' page store a key with the claim (host without www; on YouTube the onePage() key) and match it in claimOn(). It ends after 10 minutes off that site, as now. Only when unlistedAfter is set. Failing test in extension/test/enforce/mended.test.ts, fun gone: press on hamsters.example, a second page there opens, another unlisted site stays covered; press on one video (YouTube 'either'), the next video is covered; both sites can be open at once.

## CX10

AFTER Q1 and Q4, with or before CX17. The offer 'Fun ends in 3 minutes. Still need this page? [I still need this page]', and that button on the cover. rules/src/warn.ts: an 'either' page newly in front with 3 minutes or less gets one offer even if a game has used both warnings. Today it says nothing (run). Failing test in rules/test/evening.test.ts: game warned at 10 and 3, unlisted page opens with 150 s left: one offer, not two. In shutting.test.ts, for no minutes, 19:00, before fun opens and Stop fun: covered, typed words kept, one press opens it, no fun used; Cloudgame refuses the press.

## CX11

AFTER Q1. The child's words for the clock, exactly as in DESIGN.md section 3. extension/src/enforce/words.ts, deliver.ts (strip) and page/box.ts: '12 min free left', then fun left, never '0 min free left'. Clock A only: 'This page uses fun time now. A grown-up can give it back.' once a day, and at the 10-minute warning '20 went on sites that are on no list. You can go and ask for them back.' only if that number is over 0. Failing test in extension/test/enforce/counting.test.ts with 45 free, 65 unlisted minutes used: strip shows 40 min of fun left; the warning says 20; with 40 used the second sentence is absent.

## CX12

AFTER Q3, needs CX2, CX3, CX4. Draw the rows under the day's strips, with [See it] and one [Give 20 back, fun until 18:05]. The sheet loses School, Own interest and Not sure; it keeps 'only part of it'. On the wire the answer is still 'school', but pages print 'Alex gave this back', never 'said school'. Minutes after a press show as 'Carried on after fun ended', never 'homework'. Taking minutes goes from the limits sheet. Failing test in parent/test/pages.test.ts: the page and sheet hold none of 'school', 'own interest', 'play' about a stretch; after one give-back the other row says 'Nothing left to give back'; Sam still sees every row.

## CX13

AFTER Q3. Take the computer's guess off both pages: suggested() in parent/src/sheets/session.ts and the guess line in drawTold() in parent/src/told.ts, for parent and child. Keep the contract's four values, or old stored replies cannot be read (see two-NF26.md). Facts and messages from find stay. Failing test in parent/test/pages.test.ts: notes with a 'school' suggestion draw no 'may be', 'guess' or 'cannot tell'. From two-RT6.patch leave out the 'Own interest' leads-to-the-list button and the words 'said to be for school'.

## CX14

AFTER Q1, Clock A, needs CX12. One line beside the fun left on the parent's first screen, parent/src/cards.ts drawTime(): '20 of today's fun minutes went on sites that are on no list. [Look]'. Look opens today's rows. It has no give button of its own, so nothing can be given twice. It shows even if the child says nothing. Nothing buzzes. Failing test in parent/test/pages.test.ts: 45 free and 65 unlisted used shows 20; after a give-back it goes; 40 used shows nothing; unlistedAfter 'stays-free' or absent shows nothing.

## CX15

AFTER Q1, needs CX12. Two buttons on an unlisted row. [Fun from now, today] sends the existing open-site press for that exact host as 'just-play' until the day of play ends. [Put on a list] opens the sites sheet with that site and nothing chosen. Neither changes minutes already counted. The child reads 'tableracers.example uses fun time from now. Alex decided.' in place of 'opened', in extension/src/enforce/words.ts news(). Failing test in rules/test/worked.test.ts: after the order the page uses fun and has no button; next day it is unlisted again; a docs.google.com page stays homework. Test the words too.

## CX16

ONLY IF Q1 IS CLOCK B. One press for each extra half hour. With 'stays-free', once the free minutes are gone the page is covered with the same button. Each press adds 30 free minutes to the day, shared by all unlisted pages. The laptop counts its own presses today and passes the total in an optional Question field; undecided() compares unlisted minutes used with free + 30 x presses. Offer it 3 minutes before. Failing test in rules/test/cx.test.ts: 45 free, 76 unlisted minutes: covered at 45 with no press, open to 75 with one, then covered; fun left stays 60; presses made after fun shuts add nothing.

## CX17

AFTER Q1, Q2, Q5, last. The limits sheet sets unlistedAfter: 'A site on no list, when its free minutes are gone: Uses fun time / Stays free'. First rules in parent/src/saving.ts: a parent's free minutes, YouTube 'either', Shorts closed. Remove the old two-button wording. An older laptop drops the field and runs another clock, so add firstToKnowUnlisted beside firstToShowSearches in orders.ts and refuse to set it while a child's laptop is older, saying which. Failing test in parent/test/judge.test.ts: first rules give YouTube 45 free, then fun. In server/test/control/rules.test.ts: an old laptop, the save is refused.

## CX18

AFTER CX2. Tell the child. A give-back for tonight is now an answer and not an order, so the laptop would say nothing. Add an optional list to the checkIn reply: id, by, minutes, day. Put it in the laptop's news once: 'Alex gave you 20 minutes back, for today.' or 'for tomorrow. Sorry it was late.' No site, no reason, and never who did not give. Old laptops drop the field. Failing test in extension/test/enforce/home.test.ts: Alex gives 20 back, the words show once, fun left rises by 20; Sam taps as well, nothing more is said; the same check-in twice says it once.

## CX19

LAST. The two evenings in DESIGN.md section 2, end to end, in proof/scripts/evening.ts: real server, extension and parent page, clock moved by the test. Tuesday: fun would end 17:45, Alex taps Give 20 back at 17:35, the game shuts 18:05, and an unlisted quiz at 18:35 opens with one press. Thursday: nobody taps, 17:45, and no page or record says a no was given. Repeat with half the pictures lost, with Sam tapping too, and with 'Vikings homework, due Friday' typed in a document: every minute the same. Needs a person or a strong model to read the pages once for any hinted verdict.
