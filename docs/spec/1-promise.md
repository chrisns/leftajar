# When a picture is taken, and when not: what must happen

22 December 2026, finished 23 December. Written from the project's decisions, design-v3, the words shown to the child and the test plan. **No product code was opened.** Two limits on that: some review files quote code, and one listing of this folder showed me the first lines of `1-code.md` (its timer rules). Neither was used as a promise. Nothing here has been tried on a Chromebook.

Beside this file: `2-promise.md` says which pages are private, `3-promise.md` what a gap is called, `4-promise.md` what happens to a picture after it is saved. This one decides only **picture or no picture**.

## The promise in ten lines

1. One look a minute, on a plain timer, while the laptop is in use. Homework, fun, day or night make no difference.
2. In use means unlocked, **and** touched in the last two minutes, or making sound, or playing a video.
3. A look pictures every Chrome window on show, up to eight, each where it sits.
4. Each window is judged alone. A private one becomes a grey box. It never costs the parents the window beside it.
5. If in doubt about a window, no picture of that window.
6. A picture is kept only if the page was allowed both before and after it was taken.
7. No picture until the laptop is joined and the notice has been read to the child.
8. No picture is ever dropped for looking like the last one.
9. After sleep, lock, restart, update or a clock change, pictures start again by themselves. Missed minutes are not made up.
10. A private page never raises an alarm, never clears one, and leaves nothing that says it was private.

## Questions to settle first

| | Question | Why it matters | Suggested | Who |
|---|---|---|---|---|
| **1** | **Should the title of the unused half of a split window still be given?** An earlier decision asks for it. The test plan (V3) and gap D2 leave it out | If titles are normally given, a missing title points at a private page. Both cannot hold | Say only "Half the screen was not seen". **This goes against that decision, so it must be agreed** | Project |
| **2** | **Are video calls pictured?** Design question 8 suggests never. The newest draft of the child's list (`tune/13.md`) says "A video call is pictured, faces too" | The child would be told the opposite of the suggestion | Leave them out before a real child, and change that draft line with it | Project |
| **3** | **"May be on another desk"** on a Files or Settings box. An earlier decision asks for it | Put on those boxes only, it tells everyone which grey boxes are *not* private pages | Say it once in the help text, or on every grey box alike | Project, told the reason |
| **4** | **Worrying searches that name no service,** such as "someone is hurting me". Design question 7 | Pictured today, by the standing decision | Not ours to suggest here. The child must be told whichever it is | Project |
| **5** | **An alarm after 30 minutes when Chrome will not let us look inside ordinary pages** (U3) | It says a little more than "no reason is given". The review asks for a parent to read it first | Yes | Project |
| **6** | **May parents list pages never to be pictured?** Only SPEC rule 4 says so | A list nobody asked for is a list to maintain | Do not build it until one is wanted | Project |
| **7** | **How soon after a clock is put back?** V31 says 2 minutes. `TUNE-QUEUE.md` conflict 1 says 5 | One test cannot have two passes | 5, as the later ruling | Builder |
| **8** | **First picture after waking?** "Within a minute" (screens-capture) or about 90 seconds (`platform/15.md`) | A true pass would be called a failure | Expect it within 90 seconds of unlocking. Fail the test at 2 minutes | Builder |
| **9** | **Fixed or random second?** SPEC wants the second drawn by lot each hour. The design says a plain timer | Random can stretch one space between pictures | Plain timer. The design is later | Settled here unless somebody objects |
| **10** | **Chrome cannot say whether anyone is there.** No source answers | Silence would lose pictures. Guessing "yes" could picture an empty room | Unless the screen is known to be locked, treat it as in use. The window checks still protect private pages | Builder |

**The two notices do not match.** The 0.1 page tells the child that a search for a help service by name is left out. The 0.3 trial page, as pictured, does not. The new draft in `tune/13.md` drops it as well. Row B4 must be true, and said, in every version.

## How to read the tables

- **The first row that fits wins.** "-" means it makes no difference.
- **Why** names the source. PROJECT is a decision already made and passed on in the job. DESIGN n is a section of `design-v3.md`. CHILD is the list on the child's page. TEST is a row in `TEST-PLAN.md`. ACCEPTED is `ACCEPTED-GAPS.md`, which has not been agreed yet. E, C and M numbers are in `FIX-QUEUE.md`. **OURS** means nobody wrote it: I drew it from the rest, and it can be challenged.
- **Checked by a throwaway script, 23 December.** Tables A, B, C, D and G have 432, 7,200, 24, 16 and 12 combinations. Every one meets a row and every row is reached. The short rule in B gives exactly the same answer as the table. A private window on show is never pictured and never adds to a fault count. The alarm examples under F come out as written. **This proves the tables agree with themselves. It says nothing about the product.** Some combinations cannot really happen, and they fall to the more cautious row.

## A. Does the laptop look at all this minute?

| | Leftajar running | Joined, notice read | Screen | Touched in last 2 min | Any tab sounding | A video playing | Result | Why |
|---|---|---|---|---|---|---|---|---|
| **A1** | no | - | - | - | - | - | **No picture.** Nobody can be told at the time. The parent page says "No word" | DESIGN 8 |
| **A2** | - | no | - | - | - | - | **No picture.** The sign shows "!" and "not set up yet" | DESIGN 6, INSTALL 6 |
| **A3** | - | - | asleep | - | - | - | **No picture**, and no catching up afterwards | DESIGN 3, screens-capture 9 |
| **A4** | - | - | locked | - | - | - | **No picture**, even with music or a film going | DESIGN 3 |
| **A5** | - | - | - | yes or cannot tell | - | - | **Look at every window** (table B) | DESIGN 3. "Cannot tell" is OURS, question 10 |
| **A6** | - | - | - | - | yes or cannot tell | - | **Look at every window** | The same |
| **A7** | - | - | - | - | - | yes or cannot tell | **Look at every window**, though nobody has touched it | The same |
| **A8** | - | - | - | - | - | - | **No picture.** Not in use | DESIGN 3 |

- **If Chrome cannot say whether the screen is locked,** go on to A5. Only a known lock or sleep stops it (question 10).
- Touched exactly 2 minutes ago counts as touched. OURS, as in `3-promise.md`.
- **Muted sound counts.** A **paused** video does not, floating or not: the design says "playing". That is OURS for pictures. Whether it uses fun time is a separate question (D7).
- "Touched" is a key, click, touch or mouse move. Whether a game controller counts is not known.
- A laptop left alone with music on is pictured until it locks or sleeps. Accepted in screens-capture 4.
- A film outside Chrome may give no sign of life and read "Not in use" (V18). Accepted, not promised.
- The fun clock must use the same answer as this table (DESIGN 3).

## B. What becomes of one window?

Ask this for **each** window, only when table A says look.

| | Where the window is | Main address | Frames inside | Password box | Page settled | Taking it | That window becomes | Fault count | Why |
|---|---|---|---|---|---|---|---|---|---|
| **B1** | a tab behind, minimised, covered, other desk | - | - | - | - | - | **Left out.** No box, no name | none | DESIGN 3, ACCEPTED G2 |
| **B2** | on show, ninth or later | - | - | - | - | - | **Grey box** | none | ACCEPTED G2 |
| **B3** | - | help site | - | - | - | - | **Grey box** | none | DESIGN 3, CHILD |
| **B4** | - | search naming a help service | - | - | - | - | **Grey box** (table C) | none | PROJECT (told, not overruled), CHILD, U1 |
| **B5** | - | copy of a help site (translated, archived, AMP) | - | - | - | - | **Grey box** | none | OURS, from B3. C2 |
| **B6** | - | bank or sign-in page | - | - | - | - | **Grey box** | none | DESIGN 3, CHILD |
| **B7** | - | Leftajar's own page, or the parent page | - | - | - | - | **Grey box** | none | OURS: one child must not see another. screens-child 6, E1 |
| **B8** | - | new or blank tab, Chrome page, other extension, saved file | - | - | - | - | **Grey box** | none | SPEC "known ways round", ACCEPTED D1, G3 |
| **B9** | - | video call | - | - | - | - | **Grey box, if agreed.** Question 2 | none | DESIGN 13.8, platform/35 |
| **B10** | - | page the parents listed | - | - | - | - | **Grey box, if such a list ever exists.** Question 6 | none | SPEC rule 4 only |
| **B11** | - | cannot be checked | - | - | - | - | **Grey box** | none | DESIGN 3: if in doubt, no picture |
| **B12** | - | - | help site, in any frame | - | - | - | **Grey box**, even if that frame is hidden | none | DESIGN 3 |
| **B13** | - | - | bank or sign-in, on show | - | - | - | **Grey box** | none | DESIGN 3 |
| **B14** | - | - | - | on show | - | - | **Grey box** | none | DESIGN 3, CHILD. Includes a password made readable: E3 |
| **B15** | - | - | - | - | still changing after the wait | - | **Grey box** | none | SPEC "A minute is not a tab", U27: not a fault |
| **B16** | - | - | cannot be checked | - | - | - | **Grey box** | could not look | DESIGN 3, U3 |
| **B17** | - | - | - | cannot be checked | - | - | **Grey box** | could not look | DESIGN 3, U3 |
| **B18** | - | - | - | - | - | our sign is stuck on "No pictures of this page" | **Grey box.** No picture is tried | failed | `8-promise.md` finding 1: the sign must never be wrong |
| **B19** | - | - | - | - | - | page, tab or address changed meanwhile | **Grey box.** The picture is thrown away. One more try this minute is allowed | none | SPEC "The parts", E2 |
| **B20** | - | - | - | - | - | Chrome fails or takes over 5 s | **Grey box** | failed | DESIGN 3 |
| **B21** | - | - | - | - | - | - | **Pictured**, full width, placed where it sits, with its name and address | good, once saved | PROJECT, DESIGN 3, CHILD |

**A picture is exactly this short rule** (checked by script against all 7,200):

> On show, among the first eight, an ordinary page, no help frame, no bank or sign-in frame on show, no password box on show, everything could be checked, it settled in time, our sign was not stuck, and the picture worked with nothing changed.

- **Hidden bank or sign-in frame: pictured.** Google Docs carries one. Refusing it would lose every document. This is the easiest rule to "tidy up" wrongly.
- **Hidden password box: pictured.** The design says a page *with* a box. The tests and the draft notice say *showing*. OURS: showing.
- **"Settles"** means one wait of about 3 seconds, then one more look. "Still changing" comes before "could not look" on purpose: a page still opening often cannot be looked into, and must not count as a fault.
- **A grey box has no name, address, reason or kind.** Boxes from B2 to B20 are the same, apart from size and place. A project decision asks for the address on every picture "except for help sites". A help site has no picture, so leaving the address off **every** box keeps that without pointing at help.
- **Blank tabs never count as a fault,** however long. SPEC wanted an alarm after ten such minutes. That would ring for a blank tab opened by a help site (`2-promise.md` Q11, V73).
- **"Ours" is every Leftajar page,** including My pictures and the call for help, and the parent page even when a parent opens it on the child's laptop.
- **Grey cover up?** If fun is shut and our cover is on an ordinary page, picture what shows. OURS: limits never change a picture.
- A black film still counts as pictured (ACCEPTED G8).

## C. Searches

| | Where | Words in the address | Title names a help service | Result | Why |
|---|---|---|---|---|---|
| **C1** | results page of a search site we know | a help service or its number, spelled well or roughly | - | **Grey box** | PROJECT (told, not overruled), U1 |
| **C2** | results page of a search site we know | - | yes | **Grey box.** The address has not caught up | OURS, from U1 "no title holds the word" |
| **C3** | results page of a search site we know | a worry, but no service | - | Pictured. Question 4 | Decision: leave out *only* searches that name a service |
| **C4** | results page of a search site we know | - | - | Pictured | CHILD: "It does take pictures of other searches" |
| **C5** | words typed, not sent | - | - | Pictured, whatever is typed. Accepted | `redteam/7.md` patch A |
| **C6** | results page of a search site we do not know | - | - | Pictured, even a search for Childline. **This breaks what the child is told:** see below | OURS. `2-promise.md` Q7 |
| **C7** | - | - | - | Pictured. Otherwise `?q=childline` would hide any game | U1 |

"Pictured" here means only that the search is no reason to refuse. Table B still applies.

Must be left out: "childline", "child line uk", "0800 1111". Must be pictured: "volcano facts", "the good Samaritan". **C6 is a hole, not a wish.** The notice makes no exception for search sites we do not know. Write down the list, cover the ones in use, or say so to the child.

## D. What does the whole minute say?

| | A window was pictured | A window became a grey box | Something outside Chrome in front | At least one was saved | What the minute says | Why |
|---|---|---|---|---|---|---|
| **D1** | yes | - | - | no | A gap. Counts towards "Pictures are not working" | U6, E5 |
| **D2** | yes | - | yes | - | The pictures, any grey boxes, and "Something outside Chrome was in front" | DESIGN 3 |
| **D3** | yes | yes | - | - | The pictures and the grey boxes | DESIGN 3, SPEC, U2 |
| **D4** | yes | - | - | - | The pictures | DESIGN 3 |
| **D5** | - | - | yes | - | A gap that says only "Something outside Chrome was in front". It does not add that a private window was also there | DESIGN 3. Second half OURS |
| **D6** | - | - | - | - | An ordinary gap (table E) | DESIGN 3 |

- "Outside Chrome in front" includes an empty desk. Its words must not claim an Android app (V4).
- If nothing is on show and nothing is in front, D6 applies.
- **The newest picture on the parents' page stays the one from before the private visit** (V6). Nothing marks that a visit began.

## E. The gap itself

Names belong to `3-promise.md`. Whatever names are chosen:

| | Cause | Must read exactly the same as |
|---|---|---|
| **E1** | Help site, help search, bank, password, sign-in, new tab, our own page | Each other, on the parent page, the child's page, in what is sent, in what is stored, and in the log |
| **E2** | Page still opening, page changed during the picture | E1 |
| **E3** | Chrome refused or was slow, on an ordinary page | **E1, by the design and SPEC.** Reviews say 0.1 has its own words for this ("Did not work"). That narrows what the E1 words can mean. Part of the one-name question |
| **E4** | Not in use, locked, asleep | E1 if one name is chosen. Its own name if two are (D9) |
| **E5** | Something outside Chrome in front | Its own words, always. The one agreed exception |

## F. When does "Pictures are not working" come on?

Count minutes, not windows. The two counts are kept only on the laptop. A minute with any saved picture counts as good, whatever else failed.

| | This minute | "Failed" count | "Could not look" count | Why |
|---|---|---|---|---|
| **F1** | At least one picture taken and saved | to 0 | to 0 | U3, E5 |
| **F2** | A picture taken, none could be saved | +1 | no change | U6 |
| **F3** | None pictured, and Chrome failed on an ordinary page, or our sign was stuck (B18) | +1 | no change | DESIGN 3 |
| **F4** | None pictured, no failure, but an ordinary page could not be looked into | no change | +1 | U3. Question 5 |
| **F5** | Only private, opening, changed, hidden or outside pages | **no change** | **no change** | U3: 125 minutes on a help site says nothing |
| **F6** | Not in use, locked, asleep | no change | no change | OURS |

- Alarm on at **10** failed, or **30** could not look. Nothing at 9 or 29. One saved picture clears both.
- 20 could not look, 60 on a help site, 10 could not look: the alarm comes at the very last minute.
- It is said once for the day, with no times (SPEC). It never says which page.

## G. What the child's sign says

One answer for each tab. `8-promise.md` has the full rules for the sign. This is only the part that must agree with table B.

| | Joined | Pictures failing (table F) | The page in this tab | The sign shows | Why |
|---|---|---|---|---|---|
| **G1** | no | - | - | "!", not set up yet | INSTALL 6 |
| **G2** | - | - | never pictured | Crossed eye, "No pictures of this page". The same for help, bank, new tab, settings. **No "!" here**, even when pictures are failing | screens-child 4. That it beats G3: `8-promise.md` 3, `3-promise.md` 5 |
| **G3** | - | yes | - | "!", "Pictures are not working", and that it is not their fault | screens-child 4 and 9, U3 |
| **G4** | - | - | - | Steady eye, "Pictures are on" | DESIGN 6. If it cannot tell, it says on: screens-child 4 |

- **Why the page wins over "!":** a frightened child should not meet a red mark beside Childline. The "!" comes back on the next ordinary page.
- A page that could not be looked into (B16, B17) says "Pictures are on". That is safe: no picture is taken, and the fault count catches it.
- It changes when the page changes, **also when the address stays the same** (E6).
- No flash, sound or pop-up for each picture (screens-child 4).
- The crossed state is never sent or stored.
- It may be out of sight in full screen, a web app or a small pop-up. Pictures go on. The child should be told (`redteam/23.md`).

## H. Time: starting, stopping, starting again

| | What happens | What must follow | Why |
|---|---|---|---|
| **H1** | An hour of ordinary use | 60 pictures, give or take 1. None more than 65 seconds after the last | screens-capture 9 |
| **H2** | Two reasons to look in one minute | One set of pictures | PROJECT: one a minute |
| **H3** | Lid shut, sleep, lock | None. No burst afterwards | DESIGN 3 |
| **H4** | Wake, but still at the lock screen | None until unlocked | A4 |
| **H5** | Unlock | A picture by itself, soon. Question 8 | DESIGN 11 |
| **H6** | Chrome or the laptop restarts, still joined | By itself, nothing to press | INSTALL 8 |
| **H7** | Leftajar updates or is put back | By itself, still joined. Any picture under way is finished first | DESIGN 11 (G3), E18 |
| **H8** | Clock put back | By itself. Question 7. The gap shows | PROJECT |
| **H9** | Clock put forward | Pictures go on. The jump is not called "Not in use" | U8 |
| **H10** | Leftajar asleep between minutes, no developer tools attached | Every minute still happens | PROJECT |
| **H11** | One picture hangs | Given up after 5 seconds. The next minute is not harmed | SPEC |
| **H12** | Leftajar removed, or the laptop reset | None, and we hear only silence | DESIGN 8 |
| **H13** | The laptop is joined to another child mid-minute | The picture under way is kept for neither | OURS, E12 |
| **H14** | Signed out, or another account or guest is in use | None from us, and we hear only silence. Pictures already waiting are sent after the next sign-in | A1. Second half: `ship-vm-run.md` saw sign out and in work |
| **H15** | A parent removes the laptop on the server | Pictures stop once the laptop hears of it. The sign says not set up. Joined again as the same child, what was waiting is sent | A2, V24 |
| **H16** | Google suspends the child's account while they are signed in | **Nobody knows.** Write down what happens | RF1 |
| **H17** | The waiting store reaches its limit (7 days, or full by size) | Pictures go on. The oldest waiting one is dropped, not the new one | screens-capture 7 |
| **H18** | Midnight, or the clocks changing in spring or autumn | No effect on the timer. No missed and no doubled minute | U20. The rest OURS |

## I. What must make no difference

Take any minute, change **one** of these, and the same windows must be pictured. This makes a cheap test.

| Changed | Why |
|---|---|
| Homework, fun, or on no list | CHILD: "It does this for homework too" |
| "For school" or "Just finding out" pressed, or neither | DESIGN 5: pictures are the check |
| Fun time left, used up, stopped, or shut for the night | OURS |
| What software suggests about homework | DESIGN 5 |
| At home or away. Server up, down or slow | DESIGN 8 |
| Limits missing or broken | DESIGN 1: pictures are the core |
| Nothing changed on the screen since last minute | SPEC rule 2 |
| A parent is looking, or nobody has for a week | OURS |
| An update, a question or an order is waiting | OURS |
| Full screen. Sign hidden. Tab muted | screens-child 3, screens-capture 4 |
| A private window opened or closed **beside** an ordinary one | DESIGN 3 |

**Two may change it:** a full laptop (D1), and nine windows or more (B2).

## J. What a picture is known to miss

No promise is made here. A test that "fails" on these is not a fault. The words we show must admit them.

| On the screen | What we get |
|---|---|
| The half of a split view not in use | "Half the screen was not seen", in the same words whatever is there. Question 1 |
| Floating video, quick settings, launcher, notices, side panels | Nothing, and usually no note |
| Android, camera, Files, films outside Chrome | "Outside Chrome", or a grey box |
| A tab behind, another desk, a covered window | Nothing |
| A page seen for 5 or 20 seconds | About 8% or 33% of the time |
| Any page with a password box always open, or a help site framed in it | Never pictured. A child can use this. Accepted, because telling them apart would point at help (G5, G6) |

A small window floated above the others **is** on show, so table B promises it. The reviews expect 0.1 to miss it. That is a fault to mend after V1, not a rule.

## K. Faults already in the queue that break a row

Not new. Listed so nobody reports them twice. I have not checked which are mended.

| Row | Queue |
|---|---|
| B4, C1 | C1 |
| B5 | C2 |
| B7 | E1 |
| B14 | E3, and tests E16, E17 |
| B19 | E2 |
| D1, F2 | E5 |
| G2, G4 | E6 |
| H7 | E18 (test only) |
| H8 | M1 |
| H13 | E12 |

## L. Smallest set of tests that would prove this

1. **Generate table B.** Feed every combination to the real decision. Expect a picture for exactly the short rule. Also check that no private window changes either count in table F.
2. **Table A and table D,** the same way.
3. **Table I,** as pairs: one minute, one change, same windows.
4. **Table E1:** one minute for each cause, then compare everything sent and stored, byte for byte except time, box size and place. Do it beside a homework window as well as alone.
5. **Table F:** the three runs in U3 and the two in U6.
6. **Only a machine can show H1 to H10.** V31, V32 and V41 cover some. H3 to H5 need a real lid.

**New, in no list I read:** the split title and the "another desk" label each pointing at private pages (questions 1 and 3), the two notices that disagree about help searches, and table I as one test.

## How far to trust this

- The laptop's real behaviour is **not** proven here. Seen in the ChromeOS test machine only: a picture of each window, 99 minutes in a row, and lock then unlock (`ship-vm-run.md`, `topics/screens-desktop.md`). Lid, battery, streamed games and Android are untried.
- ACCEPTED rows (B1, B2, part of J) are reviewers' choices until agreed.
- Rows marked OURS are my reading. Challenge B7, D5, F6 and the paused video first.
