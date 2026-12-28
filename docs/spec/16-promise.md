# What counts as use. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened, and nothing was run on a laptop.** Some reviews quote code. Where one says only "this is what the code does", it was not taken as a promise. I have not checked whether the product does any of this.

**Two questions, kept apart:**

- **Is the laptop in use?** Pictures (0.1) and the fun clock (0.2) share this one answer. Tables 1 to 4.
- **Is this fun page being used?** Only the fun clock (0.2) asks. Tables 5 and 6.

**How complete:** 246 combinations in six tables (2 to 7), folded into 40 rows. A script checked that each combination fits exactly one row. This shows no gap or overlap inside a table. It does not show that the answers are right. The other tables are lists.

**Not repeated here:** which kinds of page cost anything, one minute for several pages or laptops, gifts and warnings (`15-promise.md`). What a gap is called (`3-promise.md`). Sleep and wrong clocks (`13-promise.md` 9 to 11). Which pages are pictured (`2-promise.md`).

**What is school work is not decided here.** `context/DESIGN.md` did not exist when I wrote this. One small replaceable function answers for each page on no list. Below, "a page that asks" means listed fun, or a page that function calls fun.

## The promise in twelve lines

1. In use means unlocked, **and** touched in the last two minutes, or making sound, or playing a video.
2. Pictures and the fun clock use the same answer. A minute never costs fun because the two disagreed.
3. Locked is never in use, whatever is still playing.
4. A film counts with nobody touching it, silent or not. A still page stops after two minutes.
5. **Fun costs only if somebody could see it or hear it.** *(Not agreed for one case: finding 1.)*
6. Being the page last clicked does not matter. Fun beside homework counts. Homework in front does not hide it.
7. Listed homework and help never cost fun time, in any row.
8. A help page's sound never makes anything cost, and we never look inside one.
9. **"Cannot tell" is an answer of its own.** It is never called "Not in use", and costs one minute at most.
10. A touch is yes or no. Never what was typed, how much or how fast.
11. "Not in use", a still screen or no typing says nothing about homework.
12. Nobody is told live that the laptop is in use.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. No parent has agreed it separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

Platform facts are marked PROVEN (seen on the ChromeOS test machine), DOCUMENTED or GUESS. "To accept" means no parent has agreed yet.

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md`. *capture* = `topics/screens-capture.md`. *model* = `topics/homework-model.md`. U, V, RB, RG = `TEST-PLAN.md`. A2 = `topics/test-strategy.md`. G, D = `ACCEPTED-GAPS.md`.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **A silent video in a hidden tab: does it cost?** design 8 charges fun that is "showing, sounding or playing, muted or not", so yes. A2.6 says "hidden and silent is free", and *model* agrees. `15-promise.md` rows 2.6 and 3.3 follow design 8. A muted advert that repeats in a forgotten tab would then eat the pot all through homework, with nothing to see or hear | **Free.** Nobody can watch or hear it, so a child gains nothing by it. "Muted or not" stays true for a video on show. It should not make the laptop "in use" either. Then correct those two rows | A parent: one line |
| **2** | **Homework plays a lesson video, nobody touches anything, and a still fun page is on show beside it. Does fun cost?** `15-promise.md` row 3.7 says yes, because the *laptop* is in use. `redteam/23.md` (patch D) says a still page needs a *touch*. The first also lets a Childline video run the fun clock for the page beside it, against V79 ("counts nothing for help") | **No.** The laptop is in use, so pictures go on. But a page that is only on show costs only while somebody is touching. Another page's video never makes it cost. `15-promise.md` row 3.9 already says so for a paused box. Then correct row 3.7 | Builder, unless a parent objects |
| **3** | **No source says what to do when the laptop cannot tell if it is in use.** Only one case is covered, for fun (U49). Left alone, a builder will choose "no", and a fault will read as "Not in use: shut, locked or left alone", which is false | Table 4 has a third answer. Pictures lean towards taking one, fun leans towards not charging, and the words claim nothing | Builder |
| **4** | **"Lid shut" is not the same as "not in use".** With a second screen plugged in, a laptop can go on working with its lid shut, and the policy that locks it then does not apply (*capture*, source S8) | Go by the lock and by sleep. Never by the lid | Builder |
| **5** | **The child is told "while you use it" (hi.1).** A film left playing in an empty room is pictured, and costs fun time too. No line in the cards or the notice says so | Add to the talk, not to the notice, which has a word limit: "A film counts even if you walk away. Pause it, or shut the lid." The pause must then work: table 6 | A parent |

**Still open from others:** a paused floating video while homework is done (D7). I suggest free, as `15-promise.md` does. And whether homework beside an unlisted page costs too often (G38): RG7 counts it for two weeks first.

**Settled elsewhere, used here:** two minutes, not three (`15-promise.md` finding 3). A silent film is in use, whatever G9 says (`3-promise.md` 3).

**Known faults and limits, not counted as findings:** NE3, NR3 and NR4 (games in blank tabs, saved files and typed pages never counted), NE9 (a claim kept alive by YouTube), `redteam/23.md` patches A and D. The older prototype also stopped counting when its own small panel was open, and let a muted video go free after two minutes (`vm-prototype-run.md` 4 and 17). Tests must keep both from coming back.

## 1. What is a touch?

A list. A touch counts for the whole laptop, wherever it lands.

| | This | A touch? | Status and source |
|---|---|---|---|
| **1.1** | Key, click, wheel, moving the pointer, finger on the screen | Yes | WRITTEN: *capture* 4 |
| **1.2** | A game controller | Yes. Chrome calls it "idle" (`tune/17b.md`), so the page must be asked. On a help page we never ask | WRITTEN: draft design, F13. Not said in design-v3. Untried on a Chromebook |
| **1.3** | Unlocking | Yes, it takes a key or a finger. Waking alone is not | DERIVED |
| **1.4** | A touch in an Android app, Files, Settings, our own page, the launcher or an empty desk | Yes. The laptop is in use. No fun page is thereby on show | DERIVED: design 3 |
| **1.5** | Something a page does by itself: scrolling, a pretend click, the next video starting | No | DERIVED |
| **1.6** | A friend typing in a shared document | No. It was not typed here | DERIVED |
| **1.7** | Our warnings, covers and restarts, a notification, the charger | No | DERIVED |
| **1.8** | Talking, reading, or writing on paper beside the laptop | No, we cannot know. After two minutes a still page is "not in use" | To accept: G9. Paper homework must never look like idleness |
| **1.9** | Something heavy on a key, or a gadget that moves the mouse | Yes. To accept: it shows in the pictures | MINE |

- **Exactly two minutes still counts.** PROPOSED: `3-promise.md` 3. Measured by the steady counter, not the clock. PROPOSED: `13-promise.md` 10.
- **Only "yes or no, in the last two minutes" is ever kept.** Not which key, how many, where or how fast. DECIDED for typed keys: design 12. The rest: `context/EVIDENCE.md`, "closer watching".
- After our own restart, ask Chrome again. It keeps the time of the last touch itself, so nothing is forgotten. DOCUMENTED [1]. Controllers are the exception.

## 2. What is sound?

25 combinations, 7 rows. "Hidden" is a background tab, a covered or minimised window. "The laptop's own volume" includes headphones.

| | The sound comes from | It is silenced by | Counts as sound? | Status and source |
|---|---|---|---|---|
| **2.1** | a page on show / hidden / on another desk | nothing / the laptop's own volume | **Yes.** Chrome still reports it at volume nought (GUESS) | WRITTEN: design 3 |
| **2.2** | a page on show | Chrome's "mute site" | Yes. Chrome still reports it. DOCUMENTED [2] | WRITTEN: *capture* 4, "muted or not" |
| **2.3** | hidden / on another desk | Chrome's "mute site" | **OPEN: finding 1.** I suggest no | design 8 says yes |
| **2.4** | on show / hidden / on another desk | the page's own mute button | Not sound. Chrome reports none. PROVEN. **So ask table 3.** Without it, one click makes films free | WRITTEN: `vm-platform-tests.md` 10 |
| **2.5** | on show / hidden / on another desk | us, because fun has shut | No. A covered page is not in use | DERIVED: design 8 |
| **2.6** | a help page | any | For "is the laptop in use?", the same as any page. **For fun, never,** and no warning names it | Fun WRITTEN: V79. First part MINE |
| **2.7** | Android, Files or anything outside Chrome | any | No. We cannot hear it | To accept: G3, G4 |

- Chrome's answer covers "the past couple of seconds" [2]. A quiet moment in a film must not stop the clock: table 3 carries it.
- **Row 2.6, first part.** Leaving help out would make the laptop's answer differ on a help page from every other closed page. A difference is a clue.
- Music by itself keeps the laptop in use in an empty room. WRITTEN: *capture* 4, "harmless". If it is fun, it costs. There is no rule for background music (`15-promise.md` 2).

## 3. What is "playing a video"?

24 combinations, 9 rows. "Hidden" here means the page makes no sound. If it does, table 2 has already said yes.

| | What | It is | Counts as playing? | Status and source |
|---|---|---|---|---|
| **3.1** | a video on show / a stream such as Cloudgame, or a call / a small floating box | moving | **Yes,** silent or not, full screen or not | WRITTEN: design 3, V78 |
| **3.2** | a video in a hidden page | moving | **OPEN: finding 1.** I suggest no | design 8 against A2.6 |
| **3.3** | a silent loop used as decoration | moving | No. Otherwise half the web never goes idle | PROPOSED: `redteam/2.md`. A child watching only that is free after two minutes: to accept |
| **3.4** | a video on show / hidden / a loop / a stream | paused or ended | No. It is now a still page | WRITTEN: *model*, U61 |
| **3.5** | a small floating box | paused or ended | No. It is a still thing on show: table 6 | PROPOSED: `redteam/23.md` D |
| **3.6** | a video on show / hidden / a floating box / a loop / a stream | the page cannot be asked | Not known. Use sound and touch. **Do not guess "playing"** | MINE |
| **3.7** | a game or drawing with no video in it | any | No. It counts by touch, controller or sound | DERIVED. A silent game that plays itself is free after two minutes: to accept |
| **3.8** | a film in Files or Android | any | We cannot see it | To accept: G3, V18 |
| **3.9** | anything on a help page | any | **Never asked** | DECIDED |

- A video inside a frame is a video. WRITTEN: *model*. One inside Docs, Slides or Drive plays, so the laptop is in use, but it is free: G37.
- **A paused video must stop the clock.** The film ended and the child left: with no touch for two minutes, it stops at once. WRITTEN: policy M4.

## 4. Is the laptop in use?

81 combinations, 5 rows. Each input is yes, no or cannot tell. **Start at the lock.**

| | Locked or asleep | Touched / sound / playing | Answer | Status and source | Combinations |
|---|---|---|---|---|---|
| **4.1** | yes | any | **No.** Music under a lock costs nothing and is not pictured | WRITTEN: design 3, policy E24 | 27 |
| **4.2** | no | at least one yes, the rest anything | **Yes** | WRITTEN: design 3 | 19 |
| **4.3** | no | all three no | **No** | WRITTEN: design 3 | 1 |
| **4.4** | no | none yes, at least one cannot tell | **Cannot tell** | MINE: finding 3 | 7 |
| **4.5** | cannot tell | any | **Cannot tell** | MINE: finding 3 | 27 |

**What each part does with the answer**

| | Yes | No | Cannot tell, but unlocked (4.4) | Cannot tell if locked (4.5) | Status |
|---|---|---|---|---|---|
| **The picture** | By `2-promise.md` | None | **Take it,** by the same rules for private pages | None: "if in doubt, no picture" | Yes, No: WRITTEN, design 3. Rest: MINE |
| **The gap's name**, if there is none | By `3-promise.md` 4 | "Not in use", if gaps keep separate names | As if in use. **Never "Not in use"** | "Did not work" | Never: WRITTEN, U5. Rest: MINE |
| **If all gaps have one name** | "No picture this minute" | The same | The same | The same | WRITTEN: design 3 |
| **The fun pot** | By table 6 | Nothing | One minute at most, then nothing until we know | The same | One at most: WRITTEN for U49. The rest DERIVED |
| **Homework minutes** | Noted, by table 7 | Not noted | Not noted | Not noted | MINE |
| **10 and 3 minute warnings** | If the pot is going down | Wait. Given when it starts again, never lost | Wait | Wait | Not while stopped: WRITTEN, child-ux 4. Never lost: NR9 |
| **Closing time, "Stop fun", blocked sites** | Work | **Work all the same** | Work | Work | DERIVED: design 8 |
| **Sending pictures, fetching orders** | Go on | Go on while awake | Go on | Go on | DERIVED: design 8 |
| **Telling a parent** | Nothing live | Nothing live | "Limits are in trouble" or "Pictures are not working", if it lasts | The same | Limits: WRITTEN, U49. Pictures: MINE |

- **An update asks a different question:** "has nobody touched it for *one* minute?" (`7-promise.md` 8). Keep it separate. By that rule somebody watching a film is "away", and a restart then does no harm.
- "Cannot tell" for ten minutes is a real fault. It must be found by counting *all* such minutes, never only those on some kinds of page.

## 5. Is the page on show?

12 combinations, 7 rows. Two witnesses: what the page says of itself, and what Chrome's list of windows shows.

| | The page says | By the window list, of its window | On show? | Status and source |
|---|---|---|---|---|
| **5.1** | hidden | any | **No** | WRITTEN: *model*. For covered windows: V1 must pass |
| **5.2** | it can be seen | some shows / the list failed | **Yes** | WRITTEN: *model*. List failed: DERIVED |
| **5.3** | it can be seen | nothing shows | Yes, it is floating above the rest, **but only after V1 passes.** Until then, no | PROPOSED: `redteam/23.md` A |
| **5.4** | it can be seen / cannot be asked | minimised | No | DERIVED |
| **5.5** | cannot be asked | some shows | Yes. Assume it shows | WRITTEN: *model* |
| **5.6** | cannot be asked | nothing shows | No | DERIVED |
| **5.7** | cannot be asked | the list failed | **Cannot tell** | DERIVED: U49, V80 |

- **Both halves of a split window are on show,** though only one is pictured. WRITTEN: *model*. So a minute can cost fun with only homework in its picture. The warning must name the other page, and a parent reads "half was not seen".
- Another desk is not on show. A second screen is. A sliver of under 1% is not. First: V1. Second: MINE. Third: `redteam/23.md` (a review's description of today's rule).
- **Which window was clicked last does not matter,** nor does Chrome saying that none was. The clock must not stop because a menu, the launcher or our own panel is open. DERIVED: `vm-prototype-run.md` 4.
- An Android app over a fun page hides it only if the page says it is hidden. GUESS, untried.
- A page under our cover is not a fun page on show. DERIVED.

## 6. Is this fun page being used?

Asked only of a page that asks. 72 combinations, 7 rows. If any page answers "costs", the minute costs once.

| | Laptop | This page is heard or playing | On show | Touched in two minutes | This page | Status and source |
|---|---|---|---|---|---|---|
| **6.1** | locked or asleep | any | any | any | Costs nothing | WRITTEN: policy M4 |
| **6.2** | open | yes, by tables 2 and 3 | any | any | **Costs** | WRITTEN: design 8 |
| **6.3** | open | no / cannot tell | no | any | Costs nothing. A paused game behind homework is free | WRITTEN: policy M2, E18 |
| **6.4** | open | no / cannot tell | yes | yes | **Costs,** even if the touches are in the homework beside it | WRITTEN: policy E16 |
| **6.5** | open | no / cannot tell | only as a paused floating box | yes | **OPEN: D7.** Today's plan: costs. I suggest free | U61 has both |
| **6.6** | open | no / cannot tell | yes / a paused box / cannot tell | no | Costs nothing, **even if homework or help is playing** | WRITTEN: design 3, U61. Last part: finding 2 |
| **6.7** | open | no / cannot tell | yes / a paused box, touch not known. Or not known if on show, touched or touch not known | cannot tell / yes | One minute at most, then nothing until we know | WRITTEN for one case: U49. The rest DERIVED |

- Row 6.7 is these four pairs of "on show" and "touched": yes and cannot tell, paused box and cannot tell, cannot tell and yes, cannot tell and cannot tell.
- **Walking away from a still game costs two minutes at most.** Shutting the lid, one at most (policy E23).
- The child must always be able to see why. If homework is in front: "A play page is still on. Shut it to stop the clock." WRITTEN: homework.mixed. It must win over "Homework is free. Your play clock has stopped", which would be false.

## 7. What is written down for the minute

32 combinations, 5 rows. Read down. The first that fits decides.

| | In use | A fun page costs | A page on the buttons' own minutes is on show | Listed homework is on show | Help, search, new tab or our own page is on show | Written down | Status and source |
|---|---|---|---|---|---|---|---|
| **7.1** | no | any | any | any | any | Nothing | WRITTEN: policy M4 |
| **7.2** | yes | yes | any | any | any | One fun minute. Not homework as well | WRITTEN: *model*, "which clock runs" |
| **7.3** | yes | no | yes | any | any | One of the buttons' minutes, **if the replaceable function says so** | WRITTEN: *model*. May change with `context/DESIGN.md` |
| **7.4** | yes | no | no | yes | any | One homework minute. **Free** | WRITTEN: policy M1 |
| **7.5** | yes | no | no | no | any | **Nothing at all,** and no "other" total | WRITTEN: policy M1 |

- Row 7.5 must be the same for help, search and an empty screen. A total that says "12 minutes: other" would point at a help visit.
- 7.1 with "a fun page costs" cannot happen. If it does, it is a fault, and nothing is charged.
- Seconds are added up, and pictures are taken at one moment. So a minute may show fun used and no picture, or the reverse, at the edge of a stretch. **Never mark that as odd.** DERIVED.
- Homework minutes are a record, not a mark. A low number is never "not enough". DERIVED: `context/EVIDENCE.md`, "silence is never evidence".

## 8. The laptop's own state

A list.

| | State | In use? | Status and source |
|---|---|---|---|
| **8.1** | Lock screen | No | WRITTEN: design 3 |
| **8.2** | Lid shut, asleep | No. The gap costs one minute at most, charged to the time before it | WRITTEN: policy M5 |
| **8.3** | Lid shut, a second screen in use, unlocked | By table 4, like any other | MINE: finding 4 |
| **8.4** | Screen dimmed, not locked | By table 4. A film keeps it in use | WRITTEN: *capture* 4 |
| **8.5** | Android, Files or Settings in front, touched | Yes. "Outside Chrome" at most, and no fun is charged unless a fun page is also heard or on show | DERIVED: design 3, `3-promise.md` 4 |
| **8.6** | Signed out, guest, or somebody else's account | We are not running there. Nothing is counted or pictured for this child. **Never claim "Not in use" for it as if we had looked** | DERIVED: `3-promise.md` I7 |
| **8.7** | A friend or someone else at this child's open laptop | In use, and it is this child's time. We know the account, not the person | To accept: G14 |

## 9. One evening, worked by hand

Pot of 60. Finding 1 does not matter here.

| Time | What happens | In use | Fun used | Row |
|---|---|---|---|---|
| 16:00 | A still game, being touched, 10 minutes | Yes | 10 | 6.4 |
| 16:10 | Walks off. The game stays on show, silent and still, 20 minutes | First 2 | 2 | 6.6 |
| 16:30 | A film with its sound off in the page, untouched after the first press, 20 minutes | Yes | 20 | 6.2 |
| 16:50 | Pauses it and leaves. Lid shut at 17:00 | First 2 | 2 | 3.4, 6.6 |
| 17:30 | Writes in a document. The paused game is in a hidden tab, 30 minutes | Yes | 0 | 6.3 |
| 18:00 | Writes, with a video playing beside it, 10 minutes | Yes | 10 | 6.2 |
| 18:10 | A lesson video in homework, untouched, a still game beside it, 10 minutes | Yes | **2**, or 10 if finding 2 is refused | 6.6 |
| 18:20 | Cloudgame with a controller, 5 minutes | Yes | 5 | 3.1 |
| 18:25 | A help page with a video, 5 minutes | Not said to anybody | 0 | 2.6, 3.9 |

**Total 51, leaving 9.** 59 if finding 2 is refused.

## Tests

Rows that already cover part of this: U3, U5, U8, U41, U49, U60, U61, V1, V2, V9, V18, V72, V73, V78 to V80, RB6, RG2, RG7, A2.2, A2.3, A2.6. **I found no row in `TEST-PLAN.md` for these.** All use a made-up child.

| | Do | Pass |
|---|---|---|
| **WU1** | Tables 4 and 6 in one loop, 153 cases, leaving out D7 | Each fits its row. Pictures and the fun clock are seen to call the *same* function for table 4 |
| **WU2** | A film muted by the page's own button, one touch, then 10 minutes alone. The same with Chrome's "mute site" | 10 pictures and 10 fun minutes, both times |
| **WU3** | A lesson video in homework, a still game beside it, untouched for 10 minutes. Then a help stand-in with a video in place of homework | 2 at most each time, if finding 2 is agreed. Nothing stored, sent or said names help |
| **WU4** | A silent moving video in a hidden fun tab, 10 minutes of typing in a document | 0, if finding 1 is agreed |
| **WU5** | Make Chrome's "idle" question fail for 12 minutes, unlocked, on an ordinary page. Then on a help stand-in | No "Not in use". One fun minute at most. The two runs differ only as an ordinary and a private page always do |
| **WU6** | Lock with music playing, 10 minutes | No pictures, nothing charged |
| **WU7** | A game on show, with our panel open, then the launcher, then a menu, two minutes each, touching | 6 charged |
| **WU8** | The evening in table 9 with a stand-in clock | 51, or the figure a parent's answers give |
| **WU9** | Real Chromebook: a controller only, in a silent game with no video, 5 minutes. A lid shut with a second screen. Headphones in, volume nought | 5 charged. In use by the lock, not the lid. Write down the third |
| **WU10** | Search everything stored and sent after an evening of typing | No count, time or kind of touch, and no "other" total |

**WU2, WU3 and WU7 matter most.** Two are faults an earlier build really had.

## Not worth building

- **Watching harder to know if somebody is there:** camera, microphone, key counts, "are you still there?" boxes. The most a child gains is a silent page after two minutes.
- **A list of music sites.** Wait until a parent asks.
- **Charging paper homework, reading or talking as anything.** We cannot see it.
- **Counting Android time from guesses.** A labelled gap is better than an invented number.
- **A "minutes idle" figure for parents.** It would only start arguments.

## Questions for a parent

1. **A silent video running in a tab nobody can see: free?** Suggested: yes. (Finding 1)
2. **A paused video in its little box while they do homework: free?** Suggested: yes. (D7)
3. **Will a parent tell the child that a film counts even if they walk away?** Suggested: yes, in the first talk. (Finding 5)

## How far to trust this

- **Strong:** rows 4.1 to 4.3 and 6.1 to 6.4. design-v3 and the study agree.
- **Fair:** tables 2, 3 and 5. The test machine showed that a muted video looks idle *and* silent, so asking the page is needed.
- **Weak:** every "cannot tell" and every row marked MINE.
- **Unproven on a real Chromebook:** all of it, above all covered windows, split screens, controllers and Android in front.

## Platform facts

1. Chrome's idle answer goes by input only, and is active, idle or locked: https://developer.chrome.com/docs/extensions/reference/api/idle (no date on the page, read 23 December 2026). DOCUMENTED. A playing film reads as idle: PROVEN, `vm-platform-tests.md` 10.
2. "Produced sound over the past couple of seconds", even if the tab is muted: https://developer.chrome.com/docs/extensions/reference/api/tabs (no date on the page, read 23 December 2026). DOCUMENTED. A video muted in the page reports none: PROVEN, `vm-platform-tests.md` 10.
3. The lock-on-lid policy and second screens: *capture*, source S8, read there on 22 December 2026. DOCUMENTED, not opened again.
