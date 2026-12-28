# The homework list and the claims. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the studies in `topics/` and the reviews. **No product code was opened. Nothing was run on a laptop or server.** Some reviews (`redteam/6.md`, `tune/19.md`, `FIX-QUEUE.md`) quote code and patches that I saw. None of it was taken as a promise. I have not checked whether the product does any of this.

**All of this is 0.2.** Version 0.1 has no list and no buttons.

**How complete it is:** 123 combinations in 9 tables (1 and 3 to 10), folded into 64 rows. A script checked that each combination fits exactly one row. Table 2 is a list. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** what shuts and how (`18-promise.md`). The fun pot and giving minutes (`15-promise.md`). Warnings (`17-promise.md`). The hours (`13-promise.md`, `14-promise.md`). What the child reads about guesses and answers (`9-promise.md` 11). Help sites (`2-promise.md`).

**What is school work is not decided here.** `context/DESIGN.md` did not exist when I wrote this. One small replaceable function answers for each page on no list, or listed "at times school". These tables are meant to hold whatever it says.

## The promise in twelve lines

1. **Listed homework never uses fun time,** however long and however late.
2. Google's homework services are homework from the first day. Only one document at a time can be shut.
3. A family's own school sites are homework once a parent has typed them in.
4. Only a parent writes the list. Software may suggest. A child may ask.
5. A line reaches no further than it says: that site, that path, that one video.
6. Calling an address "school", or naming a page "homework", does nothing.
7. A child can say what a page on no list is for. Curiosity gets an equal button. *(Not settled: finding 1.)*
8. **A press is the child's word, not a pass and not proof.** Context decides.
9. A press never marks listed homework, listed fun or a help page.
10. A parent's answer has their name on it. No answer takes a minute away, and the software gives none.
11. **If nobody looks, the child's word stands** and nothing tightens.
12. A claim is not lost because home was off, and one bad one does not stop the rest.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study says it. No parent has agreed it separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

*design n* = `design-v3.md` section n. *policy* = `topics/time-policy.md`. *blocking*, *homework-model* and `screens-*.md` are in `topics/`; why.yes and the like are in the child's words there. `redteam/` and `tune/` are in `swarm/`. U, V, RG = `TEST-PLAN.md`. G, D = `ACCEPTED-GAPS.md`. NE, NC, NF, NP, NR = `FIX-QUEUE.md`. **The function** and **our page** are as in `18-promise.md`.

No platform claim is made afresh here.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **The buttons are designed three ways.** design 5: "For school" and "Just finding out", with 30 shared minutes a day. `screens-child.md` 8: "What is this for?" with "Just for me" and "I do not know", started by the child. *homework-model*: one button, 20 minutes. The later decision "context is king" says the button settles nothing, and nobody has said whether the 30 minutes survive it | design 5's two buttons. Let the 30 minutes be part of the function, not a fixed promise on any screen | A parent, `context/DESIGN.md` |
| **2** | **A press that "reaches back 5 minutes"** (`screens-homework.md` 3) could move minutes already charged, with no parent. design 5 says only a named parent moves minutes | The words reach back, so the strip starts 5 minutes early. **No minute moves** until a parent says so | A parent |
| **3** | **Does "Yes, school" alone give charged minutes back?** design 5 lists it beside "Give minutes back" as if not. `screens-homework.md` 6 says it does. A child told it does not use up play time (why.yes) will expect them | Yes, and say the number on the button | A parent |
| **4** | **"Add to the homework list" can free far too much.** One tap on a video or a shared site maker could list the whole host, for ever | The sheet starts at this one page. A whole site needs a second choice. Never offer "Always school" for YouTube or other mixed sites (`screens-homework.md` 4) | Builder |
| **5** | **A child's own words could name a help service** ("for Childline"), and "What is it for?" keeps them and shows parents. The rules I read cover searches and pages, not typed words | Keep the claim, drop the words, say nothing different on screen. Better still, **do not collect words in the first version** | A parent |
| **6** | **A family's school sites are on no list until somebody types them.** Until then real homework there is the function's guess, and can be charged or shut when fun is over | Put "Which sites does school set?" on the first limits sheet. Switch nothing on from the catalogue unasked | A parent, before limits |

**Already in the queue, not counted as findings:** NE8 (one long claimed address stops every rule update), NE9 (YouTube keeps a press alive), NE16, NE17, NC2, NC7, NC8, NC10, NF7 (one video's "For school" spread to every page), NP2, NP6 and NP7 (site saves lost, or applied to every child), NP13, NP16, NR2 (a rule can still shut Drive or class pages), NR10 (a published document counts as homework).

**"Just finding out" then "Finished" gives two uncounted minutes** (`redteam/6.md` fix 1). It has test U44 and V75. I found no `FIX-QUEUE.md` line for it, as `STATE.md` also noted. Row 7.1 is the promise it breaks.

## 1. Is this address homework?

Help sites come before every line here and are never on the homework list or any other (`18-promise.md` 1.1). The times at which homework itself shuts are `14-promise.md` 13.

20 combinations, 7 rows.

| | This one page or document is shut by its address | A Google homework service of our built-in list | The closest line a parent wrote for it | What must happen | Status and source |
|---|---|---|---|---|---|
| **1.1** | yes | any | any | **Shut.** That one only. Its neighbours are untouched | DECIDED: a parent may close one document by its own address |
| **1.2** | no | yes | any | **Homework.** A stored line saying fun or shut for a whole Google homework service is refused when saved, and ignored if it is found | DECIDED. Refused: PROPOSED, NR2, `18-promise.md` 9.2 |
| **1.3** | no | no | homework | **Homework.** Free, no button, never fun time | DECIDED |
| **1.4** | no | no | fun | Fun. No claim button | WRITTEN: design 5, RG2 |
| **1.5** | no | no | at times school | The function answers for this one page or video | WRITTEN: design 5. DECIDED: context decides |
| **1.6** | no | no | shut | Shut | WRITTEN: policy P2 |
| **1.7** | no | no | none | On no list. The function answers | DECIDED: context decides |

## 2. What does a line reach?

A list, not a table of combinations.

| | Case | What must happen | Status and source |
|---|---|---|---|
| **2.1** | Two lines match | The most exact one wins, whichever was written first | WRITTEN: *homework-model* |
| **2.2** | A name that only contains a listed one, such as `docs.google.com.evil.example` | Does not match. Names are compared by whole parts | WRITTEN: *homework-model* |
| **2.3** | A line with a path | It stops at a slash: `/bitesize` is not `/bitesize-games` | WRITTEN: *homework-model* |
| **2.4** | "school", "edu" or "homework" in an address or title | Means nothing | DERIVED: the old attempt's fault, *homework-model* |
| **2.5** | A frame, video or sign-in inside a page | Judged by the tab's own address. A teacher's video in Slides or Classroom is free | WRITTEN: `uk-school-sites.md` decision 2. To accept: G37 |
| **2.6** | A shared file or video host | Never made homework as a whole by the built-in or starter lists | WRITTEN: `uk-school-sites.md` decision 1 |
| **2.7** | A Doc, Sheet or Slides file published for anybody | Not built-in homework, whatever `/u/0/` or the like is in the address. On no list | WRITTEN: *homework-model*. The `/u/0/` form: NR10 |
| **2.8** | A Google Sites page | Not built-in homework. A parent may list the school's own | WRITTEN: *homework-model* |
| **2.9** | One document shut, then reached as edit, view, preview, copy link or by a second account path | The same document, shut every way | MINE |
| **2.10** | One video listed as homework, then autoplay moves on | The next video is not covered | WRITTEN: *homework-model* |
| **2.11** | The child's school account, if the school gives one | Its Classroom and Docs should be homework like the home account's. Whether it can sit in the same session is untested | OPEN: design 13, question 1 |

## 3. A parent changes the list

Only a parent writes a line, by name, for one child unless they pick more than one. A child may ask. Software may suggest a line and never writes one. A later version may add help sites, never a homework or fun line that no parent is shown before it is saved (`tune/19.md` patch 1). What may be refused is `18-promise.md` 9.

20 combinations, 8 rows.

| | The change | The page is open on the laptop | The laptop can reach home | What must happen | Status and source |
|---|---|---|---|---|---|
| **3.1** | any | any | no | The laptop keeps the old list. The parent page says "waiting", never "done" | WRITTEN: design 8 |
| **3.2** | adds a homework line / moves fun to homework | yes | yes | Free from now, within a minute. A cover goes; our page offers the way back. Minutes already used stay used until a parent gives them back | WRITTEN: policy C2, `18-promise.md` 8 |
| **3.3** | adds a homework line / moves fun to homework | no | yes | Free the next time it opens. Nothing pops up | WRITTEN: policy C2, U53 |
| **3.4** | moves homework to fun | yes | yes | Within a minute it counts as fun, or shuts if fun may not run. **Warn first, keep what was typed.** No past minute is charged | Within a minute: WRITTEN, V74. Warning first: MINE. No back charge: DERIVED |
| **3.5** | removes a homework line | yes | yes | It is now on no list: the function answers. **Removing a line is not the same as calling it fun.** No past minute is charged | DERIVED: design 8 |
| **3.6** | moves homework to fun / removes a homework line | no | yes | As above, from the next visit. The child gets no message about each line | WRITTEN: U53 |
| **3.7** | shuts the site | yes | yes | Covered within a minute, typed words kept under the cover | WRITTEN: V74, `18-promise.md` 5 |
| **3.8** | shuts the site | no | yes | Shut from the next visit | WRITTEN: policy P2 |

## 4. The limits cannot be read

12 combinations, 5 rows.

| | Limits on the laptop | A copy of the last homework list was kept | The page | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | readable | any | any | Table 1 | DERIVED |
| **4.2** | broken | any | built-in homework | Open | WRITTEN: design 8 |
| **4.3** | broken | yes | parent-listed homework | Open, from the copy | PROPOSED: `18-promise.md` finding 3 |
| **4.4** | broken | no | parent-listed homework | Cannot be told from anything else. **The parent page must say the homework list is missing** | PROPOSED: `18-promise.md` finding 3 |
| **4.5** | broken | any | anything else | `18-promise.md` 1.5 and 12 | WRITTEN: design 8 |

## 5. Which claim button shows?

9 combinations, 7 rows.

| | The page | What must happen | Status and source |
|---|---|---|---|
| **5.1** | homework (table 1) | None. Nothing to claim | WRITTEN: design 5 |
| **5.2** | listed fun | **No "For school" button.** The child may ask a parent | WRITTEN: design 5, RG2 |
| **5.3** | listed at times school | "For school" only, for that one page or video | WRITTEN: design 5 |
| **5.4** | on no list | "For school" and "Just finding out", with equal size and place | WRITTEN: design 5. Equal billing: `screens-homework.md` 7. Finding 1 |
| **5.5** | on no list, needs a yes first / shut | No claim button, since it would open nothing. "Ask for it" where `18-promise.md` 7 says | DERIVED: `18-promise.md` promise 8 |
| **5.6** | help | **Nothing of ours is put on the page** | DECIDED |
| **5.7** | search, bank, sign-in, ours or Chrome / blank tab or saved game file | None | WRITTEN: policy M1, U41, V73 |

**What a press is.** It is the child's word, with the time, handed to the function and shown to parents. It is not a switch and it proves nothing. Whether the page is then free, uses fun time or shuts is the function's answer (`18-promise.md` 3, `15-promise.md` 2.9 to 2.11, `17-promise.md` 9). Where the outcome is known, the child reads it **before** pressing, and never reads "free" if it is not.

## 6. How far does one press reach?

14 combinations, 7 rows.

| | The press | The next thing on screen | What must happen | Status and source |
|---|---|---|---|---|
| **6.1** | any | the same page | The press still stands, until table 7 ends it. Never ask twice | WRITTEN: `screens-homework.md` 3 |
| **6.2** | any | another page on no list | The same sitting: no new tap. The function is told what was said and on which page, and may answer differently here | One tap: WRITTEN, `screens-homework.md` 3. The rest: DECIDED, context decides |
| **6.3** | any | another video on an at-times site | **Not covered.** The button comes back | WRITTEN: design 5 |
| **6.4** | any | listed homework | Homework, with **no claim on those minutes**. A parent never reads a Doc as "said to be for school" | PROPOSED: U45 |
| **6.5** | any | listed fun | Fun, with no claim on it. Watching it does not keep the press alive | PROPOSED: NE9 |
| **6.6** | any | a help page | Nothing is noted: not the page, not the time, not that a press was running | DECIDED |
| **6.7** | any | a shut page | Stays shut. No press opens it | WRITTEN: policy P2 |

## 7. What ends a press?

10 combinations, 8 rows.

| | What happens | What must happen | Status and source |
|---|---|---|---|
| **7.1** | child taps Finished | Ends now. If the page may not stay open without it, it is covered **at once: no two free minutes** | PROPOSED: U44, V75 |
| **7.2** | child taps the other button | The old one ends, the new one starts now. **Nothing earlier changes** | WRITTEN: `screens-homework.md` 3 |
| **7.3** | not in use for 10 minutes, lid shut included / 15 minutes on listed fun / 04:00 | Ends. The next page on no list shows the buttons again | WRITTEN: `screens-homework.md` 3, `redteam/6.md` |
| **7.4** | restart or sleep under 10 minutes | Still stands. No second tap | DERIVED |
| **7.5** | a parent answers Yes or Leave it | The press runs on. The answer is about what was seen, not a new rule | MINE |
| **7.6** | a parent lists the site | The list takes over at once and the press no longer matters there | WRITTEN: V74 |
| **7.7** | a parent presses Stop fun | **Not agreed:** `18-promise.md` finding 1. The press itself is not wiped | OPEN. G34, D3 |
| **7.8** | the software changes its guess | Nothing ends, nothing shuts, nothing is said | DECIDED: software never takes time away |

## 8. Getting a claim home

12 combinations, 5 rows.

| | Home can be reached | The claim | Home already holds | What must happen | Status and source |
|---|---|---|---|---|---|
| **8.1** | no | any | any | Waits on the laptop, through a restart. The child is not told it was sent | WRITTEN: design 8, `4-promise.md` 9 |
| **8.2** | yes | refused as bad | any | The others still go, and so does a waiting "stop". Parents can read that one was lost, until they have seen it | PROPOSED: U57, NE17 |
| **8.3** | yes | good | nothing | Kept once, under this child and this laptop | PROPOSED: NP16, NC10 |
| **8.4** | yes | good | an unfinished copy | A finished one replaces it, **even if it ends earlier** (a clock was wrong) | PROPOSED: NC8 |
| **8.5** | yes | good | a finished copy | A late, older copy never reopens it | PROPOSED: NC8 |

In every row: a help address or title is stored as **nothing**, and the claim and its minutes stay (NC7). Another child never sees it. Joining the laptop to the other child deletes what waits (`4-promise.md` 6.4).

## 9. A parent answers a claim

10 combinations, 7 rows.

| | The parent taps | Fun minutes were charged for that stretch | What must happen | Status and source |
|---|---|---|---|---|
| **9.1** | Yes, school | yes | Kept with their name. **The minutes: finding 3.** I suggest they come back, and the button says how many before the tap | MINE |
| **9.2** | Yes, school | no | Kept with their name. The child reads who said yes. No minute moves | WRITTEN: why.yes |
| **9.3** | Leave it | any | Nothing moves. The child's word stands. It is a full answer, not a refusal | WRITTEN: design 5 |
| **9.4** | Give minutes back | yes | Back once, however often tapped, by name. Never more than was charged. Sums are `15-promise.md` 8 | WRITTEN: design 5 |
| **9.5** | Give minutes back | no | Not offered | DERIVED |
| **9.6** | Add to the homework list | any | Free from now, narrowest address first. Past minutes stay until given back | WRITTEN: design 5, policy C2. Narrowest: *blocking* 9. Finding 4 |
| **9.7** | List as fun | any | A separate tap, never the default on the same sheet. From now. **Nothing past is taken** | PROPOSED: `redteam/6.md` fix 4. No taking: design 5 |

No answer takes a minute away. Version one only gives (design 5).

## 10. Nobody answers, or one does, or both do

16 combinations, 10 rows.

| | Alex | Sam | What must happen | Status and source |
|---|---|---|---|---|
| **10.1** | nothing | nothing | The child's word stands. Nothing is taken or shut. It reads "nobody looked", never "confirmed" | WRITTEN: design 5. Words: `screens-homework.md` 7 |
| **10.2** | nothing | Yes, school / Leave it / Give back | Sam's answer, with Sam's name | DERIVED |
| **10.3** | Yes, school / Leave it / Give back | nothing | Alex's answer, with Alex's name | DERIVED |
| **10.4** | Yes, school | Yes, school | Counted once. No minute comes back twice | DERIVED: design 8, one press once |
| **10.5** | Leave it | Leave it | As one answer | DERIVED |
| **10.6** | Give back | Give back | Back once | WRITTEN: `15-promise.md` promise 8 |
| **10.7** | Yes, school | Leave it / Give back | Yes stands, in either order. Minutes given back stay given | WRITTEN: design 5, the kinder answer |
| **10.8** | Leave it / Give back | Yes, school | The same, the other way round | WRITTEN: design 5 |
| **10.9** | Leave it | Give back | Given back | DERIVED: kinder |
| **10.10** | Give back | Leave it | Given back | DERIVED: kinder |

Alex and Sam are invented parents. The child reads the answer that stands, not that the two differed. If one lists a site as homework and the other as fun, the later save stands and the list shows who saved it (MINE). The kinder rule is for claims, not for the list.

## Tests

Already written: U43, U44, U45, U57, V70, V73, V74, V75, RG2, RG7. Some rows above with no test, smallest first. All are 0.2, on made-up sites.

| | Do | Expect | Row |
|---|---|---|---|
| **H1** | A generated check over table 1, with look-alike names, `/u/0/` published addresses and a shut document by each of its forms | As tables 1 and 2 | 1, 2 |
| **H2** | Remove a homework line with the page open and no fun left, the function saying "not fun" | Stays open. No past minute charged | 3.5 |
| **H3** | Break the stored limits with a school site listed | Opens from the kept list, or the parent page says the list is missing | 4.3, 4.4 |
| **H4** | "For school" on a page, then a help stand-in, then home | Nothing anywhere holds the help page's address, title or time | 6.6, 8 |
| **H5** | Each answer from two made-up parents, both orders | Table 10, and minutes never go down | 9, 10 |
| **H6** | A finished claim, then its unfinished copy arriving late | Still finished | 8.5 |

## Not worth building

| | Why |
|---|---|
| Asking "Still for school?" after 20 minutes | It interrupts homework to collect a word that settles nothing. `screens-homework.md` suggests it; design 5 does not |
| Taking or swapping minutes for a false claim | design 5 gives back only. Talk instead |
| A "homework mode" the child switches on | One tap frees everything: *homework-model* |
| Switching on the whole school-site catalogue | Most are not any one school's, and nobody has tried them signed in |
| Judging a page by words in its address or title | Row 2.4 |
| Trust scores, or counting how often a child was "wrong" | The page is not a case file. WRITTEN: child-ux |

## Questions for a parent

1. Which sites does the school set, and does the school issue accounts?
2. Two buttons for every child, and does a young child need a grown-up to press?
3. Should "Yes, school" give the minutes back by itself?
4. Should the child be asked to type what it is for at all?
5. May a whole mixed site, such as YouTube, ever go on the homework list?

## How far to trust this

- The tables have no gaps inside them. A script cannot tell that an outcome is wise.
- Much rests on `screens-homework.md` and *homework-model*, which were written before "context is king". `context/DESIGN.md` may replace parts of tables 5 to 7.
- Table 7's 10 and 15 minutes are a study's guesses that nobody has agreed.
- Nothing has been tried with a child. Whether a young child can tell the two buttons apart is unknown.
