# Promise 3. What a gap is called

22 December 2026. Written from the project's decisions, the design, the words the child is given and the test plan. No product code was opened. Some reviewers' notes quote it: where a fact came that way it is marked **[note]** and is evidence, not a promise.

**Marks.** *Settled*: a source says so. *GUESS*: no source does, so this file proposes it. Nothing here is PROVEN on a real Chromebook.

**Sources, strongest first.** PROJECT = the project's own decisions. D3 = `docs/design-v3.md` (section). CH = the child's words, `docs/topics/screens-child.md`. TP = `docs/swarm/TEST-PLAN.md` (row). AG = `docs/swarm/ACCEPTED-GAPS.md` (not yet agreed). Then, as evidence only: SP = `prototypes/screens/SPEC.md`, SC = `docs/topics/screens-capture.md`, HW = `docs/topics/screens-homework.md`, R7 = `docs/swarm/redteam/7.md`, FQ = `docs/swarm/FIX-QUEUE.md`, T14 = `docs/swarm/tune/14.md` and `14a.md`.

## 1. The answer first

**The name of a gap is not decided, and the papers disagree.** A parent must answer one question (D3 section 13, question 6, and AG D9): one name for every gap, or separate names?

| | **ONE** name | **SEPARATE** names |
|---|---|---|
| Who suggests it | D3, CH, SP, SC. R7 leans this way | AG D9. TP assumes it |
| Names on the strip | "No picture this minute", and one exception, "Something outside Chrome was in front" | "Not pictured", "Not in use", "No word", "Outside Chrome", "Did not work", "Picture lost" |
| Keeps "no reason is given or sent" (D3 section 3) | Yes | **No.** That sentence must be changed |
| Can pass "a second person cannot tell a Childline visit from any other gap" (D3 section 11) | Afterwards, yes. During the visit, no (section 6) | **No**, not even afterwards |
| Loses | Parents cannot tell a shut lid from an afternoon in a blank tab | A long "Not pictured" says the child was there, on a page we will not name |

**Suggested: ONE.** The extra knowledge in SEPARATE is something the parents are asked to promise never to raise with the child, so mostly it can only make them wonder. The blank tab is better mended by counting it as fun, which 0.2 already plans (AG D1, TP V73).

Until a parent answers, both columns below are kept, and the present behaviour stays. Build the choice as one small function: *what happened* in, *words* out.

**Everything in section 2 holds whichever they choose.**

## 2. True under either answer

| # | Promise | Source | Test row |
|---|---|---|---|
| **I1** | Never say *which kind* of page was left out: help, bank, password, sign-in, new tab or still opening. Not on a page, in a log, a message, a stored item or an error | D3 3, SP, R7 | V6, U1 for help. **None for the other kinds** |
| **I2** | Parent and child read the same name for the same finished minute | D3 6, CH 5 | **None** |
| **I3** | Never ask, hint, count, score, rank or colour a gap as suspicious | D3 3, AG G6 | **None** |
| **I4** | Never ring, buzz or email because of a gap, however long | TP "not to be built" | **None** |
| **I5** | A gap is never a reason for or against homework, and its minutes can never be swapped | HW 5 | **None** |
| **I6** | "Pictures are not working" comes only from real faults, never from a page we leave out | D3 3, CH 4 | U3 |
| **I7** | A name must be true. If we did not see it, we do not claim it. "Not in use" over real use is worse than "No word" | TP U5, U8 | U5, U8, V32, V51 |
| **I8** | A picture always beats a gap for the same minute, and a late picture replaces the gap | D3 8 (pictures wait), T14 | V33, U12 in part |
| **I9** | A gap never removes, hides or shortens a picture beside it | SP rule 2 | **None** |
| **I10** | No sentence says "in use, but no picture" | CH 5, SC 4 | **None** |
| **I11** | The page never says "all clear", with or without gaps | D3 4 | **None** |
| **I12** | The child's comfort line shows beside **every** gap or none. Shown for some, it sorts them | CH strip.gap. The "every or none" is a GUESS | **None** |

## 3. Was the laptop "in use"?

Settled (D3 section 3). In use means unlocked **and** at least one of three. The fun clock must use this same answer.

| Rule | Locked or lid shut | Touched in the last 2 minutes | Making sound, muted or not | Playing a video | Answer | Combinations |
|---|---|---|---|---|---|---|
| **IU1** | Yes | any | any | any | Not in use | 8 |
| **IU2** | No | any | any | any, but at least one of the three is yes | **In use** | 7 |
| **IU3** | No | No | No | No | Not in use | 1 |

- All 16 are covered.
- Exactly 2 minutes counts as touched. GUESS.
- "Muted counts" comes from SC section 4. D3 says so for fun (section 8), and says both use one answer.
- Two harmless mistakes to expect: someone reading for ten minutes without touching is "not in use", and music in an empty room is "in use".
- **Clash:** by D3 a silent film is in use, because a video is playing. AG G9 accepts "Not in use" for one. **Follow D3.** G9 should cover only films we cannot see playing, such as one in Files (TP V18).

## 4. The main table: one minute, one laptop

Read down and stop at the first rule that fits.

**What goes in**

- **Does the minute belong?** Yes; before the laptop joined this child or after it was removed; not over yet; or past the last day kept.
- **The laptop:** in use, left alone, locked, asleep and since woken, or not running us.
- **What was on show,** any mix of four, and which was in front:
  - *open*: a page we may picture, and the picture worked;
  - *fault*: a page we may picture, and the camera failed;
  - *closed*: a page we leave out, or one we could not check;
  - *outside*: Android, Files, Settings and the like.
- **Saved?** Was there room to keep the picture?
- **Home has it?** Arrived, waiting on the laptop, or never coming.

| Rule | When | ONE | SEPARATE | From | Combinations |
|---|---|---|---|---|---|
| **G1** | The minute does not belong | **Nothing.** No gap | **Nothing** | GUESS. TP U20 for "No pictures yet today" | 2,970 |
| **G2** | We were not running, or home does not have the record | No picture this minute | No word | D3 3. TP U8, V9 | 726 |
| **G3** | Record is home. Laptop left alone, locked, or slept and woke | No picture this minute | Not in use | D3 3. AG G9 | 198 |
| **G4** | In use. At least one open page, saved, and an open page in front | **The picture** | **The picture** | D3 3 | 8 |
| **G5** | The same, but a closed or fault window in front | **The picture**, that window a grey box. No site time for the page behind | The same | D3 3. FQ P2 | 8 |
| **G6** | The same, but something outside Chrome in front | **The picture**, plus "Something outside Chrome was in front". No site time | The same, "Outside Chrome" | PROJECT. FQ P2 | 4 |
| **G7** | At least one open page, but the picture could not be saved | No picture this minute | Picture lost | D3 3. T14 | 20 |
| **G8** | No open page. Something outside Chrome in front | **Something outside Chrome was in front** | Outside Chrome | PROJECT, D3 3 | 8 |
| **G9** | Nothing on show at all, an empty desk | Something outside Chrome was in front | Outside Chrome | TP V4 | 2 |
| **G10** | No open page. At least one fault. Nothing outside in front | No picture this minute | Did not work | D3 3. T14. Order is a GUESS | 12 |
| **G11** | No open page and no fault. A closed page in front, whether or not something outside is behind it | No picture this minute | Not pictured | D3 3. TP U1, B3 | 4 |

**Checked by a throwaway script:** 4 x 5 x 33 x 2 x 3 = 3,960 combinations. Every one meets a rule, and every rule is reached. The 33 are the 15 possible mixes with each choice of what is in front, plus an empty desk. The last eight rules share the 66 cases where the laptop was in use and home has the record. Some combinations cannot happen, such as "not running" with a record at home. They fall to G2, the most cautious name.

**Why this order**

- **A picture wins.** One good window makes it a picture, however many others were left out.
- **"Outside" needs to be in front.** If a private page is in front and Settings is behind, saying "outside" would be false.
- **An app in front of a private page** is "outside", which is true and gives nothing away.
- **Fault before closed** (G10) hides a private page rather than pointing at it. GUESS.

## 5. Every cause, and what each person reads

These are the names once the laptop has reported. The toolbar sign is on the laptop only and is never recorded.

| Cause | ONE | SEPARATE | Toolbar sign at the time | Adds to the fault count? | Rule | Test row |
|---|---|---|---|---|---|---|
| Help site | No picture this minute | Not pictured | No pictures of this page | Never | G11 | U3, V6, V9 |
| **Search naming a help service** | The same | Not pictured | No pictures of this page | Never | G11 | U1, V6 |
| Any other search, "someone is hurting me" included | **A picture** (D3 question 7 is still open) | **A picture** | Pictures are on | Clears it | G4 | U1 in part |
| Page with a password box | No picture this minute | Not pictured | No pictures of this page | Never | G11 | V10 |
| Sign-in page | The same | Not pictured | The same | Never | G11 | **None** |
| Bank | The same | Not pictured | The same | Never | G11 | **None** |
| New tab, blank tab, Leftajar's own pages | The same | Not pictured | The same | Never. SP's idea of a fault after ten blank minutes breaks I6 | G11 | V9, V73 |
| Page still opening, or changed during the picture | The same | Not pictured | By its address | Never (U27) | G11 | U27, V7 |
| Page that hides itself, or has a help site in any frame | The same | Not pictured | No pictures of this page | Never | G11 | B3, V4 |
| We could not look inside an ordinary page | The same | Not pictured | Pictures are on (CH 4) | **Yes**, the slow count | G11 | U3 |
| Camera failed on an ordinary page | The same | Did not work | Pictures are on, until the count is full | **Yes** | G10 | **None for the name** |
| No room to save | The same | Picture lost | The same | **Yes** | G7 | U6, V51. **Name not stated** |
| Waited over 7 days | Its day has gone: nothing shown | Nothing shown | | No | G1 | U12, U18 |
| Left alone, unlocked | No picture this minute | Not in use | As the page | No | G3 | V9 |
| Locked | The same | Not in use | Not visible | No | G3 | V9 |
| Lid shut, then opened | The same | No word, then Not in use | Not visible | No | G2, G3 | **None** for the name. RB2 tests only the lock |
| Turned off, signed out, old account or guest | The same | No word, for good | None there | No | G2 | **None** |
| Away, home Wi-Fi off, or our server off | The same, until it arrives | No word, until it arrives. Then its own name | Pictures are on | No | G2 | RD1, V60 |
| Leftajar removed, or laptop reset | The same, for good | No word, for good | None | No | G2 | RC1 |
| Clock put back while running | The same, until pictures restart by themselves | No word | Pictures are on | No | G2 | V31 |
| Clock put forward | The same | No word. **Never** Not in use | Pictures are on | No | G2 | U8, V32 |
| Laptop full, nothing at all could be saved | The same | No word. **Never** Not in use | "!" | **Yes** | G2 | U5, V51 |
| Android app in front | Something outside Chrome was in front | Outside Chrome | Not visible, or as the page | No | G8, or G6 over a page | **None.** TP says no row covers Android |
| Settings or Files, full size | The same | Outside Chrome | As the page | No | G8 | **None for this case.** The prototype gave a plain gap (`screens-vm-run.md`, fault 2) |
| Protected film that comes out black | **A picture**, black, no warning | The same | Pictures are on | Clears it | G4 | RB6 |
| A minute removed by whoever runs the server | No picture this minute, and one line in the record | Not pictured, and one line | | No | G11 | U24 |

**The sign when nothing fits:** if it cannot tell about *this page*, it says "Pictures are on" (CH 4). If Leftajar could not start, it must not say that (U5). If a help page is open while pictures are broken, show "No pictures of this page": a frightened child relies on it. That last one is a GUESS.

## 6. While it happens, and afterwards

A name can change once, when the laptop reports. It never changes again, except to become a picture, or when somebody removes one.

| What is going on | Parent, during. ONE | Parent, during. SEPARATE | Parent, afterwards. ONE | Parent, afterwards. SEPARATE | Child, on the laptop |
|---|---|---|---|---|---|
| Closed page, home reachable | No picture | Not pictured | No picture | Not pictured | As the parent |
| Left alone or locked, awake | No picture | Not in use | No picture | Not in use | As the parent |
| Asleep | No picture | No word | No picture | Not in use | Reads it only after waking: as "afterwards" |
| Turned off or signed out | No picture | No word | No picture | No word | The same |
| Used away from home | No picture | No word | Pictures, and each gap's own name | The same | Own waiting pictures and gaps, by their final names, marked "Not sent home yet" |
| Never reported | No picture | No word | No picture | No word | As the parent |

("No picture" is short here for the ONE name.)

**Say this plainly to the parents.** With ONE, somebody reading *afterwards* cannot tell a help visit from a shut lid. Somebody watching *during* still can: "Last heard from" stays at "just now" while a page is open, and grows old when the lid shuts [note, R7]. D3's test, "a second person cannot tell", should therefore say **"reading later"**. Hiding "Last heard from" is not worth it: it is the only sign that a laptop has gone silent.

**The newest minute.** Do not call a minute a gap while its picture may still be on the way. How long to wait is not promised anywhere. GUESS: two and a half minutes, as now [note]. **No test row.**

**If the child's page cannot reach home,** it shows only what is waiting on the laptop and says home did not answer. It must not draw earlier hours as gaps. GUESS. **No test row.**

**The front page.** Last picture, with its own time, and last heard from. It never joins the two into a sentence. The last picture can never be a search that names a help service (V6).

## 7. Joining minutes into a stretch

| Next to each other | ONE | SEPARATE |
|---|---|---|
| Same name, same laptop, same day | One stretch, "16:20 to 16:31" | The same |
| Two different names | Only "outside Chrome" splits a stretch | Splits at each change |
| Same name, but different causes | **One stretch.** No mark, tooltip or hidden label where the cause changed | The same |
| A picture in between | Splits | Splits |
| Midnight | Splits. Each part on its own day. The UK's 23 and 25 hour days still add up (U20) | The same |
| Two laptops, same minute | Each keeps its own strip. A gap on one says nothing about the other. GUESS, **no test row** | The same |
| Five gap minutes in a row | End the session (SP) | The same |
| The whole day is one gap | "No pictures yet today", not a day-long gap (CH strip.none, U20). For an earlier day, GUESS: "No pictures on this day" | The same |

**The words must fit a stretch.** "No picture this minute" is wrong beside "16:20 to 16:31". See question 3.

## 8. Part of a picture is missing

The minute is a picture, so none of these is a gap, except where every window is lost.

| What was missed | What the picture shows | Named? | Source | Test row |
|---|---|---|---|---|
| A closed page, a page still opening, or one that failed, beside an open one | Grey box, "Not pictured". Same words for all three | No name, title or address | D3 3, SP | B3 |
| Several such windows | A box each. Two unseen halves of one window count once: "1 other window", not 2 | No | TP U17 | U17 |
| **Every** window is closed or failed | Not a picture of grey boxes: the minute is a gap (G10, G11) | No | D3 3 | **None** |
| Other half of a split view | "Half the screen was not seen" | **Clash,** below | PROJECT, AG D2 | U17, V3 |
| Files or Settings | Grey box with its own name, "may be on another desk" | Yes: it names a ChromeOS program, not a page | PROJECT | V2 in part |
| Small floating chat window of a page | Grey box, "Not pictured" | No | TP V4 | V4 |
| Floating video, quick settings | **Nothing** in the picture. The parents' help text says these can be missed | No | PROJECT | V99 in part. **None for the help text** |
| App launcher | A note that something may be in front | No | `screens-desktop.md` | **None** |
| Windows covered, minimised or on another desk | Not on show, so no box. The list of open windows leaves private ones out **silently** | Only pages we may picture | PROJECT, SP | **None for the silence** |

- **The address** goes on pictured windows only (PROJECT). A grey box never has one, whatever the cause. If only help sites lost theirs, the missing address would name them.
- **The split title is a real clash.** The first plan asked for the other half's title. But then a half *with no title* could only be a private page. So: titles for the other halves, and a help visit stands out; or titles for none. **Suggested: none,** as AG D2 and TP U17 say. Until a parent agrees to the change, say plainly that the titles are not shown.

## 9. "Pictures are not working"

This is the only alarm, and it is not a gap. It is sent as yes or no, never with times.

| What happened this minute | Camera count | Could-not-look count | Could-not-save count |
|---|---|---|---|
| Picture taken **and saved** | 0 | 0 | 0 |
| Taken, not saved | no change | no change | +1 |
| Camera failed on an ordinary page | +1 | no change | no change |
| Could not look inside an ordinary page | no change | +1 | no change |
| Closed page, still opening, outside Chrome, not in use | no change | no change | no change |
| We were not running | no change: a restart keeps the counts | no change | no change |

| When this count is reached | Before | From then on |
|---|---|---|
| Camera: 10 | Nothing said | Sign on |
| Could not look: 30 | Nothing at 29 (U3) | Sign on at 30 |
| Could not save: 10 | Nothing said | Sign on |

- 30 is settled by U3. So are "one picture clears it" and "a help visit in between changes nothing": 20, then 60 minutes of help, then 10, rings at the last minute.
- 10 for the camera comes from SC section 4. 10 for saving is a GUESS that fits U5 (12 minutes) and U6 (11). Three separate counts is also a GUESS. **No test row says what 9 camera faults do.**
- "Saved" matters: a picture that was taken and then lost must not clear the count (U6, FQ E5).
- **Parent:** "Pictures are not working", directly by the child's name. **Child:** the same, plus "It is not your fault. You can carry on." (CH sign.bad)
- **Clash:** CH and SP say report a fault once a day. TP clears it with one picture. **Follow TP.** A sign left up after mending is untrue.
- After the laptop goes silent the sign is only the last thing it said. Show it beside "Last heard from".

## 10. What a gap may never do

| | Any gap, under ONE | "Not pictured" | "Not in use", "No word", "Did not work", "Picture lost" | "Outside Chrome", either way |
|---|---|---|---|---|
| Opens to show more | Only a plain list of what a gap can mean, the same every time | The same | The same | The same |
| Says whether a clock was running | No | **No** (HW 5) | No | No |
| Has a "Give minutes back" button | **No** | **Never** (U62) | Allowed over silence (U62) | GUESS: no |
| Can be swapped to homework | No | No | No | No |
| Counts for or against a suggestion | No | No | No | No |
| Adds to a site's time | No | No | No | No (FQ P2) |
| Appears in "new", highlights or search | No | No | No | No |
| Rings a phone | No | No | No | No |
| Has the comfort line | Yes | Yes | Yes | Yes |

**One thing I did not find written down.** U62 gives minutes back over a silent gap but never over "Not pictured". Under ONE those two look alike, so **a button on one and not the other would give the visit away.** Under ONE, minutes are given back from the day's fun total, never from a gap. If the parents choose ONE, U62 must be rewritten.

## 11. The words themselves

One rule: the words live in one list, used by both pages. A test compares the two pages, not the exact sentence.

| Place | Parent | Child | Agree? |
|---|---|---|---|
| ONE, on the strip | "No picture this minute" (D3) | "No pictures here" (CH) | **No.** Breaks I2 |
| SEPARATE, on the strip | As section 1 | CH has no words for these | **No.** CH would need new lines |
| Comfort line | Help text: never question a child about a gap | "This happens a lot. You did not do anything wrong." Younger: "That is OK." | Different on purpose |
| "Not pictured", long | Some pages are never pictured, and a page still opening is missed too. Nobody is told which | The same | Yes |
| "No word", long | Must name every ordinary cause: shut, off, signed out, away from home, Leftajar not running, or our own server off. Pictures may still arrive (T14) | The same | Yes |

Words that must not appear beside a gap: "hidden", "private", "blocked", "missing", "suspicious", "refused", or any count of gaps. GUESS, from I3.

## 12. Questions for a parent

| # | Question | Suggested |
|---|---|---|
| **1** | One name, or separate names? (D3 question 6, AG D9) | **One** |
| **2** | Should the title of the unseen half of a split screen still be shown? (PROJECT, AG D2) | No. "Half the screen was not seen", for every page alike |
| **3** | If one name, which words, on both pages? | **"No picture"**. It fits one minute and a stretch |
| **4** | Will you promise never to ask about a gap? | Yes. It matters more than anything in this file |

Video calls (D3 question 8) are open too. If they are left out, treat them exactly as a closed page, with no name of their own.

## 13. Tests I found no row for

Most worth doing first. Each is one short test unless it says otherwise.

1. **Same words on both pages,** for every row of section 5 (I2).
2. **Full-size Settings and Files** say "outside Chrome", and a private page *in front of* Settings does not (G8, G11). An Android app needs the real laptop.
3. **Nothing sent differs** between ten minutes on a help site, a bank, a new tab and a sign-in page. Compare the messages, stored items and logs with times removed. This must pass under either answer. Under ONE, add a laptop left alone.
4. **Every window private:** a gap, not a picture of grey boxes, and no count of windows is sent.
5. **A private window behind an open one** leaves no trace in the list of windows.
6. **No grey box has an address or title,** whatever the cause.
7. **Nine and ten camera faults,** with a help visit in the middle, and a picture that was taken but not saved.
8. **A late picture replaces its gap,** and a late gap never replaces a picture (I8, I9).
9. **The newest minute** is not called a gap while it may be on its way.
10. **Two laptops,** one in use and one shut: two strips, and neither changes the other.
11. **Lid shut for ten minutes, then opened,** on a real laptop: read the page during and after.
12. **The child's page with home off:** waiting minutes only, and earlier hours not drawn as gaps.
13. **A long private visit rings nothing** and changes no homework suggestion (I4, I5).

**To change in the plan:** V9 is already read during and afterwards. D3's gate should ask only for the second. U62 depends on question 1.

## 14. How far to trust this

- The tables cover every combination of the causes listed. A cause nobody has thought of should fall to G2 or G11, which claim least.
- "Did not work" and "Picture lost" come from reviewers' notes and one test row's account of a fault (V33). Neither the design nor the child's words mention them.
- Known faults already in `must-fix.md` and `FIX-QUEUE.md` are used here as cases and are not reported again.
- No child has read any of these words.
