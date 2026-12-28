# What counts as school work: the one design

23 December 2026, for 0.2. From three votes on five designs, 20 attacks and 12 tried methods. **Nobody has tried any of it: no child, parent or Chromebook.** "Juniper", "Alex", "Sam" and every site here are made up.

**PROVEN** = run on our code or counted on invented sessions, by whom it says. **GUESS** = a view. Outside sources are kept apart.

## 1. The answer

Context matters most. **People know the context. The program does not, so it never says what was school.** It keeps a fair clock, shows what happened, and lets a parent put minutes right.

1. **Listed homework is free, always.** Listed fun uses fun time.
2. **A page on no list costs the same whatever anybody calls it:** a suggested 45 free minutes a day, then fun time. No button changes the price, so a fib gains nothing and honesty costs nothing.
3. **When fun ends, "I still need this page" opens it again, free.** It proves nothing. A parent sees it was pressed.
4. **"Give back" needs no reason.** Either parent, once. The whole day is added up again without those minutes.
5. **Software never takes a minute, and never gives one.**

Two votes chose this clock. The third, from the child's side, chose a design where unlisted pages never cost fun time. **So the clock has one switch, and the parents set it:**

| | **Clock A (two of three votes)** | **Clock B (the fallback)** |
|---|---|---|
| Unlisted page, free minutes gone | Uses fun time | Stays free, with one press for each extra half hour |
| Homework on a new site | May cost fun until a parent gives it back | Never costs fun |
| A new game | Runs out like other fun | Free every day, for a press each half hour, until a parent lists it |
| Needs from parents | A look on most evenings with a question | Listing games |

**Neither is switched on until both parents have agreed.** Clock A breaks a project rule, that real homework never costs fun time. Clock B is close to a default the project had set aside; the press, which parents see, is the difference. If either says no to A, or nobody can look most evenings, use B.

## 2. One site, two answers

60 fun minutes, 45 free, fun shuts at 19:00: example numbers only. *quizracers.example* is on no list and looks like a car game.

| | Tuesday | Thursday |
|---|---|---|
| 15:45 to 16:30 | A doodle game on no list: the 45 free | The same |
| 16:40 to 17:00 | Quiz races **the teacher set aloud**: 20 fun | Quiz races **for fun**: 20 fun |
| From 17:05 | A listed game | The same |
| 17:35 | "About 10 min of fun left." Juniper says why. Alex looks, and taps **Give 20 back** | Alex looks and asks. Juniper was playing. **Alex does nothing** |
| Game shuts | **18:05**, not 17:45 | 17:45 |

The clock treated both days alike. The answer came from people, and covers that stretch only: not the site, not next Tuesday. With Clock B it shuts at 18:05 on both days, for one press. With today's code and no button pressed, the *homework* is shut at 16:55. PROVEN: I ran these evenings on the real rules and sums in a throwaway copy, B without its press.

If the races come every Tuesday, open the site as homework for an hour, or list it.

## 3. The words

**What Juniper sees on an unlisted page**

| When | Words |
|---|---|
| Free minutes left | "12 min free left" |
| They end (once a day) | "This page uses fun time now. A grown-up can give it back." |
| 10 minutes of fun left | "About 10 min of fun left. 20 went on sites that are on no list. You can go and ask for them back." |
| 3 minutes left, or opened with less | "Fun ends in 3 minutes. Still need this page? **[I still need this page]**" |
| Fun has ended, for any reason | The page is covered, never closed: "Fun time has ended. Do you still need this page? What you were doing is kept here." The same button |
| Pressed | "Carrying on. Your grown-ups can see this." |
| Given back | "Alex gave you 20 minutes back, for today." If late: "for tomorrow. Sorry it was late." |

The second and third are for Clock A only. "For school" and "Just finding out" go. The button covers **one site, or one YouTube video,** until Juniper has been off it for ten minutes. It never opens listed fun or a closed site, and ends when the laptop closes for the night. The cover stops saying "Homework still works": it may be lying over the homework.

**What Alex sees**

    Juniper's account, Tuesday                       Not looked at yet
    20 of today's fun minutes went on sites that are on no list.

    doodle.example        15:45 to 16:30   45 min   [See it]  [Give 20 back, fun until 18:05]
    quizracers.example    16:40 to 17:00   20 min   [See it]  [Give 20 back, fun until 18:05]
    Other counted time, no picture          0 min

- Either row would undo the same 20. After one tap the other says "Nothing left to give back".
- Late, the button says so first: "Give 20 back: 10 tonight, 10 tomorrow", or "Give 20 back, for tomorrow".
- "Carried on after fun ended, 23 min" shows when the button was used. **[Fun from now, today]** and **[Put on a list]** sit beside each site. Neither reaches backwards.
- **Sites only,** and whose account, never who was there. No search, page title, typed words, help site or remark about a gap.
- **No label, percentage or "Not school" button.** To say no, do nothing. The row stays for the other parent.
- "Not looked at yet" goes only when a parent opens a picture.
## 4. The clock

One function decides, in `rules/src/case.ts`. It cannot see a title, a word or an opinion:

    undecided(hours, freeLeft, funLeft, pressed):
      if hours are open and (clock is B or freeLeft + funLeft > 0): open, count it as unlisted
      if pressed:                                                  open, costs nothing
      otherwise:                                                   covered, with the button
    fun used today = listed fun + (clock A only) unlisted minutes past the free ones

The switch is a new optional field, `unlistedAfter`. **Without the field the clock is as today,** so the switch (CX1) can be joined before that choice is made. The recount in section 5 (CX2) has no such switch: it changes give-backs at once.

I tried both together on the 0.2 builders' base (PROVEN). The type check passed, and so did my new tests and every old one in `rules`, `contract` and `extension/test/enforce`. Two others failed, one in `server` and one from patch NR18, because of the recount. The `server` one shows minutes being paid twice, which CX2 must stop.

**Not tried:** any page, browser or laptop; one site for each press (today one press covers all unlisted sites); B's half-hour press; the new words; splitting minutes between tonight and tomorrow. Today a newly opened page gets no last offer if a game has used up the warnings (PROVEN).

**Homework that uses two sites: list both.** On today's clock with only one of them listed, 45 minutes of work cost 45 fun minutes, whichever window was in front. With both listed they cost none, and a game beside the work still counts (PROVEN, by me, with made-up addresses). The price: a chat with a friend there is free too, and pictured.

**YouTube should be "could be either", not Fun.** Shorts can stay closed.

## 5. Putting time right

- **Add the day up again; do not refund a row.** Twenty set minutes are worth 20 before, inside or after 45 minutes of doodles (PROVEN). In one attack's count, 400 of 627 lost minutes showed on no homework row.
- The count comes from the laptop, so lost pictures lose no minutes.
- What fits before fun shuts is for tonight. The rest goes to the next day with play. **The page must stop also sending an extra "correct" for tonight, or minutes are paid twice.**
- A free minute is never charged later. No answer is not a "no". After 7 days the row goes with its pictures.
- **Not stored:** a label, a "no", a reason, a score, or anything about an evening more than 7 days old. Nothing leaves the house.

## 6. The numbers, and what they are worth

Software invented every session, to be hard, and other agents judged them. The numbers compare rules. **They do not forecast any real family's evenings.**

| On the unseen half | Stretches right | Wrongly charged | Wrongly free |
|---|---|---|---|
| AI judge shown only sites and times | 319 of 571 | 31 | 138 |
| AI judge shown the whole session | **490 of 582** | 1 | 10 |
| Best real program | 244 of 573 | 29 | 49 |

The second row says context does settle most of it. But an AI marked tidy stories an AI wrote, with every word visible. No program we ran came near. Totals in other files use other stand-in clocks: do not mix them.

Clock A on 160 evenings of two sittings, YouTube on no list, 60 fun (one design's own stand-in clock, not the real rules code; I ran it again with the same result):

| Free minutes | Evenings with a question | Fun time lost to homework before any tap | Other unlisted minutes free, of 3,135 |
|---|---|---|---|
| 0 | 154 | 1,577 | 0 |
| 30 | 65 | 505 | 2,509 |
| **45** | **13** | **99** | **3,009** |

- **At 45, Clock A limits little.** It charged 157 unlisted minutes in 160 evenings, and 99 of those were lost because of homework. The invented sittings are short. It should matter more on long evenings (GUESS).
- **If an unlisted game comes first every day, questions come on 129 of 160 evenings.** List games.
- With YouTube listed as Fun, homework loses 440 minutes, not 99.
- The button leaks. In one design's count, with all time already gone, one press for every site let through 1,658 other minutes, one site at a time 490, and one site for 15 minutes 265. We start with one site.

## 7. Open questions for parents

The first blocks the most work.

1. **Clock A or B?** May homework on an unlisted site use fun time until one of you gives it back? Yes is A. No, or "we will not look most evenings", is B.
2. **May YouTube be "could be either"?** Suggested: yes.
3. **May the page show facts and no opinion?** This removes "This may be school", "Own interest" and the option to take minutes.
4. **May the button work after "Stop fun" and after fun shuts, and when does the laptop close at night?** "For school" does this today. With no closing time it works until 04:00.
5. **How many free minutes?** Suggested: 45.
6. **Should these be the terms,** not "ask first"? In one attack's count, 40% of invented school minutes would have waited for a yes.

**Do now, with no code:** ask what the class uses, and list it, again each September. List the games you know. Once a week let the child lead: "Anything you want to show me?"

## 8. Order of work

- **Now, under any clock:** CX1 to CX8. Join patches NR4, NR6, NR8, NR9, NR13, NR17 and NR18 first.
- **After those questions are answered:** CX9 to CX19. CX12 and CX13 wait for question 3, and CX16 is only for Clock B. The button (CX9, CX10) goes in with or before the switch being set (CX17), never after, or homework is shut out.

**Not worth building:** a judge or model, typed notes of set work (try two weeks on paper first), a weekly refund page, a detector for disguises, a limit on presses, or alerts.

## 9. What would change our mind

Try it for two ordinary school weeks. Tell the child first. The limits below are GUESSES.

| If | Then |
|---|---|
| Homework was shut out even once, or a child says it was unfair and is right | Stop and mend that first |
| Nobody looked on most evenings with a question | Clock B |
| On Clock B, new games filled more than three evenings in the fortnight, even after listing | Clock A |
| The button mostly kept games open | List them. If that fails, 15 minutes a press |
| About 40 real stretches, agreed by both parents and then the child, show a program at home right at least 9 times in 10 when it says "school", and never over unkind words | It may suggest a site to list. Still never move a minute |

**What this does not mend:** a parent who never looks; a quiet child whose homework nobody knew about; play or unkind words inside Google Docs, which only the pictures show; a site name that is private in itself; and Android apps. After a give-back, those minutes no longer use up the free 45, so a little more play fits.
