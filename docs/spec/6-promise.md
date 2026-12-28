# Joining, rejoining and removing a laptop. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened and nothing was run.** Some reviews quote code. Where one says only "this is what the code does", it was not taken as a promise.

**How complete it is:** 123 combinations in 11 tables, folded into 54 rows. A script checked that each combination fits exactly one row. Tables 4, 8, 14 and 15 are lists or plain grids. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** what happens to waiting pictures when a laptop joins again (`4-promise.md`, table 6), how long pictures are kept (`5-promise.md`), and which pages are private (`2-promise.md`).

## Three words

- **A place** is one child's account on one laptop. It is what really joins. Each child on each laptop is a separate place, joined with its own code.
- **Unjoined** means Leftajar is there but has no place: new, or the person was removed and added again. It takes no pictures.
- **Forgotten** means the laptop has a place but home no longer knows it: a parent cut it off, or home was rebuilt. It still takes pictures and cannot send them.

## The promise in twelve lines

1. No real child is joined until 0.2 has passed its gate and that child can say what is in the pictures.
2. Nothing joins without a parent's code, typed with the child there. Nothing ever joins by itself.
3. A code is for one child, works once, and dies after ten minutes.
4. No picture, minute or gap from before joining is ever kept or sent.
5. One child's things never reach the other. If a parent uses the wrong code, it is put right the same day.
6. Joining again for the same child loses nothing that was still on the laptop, even after home was rebuilt.
7. Joining again never gives back fun already used, if home or the laptop remembers it.
8. Help sites open, untimed and unmentioned, in every state here.
9. An unjoined laptop never looks healthy, and nobody is blamed for it. Somebody else or a full disk can cause it.
10. Anything an unjoined laptop tells home, its own page admits.
11. "Cut off" stops the laptop reaching home. It does **not** stop pictures being taken. Only Google's settings, or removing the person, do.
12. Nothing here deletes a Google account.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | A project decision, or a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been decided separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review or a plan says it, or I do ("mine") |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

**DOCUMENTED** and **GUESS** are used only for what ChromeOS or Google does. **Most of this file is PROPOSED:** very little about joining has been decided.

*design n* = `design-v3.md` section n. U, V, RA to RH = `TEST-PLAN.md`. D and G = `ACCEPTED-GAPS.md`. "Patch X" = `swarm/patches/one-X`. **"Must join first"** is the setting other files call `mustJoin`. **"Hello"** is the small message from an unjoined laptop. Juniper and Rowan are made up.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **A code for the wrong child shows one child's pictures to the other, for up to seven days.** The suggested answer (G19) is only "check the name". But each child is to be told "We will not show someone else", and the other child's own page would show them. In 0.2 the wrong child's fun is spent too | Table 4. Cut off, join rightly, and use the planned "remove these minutes" command (U24) the same day. **So that command is needed before a second child joins.** Better: put each child's label in Google's settings, so home refuses the wrong code (3.5) | Builder |
| **2** | **"Must join first" can shut a school site.** Listed homework is always free, but an unjoined laptop has no family list. Joining needs home. So if a full disk removes the child during a trip, the school's own sites could stay shut for a week | Keep "must join first". Before a trip: 5 GB free. During it, nobody is removed and nothing is reset. If it happens anyway: another device. Which sites open must stay in the one small replaceable function. Do not add a second homework list | Project: D6 |
| **3** | **"Cut off this laptop" sounds like "off", and is not.** The laptop goes on picturing the child, for nobody, and its waiting pictures may never grow old (`4-promise.md` finding 3) | Say it beside the button: "It can send nothing here. **It may still take pictures.** To stop them, take Leftajar off in Google's settings, or remove the person from the laptop." | Builder: words |
| **4** | **Plans disagree on "hello".** `redteam/3.md` wants it before a real child. `bypass-landscape/PLAN.md` says later. The roadmap's gate names only "must join first" | "Must join first" before a real child, as the roadmap says. "Hello" is second, and small. Until it exists, never tell a child "we get a message" | Builder |
| **5** | **After a reset or a removal, the old line stays for good.** Its "Still to arrive 12", or its old fault, can never clear. After a reset its old key still works, if anybody has a copy | Joining again after a removal ends with one more step: cut off the old line. Say so on the parent page when that child already has a silent line. The software must not cut it off by itself: they may have two laptops | Builder: words |
| **6** | **Guides disagree on "Block".** `FIRST-CHROMEBOOK.md` tells a parent to set Leftajar to Block. `retire-the-product/PLAN.md` says use only **Remove** until RE4 has been tried | Remove, everywhere | Owner of that guide |
| **7** | **A rebuilt home must give back the limits as well as the pictures.** One cure (E9) saves only the pictures. The other (`redteam/17.md` fix 1) also saves the limits, but only for laptops that join after it is in | Both, and the second one **before a child's laptop joins** (`backup-restore/PLAN.md` step 3) | Builder |
| **8** | **Should each child be joined on every laptop they may use?** `redteam/4.md` says yes. `shared-and-guest-devices/PLAN.md` says only where they use it most weeks, once the local PIN works | Until the PIN has passed its week: join every place that is used at all. After: most weeks only | Project |
| **9** | **The child is read the list before the laptop knows the number of days,** so it says "some days" where card 7 says a number | The parent says the number aloud. After joining, the page shows it | Project |

## 1. May this child be joined at all?

12 combinations, 4 rows.

| | Child | Version | Can say what is in the pictures, and has heard the promises | May it be joined? | Status and source |
|---|---|---|---|---|---|
| **1.1** | pretend | any | any | Yes. Tell any real child that it is a pretend child | WRITTEN: design 11, step 1. The telling: first laptop guide, D15 |
| **1.2** | real | 0.1 / 0.2, gate not passed | any | **No.** A child on Family Link, if on it, stays on it | DECIDED |
| **1.3** | real | 0.2 or later, gate passed | no | **No, not yet.** Change the words and try another day | WRITTEN: design 6, screens-child 3 and 10 |
| **1.4** | real | 0.2 or later, gate passed | yes | Yes. A parent and that child do it together | WRITTEN: design 6 and 9 |

"The gate" is the list in the roadmap. A school week with one child (design 11, step 4) comes after it, and any other child waits for that week to pass.

**The talk comes before the join,** each child alone, on the pretend child's laptop, so a real sample can be shown and nothing of the child's own is pictured (`child-experience/PLAN.md` step 5). The child's tap means "I have heard this". It is not consent, and must not be called that.

Joining again with nothing changed needs no second talk. Say why it happened, and that they are not in trouble. If anything more is watched than last time, read the new lines first (mine).

## 2. Is the code good?

10 combinations, 3 rows.

| | The code typed | Wrong tries just before | What happens | What the laptop says | Status and source |
|---|---|---|---|---|---|
| **2.1** | good | few | Accepted, once. Go to table 3 | See table 3 | WRITTEN: security-privacy 5 |
| **2.2** | used already / over ten minutes old / ended by a newer one / never existed | few | Refused. Nothing changes on the laptop or at home | "That code did not work. If somebody has made a newer one, use that. If not, make a new one on the parent page." The same words for all four | PROPOSED: patch RT24 |
| **2.3** | any | too many | Refused, and a good code is **not** used up. Laptops already joined carry on | "Too many wrong codes. Wait a few minutes" | PROPOSED to accept: `redteam/8.md`. "Not used up" is mine |

- Only a signed-in parent can make a code. It is shown with **the child's name beside it**, and the time it stops working.
- Each child has one good code. A newer one ends the older, and the page says so (patch RT24). The other child's code is not touched.
- A late reply for one child never changes the code or name on screen for the other (patch P10).
- **The code is never in Google's settings.** The child can read those, and a reset laptop would then join by itself and look healthy.
- Leftajar never asks for a parent's passphrase on a child's laptop. Only a code.

## 3. Pressing Join

16 combinations, 8 rows.

| | This account on this laptop is | The code is for | Google's settings say whose account it is | What must happen | What waits on the laptop | Status and source |
|---|---|---|---|---|---|---|
| **3.1** | new | the right child | any | Joins | Nothing waits | WRITTEN: design 9 |
| **3.2** | joined | any | any | **Refused: "This laptop has already joined."** The code is not used up. To change it, cut it off at home first | Untouched | PROPOSED: `redteam/3.md`, "What holds". Not using up the code is mine |
| **3.3** | forgotten by home, was the right child | the right child | any | Joins again | **Everything arrives,** at its own time. Limits and today's count stay | `4-promise.md` 6.3. Limits: V86 |
| **3.4** | forgotten by home, was the wrong child | the right child | any | Joins, rightly this time | **Deleted.** It is filed under the other child, and nothing filed under one ever goes to the other | DERIVED from `4-promise.md` 6.4 |
| **3.5** | new / forgotten by home, was the right child / forgotten by home, was the wrong child | the other child | yes | **Refused before the code is used up:** "That code is for a different child." | Untouched | PROPOSED: `redteam/4.md` G |
| **3.6** | new | the other child | no | **Joins wrongly.** The laptop shows the child's name, large, and asks the parent to check it. Table 4 | Nothing waits | PROPOSED to accept: G19 |
| **3.7** | forgotten by home, was the right child | the other child | no | The page says **first** whose laptop it was, and that another child's code deletes what waits. Then it joins wrongly | **All deleted.** None reaches either child | `4-promise.md` 6.4, V60 |
| **3.8** | forgotten by home, was the wrong child | the other child | no | Joins wrongly again. The name shows | Arrives under the wrong name. Put it right by table 4 | DERIVED |

**"Cut off" and "home was rebuilt" look the same to the laptop,** so both count as forgotten.

### What a good join does, in order

1. Checks it has room to save, then uses the code (U7).
2. Learns home's time, so that the first minute is stamped rightly.
3. Drops anything half done for another child, a picture being taken included (patch E12).
4. Saves its place. **Only then** says "This laptop has joined. It belongs to Juniper."
5. Fetches the limits (0.2) before it counts a minute. A place with no limits yet shuts nothing (U40).
6. Tries the first picture at once. The set-up page itself is never pictured.
7. The parent page shows the laptop's name and when it joined. The parent waits for one picture under the right name.

The laptop is named for itself, "Blue laptop", never for a child.

## 4. Joined to the wrong child: putting it right

The laptop says "It belongs to Rowan", but it is Juniper's.

| | Step | Why | Status and source |
|---|---|---|---|
| **4.1** | **Stop using it.** Sign Juniper out | Every minute goes to Rowan | PROPOSED: `tune/18.md` |
| **4.2** | Cut off that line, under **Rowan**. Only the one just made | Joining is refused otherwise (3.2) | PROPOSED: `redteam/4.md` G |
| **4.3** | Make a code under **Juniper**. Sign in, join, and read the name aloud | 3.4 | PROPOSED: the same |
| **4.4** | Remove the wrong minutes from Rowan's day with the command, the same day | Each child is promised the other will not see | PROPOSED (mine): finding 1. Until the command exists, they go when their days are up |
| **4.5** | In 0.2, give Rowan back the fun that was counted | It was not theirs | PROPOSED (mine) |
| **4.6** | Tell each child concerned what happened | A grown-up's mistake, not theirs | PROPOSED (mine) |

**Never** move pictures from one child to the other, by hand or by program. A mistake in that would be worse. The cost: Juniper's minutes from the mix-up are lost, waiting ones included.

## 5. Joining stops halfway

8 combinations, 4 rows.

| | Where it stopped | Next, the parent types | What happens | Status and source |
|---|---|---|---|---|
| **5.1** | home did not answer, or it was not our server / the laptop has no room to save | the same code | Works, if it is still under ten minutes old. The laptop must check it has room **before** it uses the code | PROPOSED: U7, `redteam/20.md` |
| **5.2** | home said yes, but the answer was lost | the same code | Refused as used. The words in 2.2 already say what to do | DERIVED |
| **5.3** | home did not answer, or it was not our server / the laptop has no room to save / home said yes, but the answer was lost | a new code | Works. **One line on the parent page, not two** | DERIVED: the same laptop and child is the same place. Patch P1 calls trying again harmless |
| **5.4** | joined and saved, then the laptop stopped | any | It is joined. As 3.2 | DERIVED |

A web page answering in place of our server, such as hotel Wi-Fi, counts as "not our server".

## 6. What state is it in?

9 combinations, 6 rows.

| | The laptop holds | Home | Pictures | Limits (0.2) | The sign | The parent page | Status and source |
|---|---|---|---|---|---|---|---|
| **6.1** | a place | knows that place, or an old one here | Taken and sent | Hold | "Pictures are on" | "Last heard from", just now | WRITTEN: design |
| **6.2** | a place | knows no such place | **Taken, kept, not sent** | The saved ones hold | `!` "Pictures are on, but home has forgotten this laptop. A grown-up can click here." | No line, or a line marked as cut off | PROPOSED: `redteam/17.md` fix 4. Kept: V24 |
| **6.3** | a place | cannot be reached | Taken, kept, not sent | The saved ones hold | "Pictures are on" | The last time it was heard | WRITTEN: design 8 |
| **6.4** | no place / a place it cannot read | knows that place, or an old one here | None | Table 7 | `!` "Leftajar is not set up yet. A grown-up can click here." | The old line stops at its last time. With "hello": "A laptop is using Juniper's account and has not joined" | PROPOSED: `redteam/3.md` fix 1 |
| **6.5** | no place / a place it cannot read | knows no such place | None | Table 7 | The same | With "hello": the same red line. Without: nothing | PROPOSED: the same |
| **6.6** | no place / a place it cannot read | cannot be reached | None | Table 7 | The same | **Nothing. Nobody at home can know** | DERIVED |

- "Cannot read" is a fault of ours. It is treated as unjoined, and noted on the set-up page for a grown-up.
- **Forgotten is not unjoined.** Fun is not shut because home forgot a laptop. That would punish a child for our fault.
- An unjoined laptop keeps **no** picture, minute, gap or question, so nothing from that time can arrive later.

### What "hello" may say

Which child's label, which installation, which version. **Nothing else, ever:** no page, no title, no "in use". It is the same whether the child is on a game or on Childline. At most one every ten minutes. It can never join anything.

The set-up page must own up to it: "Until then it takes no pictures. It only tells your grown-ups that it is waiting to be joined." The red line offers causes and never picks one: "It may have been reset, or the account was added again, or the laptop was full." It goes when that installation joins, or after 30 days.

## 7. What opens on an unjoined laptop

32 combinations, 5 rows.

| | Must join first? | The page | Home | What happens | Status and source |
|---|---|---|---|---|---|
| **7.1** | any | a help site | any | Opens. Never timed, pictured or mentioned | DECIDED. U40, V71 |
| **7.2** | any | Google's homework, search or sign-in | any | Opens. A search naming a help service opens too | DECIDED for homework. PROPOSED for search and sign-in: U40 |
| **7.3** | 0.1, no such setting / 0.2, off / 0.2, not known yet | the school's own site / anything else | any | Opens, with no limit. Ask Chrome again for the setting, and never lock on a guess | PROPOSED: `redteam/3.md` fix 1b |
| **7.4** | 0.2, on | the school's own site | any | **OPEN: finding 2.** As planned: shut until a parent joins it | D6 is still open |
| **7.5** | 0.2, on | anything else | any | Shut: "This laptop is not set up yet. Homework works. Ask a grown-up to join it." | D6 is still open. Words: `redteam/3.md` |

If D6 is agreed, the setting is on for a real child and off for the pretend child. It is a starting state chosen by a parent, not software taking time away. The "not set up yet" page always gives the way to help: a link, and 0800 1111.

## 8. Seven ways it ends

Every square filled.

| | What happened | Pictures | Not sent yet | Limits (0.2) | The line at home, and its key | To come back | Status and source |
|---|---|---|---|---|---|---|---|
| **8.1** | **A parent cuts it off at home** | **Still taken,** kept on the laptop | Kept until too old | Saved ones hold | Gone from the list at once. The key is dead at the next call. Pictures already home stay until their days are up. Any other laptop of the child's carries on | New code, same child: all arrives | PROPOSED: patch RT9, U63, V24 |
| **8.2** | **The person is removed** at the sign-in screen, by anybody, or by a full disk | Stop | **Lost,** Downloads too | Gone. Table 7 | Silent. Cut it off | Table 11, then a new code | DOCUMENTED, not seen. G28 |
| **8.3** | **The laptop is reset** | Stop, for everybody on it | **Lost,** for everybody | Gone | Silent, for each child. Cut off each | Row 10.4 | WRITTEN: design 8. G27 |
| **8.4** | **Leftajar's row is removed in Google,** or the child is moved to a unit without it | Stop when the setting arrives: minutes, or up to a day (GUESS) | **Lost** | **None at all.** "Must join first" cannot help: none of our code is left | Silent. No last message is possible | Row back, then a new code. It counts as a new laptop | DOCUMENTED in part. RF3, RE4, G41 |
| **8.5** | **Google suspends the child's account** | Go on until sign-out | On the laptop, out of reach | Saved ones hold until sign-out | Silent after sign-out. **Leave it** | Restore the account. No new code should be needed. **Never remove the person first** | GUESS: RF1 |
| **8.6** | **Home is rebuilt empty** | Go on, kept | Kept. **Up to seven days to mend it,** fewer in a busy week | Saved ones hold | Gone | Same family file and same child labels. A code for each place | PROPOSED: V60, V86 |
| **8.7** | **Home is switched off for good** | **Go on, seen by nobody** | Kept until home answers, which it never will | Saved ones hold for ever | Gone | Must not happen: do 8.4 on every laptop **first** | PROPOSED: `retire-the-product/PLAN.md` |

**Taking a child out of the family file** is not a way to remove a laptop. Do it last, after their last picture has gone. Until then that child must still be able to open their own page.

**Only 8.1 can be done from a phone in a moment and wholly undone.** So a parent will reach for it. Finding 3 matters for that reason.

## 9. Which one should a parent use?

8 combinations, 6 rows.

| | Why | Pictures still on the laptop | Do this, in this order | Status and source |
|---|---|---|---|---|
| **9.1** | mending a fault, or a pause | any | **None of table 8.** For a fault: turn it off and on, then ask. For a pause: if the family used Family Link, put its limits back, then the child signs out and uses the old account | PROPOSED: G28, `child-experience/PLAN.md` step 7 |
| **9.2** | replaced, sold or broken | none | Copy Downloads. Join the new one. Remove the person, or reset the old one. **Cut off the old line under each child who used it** | PROPOSED: patch RT9, `redteam/10.md` |
| **9.3** | replaced, sold or broken | some, or nobody knows | If it still works: at home, on, until "Still to arrive" has gone. Then as 9.2. If it will not turn on, those pictures are lost: say so to the child | DERIVED from G28 |
| **9.4** | lost or stolen | any | **Do not wait for pictures.** Google password and sign-in cookies first, then cut it off. Tell the child it is not their fault. When it comes back, table 10 | PROPOSED: `redteam/9.md` |
| **9.5** | this child is stopping for good | none | If the family used Family Link, its limits on first. Remove Leftajar's row in Google. See the sign gone on **every** laptop. Then cut off each line. Home stays on for the days kept and one more, with the child still in the family file | PROPOSED: `retire-the-product/PLAN.md` |
| **9.6** | this child is stopping for good | some, or nobody knows | Wait for them first, or tell the child they will be lost. Then as 9.5 | PROPOSED: the same |

**Row 9.5, in 0.2:** there are no limits from the moment the row goes. So the old account's limits come first, and a parent watches one bite.

## 10. Something comes back

6 combinations, 4 rows.

| | What came back | Somebody else may have used the child's account | What must happen | Status and source |
|---|---|---|---|---|
| **10.1** | a lost laptop | no | Use it. If it was cut off, a new code. The child's missing minutes arrive | PROPOSED: `redteam/9.md` E |
| **10.2** | a lost laptop | yes | Police first, if they want it. **Then reset it before it is used at home,** or a stranger's browsing arrives as the child's. Then as 10.4 | PROPOSED: the same |
| **10.3** | the person, added again at the sign-in screen | any | Unjoined: table 7. A new code. **A new line beside the old one: cut off the old one.** Fun already used today still counts. If somebody else knew the password, change it | PROPOSED: V21, `redteam/4.md`, `platform/8.md` |
| **10.4** | the person, after a full reset | any | **A parent signs in first,** turns guest off and limits who can sign in. Then each child who uses it is added and joined with their own code. Cut off every old line. If a child or stranger signed in first, reset it again | PROPOSED: G27, `topics/bypass.md` |

Time between being cut off and joined again shows as "No word". That is a known small gap (fix queue S9). Nobody asks the child about it.

## 11. Can a child come back alone?

After the person was removed, or the laptop reset.

12 combinations, 4 rows.

| | The laptop's owner is | Child knows the Google password | "Must join first" | Can the child get back alone? | What they then have | Status and source |
|---|---|---|---|---|---|---|
| **11.1** | a Family Link child | any | any | No. ChromeOS asks for a parent access code | A parent is there, so join it then | DOCUMENTED, not seen |
| **11.2** | a parent / any other account, or it was just reset | no | any | No. **Homework waits until a parent types the password.** Every parent must be able to reach it | A parent is there, so join it then | DOCUMENTED for the laptop. That Google asks each time is a GUESS |
| **11.3** | a parent / any other account, or it was just reset | yes | on | Yes | Help and Google's homework. Fun shut. No pictures | The same. Shut: D6 |
| **11.4** | a parent / any other account, or it was just reset | yes | off | Yes | **Everything, no limits, no pictures. Must not be possible for a real child** | The same |

**This is why the parent keeps the Google password and the child gets a PIN for that laptop.** It is the real lock. "Must join first" is the second one. "Limit who can sign in" does not stop a child whose name is still on the list.

## 12. What the day remembers

4 combinations, 4 rows.

| | Home's records | The laptop's own copy | Fun already used today | Limits | Unanswered questions | Status and source |
|---|---|---|---|---|---|---|
| **12.1** | still there | still there | Stays | Stay | Stay until they end by themselves | WRITTEN: V24, `4-promise.md` 6.3 |
| **12.2** | still there | gone: person removed, or reset | Home's count stays. **Joining again never buys fun.** Minutes that never got home are lost, in the child's favour | Arrive with the join | Those that got home stay | WRITTEN: V21, `topics/bypass.md` |
| **12.3** | rebuilt empty | still there | The laptop's count stays | **The laptop's last ones hold** until a parent saves new ones, and new ones always win | Can still be answered, or end. They never block a new one | PROPOSED: V86, `redteam/17.md` C |
| **12.4** | rebuilt empty | gone: person removed, or reset | Starts again at none. Nothing anywhere remembers | None. A parent sets them the same day | None | DERIVED |

A question for more time still ends when that day of play ends. No rejoin makes an old one block a new one.

## 13. More than one child or laptop

Ask this for each child and each laptop.

6 combinations, 6 rows.

| | This child uses this laptop | They are joined on it | What must be true | Status and source |
|---|---|---|---|---|
| **13.1** | most weeks | yes | Right | PROPOSED: `redteam/4.md` |
| **13.2** | most weeks | no | **Join it.** Otherwise no pictures and no limits there | PROPOSED: the same |
| **13.3** | now and then | yes | Right. Its line is often silent, and that is not a fault | PROPOSED: the same |
| **13.4** | now and then | no | **OPEN: finding 8** | Two plans disagree |
| **13.5** | never | yes | Wait for its pictures, remove the person, cut off the line | DERIVED |
| **13.6** | never | no | Right. If a parent owns the laptop, "Limit who can sign in" keeps that child off it | PROPOSED: `redteam/4.md` |

- One pot of fun for each child, over all laptops. A second laptop gives no second pot, as far as home can see it (G32).
- "Stop fun" and "Give 15" go to the **child**, on every laptop. If one laptop is silent: "On one laptop, not on every one yet" (V87).
- Cutting off one place leaves the others alone. A stolen laptop that two children used must be cut off **twice**.
- A picture shows whose account it was, not who was sitting there (G14).

## 14. What must never need a new code

| What happened | Still joined? | What was waiting | Status and source |
|---|---|---|---|
| Lid shut, sign-out, restart, flat battery | Yes | Kept | WRITTEN: design 11. Sign-out was seen on our test machine |
| Our worker stops or fails | Yes | Kept | DERIVED from design 11 |
| Leftajar updates, or an update is undone | Yes | Kept, and sent by the new version | WRITTEN: design 11, G3 |
| Chrome or ChromeOS updates | Yes | Kept | WRITTEN: V98 |
| Away for a week, or home off for sixty days | Yes. A place has no end date | Kept as long as its days last | WRITTEN: U18 |
| The laptop's clock is wrong | Yes | Kept | WRITTEN: V33 |
| The disk is full, but the person is still there | Yes | Oldest may go | WRITTEN: V52 |
| A parent's passphrase, name or phone changes | Yes. **So after a break-in, also look for laptops nobody remembers** | Kept | PROPOSED: `redteam/8.md` |
| Limits, days kept or the child's shown name change | Yes. The child's **label** must never change | Kept, unless now too old | DERIVED |
| **Home's web address moves** | **Yes** | Kept, and sent once Google delivers the new address | DECIDED that it be painless and tested. Not yet tried |
| The address goes missing from Google's settings | Yes. Goes on with the last good one | Kept | PROPOSED: `redteam/22.md` patch A |
| **A new signing key** | **No. Every place joins again** | **Lost,** unless they go home first | PROPOSED: V45. So settle the key before anybody joins |

## 15. What each person reads

| State | The child | A parent |
|---|---|---|
| **Before joining, first time** | The list, read aloud. Then "We have read this. Join and start pictures" | The code, the child's name, and when it ends |
| **Just joined** | "This laptop has joined. It belongs to Juniper." The sign says "Pictures are on" | The laptop's name and when it joined |
| **Unjoined** | "This laptop is not set up yet. Homework works. Ask a grown-up to join it." | "A laptop is using Juniper's account and has not joined. No pictures or limits there." Only once "hello" exists |
| **Forgotten** | "Pictures are on, but home has forgotten this laptop. A grown-up can click here." | Nothing for that laptop. If home was rebuilt, "No laptop joined" |
| **Forgotten, set-up page** | "Join it again with a new code for Juniper. Pictures not yet sent are then kept. A code for another child deletes them." | The same page |
| **Cut off by a parent** | As forgotten. **A parent tells them in person first,** or it reads as a fault | "It can send nothing here. It may still take pictures." |
| **Silent** | Nothing: it is off | "Last heard from Tuesday 20:05". Never "removed", never "switched off by Juniper" |
| **Leftajar taken off** | The sign is gone, with no reason. **So a parent must say so first** | The same as silent |
| **Lost or stolen** | "It is not your fault." In person. If it was open: somebody may have seen their pictures and messages | The stolen laptop page, in order |

## What ChromeOS and Google do

Read for us in `platform/8.md`, `redteam/4.md` and `redteam/22.md` on 22 December 2026. I did not open these again. **None has been seen on a real Chromebook.**

| Claim | Mark |
|---|---|
| Two presses at the sign-in screen remove anybody who is signed out, is not the owner and is not the only person. No password. Read in the source of Chrome 158 | DOCUMENTED: [the rule](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ash/login/screens/user_selection_screen.cc#L170-L192), [the button](https://github.com/chromium/chromium/blob/158.0.8127.138/ash/login/ui/login_remove_account_dialog.cc#L280-L310) |
| A parent access code is asked for only if a Family Link child owns the laptop | DOCUMENTED: [source](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc#L32-L56). One of Google's help pages says a *password* |
| A nearly full Chromebook may delete a person by itself | DOCUMENTED: https://support.google.com/chromebook/answer/1059242?hl=en-GB, no date shown |
| After a reset, the first person to sign in owns the laptop | DOCUMENTED: https://support.google.com/chromebook/answer/183084?hl=en-GB, no date shown |
| When Google's settings no longer name an extension, Chrome removes it | DOCUMENTED: [source, Chrome 160](https://github.com/chromium/chromium/blob/160.0.8195.16/chrome/browser/extensions/external_provider_manager.cc) |
| Removing the person takes our saved place and pictures too | GUESS: V21 |
| What the console's Block button really sends | Not known: RE4 |

## Tests

**Already planned:** U7, U15, U18, U24, U25, U40, U63, V20, V21, V24, V45, V60, V71, V86, V87, V98, RA1, RC1, RE4 to RE6, RF1, RF3, and Q3 in `4-promise.md`. I did not find these in `TEST-PLAN.md`:

| | Do | Pass |
|---|---|---|
| **J1** | Home accepts the code, then the line is cut before the answer. Same code, then a new one | Refused, then joined. One line at home, not two |
| **J2** | On a joined laptop, type a good code for each child in turn. Then use the same codes elsewhere | "Already joined" twice, nothing deleted. Both codes still work |
| **J3** | Join Juniper's laptop to Rowan. Three minutes. Follow table 4 | Neither child's page, nor any link, shows the other's three minutes. Rowan's fun is as before |
| **J4** | With the label set: a new laptop, and a forgotten one with 20 waiting, each given the other child's code | Refused both times. The code still works on the right laptop. All 20 still there |
| **J5** | Unjoined, "hello" on. Ten minutes on a game, ten on the Childline stand-in, ten left alone. Compare every message | The same but for the time. Three facts, no more |
| **J6** | "Must join first" on, home off for three days. Help, a document, a game. Then join | Help and the document open, the game is shut. Nothing from the three days ever arrives |
| **J7** | 12 pictures waiting. Remove the person, add them, join again | The old line can be cut off. "Still to arrive 12" is not counted for the new one. Used time unchanged |
| **J8** | 20 waiting. Move home to a new address, then change Google's setting an hour later | No new code. All 20 arrive. No page of ours, at either address, is pictured |
| **J9** | Cut off one place of several | The others send, count and answer as before |
| **J10** | Show the "Cut off" question to somebody who did not build it. Ask: "Will it still take pictures?" | They say yes |

**First three to write:** J3, J4, J2. **On a real laptop first:** RA1, then the short form of V21 in `platform/8.md`. They settle table 11.

## Not worth building

- **Joining by itself after a reset.** It hides the one event a parent needs to know about.
- **Moving pictures between children.** Table 4 is enough.
- **"Cut off" that wipes the laptop's pictures.** A fault at home, or an old backup, would then destroy real days.
- **A secret code for joining away from home.** One more thing to leak, for a rare trip.
- **Shutting fun when home forgets a laptop.** It punishes the child for our fault.
- **An alarm for a silent laptop.** Most silence is a shut lid.
- **Guessing that a new laptop replaces an old one.** Ask a parent to cut the old one off.
- **Code to stop a person being removed.** Ours does not run at the sign-in screen. Paying to enrol probably does not stop it either.
