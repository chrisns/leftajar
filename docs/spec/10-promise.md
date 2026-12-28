# Who can see and do what on the server. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened and nothing in the product was run.** Some reviews and plans quote code. Where one says only "this is what the code does", it was not taken as a promise.

**How complete it is:** 131 combinations in seven tables (1, 2, 3, 5, 7, 8 and 10), folded into 54 rows. A script checked that each combination fits exactly one row. Tables 4, 6, 9 and 11 are plain grids with every square filled (350 squares). This proves no gap or overlap *inside* a table. It does not prove the answers are right, or that no kind of person or thing was forgotten.

**Not repeated here:** which pages are private (`2-promise.md`), what a gap is called (`3-promise.md`), how a call for help travels (`4-promise.md`, 13), how long things are kept (`5-promise.md`), how a laptop joins and leaves (`6-promise.md`).

Juniper and Rowan are invented children. Alex and Sam are invented parents.

## The promise in twelve lines

1. Two parents, each under their own name, see every child. Each child sees their own. Nobody else sees anything.
2. **The child sees the same pictures the parents see.** Their Leftajar page never shows the other child's.
3. A laptop never says whose it is. Home knows from its key.
4. A visit to a help site is known to nobody here: not a parent, not the child's page, not whoever runs the server.
5. If home cannot write down who looked, it does not show the picture.
6. The child can see which parent looked, kept, stopped, gave or changed a limit.
7. Nothing one parent does in Leftajar is hidden from the other.
8. Either parent can act alone. On the page, only letting a kept picture go early needs both.
9. A laptop, and software, can ask or suggest. **Only a named parent changes a rule or an answer.**
10. A picture locked away opens for nobody.
11. Cutting off a laptop or ending a sign-in works at the very next call.
12. Whoever runs the server could get round lines 5 to 7 and 10. We say so, and never call the record proof.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **The child is promised something that is not due until later.** design-v3 says "every look is recorded where the child can see it", and custody wants it before a real child. The later plans put it in 0.2 (`redteam/13.md` fix 4, RH2), and `growing-up/PLAN.md` still asks whether to do it at all | Build it before a real child, names only. It is small. Otherwise, promise only: "Ask us any time if we have looked" (`child-experience/PLAN.md`) | Project, then builder |
| **2** | **One shared parent name would undo much of this** (`passkeys-and-access/PLAN.md`). With one name, "who looked", "who changed it" and "first answer wins" all mean nothing | Two names, two passphrases, before anything here is tested. No code | A parent |
| **3** | **An open parent's phone shows every child, for 30 days.** Custody wanted a fresh check before pictures after 15 minutes. The later plan waits for a page lock in 0.2. Until then a child who picks up a phone sees another child's pictures, against the promise not to show them | Accept for 0.1, and say it plainly: change any PIN a child knows, never hand over the phone signed in. Have the page lock before phones can change limits | Project |
| **4** | **Nobody can see who has a sign-in.** A third person could be added to the family file and see everything (`redteam/13.md`, missed 3). That review says a house rule is enough | House rule, **plus the names on both pages**: "Alex and Sam can see these." One line of text makes the rule visible | Builder. Mine |
| **5** | **What is a look?** An old plan says opening the front page is not one. But the front page now carries the newest picture, for every child (`redteam/13.md`, step 1) | Simple rule: **a look is a picture on the screen, or a day opened.** So tapping "Give 15" on a front page with pictures counts as a look at every child. That is true, so say it | Builder. Tell parents, or it will surprise them |
| **6** | **One name, and a tunnel later.** The decision so far is one address, with a tunnel later. `redteam/8.md` warns that a tunnel for everything leaves the passphrase as the only lock. Even one that passes only updates lets the carrier read a laptop's key and a parent's sign-in, because away from home both still call that name | Before any tunnel, decide row 10.8. If pictures stay home, give updates a second name. Nothing to do today | Project, on that day |
| **7** | **Whoever runs the server is above every rule here.** Neither the child nor the other parent is told so | Both parents should know it. If each has an administrator account of their own, either can take the pictures off. Do not try to fix it in code | Project |
| **8** | **A parent signed in on a child's laptop.** Leftajar's own call from that laptop could carry the parent's sign-in as well as its key. No source says which counts. Whether Chrome sends both is a GUESS | **A call with a laptop key is a laptop, whatever else it carries** (1.7, 1.8) | Builder, one test |
| **9** | **Is the child's own look written down?** Sources say only that it adds no name to the day. A record of how often a child opens My pictures, where the Childline button is, would be watching of its own | Never record it. Record only a refused try at the other child's | Builder. Mine |
| **10** | **The record: one line a sitting, or every picture?** Custody says a line with a number, never which. `tune/4.md` lists each full picture | Custody. A list of which pictures a parent opened helps nobody and could start a quarrel | Builder |

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | A project decision, or a fixed rule |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been agreed separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

A test number alone, such as U63, means the test plan asks for it: read it as WRITTEN. A promise file alone means: see the mark there.

Sources: *design n* = `design-v3.md` section n. *custody n* = `topics/screens-custody.md` section n. *strip, tell, sign, card* = the child's words in `topics/screens-child.md`. *redteam, tune* = the numbered files in `swarm/`. *Plans* are in `future/`. U, V and R = `TEST-PLAN.md`. E, S, P, N = `FIX-QUEUE.md`. G = `ACCEPTED-GAPS.md`, where **nothing has been agreed yet**.

**Where they clash,** a project decision wins, then design-v3, then custody. `security-privacy.md` and `parent-ux.md` were written before pictures were the core, so they lose to all three.

*From*: **0.1** for the pretend child. **child** before a real child. **0.2**, **0.3** as planned.

---

## 1. Who is calling?

Asked first, for every call, before looking at what they want.

27 combinations, 8 rows.

|  | Laptop key | Parent's sign-in | The call | What happens | Status and source |
|---|---|---|---|---|---|
| **1.1** | any | any | open to all | Answered the same way for everybody. Anything else the caller carries is not looked at | DERIVED |
| **1.2** | none | none | a laptop's / a parent's | Refused as "not signed in". Says nothing about what is there | WRITTEN: design 7 |
| **1.3** | none | ended | a laptop's / a parent's | The same. An open page takes its pictures down and shows the sign-in form | PROPOSED: NP3, P9 |
| **1.4** | none | good | a parent's | Done, in that parent's own name | WRITTEN: design 7 |
| **1.5** | none | good | a laptop's | Refused as "not allowed". A parent cannot send a picture, ask, call for help or say an order was obeyed | DERIVED |
| **1.6** | good | any | a laptop's | Done, for the child that key belongs to | WRITTEN: custody 2 |
| **1.7** | good | any | a parent's | Refused as "not allowed", and nothing changes. **Even if a parent is signed in on that laptop** | U63. With a sign-in as well: MINE |
| **1.8** | dead | any | a laptop's / a parent's | Refused as "not signed in". No orders and no day, whatever else it carries. A call already waiting gets the same | U63. With a sign-in as well: MINE |

- *Open to all*: the sign-in form, trying a passphrase, trying a joining code, the update files, and a bare "I am running". Nothing else, ever.
- "Not signed in" is 401 and "not allowed" is 403 (U63). A call home does not know is an empty 404.
- **No link opens a picture by itself.** Copied to another phone, it leads to the sign-in form. WRITTEN: custody 3.
- **Another website can never use a parent's sign-in** to look or change anything, and our page can never be shown inside another. WRITTEN: security-privacy 6. The second half: PROPOSED, redteam/8.
- Where someone is proves nothing. Being on the home Wi-Fi is not a sign-in: children are on it.

## 2. Whose is it?

Only for callers who passed table 1. Whether a picture is too old, held or locked comes next: `5-promise.md`, table 6.

18 combinations, 5 rows.

|  | Who asks | It is filed under | It was taken on | What they get | Status and source |
|---|---|---|---|---|---|
| **2.1** | a parent | Juniper / Rowan | any | It opens. Both parents see every child, always | WRITTEN: custody 4 |
| **2.2** | a parent | nobody: no such thing | any | "This is not here" | DERIVED |
| **2.3** | Juniper's laptop | Juniper | any | It opens: everything the parents see, from every laptop Juniper uses | WRITTEN: design 6. "So can you, all of them": tune 13 |
| **2.4** | Juniper's laptop | Rowan | any | **"This is not here", word for word as 2.5.** Home notes that it was asked, with no title or address. True even if this very laptop took it while lent to Rowan | Refused and noted: WRITTEN, custody 10. The words: MINE |
| **2.5** | Juniper's laptop | nobody: no such thing | any | "This is not here" | DERIVED |

- The same table governs days, titles, minutes, asks, answers, calls and copied words, not only pictures.
- **A laptop joined to the wrong child** breaks this honestly: home files by key, so Juniper's pictures show to Rowan. Put it right with `6-promise.md`, table 4.
- A day already on the screen of a laptop that is then cut off stays there until the page is shut. PROPOSED to accept: `redteam/9.md` row 11.

## 3. Home has restarted, and nobody has typed the passphrase

This passphrase opens the pictures. It is **not** either parent's sign-in, and should not be the same words (MINE). It arrives with sealing, before a real child.

18 combinations, 11 rows.

|  | Who | Wants to | What happens | Status and source |
|---|---|---|---|---|
| **3.1** | no good key or sign-in | any | Refused, as always | DERIVED |
| **3.2** | the child's laptop | send a picture | Taken and sealed. The laptop need not know | WRITTEN: custody 3 |
| **3.3** | the child's laptop | see a picture, title or address | "Pictures are locked until a grown-up opens them. It is not your fault." Ones still on the laptop show as usual | MINE. No source gives the child any words |
| **3.4** | the child's laptop / a parent | see times, gaps and minutes | As usual, with the site but no title or address | DERIVED from custody 3 |
| **3.5** | the child's laptop | send or read a call for help | Taken at once. "We told them" is true | DERIVED |
| **3.6** | a parent | send or read a call for help | They see who called and what the child chose. "Unlock to see the pictures." | MINE. A locked home must never hide a call |
| **3.7** | the child's laptop / a parent | use limits, gifts, stops or asks | As usual | DERIVED |
| **3.8** | the child's laptop | unlock home | Refused. There is no box for it on the child's page | DERIVED |
| **3.9** | a parent | see a picture, title or address | "Pictures are locked. Type the passphrase." | WRITTEN: custody 3 |
| **3.10** | a parent | unlock home | Right: open for all who may look, until the next restart. Wrong: still locked, with limited tries. Either parent may do it | WRITTEN: custody 3 and its question 4. Limited tries: MINE |
| **3.11** | a parent | send a picture | Refused, as 1.5 | DERIVED |

## 4. See and do: the whole list

"Anybody else at the door" is the other child's laptop, a cut-off or unjoined laptop, an ended sign-in and a stranger. They learn nothing from the answer. "Whoever runs the server" is a person at its keyboard, not a sign-in on the page.

### See

| See | A parent | The child, on their own laptop | Anybody else at the door | Whoever runs the server | From | Status and source |
|---|---|---|---|---|---|---|
| Pictures, small or full | Every child's | Their own, **the same ones** | No | Could open them unrecorded. Finding 7 | 0.1 | WRITTEN: design 6, 7 |
| Titles, addresses, windows open | Both | Their own | No | The same | 0.1 | DERIVED: they describe the picture |
| Gaps | "No picture", never why | The same words | No | **No reason is held, so none can be found** | 0.1 | WRITTEN: design 3. Words: 3-promise.md |
| A visit to a help site | **Nothing** | **Nothing** | **Nothing** | **Nothing.** Not in pictures, records or logs | 0.1 | DECIDED |
| That the sign was crossed, or clicked | Nothing | Only while they look at it | Nothing | Nothing. Never sent | 0.1 | WRITTEN: card. 8-promise.md |
| A picture held by Keep or a call | Both | Their own, with who kept it and until when | No | Could | child | WRITTEN: strip.kept. 5-promise.md 6 |
| A picture locked away | **No.** Both see that something is locked, by whom, its address as plain text, and what to do | **No.** "Some pictures are put away. A grown-up will talk to you." | No | Must not. Could, with the passphrase | child | WRITTEN: custody 6. That both parents are told: DERIVED |
| Who looked | Both, both parents' names | Names, once a day each. No times, no counts. "No grown-up has looked at this day yet" | No | Yes. By command, before the page exists | child | WRITTEN: design 7, custody 4. Form: PROPOSED, redteam/13 fix 4. Finding 1 |
| Who kept, let go, locked, removed or exported | Both | Keep and "put away", at once. The rest when it touches their pictures | No | Yes | child | WRITTEN: custody 4. Child's "the rest": MINE |
| Refused tries | Only a plain "somebody has been guessing" | No | No | Yes. No titles, and never what was typed | child | PROPOSED: S3. The parent's line: MINE |
| Fun used and left, homework minutes | Both | Their own | No | Yes | 0.2 | WRITTEN: design 8 |
| Limits, site lists, who changed them and when | Both | Their own limits, who changed them, from which day | No | Yes | 0.2 | PROPOSED: redteam/13 fix 1, U53 |
| Asks and answers, with the note | Both, **including the other parent's "no"** | Their own | No | Yes | 0.2 | PROPOSED: redteam/24 fix 1 |
| "For school", the child's words, any suggestion by software | Both | Their own, **the suggestion too** | No | Yes | 0.2 | WRITTEN: screens-child 5 |
| A call for help | Both, until **each** has opened it | Their own, and who has opened it. No tally of bad days | No | Yes | child | WRITTEN: screens-child 6. Each: PROPOSED, U81 |
| Laptops: name, last heard, version, joined when | Both | This one only | No | Yes | 0.1 | PROPOSED: redteam/8 row 2 |
| A live joining code | The parent page | No | No | Yes | 0.1 | DERIVED |
| **Who has a sign-in at all** | Both, by name | By name: "Alex and Sam can see these" | No | Yes | child | MINE. Finding 4 |
| Copied messages | Both | Their own | No | Could | 0.3 | WRITTEN: design 4 |
| What a parent searched for | Both | Their own: who, and the words | No | Yes | 0.3 | PROPOSED: redteam/13 |
| The family's list of unkind words | Both | The whole list, with no people named in it | No | Yes | 0.3 | PROPOSED: redteam/13, missed 1 |
| The program's own log | No | No | No | Yes. No titles, addresses, words, names or keys in it | 0.1 | WRITTEN: security-privacy 7 |

### Do

| Do | A parent | The child, on their own laptop | Anybody else at the door | Whoever runs the server | From | Status and source |
|---|---|---|---|---|---|---|
| Look live, or ask for a picture now | No | No | No | No. It is not built | never | WRITTEN: design 12 |
| Hide the sign, or picture in secret | No | No | No | No. It is not built | never | DECIDED: no secret surveillance |
| Record, block or time a help site | No | No | No | No setting does it. Home and the laptop both refuse | never | DECIDED |
| Keep pictures | Either, alone | Can ask, or call for help, which holds them | No | Through the parent page only | child | WRITTEN: custody 4, screens-child 6 |
| Let a kept one go early | **Both must say so** | Can ask | No | Refused | child | PROPOSED: 5-promise.md 14.5 |
| Lock pictures away | Either, alone | No. "Someone was horrible to me", then a parent | No | No | child | WRITTEN: custody 6 |
| Unlock what was locked away | **Nobody, ever.** Only the police form ends it | No | No | No | child | WRITTEN: custody 6 |
| Remove one ordinary picture | No button | Can ask. OPEN in 5-promise.md 14.1 | No | By command. An ordinary gap and one record line are left | child | PROPOSED: G12, U24 |
| Make a PDF for the school | Either, from kept pictures only. Recorded | No | No | No | later | WRITTEN: custody 5. "Kept only": DERIVED |
| Make a joining code | Either | No | No | Not needed | 0.1 | 6-promise.md 2 |
| Cut a laptop off | Either, alone, from a phone. Pictures already home stay | No | No | By command | 0.1 by command, 0.2 by button | PROPOSED: redteam/9, U63 |
| Send pictures and notes | No | Only as this laptop, for this child | No | No | 0.1 | DERIVED |
| Change limits and site lists | Either, alone, named | Can ask | No | Through the parent page only | 0.2 | WRITTEN: design 8 |
| Close one document by its own address | Either | No | No | No | 0.2 | DECIDED |
| Give time, stop fun, move when fun ends tonight | Either, named. "Fun until" moves only the end | Can ask for time | No | No | 0.2 | DECIDED for "fun until". WRITTEN: design 8 |
| Take minutes away | No | No | No | No | not in 0.2 | WRITTEN: design 5, "version one only gives back" |
| Answer an ask or a "For school" | Either. First answer to an ask stands. On homework the kinder one holds | No | No | No | 0.2 | WRITTEN: design 5. First answer: PROPOSED, redteam/24 |
| Write words to the child | Only a note on an answer, a stop or a call, always signed | Cannot write to a parent beyond an ask | No | No | 0.2 | WRITTEN: tell.seen |
| Call for help, ask, press "For school" | No | Yes. A call works at bedtime and with no fun left | No | No | child, 0.2 | WRITTEN: screens-child 6 |
| Change how many days are kept | No button | No | No | A setting. Children told first, then wait the old number of days | 0.1 | PROPOSED: redteam/13 fix 5 |
| Add or remove a parent, or set a new passphrase | No button | No | No | Yes. Both agree and the children are told first. Never by email | 0.1 | PROPOSED: redteam/13, passkeys plan |
| Sign out here | Yes | Nothing to sign out of | Harmless: "you are signed out" | No | 0.1 | PROPOSED: tune 14 |
| Sign out everywhere | Themselves only, never the other parent | No | No | Either parent, by a new passphrase | 0.2 | PROPOSED: redteam/9, U63 |
| Send a new version, or start watching more | No button | No | No | Only with the signing key, which is not on the server. A parent tells the child first | 0.1 | PROPOSED: 7-promise.md. Told first: WRITTEN, sign.new |
| Take the pictures off a child | Either, alone, **in Google, not here** | No | No | No | before a real child | PROPOSED: redteam/13 fix 7, RE5 |

- **"No button" means no call either.** A page that hides a button while home still obeys is not a "no". Known exception, accepted by a review: taking minutes away has no button, but the call stays (U55). It needs a parent's sign-in.
- Home checks every rule itself. It never relies on the page or the laptop having checked.
- What counts as school work is being designed elsewhere (`context/DESIGN.md`). Nothing here depends on the answer.

## 5. Signing in

16 combinations, 4 rows.

|  | The name | The passphrase | Too many wrong tries here | Too many for this name elsewhere | What happens | Status and source |
|---|---|---|---|---|---|---|
| **5.1** | any | any | yes | any | Not even checked. "Too many tries. It may have been somebody else. Wait ten minutes." The same for a real name and a made-up one | PROPOSED: S3, S8, redteam/8 row 7 |
| **5.2** | real | right | no | any | In, as that parent. **Somebody else guessing in another room does not keep them out** | PROPOSED: S3 |
| **5.3** | real | wrong | no | any | "That name or passphrase is not right." Counted | PROPOSED: tune 14 |
| **5.4** | not real | any | no | any | The same words, after the same wait. Counted | PROPOSED: S8 |

- **The first person to arrive is never made the owner.** Names come from the family file only. WRITTEN: security-privacy 6.
- **Forgotten passphrase:** whoever runs the server sets a new one. No email, text or secret question. PROPOSED: passkeys plan.
- *Here* and *elsewhere* need home to tell devices apart. If every caller looks like the same address, 5.2 fails quietly: check that first (S3).
- Joining codes have a limit of their own, and a child using it up must not block a parent for longer than ten minutes. `6-promise.md`, table 2.

## 6. When a sign-in or key ends

| What happens | This sign-in | The same parent's other phones | The other parent | The children's laptops | Status and source |
|---|---|---|---|---|---|
| Sign out, and home answers | Ends | Stay | Stays | Stay | DERIVED |
| Sign out, and home does not answer | **Stays.** Pictures go from the screen. "You may still be signed in. Try again at home" | Stay | Stays | Stay | PROPOSED: P9, tune 14 |
| 30 days since signing in | Ends, at 30 days exactly | Each has its own 30 days | Stays | Stay | PROPOSED: G49, S18 |
| 15 quiet minutes, or an hour in all | **0.1: nothing.** 0.2: locks. The page shows no picture, site or time | The same, each on its own | The same, each on its own | Stay | PROPOSED: passkeys plan, ROADMAP 23 |
| "Sign me out everywhere" | Ends | End | Stays | Stay | PROPOSED: U63 |
| A new passphrase for this parent | Ends | End | Stays | **Stay.** So after a break-in, look for laptops nobody knows | PROPOSED: redteam/8, 6-promise.md 14 |
| This parent is taken off the list | Ends at once | End at once | Stays, and sees it | Stay | DERIVED |
| Home restarts | Stays. Pictures are locked: table 3 | Stay | Stays | Stay | Restart: PROPOSED, tune 7. Locked: WRITTEN, design 7 |
| A laptop is cut off | Stays | Stay | Stays | That one ends. The rest stay | U63 |
| A laptop is wiped, sold or replaced | Stays | Stay | Stays | **Its old key still works until a parent cuts it off** | PROPOSED: RE6, redteam/10 |

- Every end takes effect **at the next call**. An open page finds out within a minute and takes the pictures down. A late reply must never draw them again (NP3).
- **A locked page (0.2)** may say "Something needs a parent. Unlock to see it." Never who, what or which child. Nothing can be given from it: the ROADMAP drops that extra.

## 7. What counts as a parent looking

24 combinations, 10 rows.

|  | A parent | Already noted for that child and day, this hour | Home can save the note | What happens | What the child can see | Status and source |
|---|---|---|---|---|---|---|
| **7.1** | opens the front page, no picture on it | any | any | Opens. Not a look | Nothing | MINE |
| **7.2** | opens the front page, with a picture on it / opens a day | no | yes | One line: who, which child, which day, when. Then it opens | "Alex looked at this day" | WRITTEN: custody 4, strip.look. Front page: DERIVED, finding 5 |
| **7.3** | opens the front page, with a picture on it / opens a day | no | no | **No picture is shown.** Times and gaps are. "Pictures cannot be opened: home cannot write down who looked" | Nothing, and nobody looked | DERIVED from "every look is recorded" |
| **7.4** | opens the front page, with a picture on it / opens a day | yes | any | Opens. No new line, however often the page refreshes | No change | PROPOSED: S6, tune 4 C |
| **7.5** | opens one picture full size | any | yes | Opens. Adds one to that sitting's number. Never which picture | No change: the day was already looked at | WRITTEN: custody 4 |
| **7.6** | opens one picture full size | any | no | Not opened, as 7.3 | Nothing | DERIVED |
| **7.7** | has a picture fetched early, not shown | any | yes | Noted as "fetched", so that "early" is no way round. Not counted as opened | Nothing | PROPOSED: S6 |
| **7.8** | has a picture fetched early, not shown | any | no | Not fetched. The page works, only slower | Nothing | DERIVED |
| **7.9** | searches words (0.3) | any | yes | Runs, over the days still kept | Who searched, and for what | PROPOSED: redteam/13, tune 12a |
| **7.10** | searches words (0.3) | any | no | Does not run | Nothing | DERIVED |

- **"That day" is the day looked at,** not today. Seven days opened is seven lines.
- The child's own looks are never recorded: finding 9. Software at home reading a picture is not a look by anybody. MINE.
- A print or a phone's own screenshot cannot be seen by us. The page asks for Keep instead. WRITTEN: custody 4.
- The cost of 7.3: on a full disk parents cannot look until there is room. Pictures still on laptops wait. I think that is the right way round, but parents should hear it.

## 8. What a laptop may tell home

For a good key only. Table 1 has dealt with the rest.

12 combinations, 7 rows.

|  | Juniper's laptop sends | About | What home does | Status and source |
|---|---|---|---|---|
| **8.1** | any | Rowan | **Refused whole.** Home knows the child from the key. A laptop never gets to say | DERIVED. "Order done": NC16 |
| **8.2** | a picture or a gap | Juniper | Kept, unless its address is a help site, a bank, a sign-in page or **our own parent page**. Then a plain gap, with no reason. Home checks this again, whatever the laptop thought | WRITTEN for private pages. Our own page: PROPOSED, E1 |
| **8.3** | fun time used | Juniper | Added to Juniper's day only. A parent can always give it back | WRITTEN: design 5. False minutes: redteam/10 |
| **8.4** | an ask, or "For school" | Juniper | Waits for either parent. Changes no limit by itself. The small free allowance for "For school" is a rule the parents set beforehand | WRITTEN: design 5 |
| **8.5** | a call for help | Juniper | 4-promise.md, table 13. Goes to **both** parents, and the child is told so first | WRITTEN: screens-child 6, rule 7 |
| **8.6** | "that order is done" | Juniper | Believed for that laptop only. The page says "on one laptop" until all have answered | PROPOSED: U51, V87 |
| **8.7** | words copied from a page (0.3) | Juniper | Kept beside its picture, as plain text. The page says: open the picture before acting on the words | PROPOSED: redteam/10 |

- Titles, addresses and typed words come from strangers. Both pages show them as plain text, never as something that opens by itself. Home never visits an address a laptop sends. WRITTEN: security-privacy 6.
- **Anything a laptop says could be false.** A picture is a clue, not proof. It shows what was on the account, not whose hands were on it. PROPOSED: `redteam/4.md`, `redteam/10.md`.

## 9. One parent, and the other

| One parent, alone | May they? | What the other parent sees | What the child sees | Status and source |
|---|---|---|---|---|
| Looks | Yes | That they looked, and which day | "Alex looked at this day" | WRITTEN: custody 2, 4 |
| Keeps a picture | Yes | It, who, why | It, who, until when | WRITTEN: custody 5 |
| Lets a kept picture go early | **No, both** | A question | "Gone" when both agree | PROPOSED: 5-promise.md 14.5 |
| Locks pictures away | Yes | That it was done, and "Do not look. Ring the police." No picture | "Some pictures are put away" | WRITTEN: custody 6. The other parent's words: MINE |
| Opens a call for help | Yes | "Alex has seen it." **Still waiting for Sam** | "Alex has seen this" | PROPOSED: redteam/24 fix 5, U81 |
| Changes limits | Yes | Who, and from when, on the front page | Who, and from which day. Not for a site | PROPOSED: redteam/13 fix 1, U53, RG5 |
| Stops fun | Yes. Either may lift it | Who, until when | Who, until when | WRITTEN: design 8. Lift: PROPOSED |
| Gives time | Yes | Who, how much, when | Who, how much | WRITTEN: design 8 |
| Takes back the other's gift | Yes | Who took it back | Who took it back | PROPOSED: redteam/24 fix 7 |
| Says yes after the other said no | **No.** The first answer stands. A new gift is still possible, named | "Sam has already said no" | One answer, one name | PROPOSED: redteam/24, RG4 |
| Says "not school" after the other said "school" | It changes nothing. The kinder answer holds | Both answers | The kinder one | WRITTEN: design 5 |
| Cuts off a laptop | Yes | Who, which, when | "Not set up", on that laptop | PROPOSED: redteam/9 |
| Takes the pictures off | Yes. Back on only when both agree | The page goes quiet. **Say it aloud too** | The sign goes | PROPOSED: redteam/13 fix 7 |
| Adds a third person | **No, both.** House rule: software cannot check | The name in the list | The name in the list | PROPOSED. The list: MINE |
| Changes the other's passphrase | **No.** House rule | They are signed out | Nothing | PROPOSED: redteam/13 fix 7 |

**No private corner.** There is no hidden note, no "do not tell Sam" and no picture one parent can keep from the other. That is right for most families and dangerous for a few. So, before Keep and before a child's call is sent, the page must say that **both** parents will see it. If the worry is about somebody who can open Leftajar, do not press Keep. Use another device: NSPCC 0808 800 5000, or the police. WRITTEN: custody 6, screens-child 6. Saying it before Keep: MINE.

## 10. From where?

16 combinations, 9 rows.

|  | Where the caller is | What they ask for | What answers | Status and source |
|---|---|---|---|---|
| **10.1** | home network | /update/ | The signed package and its version, to anybody. No names, keys or pictures in it | DECIDED: safe to serve to anybody |
| **10.2** | home network | the sign-in or parent page | An empty form. No names, no picture, no number of children, until signed in | DERIVED |
| **10.3** | home network | a laptop's call | Table 1 | DERIVED |
| **10.4** | home network | anything else | "Not found", empty | WRITTEN: security-privacy 5 |
| **10.5** | guest Wi-Fi, if a home has one | any | Nothing answers | PROPOSED: redteam/8 step 3, RP1. **Not checked** |
| **10.6** | outside, today | any | Nothing answers, updates included. Laptops wait | DECIDED: no tunnel now. RP1 |
| **10.7** | outside, after a tunnel | /update/ | As 10.1 | DECIDED in shape |
| **10.8** | outside, after a tunnel | the sign-in or parent page / a laptop's call | **OPEN: finding 6.** Until decided: "not found", exactly as 10.9 | Who may read what passes is not yet decided |
| **10.9** | outside, after a tunnel | anything else | "Not found", empty | PROPOSED: redteam/8 |

A signed-in parent away from home gets nothing today. That is a decision, not a fault.

**The parent page opened on a child's laptop** works, because home cannot tell. It must never be pictured, and the laptop and home both check (E1). The advice stays: do not do it. It shows every child and stays signed in for 30 days.

## 11. Everybody and everything else

| Who or what | A sign-in or key? | What they may have | What they may do | Status and source |
|---|---|---|---|---|
| Software at home that groups or suggests | None of its own | Pictures, only while home is unlocked | Suggest, and say "cannot tell". Never moves time, keeps, locks or tells anyone | WRITTEN: custody 4. DECIDED: may suggest only |
| Any AI or service outside | No | **Nothing** | Nothing | WRITTEN: design 7 |
| A home automation system, if a household has one | No | Nothing now. Perhaps "fun left", much later, behind its own gate | **Never** gives time or opens anything | PROPOSED. It replaces security-privacy 6 |
| School | No | A PDF or print a parent chose | Nothing | WRITTEN: custody 5 |
| Police | No | What they ask for, by their own method. The app has no copy button for locked pictures | Nothing | WRITTEN: custody 6 |
| Grandparent, sitter, new partner | No, unless both parents agree and the children are told | Nothing. They see the child's laptop as any visitor would | Nothing. They ring a parent | PROPOSED: redteam/13. Finding 4 |
| Another child in the home at the child's open laptop | No, but **we cannot tell them apart** | My pictures, as the child | What the child could | PROPOSED to accept: G18. Lock the laptop |
| Anybody holding a parent's open phone | No, but **we cannot tell them apart** | Every child | What that parent could | PROPOSED to accept until 0.2: G49. Finding 3 |
| A friend whose words are pictured | No | Nothing. Their parents are told if they ask | Nothing | WRITTEN: custody 8 |
| Whoever later carries the traffic, such as Cloudflare | No | Nothing today. Undecided: finding 6 | Nothing | OPEN |

---

## Tests

Already planned, and covering part of this: U24, U51, U53, U54, U63, U81, US1, V24, V60, V87, RE5, RE6, RG4, RG5, RH2, RP1, and the tests in E1, S3, S6, S8, S18, P9, NP3 and NC16.

**I found no row for these.** The first four matter most.

| | Test | Pass |
|---|---|---|
| **A1** | **Every call, every caller.** List all the calls from the program itself, so that a new one cannot be missed. Try each as: nobody, Alex, an ended sign-in, Juniper's laptop, Rowan's laptop, a cut-off laptop | Each answer matches tables 1, 2 and 4. A call with no line in the list fails the run |
| **A2** | Juniper's laptop asks for Rowan's picture, day, ask and call, by their true ids. Then for ids that do not exist | The two answers are the same, byte for byte. One note for each true id, with no title |
| **A3** | A laptop's key **and** Alex's good sign-in on one call: own day, Rowan's day, "give 15". Again with a dead key | Own day only. Then nothing at all |
| **A4** | Make the record impossible to write. Open the front page, a day and a picture | No picture leaves home. Times and gaps still show |
| **A5** | Restart home and type nothing. Send pictures, open both pages, send a call for help, give 15 | Table 3, line by line |
| **A6** | Rowan guesses Alex's passphrase until refused. Alex signs in on their own phone, through the real proxy | Alex gets in. Rowan stays refused |
| **A7** | Take Sam out of the family file while Sam's page is open | Next call refused, pictures gone from the screen within a minute, Alex and both laptops untouched |
| **A8** | A help site stand-in is visited. Then search everything the server holds and prints, as whoever runs it | Nothing. No reason beside the gap either |
| **A9** | Sam opens only the front page, once with a picture on it and once in a gap. Then taps "Give 15" | A look at each child whose picture showed. None for the gap. The gift is not a second look |
| **A10** | Copy a picture's own link to a phone that is not signed in | The sign-in form. After signing in as a parent, the look is recorded |
| **A11** | Lock a picture away. Ask for it by its link as both parents and the child, through the page, a PDF and a search | Never opened. Both parents see that it is locked |
| **A12** | Ask each child, alone: "Who can see your pictures? Can Rowan? How do you know?" (or Juniper) | They can name both parents, and say no to the other child |

## To be decided

| # | Question | Suggested |
|---|---|---|
| **1** | Should children see which parent looked, from the first day? | **Yes.** It keeps design-v3's word, and costs little |
| **2** | Should both parents' names stand on the children's page, so that a third could never be added quietly? | **Yes** |
| **3** | Until the page lock exists, an open phone shows every child. Is that all right for now? | **Yes,** if no child knows a PIN |
| **4** | Does letting a kept picture go early need both parents? | **Yes.** Everything else on the page, either parent alone |
| **5** | If the laptops are ever to reach home from outside, may another company be able to read what passes? | Not yet. Decide on that day |

## Not worth building

- **Different powers for the two parents,** or a "view only" sign-in. A third kind of person means a third column in every table.
- **Both parents approving each change.** It blocks the kind changes as well.
- **A record nobody can alter.** Whoever owns the server wins.
- **A sign-in for the child.** Their laptop is enough, and it is one less thing to lose.
- **A pop-up when a parent looks.** One line on the page is honest. A pop-up is being watched twice.
- **An alarm for a key used from two places.** It would accuse a child on a guess.

## How far to trust this

- Rows marked MINE are one reader's judgement. The main ones are 1.7 and 1.8 with both a key and a sign-in, the words in 2.4, 3.3, 3.6, 7.1, and the names on both pages.
- Many rows rest on reviews that have not been agreed.
- Anything here about how the page is today was not checked. I did not look at the server or its code, so check that first.
- Nothing here was tried on a phone, a laptop or the home network. Rows 10.5 and 10.6 are not known to be true until RP1 is done.
