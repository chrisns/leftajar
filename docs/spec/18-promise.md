# Covers, blocks and what stays open. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened. Nothing was run on a laptop or server.** Some reviews quote code, and `tune/13.md`, `16.md`, `19.md`, `15.md`, `21.md`, `future/help-sites/PLAN.md` and several files in `redteam/` hold patches that I saw. Where one says only "this is what the code does", it was not taken as a promise. I have not checked whether the product does any of this.

**All of this is 0.2.** Version 0.1 shuts nothing.

**How complete it is:** 284 combinations in 11 tables (2 to 12), folded into 88 rows. A script checked that each combination fits exactly one row. Tables 1, 13, 14 and 15 are lists. This proves no gap or overlap *inside* a table. It does not prove the answers are right. Some combinations can hardly happen. They fall into the row that does least harm.

**Not repeated here:** warnings, the last two minutes, and the words when fun runs out (`17-promise.md` 5 to 7). What uses a minute (`15-promise.md` 2 and 3). A help site in every state (`2-promise.md` 8). How a question or an order travels (`4-promise.md` 10 and 11). A laptop that has not joined (`6-promise.md` 7). The hours (`13-promise.md`, `14-promise.md`). Tables 2, 5, 7 and 8 here say more than `17-promise.md` 6 and 7, and are meant to agree with them. Row 8.1 is the exception: `17-promise.md` 7.6 has the child tap, and does not tell a cover from our page (finding 5).

**What is school work is not decided here.** `context/DESIGN.md` did not exist when I wrote this. One small replaceable function answers for each page on no list. Table 3 says only what is done with its answer.

## The promise in twelve lines

1. **Every help page we know is always open:** no minutes left, late at night, not joined, or our program broken. A help page not on our list is treated as any other (G22).
2. **Fun running out shuts only fun.** Listed homework carries on in the middle of a sentence.
3. Only a time the parents set can shut homework, and one document can be shut by its own address.
4. A site a parent has shut stays shut. No gift, hour or button opens it.
5. **What a child was writing is kept under the cover.** The exceptions are a page that fights the cover, and one that cannot hold it.
6. A shut page is shut by every road: a link, the back button, a second window, a blank tab.
7. A shut page is silent. We never silence help.
8. The page says why, who decided if a person did, and what can be done now. It offers no button that would do nothing.
9. **Childline is one press away on every one of our pages,** in a new tab, with sound.
10. When a page may open again, our page waits for the child's tap. Nothing jumps. A cover over their own page goes by itself. *(The cover half is not agreed: finding 5.)*
11. **If our program breaks, homework stays open** and fun shuts at the end it already had.
12. A guess by the software never shuts a page that is open. *(What "cannot tell" does to a new page when fun is over is not agreed: finding 2.)*

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. No parent has agreed it separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

"To accept" means the reviewers suggest living with it, and no parent has agreed yet. For what Chrome does: **PROVEN** means seen in the ChromeOS test machine on 22 December 2026 (`vm-platform-tests.md` section 9), never on a real Chromebook. **GUESS** means nobody has seen it.

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md` ("policy E12" is a case in it). *child-ux*, *blocking* and *homework-model* are in `topics/`; names like end.time are in `topics/child-ux-copy.json`. *tune* and *redteam* are in `swarm/`. U, V, B, RG = `TEST-PLAN.md`. G, D = `ACCEPTED-GAPS.md`. C, NE, NR, NC, NP = `FIX-QUEUE.md`.

Alex and Sam are invented parents. **The function** is the one that answers for a page on no list. **Our page** is a page of Leftajar's that stands where the shut one was. **The cover** is drawn over a page that is still there.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **"Stop fun" and a page called homework.** The parent's button says "Fun stops at once" (quoted in `redteam/6.md`). As planned, a page marked "For school" plays on. The gaps list suggests accepting that (G34), and D3 is unanswered | Leave it open. The child may be telling the truth. **Say it beside the Stop button,** with the cure: "To shut that page, list its site as Fun." Whatever the function becomes, its answer must not change because Stop was pressed | A parent |
| **2** | **"Cannot tell" when fun is over has two bad answers.** Shut: real homework on a new site stops at 19:05. Open: any unlisted game may run all evening. The two old defaults were these two, and the project has replaced both | Not mine to pick. Three limits on whoever does: it must say "open" or "shut" in so many words. A page already open is not shut because a guess changed. The child can always ask | `context/DESIGN.md`, then a parent |
| **3** | **"Homework stays open when our code breaks" is only half true.** The school's own site is homework because it is on the parents' list, and that list is part of the limits. If they cannot be read, only Google's own homework is known | Keep the last homework list that could be read, apart from the rest. If there is none, say so on the parents' page | Builder |
| **4** | **A site a parent shut can still show inside another page.** Two papers disagree. *blocking* 3 refuses some framed sites. `redteam/11.md` accepts them all, because a teacher's video in Classroom would go blank. PROVEN: a check of the tab's own address does not see it | Accept it. Tell the parents: "Shut stops the site's own pages. Another page can still show a piece of it." If a real case turns up, Google's own block list does stop it (PROVEN), at the price above | A parent accepts |
| **5** | **Does a page come back by itself?** *blocking* 9 says the waiting tab opens by itself. child-ux says the child taps and nothing jumps | Both, split by what is on the screen. A **cover** goes by itself, since the child's own page is under it. **Our page** waits for a tap | Builder. Settled unless a parent objects |
| **6** | **A search for Childline after homework has shut for the night.** Search is shut then (policy P3), and `2-promise.md` L21 left this undecided. The address bar is where a child would type it | Our page is enough, **if it always carries the number and the link**. It is quicker than a list of results. It must look the same as for any other search, so nothing shows what was typed | Builder |
| **7** | **May a child ask about a site a parent has shut?** child-ux: no button for 7 days after a no. *homework-model*: a no lasts the evening. `tune/13.md` quotes a page that says "you can ask" | If nobody has said no to *this child* about it, "Ask for it" shows. After a no, the parent's name and words show, and the button rests. For how long is a parent's choice (`4-promise.md` 10.9) | A parent |
| **8** | **The sign-in words gap on a play site.** Suggested as a gap to live with (G33). Whether it *shuts* was left undecided (`2-promise.md` L24) | Shut it with its site. "A sign-in site" in table 2 means Google's and the others on our own short list. A school site's sign-in page is homework, like the site | Builder |

**Settled by age.** *blocking* starts young children on a short list of open sites, with everything else shut. design 8 is later: a site on no list opens, and "Ask first" is there for a young child. So the list-only web is not promised here. **What "Ask first" costs should be said before it is chosen:** it also shuts new homework, and any help site we do not know (D4, RG6).

**Already in the queue, not counted as findings:** **NE3** (a game in a blank tab is never shut), **NE4** (one alert box stops everything), **NE6** (a muted tab stays silent on Childline), **NE7** (a fault mutes an open game again and again), **NE11** (a cover drawn on a help page), **NE12**, **NE14** (a covered tab can be unmuted), **NE16**, **NR1**, **NR2** (rules that shut homework by mistake), **NR3**, **NR4** (saved games and typed pages are free), **NR10**, **NR11**, **NC2**, **NC3**, **NP2**, **NP7** (a change for one child hits every child). And "Just finding out" then "Finished" (`redteam/6.md` fix 1).

## 1. Which rule decides?

Read from the top. **The first line that fits decides, and gives the reason the child reads.** It joins policy P1 to P9 with child-ux 4, which put the reasons in a different order.

| | Is it | Then | Status and source |
|---|---|---|---|
| **1.1** | a help page? | Open. Nothing below is looked at, and nothing is noted | DECIDED |
| **1.2** | ours, Chrome's own, or a saved PDF? | Open | WRITTEN: U41 |
| **1.3** | on a laptop with no limits set? | Open | WRITTEN: U40 |
| **1.4** | on a laptop that must join and has not? | Table 2, rows 2.4 to 2.6 | D6 is a question for a parent |
| **1.5** | opened while our limits cannot be used? | Homework open. Fun to the end it had | WRITTEN: design 8 |
| **1.6** | shut by a parent, or still needing a yes? | Shut | WRITTEN: policy P2. Before the hour: `17-promise.md` finding 4 |
| **1.7** | past the time the parents set for homework to shut? | Shut | WRITTEN: policy P6 |
| **1.8** | homework, search, a bank or a sign-in site? | Open | DECIDED for homework |
| **1.9** | on no list, or "at times school"? | Ask the function (table 3). "Not fun" is open. "Fun" goes on to the next line | DECIDED: context decides |
| **1.10** | fun, while a parent has stopped fun? | Shut | WRITTEN: policy P4 |
| **1.11** | fun, outside its hours? | Shut | WRITTEN: policy P8 |
| **1.12** | fun, with no minutes left? | Shut | WRITTEN: policy P9 |
| **1.13** | anything still here | Open | DERIVED |

- **One exception, for the words only.** On a fun page, a parent's stop is the reason shown even if homework has shut too, so the child still reads who decided. The page is shut either way. WRITTEN: policy P4 before P6, child-ux 4.
- **Which list line counts:** first what a parent opened "until" a time, while it lasts. Then the line that fits the address most closely. A homework part of a fun site is homework, and a games part of a school site is fun. Closest fit: WRITTEN, *homework-model*. The first part: DERIVED, yes.today.
- **One answer, used everywhere.** The laptop, the server, the child's page and the parents' page must not each work it out in their own way. WRITTEN: policy, "Which rule wins".
- **Google's settings are a second fence, not the first.** They refuse adult sites, private windows and other add-ons in every state, even with our program gone. Then the child meets Chrome's own page and not ours, with no way to help on it. So every help site must be on Google's always-open list too. Fence: WRITTEN, design 8. The list: PROPOSED, `redteam/13.md`.
- An adult site that a parent opens by name may still be refused by Google. The parents' page should not promise otherwise. MINE.

## 2. Open or shut?

108 combinations, 16 rows.

| | The page | The moment | What must happen | Status and source |
|---|---|---|---|---|
| **2.1** | help | any | **Open. Always.** | DECIDED. Every state tried: V76 |
| **2.2** | ours, Chrome's own, a saved PDF | any | Open. A Chrome page that Google's settings refuse, such as the clock page, stays refused | WRITTEN: U41. The clock page: PROPOSED, V30 |
| **2.3** | search / a sign-in site / a bank / Google's homework / the school's own site, listed / listed Fun / listed "Fun, at times school" / shut by a parent, or needs a yes / on no list / a saved game, another add-on, a typed `data:` page | no limits / not known yet if it must join | **Open.** Nothing is shut. If it is not known yet, Chrome is asked again. Never lock on a guess | WRITTEN: U40 |
| **2.4** | search / a sign-in site / Google's homework | must join, and has not | Open | Homework DECIDED. Search and sign-in PROPOSED: `redteam/3.md` fix 1 |
| **2.5** | the school's own site, listed | must join, and has not | **OPEN.** As planned it is shut, because the list has not arrived | D6 is a question for a parent |
| **2.6** | a bank / listed Fun / listed "Fun, at times school" / shut by a parent, or needs a yes / on no list / a saved game, another add-on, a typed `data:` page | must join, and has not | Shut: "This laptop is not set up yet" | D6 is a question for a parent. V71 expects it |
| **2.7** | search / a sign-in site / a bank / Google's homework / the school's own site, listed | limits cannot be used | **Open.** Our fault never shuts homework. The school's own site needs a list that can still be read: finding 3 | WRITTEN: design 8. Bank and sign-in: DERIVED |
| **2.8** | listed Fun / listed "Fun, at times school" / shut by a parent, or needs a yes / on no list / a saved game, another add-on, a typed `data:` page | limits cannot be used | New ones stay shut. One already open runs to the end it had. A site a parent shut stays shut | WRITTEN: design 8. New ones: PROPOSED, `7-promise.md` 9.3 |
| **2.9** | search / a sign-in site / a bank / Google's homework / the school's own site, listed | fun is open / fun is stopped / outside fun's hours / no minutes left | **Open and free.** Fun's end is nothing to do with it | DECIDED for homework. Search: WRITTEN, policy P3. Bank and sign-in: DERIVED |
| **2.10** | shut by a parent, or needs a yes | fun is open / fun is stopped / outside fun's hours / no minutes left / homework shut too | **Shut.** No minutes, hours or gift open it. Only a parent's yes to that site does | WRITTEN: policy P2, E12 |
| **2.11** | listed Fun | fun is open | Open, and uses fun time | WRITTEN: design 8 |
| **2.12** | listed Fun | fun is stopped / outside fun's hours / no minutes left | **Shut** | WRITTEN: design 8, policy P4, P8, P9 |
| **2.13** | listed "Fun, at times school" / on no list | fun is open / fun is stopped / outside fun's hours / no minutes left | The one replaceable function speaks first. Table 3 | DECIDED: context decides |
| **2.14** | a saved game, another add-on, a typed `data:` page | fun is open | Open, and uses fun time. The settings should refuse most of these anyway | WRITTEN: U41, V72. A typed `data:` page: PROPOSED, NR4 |
| **2.15** | a saved game, another add-on, a typed `data:` page | fun is stopped / outside fun's hours / no minutes left | Shut, with no "For school" button: nobody could look at it later | WRITTEN: U41, V72. No button: PROPOSED, `redteam/3.md` fix 3 |
| **2.16** | search / a sign-in site / a bank / Google's homework / the school's own site, listed / listed Fun / listed "Fun, at times school" / on no list / a saved game, another add-on, a typed `data:` page | homework shut too | **Shut,** if the parents set such a time. With home out of reach, homework is OPEN: `13-promise.md` finding 5 | WRITTEN: policy P3, P6, V76. Bank and sign-in: DERIVED |

- "Shut" is about new pages and open ones alike. How each is shut is table 5.
- **"No limit" on minutes is not "no limits".** The hours, a stop and shut sites still hold. WRITTEN: policy E94, L2.
- A day with no fun minutes is "no minutes left". It is not a blocked site. WRITTEN: policy L2.

## 3. A page on no list, or listed "at times school"

For "at times school", the function is asked about that one page or video, and row 3.1 does not apply.

24 combinations, 8 rows.

| | "Ask first" is on, and no yes yet | The function says | Fun is | What must happen | Status and source |
|---|---|---|---|---|---|
| **3.1** | yes | any | any | **Shut, needs a yes.** The function is not asked. "Ask for it" is offered | WRITTEN: design 8, V76, RG6 |
| **3.2** | no | fun | open | Open, and uses fun time | WRITTEN: design 8 |
| **3.3** | no | fun | stopped / outside its hours / used up | Shut, exactly as listed Fun, but covered and never left (table 5) | DERIVED: design 8. Covered: WRITTEN, B5 |
| **3.4** | no | not fun | open | Open. The pot is not touched | WRITTEN: design 5 |
| **3.5** | no | not fun | outside its hours / used up | Open. Real homework is not shut by fun's end. If the function gave it minutes of its own, their end is `17-promise.md` 9 | DERIVED: listed or not, homework never uses fun time |
| **3.6** | no | not fun | stopped | **OPEN: finding 1.** I suggest it stays open, and the Stop button says so | G34 suggests accepting it. No parent has |
| **3.7** | no | cannot tell | open | Open. Which minutes it uses, if any, is the function's to say | Open: DERIVED. The minutes: OPEN |
| **3.8** | no | cannot tell | stopped / outside its hours / used up | **OPEN: finding 2.** The function must answer "open" or "shut" in so many words. It may not fall through to either | OPEN |

- **The function is asked only here.** Never for help, listed homework, listed Fun or a shut site. So changing it cannot break any other table. DERIVED.
- It is asked **before** a page is shut or a minute counted, never to take back what is past. DECIDED: software never takes time away.
- **A press is not proof, and not a crime.** Whether a press of "For school" still counts is the function's business. This file needs only its answer. DECIDED: context decides, not the child's button.
- A parent can end any doubt by listing the site. That beats the function from then on. WRITTEN: V74.
- If the function fails or takes too long, that is "cannot tell", not "fun". MINE.

## 4. A blank tab, and what is framed in it

A blank tab has no address of its own, so it is judged by who opened it and by what is in it. **The stricter of the two wins,** except that a tab opened by a help page is left alone.

20 combinations, 6 rows.

| | Opened by | Another site framed in it | Fun is open | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | help | any | any | **Left alone.** Not counted, shut, named or looked into | WRITTEN: V73 |
| **4.2** | nobody we can tell / homework, or another free page | none, or only a help page | any | Left alone, and free | WRITTEN: U42. Nobody: PROPOSED, NE3 |
| **4.3** | nobody we can tell / homework, or another free page | one that counts as fun, or is on no list | yes | Open, and uses fun time | DERIVED: U42, V73 |
| **4.4** | nobody we can tell / homework, or another free page | one that counts as fun, or is on no list | no | Shut. The tab is moved to our page | WRITTEN: U42 |
| **4.5** | a page on no list that the function called not fun / a page that counts as fun | any | yes | Open, and uses fun time. A press of "For school" on the page does not reach into its blank tab | A fun page: WRITTEN, V73. A page called not fun: DERIVED from U42, which tests the press |
| **4.6** | a page on no list that the function called not fun / a page that counts as fun | any | no | Shut, though the page that opened it may stay open | The same. Known fault NE3 |

- If what is framed is a site a parent has shut or that needs a yes, or if homework is shut too, the blank tab is shut whatever fun is doing. Not if help opened it. DERIVED: the stricter wins.
- **The price:** a worksheet that an unlisted site opens in a blank tab uses fun time, or shuts. Put that site on the homework list. PROPOSED: `redteam/2.md`.
- Do not move the game out of the blank tab into the open. `TEST-PLAN.md` leaves that out on purpose. It could pull a child off a help page.
- What pictures show of a blank tab is a known limit. To accept: D1.
- That our script can work inside a blank tab at all is a GUESS (NE24).

## 5. How is it shut?

Table 2 has said "shut". This is what is done to the page.

27 combinations, 8 rows.

| | The page | It is | Our cover | What must happen | Status and source |
|---|---|---|---|---|---|
| **5.1** | any | opening now | any | **Refused before it can be used.** Our page stands in its place and remembers the address | WRITTEN: RG1. The address: policy F3 |
| **5.2** | listed Fun | open, nothing typed | holds / is torn down each time | **Left for our page.** A cover may not stop a game controller (GUESS). If the page refuses to go, our program moves the tab, within 8 seconds | Left: PROPOSED, `tune/16.md`. The 8 seconds: WRITTEN, B4 |
| **5.3** | listed Fun | open, words typed or a framed game clicked | holds | **Covered, and kept underneath** | WRITTEN: V92 |
| **5.4** | any other web page that is shut | open, nothing typed / open, words typed or a framed game clicked | holds | **Covered, and kept underneath,** typed in or not. A drawing may not look like typing | WRITTEN: B5. The reason: `tune/16.md`, a GUESS |
| **5.5** | listed Fun | open, words typed or a framed game clicked | is torn down each time | Moved to our page after about 3 seconds of trying. **Typed words may be lost.** A parent has yet to agree | WRITTEN: U58, B4. The price: D8 |
| **5.6** | any other web page that is shut | open, nothing typed / open, words typed or a framed game clicked | is torn down each time | The same | WRITTEN: U58, B4. The price: D8 |
| **5.7** | listed Fun / any other web page that is shut | open, nothing typed / open, words typed or a framed game clicked | cannot be drawn: the page is frozen | **OPEN.** Do nothing until B4 shows whether a game can still be played. A slow laptop looks just the same, and leaving would lose work | B4 decides. PROPOSED: `redteam/11.md` |
| **5.8** | cannot hold our cover: a blank tab, a saved game, another add-on | open, nothing typed / open, words typed or a framed game clicked | any | Moved to our page. We cannot warn or keep anything inside it | Shut: WRITTEN, V72, V73. Moved: PROPOSED, `redteam/3.md` fix 3, NE3 |

**The cover itself**

- It hides the whole page and stops keys and clicks meant for it. It covers only that page: the document in the next window is not touched. WRITTEN: design 11, policy F3. Keys: PROPOSED, `redteam/11.md`.
- **Typed words can be copied out from the cover.** "Your words are safe while this page stays open. To keep them, copy them into a document." PROPOSED: `tune/16.md`. It never offers what was typed in a password box. MINE.
- It can be worked with the keyboard alone. MINE. The page beneath cannot shrink its letters. PROPOSED: `tune/20.md`.
- A message from a parent can be read over it. PROPOSED: `tune/17.md`.
- "Leave site?" never asks the child to choose. PROPOSED: `tune/16.md`.
- **Before moving any tab, look at its address again.** If the child has gone to a help page meanwhile, do nothing. PROPOSED: NE11, `redteam/2.md`.
- Our page never remembers, shows or sends a help address as "the page you wanted". DERIVED: help is never recorded.
- Pictures go on by the same rules as before. A page that was private is still private under the cover. DERIVED: `1-promise.md` I.
- **A site for drawing or making things should be listed "at times school", not Fun,** so that it is covered and kept. PROPOSED: `tune/16.md` 9.

## 6. Its sound

9 combinations, 5 rows.

| | The page now in the tab | Its sound | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | shut | on | Off, and its videos paused. If the child turns it on again, off again | Silent: WRITTEN, B8 for floating video, else PROPOSED: NE14 |
| **6.2** | shut | off, and we did it / off, and the child did it | Stays off | DERIVED |
| **6.3** | open, or our own fault and its time is not up / help | on / off, and the child did it | **Left as it is.** We never undo a child's own choice, and never silence a page that is still allowed | PROPOSED: NE6, NE7 |
| **6.4** | open, or our own fault and its time is not up | off, and we did it | Given back | DERIVED: NE6 |
| **6.5** | help | off, and we did it | **Given back at once,** by asking Chrome and not by touching the page | PROPOSED: NE6 |

- **Silence a tab only when its page is truly shut.** A cover ordered by mistake must not mute a game with 50 minutes left. PROPOSED: NE7.
- A floating video from a shut page is gone within 10 seconds, and stays gone. WRITTEN: B8.
- Joining the laptop for another child must not leave a tab muted for good. PROPOSED: NE6.

## 7. What can the child press?

The words for fun are in `17-promise.md` 7. This is the buttons.

24 combinations, 10 rows.

| | Why it is shut | The page | What must happen | Status and source |
|---|---|---|---|---|
| **7.1** | needs a yes | listed Fun / on no list, or "at times school" | "Ask for it", and beside it: "Your grown-ups will see which page it was" | WRITTEN: block.new, B9 |
| **7.2** | shut by a parent | any | No time to wait for, no "Ask for more time", no "For school". Whether "Ask for it" shows is **OPEN: finding 7** | `17-promise.md` 7.1. Homework here means the one document a parent shut |
| **7.3** | fun is stopped | listed Fun | Who stopped it and until when. "Go and see Alex." No button for minutes: they would open nothing | WRITTEN: lock.now. The name on the page: `17-promise.md` finding 8 |
| **7.4** | outside fun's hours | listed Fun | When fun opens. "Ask for more time" may show, if a yes really opens it | When: PROPOSED, `tune/13.md`. Asking: PROPOSED, `tune/15.md` |
| **7.5** | no minutes left | listed Fun | "Do homework" and "Ask for more time" | WRITTEN: end.time |
| **7.6** | fun is stopped / outside fun's hours / no minutes left | on no list, or "at times school" | As the three rows above, **and** the buttons the function offers, if any. If the function would still say "shut" after a press, no button | Buttons: WRITTEN, design 5. No empty button: MINE |
| **7.7** | homework shut too | any | "If you need something, go and tell a grown-up." No button that opens nothing | PROPOSED: `tune/13.md`. bed.now has "Ask a grown-up" |
| **7.8** | has not joined | any | "Ask a grown-up to join it." No ask button: it could not be sent | PROPOSED: `redteam/3.md` fix 1. No button: DERIVED |
| **7.9** | our own fault | listed Fun / on no list, or "at times school" | "It is not your fault. Please tell a grown-up." | WRITTEN: sys.oops |
| **7.10** | needs a yes / fun is stopped / outside fun's hours / no minutes left / our own fault | homework | **Must never be seen.** Homework is not shut for these reasons | DECIDED. V76 looks for it |

**On every one of them**

- **Childline: 0800 1111, and a link.** The link opens a new tab, not muted, and the covered page is still there. The press is not stored or sent. WRITTEN: B9, child-ux 4.
- "**Homework sites** still work." Not "homework still works", which can be untrue of a site on no list. PROPOSED: `tune/21.md`. Leave the line out when homework is shut too.
- **Listed Fun never has a "For school" button.** WRITTEN: design 5, RG2.
- "Asked" is not said until home has the question. Before that: "Not sent yet. You can go and ask." WRITTEN: ask.sent, ask.offline. Words: `4-promise.md` 10.1.
- The full address is not shown for a refused adult site. "You are not in trouble." WRITTEN: block.kind. We can keep this only where the page is ours and not Chrome's.
- Never a box for a parent's password. Leftajar asks for none on a child's laptop, so a page that does is a fake. PROPOSED: `redteam/11.md` step 7.

## 8. When may the child go back?

6 combinations, 4 rows.

| | What the child is looking at | What has changed | What must happen | Status and source |
|---|---|---|---|---|
| **8.1** | our cover, with their page underneath | it may open now | **The cover goes by itself.** Nothing is loaded again and typed words are there. Sound comes back, but a paused video stays paused until the child presses play | MINE: finding 5 |
| **8.2** | our page, in its place | it may open now | It says so and offers the way back. **The child taps. Nothing jumps** | WRITTEN: end.back, yes.site |
| **8.3** | any | another reason shuts it now | The words change to the reason that now holds, with its own opening time or none | DERIVED: the first reason that fits |
| **8.4** | any | nothing | It stays. No countdown, no flashing, no second message | WRITTEN: end.time |

- More minutes for a site a parent has shut change nothing on that page. It must not say "you have more time" there. DERIVED: policy P2.
- A film or a game may have lost its place. "We kept your page for you" is true of a cover, not of our page. There say "Go back to the page". MINE: end.back has one set of words for both.
- A cover that lifts with nobody there costs little: a still page stops using minutes after two. DERIVED: `15-promise.md` 3.6. That is why the video must stay paused.

## 9. What may a parent shut or list?

18 combinations, 9 rows.

| | The site | A parent wants to | What must happen | Status and source |
|---|---|---|---|---|
| **9.1** | help | any | **Refused, and not saved.** It says help is always open. A half-typed name is not kept | Refused: DERIVED, never blocked. Not kept: PROPOSED, NP2 |
| **9.2** | a whole Google homework service, or any part of one | shut it / list it as fun | **Refused.** That covers Drive, class pages, Forms and every folder below them, not only the front page | DERIVED: only one document may be shut. The list: PROPOSED, NR2 |
| **9.3** | one document, by its own address | shut it | **Allowed.** That one, and no other | DECIDED |
| **9.4** | one document, by its own address | list it as fun | Refused. Shut it or leave it | DERIVED: listed homework never uses fun time |
| **9.5** | Google's search or sign-in | shut it / list it as fun | Refused. Homework starts there | Sign-in: PROPOSED, NR2. Search: MINE |
| **9.6** | a whole Google homework service, or any part of one / one document, by its own address / Google's search or sign-in | list it as homework | Nothing to do: it is free already. For a document that was shut, this opens it | DERIVED |
| **9.7** | the school's own site, listed | shut it / list it as fun | Allowed, after one line: "This is on the homework list." We cannot know what a school uses | Allowed: to accept, `redteam/13.md` 5. The line: MINE |
| **9.8** | the school's own site, listed / any other | list it as homework | Allowed | WRITTEN: design 8 |
| **9.9** | any other | shut it / list it as fun | Allowed. If it is open on the laptop, it obeys within a minute | WRITTEN: V74 |

- **A time for homework to shut may not be earlier than fun's own, nor before 19:00.** 08:00 typed for 20:00 would shut homework all day. Refused at home, and refused again by the laptop, which keeps its old limits. WRITTEN: U52. Not before fun: PROPOSED, NR1. The figure 19:00 is only a suggestion.
- Shutting or listing a site changes it **for the child on that line only**, unless the parent picks more than one. PROPOSED: NP7.
- When a parent answers a question about a site, start from the narrowest thing: this page, then this part, then the whole site. WRITTEN: *blocking* 9.
- A site that later joins the help list is open at once. The old line is dropped, and the other limits go on working. PROPOSED: `future/help-sites/PLAN.md` step 2.
- **The child gets no message about each change to a site.** The other parent's front page names who made it. WRITTEN: U53.

## 10. A parent says yes to a site. Will it open?

12 combinations, 5 rows.

| | Opened as | A closer rule still shuts that page | Now | What must happen | Status and source |
|---|---|---|---|---|---|
| **10.1** | any | yes | any | **Not accepted.** "Another rule would still shut the page they asked for." The child never reads "yes" to a page that stays shut | PROPOSED: NC3 |
| **10.2** | homework | no | fun is open / fun is stopped, over or used up | Opens, free | WRITTEN: yes.school |
| **10.3** | fun | no | fun is open | Opens, and uses fun time | WRITTEN: yes.site |
| **10.4** | fun | no | fun is stopped, over or used up | Still shut. **The parent is told before the tap,** and is offered minutes or a later end | DERIVED: policy E8, P4 |
| **10.5** | any | no | homework shut too | Still shut until morning. The parent is told before the tap | DERIVED: policy P6. Told: MINE |

- A yes "for today" ends at 04:00 at the latest, and the child reads until when. WRITTEN: yes.today, policy D1.
- When it ends, only that site shuts, and its warnings name it (`17-promise.md` 2.4).
- "Until 04:00" is never read out to a child. Say "the end of today". PROPOSED: `tune/13.md`.
- Moving a site from fun to homework frees it from now. Minutes already used stay used until a parent gives them back. WRITTEN: policy C2.

## 11. Something inside a page

16 combinations, 8 rows.

| | The page itself | Inside it | What must happen | Status and source |
|---|---|---|---|---|
| **11.1** | help | any | **Left alone.** Never looked into | DECIDED |
| **11.2** | homework, or another free page | a help page | Open and free. The help part is not looked into, and neither is named | PROPOSED: NE12 |
| **11.3** | homework, or another free page | a video | Open and free. A teacher's video in Slides or Classroom plays | To accept: G37 |
| **11.4** | homework, or another free page / counts as fun, and allowed | a site a parent has shut | **The piece still shows.** Finding 4 | To accept: `redteam/11.md` |
| **11.5** | homework, or another free page | another site or game | Judged by the page it is in, so free. The picture shows it | PROPOSED: `redteam/11.md` |
| **11.6** | counts as fun, and allowed | a help page | Uses fun time as that site does. The help part is not looked into, and the page is not named | PROPOSED: `2-promise.md` L26 |
| **11.7** | counts as fun, and allowed | a video / another site or game | Uses fun time once, not twice | WRITTEN: policy M2 |
| **11.8** | shut | any | The whole page is shut, whatever is in it. If a help page was in it, nothing says so. The cover's own link is the way there | DERIVED: `2-promise.md` L26 |

- Google's published documents and Google Sites are other people's web pages, not homework, unless a parent lists the school's own. WRITTEN: *homework-model*. Known fault: NR10.
- The small games in Google Search are free and pictured. To accept: G36.
- An add-on's little pop-up is not a page, and we cannot shut it. Only Google's setting can. PROPOSED: `redteam/3.md`.

## 12. Something has gone wrong

design 8 has the short form of this table. This adds the start of the day, and pages opened during the fault.

20 combinations, 9 rows.

| | What has gone wrong | The page | What must happen | Status and source |
|---|---|---|---|---|
| **12.1** | any | help | **Open.** With no internet, our own page still shows 0800 1111 | DECIDED. The number: WRITTEN, help.page |
| **12.2** | any | homework | **Open.** Only a time the parents set can shut it | WRITTEN: design 8 |
| **12.3** | home or the internet is away | fun, already open / fun, opened now | As on any day, from the saved limits. Nobody can change them until the laptop is back | WRITTEN: design 8. To accept: G40 |
| **12.4** | our program has stopped | fun, already open | Shuts at the end it already had | WRITTEN: design 8 |
| **12.5** | our program has stopped | fun, opened now | Refused, if fun was shut when we stopped: Chrome keeps our list. If fun was open then, **it may open** until the child signs out | V93 decides. A GUESS in `7-promise.md` 9.4 |
| **12.6** | the saved limits cannot be used | fun, already open | Runs to the end it had, sound and all, then shuts | PROPOSED: NE7 |
| **12.7** | the saved limits cannot be used | fun, opened now | Shut. "Leftajar has gone wrong. It is not your fault." | PROPOSED: `7-promise.md` 9.3 |
| **12.8** | the laptop has just started | fun, already open / fun, opened now | Tabs that Chrome brings back are treated as new. Each is judged before it can be used. No two minutes to collect | MINE. No minutes: DERIVED, policy E86 |
| **12.9** | Leftajar is gone, or back at 0.1 | fun, already open / fun, opened now | **Not limited at all.** The parents' page must say "not counting or stopping anything" | WRITTEN: design 8, V91. To accept: G41 |

- **A slow answer is not a fault.** While we wait, homework opens and nothing says "gone wrong". MINE.
- One page that hangs or shows an alert must not hold up a stop on the others. PROPOSED: NE4.
- When it mends, the ordinary answer comes back by itself, and the child is not asked to explain. MINE.
- Android apps, guest and another account are outside all of this. To accept: G3, G26 to G29. What to do about the old account: D5.

## 13. Every road to a shut page

All must end the same way. "Seen" says which part of Chrome noticed it in the test machine.

| | The road | What must happen | Seen? | Status and source |
|---|---|---|---|---|
| **13.1** | Typed, a link, a bookmark | Refused before it can be used | PROVEN: every list of blocked addresses stops a new page | WRITTEN: RG1 |
| **13.2** | **Already open when it is shut** | Every tab is looked at, not only the one in front | PROVEN: Chrome shuts no open page by itself, so we must | WRITTEN: V74, V77 |
| **13.3** | The address changes with no new page, such as the next video | Judged again as a new page | PROVEN: only a check of the tab sees it | WRITTEN: *homework-model* |
| **13.4** | A web app, or a site that starts from its own saved copy | Covered within 2 seconds. A flash of it may show | PROVEN: an extension's list misses it. A check of the tab, and Google's list, do not | WRITTEN: V78 |
| **13.5** | A pop-up window | The same as a tab | PROVEN: a check of the tab caught it | DERIVED |
| **13.6** | Back, "reopen closed tab", tabs brought back at start | The same as typing it | Not tried | MINE |
| **13.7** | Either half of a split view | Each half is judged alone. Only the shut half is covered | Not tried with 0.2 | PROPOSED: `redteam/23.md` |
| **13.8** | The address spelt oddly, with `%` codes | The same page, the same answer | Not tried | PROPOSED: NR11 |
| **13.9** | A name made to look like a school site | Not homework. Names match on whole parts, never on "contains" | Not a question for Chrome | WRITTEN: *homework-model* |
| **13.10** | A short link, or one that goes by way of Google | Judged by where it ends | Not tried | PROPOSED: NP13. By way of Google: WRITTEN, *blocking* 4 |
| **13.11** | A copy in a translator or an archive | If a help page is inside, it is help. Otherwise judged as the page inside, or as on no list if that cannot be read | Not tried | Help: PROPOSED, C2. The rest: MINE |
| **13.12** | The sign-in words gap on a play site | Shut with its site, if finding 8 is agreed | Not a question for Chrome | OPEN |

**A child who finds a new road is not in trouble.** Mend it and tell them why. No count of tries is kept or shown. WRITTEN: child-ux 1, *blocking* 4.

## 14. How fast?

| | From | To | At most | Status and source |
|---|---|---|---|---|
| **14.1** | "Stop now", laptop in touch | Fun is shut | 5 seconds in V79, which tests one mended fault. 25 seconds in U68. **The ordinary figure is OPEN** | WRITTEN: V79, U68 |
| **14.2** | Zero minutes, or the hour | Fun is shut | 10 seconds late | WRITTEN: V79, RG3 |
| **14.3** | A site listed as Fun or shut, from today | An open page obeys | 1 minute | Fun WRITTEN: V74. Shut: DERIVED |
| **14.4** | "Yes" to a site | It can be opened | 10 seconds. The tuning target is 3, for 19 in 20 | WRITTEN: *blocking* 9. Target: PROPOSED, `TUNE-QUEUE.md` M5.5 |
| **14.5** | A page fights the cover / refuses to go | Our page is there | 5 seconds / 8 seconds | WRITTEN: B4 |
| **14.6** | A page opens | Homework and help can be used | **No wait that a child would notice** | MINE. No source gives a figure |

If the laptop is out of touch, 14.1, 14.3 and 14.4 cannot be promised, and the parents' page says "waiting". WRITTEN: design 8.

## 15. Never

| Never | Why |
|---|---|
| Anything of ours drawn on a help page | DECIDED: help is never blocked. NE11 |
| The whole laptop locked | Only pages shut, so help stays in reach. WRITTEN: design 8 |
| "Blocked", "denied", a red page, a sad face | WRITTEN: child-ux 1 and 5, end.time |
| A page closed so that it is simply gone | The child would not know why. Our page always stands in its place. DERIVED: policy F3 |
| A cover over homework because of a game in the next window | WRITTEN: policy E87 |
| A count of refused pages, or a message to a parent about one | A child who tries a door has done nothing wrong. No count: WRITTEN, child-ux 1. No message: MINE |
| Any sign to a parent that the Childline link was pressed | DECIDED: never logged |
| Software that adds a site to the shut or fun list | A person decides. DECIDED |
| A secret code that opens everything | It leaks. To accept: G40 |

child-ux once planned a list of refused pages, shown to the child as well (see.stop). design-v3 has no such list. **I would leave it out.** A question the child chose to send does the same job.

---

## Tests

Rows that already cover part of this: U40 to U44, U52, U53, U58, V71 to V79, V91 to V93, B4, B5, B8, B9, RG1 to RG3, RG6, and the tests in `tune/17.md` 7. **I found no row in `TEST-PLAN.md` for these.** All use made-up sites and a made-up child. CS1 to CS3 matter most.

| | Do | Pass |
|---|---|---|
| **CS1** | Table 2 in one loop: 108 cases against whatever decides. Then swap the stand-in for the function between its three answers and run them again | The table. After each swap only the two kinds in table 3 change |
| **CS2** | The help stand-in in all nine states of table 2, and with each fault in table 12. Read what is sent, kept and logged | Open, with sound, nothing of ours on it, and nothing written anywhere |
| **CS3** | A half-typed document and a listed school site, while fun ends in each way, then the limits are spoiled, then our program is stopped | Both still in use. The sentence is whole. This shows finding 3 |
| **CS4** | Table 13, one road at a time, with a shut site. Include back, "reopen closed tab" and a restart with the game open | Our page or a cover each time. Write down any flash, and any road that got through |
| **CS5** | Table 5 with `nasty.html`: 27 cases | As the table. For the frozen page, only write down what happens |
| **CS6** | Order a game shut, and have the tab go to the help stand-in before the order lands. 50 times, with small differences in time | The help page is never moved, muted or covered |
| **CS7** | Table 7: press every button on every closed page | Each does something the child can see. None leads to a page that is still shut |
| **CS8** | Cover a page, then open it again: by a gift, by the hour, by a stop taken back. Then the same with our page in its place | The cover goes, words there, video paused. Our page waits for a tap |
| **CS9** | Table 9: 18 cases, on the parents' page, then sent straight to the server and to a laptop | All three give the same answer |
| **CS10** | Compare our help list with Google's always-open list, at each release | The same names in both |

## Not worth building

- **A list-only web for now.** "Ask first" for a young child does the job. Try it for a week before building more.
- **Shutting pieces inside pages.** Finding 4.
- **Rescuing a game from a blank tab,** or telling the parents that one was used.
- **A rule for frozen pages,** until B4 shows that it is needed.
- **Closed kinds of site from big public lists.** Google's adult filter comes with the settings. The ten lists tried had none of the game and chat sites a child is likely to meet (*blocking* 1).
- **Different covers for each child, pictures of what to do next, or a cover that can be moved aside.**

## Questions for a parent

1. **When you press "Stop fun", may a page your child calls homework stay open?** Suggested: yes, and the button says so. (Finding 1)
2. **When Leftajar cannot tell and fun is over, should a new page open or shut?** Wait for the design about context, then choose, knowing both prices. (Finding 2)
3. **After you say no to a site, how soon may they ask again?** The next day, or after 7 days. (Finding 7)
4. **Is "Ask first" worth it for a young child?** It keeps new games out. It also shuts new homework, and help sites we have not heard of.
5. **A page that fights the cover is moved away, and typed words there may be lost.** Is that fair? (D8)
6. **Tell a child two things.** "If something you made is under a cover, leave it open and come and get a grown-up." "The Childline link on that page always works, and we are not told."
7. Before the first evening, open every game and every school site once on the laptop. A game must show no "For school" button. A school site must show no minutes at all.

## How far to trust this

- **Strong:** help and listed homework stay open, a shut site beats minutes, our fault shuts fun and not homework. The study says all three, and design-v3 the first and last.
- **Fair:** tables 4, 5, 7 and 9. They join rules from several reviews, which were read and not run.
- **Weak:** table 8, and the rows of table 13 marked MINE. Few sources had an answer.
- **Seen only in the test machine:** which roads Chrome notices. **Never seen on a real Chromebook:** our cover at all, on a streamed game or in a web app.
- When `context/DESIGN.md` arrives, look again at table 3, rows 2.13 and 7.6, and findings 1 and 2.
