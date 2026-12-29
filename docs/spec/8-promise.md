# The child's sign on the toolbar. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened and nothing was run.** Some reviews and patch notes quote code. Where one says only "this is what the code does", it was not taken as a promise.

**How complete it is:** 160 combinations in tables 1 to 8, folded into 43 rows. A script checked that each combination fits exactly one row. Tables 9 to 12 are lists. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** which pages are private (`2-promise.md`), what a gap is called (`3-promise.md`), and how failed minutes are counted (`3-promise.md`, section 9).

## The promise in twelve lines

1. The sign is an eye with a page beside it. It is there whenever Leftajar is, wherever Chrome has a place for it.
2. It answers one question: **is this page being pictured?**
3. **If it says "No pictures of this page", no picture of that page is taken.** No exception.
4. If it cannot tell, it says pictures are on. That mistake is the safe one.
5. Help sites, banks, sign-ins, passwords and new tabs all look exactly the same.
6. "!" means only one thing: a grown-up is needed. A private page can never cause it.
7. It never blames the child.
8. It is steady. No flash, sound, count or pop-up when a picture is taken.
9. What it shows about a page stays on the laptop. It is never saved, sent or noted.
10. Clicking it always leads to the child's pictures or to a plain reason, and always to a way to get help.
11. If the sign breaks, pictures and hellos to home go on, except where that would break line 3.
12. Limits do not change it.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Two notes clash when the sign cannot be redrawn.** The fix queue (E6) says a failed redraw "must not stop the picture". But if the sign is stuck on "No pictures of this page", that picture breaks line 3 | Skip the picture **only** then, and count a fault, so ten in a row raise the alarm. In every other case picture as normal (table 5). I know of no way a child could cause this | Builder |
| **2** | **"Pictures are not working" is not always true.** If the laptop can save pictures but not its settings, pictures are kept and still count as trouble (`4-promise.md` 3.2) | One wording that is true for every cause (section 10) | Builder, then try it on each child |
| **3** | **Nothing decides a private page while pictures are broken.** `2-promise.md` N4 leaves it open. `3-promise.md` guesses | The page wins: "No pictures of this page", and no "!" there. A frightened child must not see a red mark beside Childline. It comes back on the next ordinary page (1.5) | Builder |
| **4** | **Minutes left on the sign?** `child-ux.md` puts "42m" on it. design-v3 describes a steady eye and no number | **No number.** "!" and "42m" share one small space. A number on a help page would look like counting, and one stuck on "2" was seen in the lab | A parent: question 1 |
| **5** | **Split screen.** "Pictures are on" beside an open Childline is true of the other half, but may frighten | On **every** split screen: "Pictures are on, for the half you are using." (table 7) | Builder, before a real child |
| **6** | **"Not set up yet" does not say whether pictures are taken** | Add it: "Leftajar is not set up yet, so it takes no pictures. A grown-up can click here." True on every page, so help pages need no special case | Builder |

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words or the test plan says it. No separate decision has been taken |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a patch note or another promise file says it |
| **MINE** | Nobody has said it. A guess to be agreed |

*Card* means the sign words in `topics/screens-child.md`, sections 4 and 9. U, V, B and R numbers are rows in `TEST-PLAN.md`. E numbers are in `FIX-QUEUE.md`. `17.md` and the like are in `redteam/`.

## The seven things it can say

| Name | Drawing | Mark | Words when pointed at | Status |
|---|---|---|---|---|
| **On** | Eye and page | None | "Pictures are on. Click to see them." | WRITTEN: card sign.on |
| **Not this page** | Eye, page crossed through | None | "No pictures of this page." | WRITTEN: card sign.off. No mark: MINE |
| **Trouble** | Eye and page | ! | Section 10. As proposed today: "Pictures are not working. It is not your fault. You can tell a grown-up." | WRITTEN: card sign.bad. Last sentence PROPOSED: `14.md` |
| **Forgotten** | Eye and page | ! | "Pictures are on, but home has forgotten this laptop. A grown-up can click here." | PROPOSED: `17.md` fix 4 |
| **Not set up** | Eye and page | ! | "Leftajar is not set up yet, so it takes no pictures. A grown-up can click here." | PROPOSED: `3.md`. The middle is MINE |
| **Starting** | Eye and page | None | "Leftajar is starting. If this stays, tell a grown-up. It is not your fault." | PROPOSED: `16.md` change 3 |
| **No sign** | | | | Leftajar is not on this account |

- **The drawing is about the page. The mark is about Leftajar.** Only "Not this page" changes the drawing. DERIVED.
- **Words must be there every time.** Pointing at the sign must never show only the name "Leftajar". DERIVED. (The notes to patch E6 found the words missing on ordinary pages. I did not find it in the fix queue.)
- **Shape and words carry the meaning,** never colour alone. PROPOSED: `tune/20b.md`.
- **Never a camera picture.** It would read as "it is watching me". WRITTEN: card.
- **One wording for every age.** The card has a younger set, but the words appear only on pointing. MINE.

---

## 1. What does it say?

What goes in:

- **Leftajar is:** not on this account, starting, unable to start, not joined, or joined.
- **Pictures are:** all right, or failing (the count is full).
- **Home:** knows this laptop, cannot be reached, or has forgotten it.
- **The page in front is:** ordinary, private, or cannot tell (table 2).

90 combinations, 8 rows. Each case fits one row only.

| | Leftajar | Pictures | Home | Page | Says | Combinations | Status and source |
|---|---|---|---|---|---|---|---|
| **1.1** | not on this account | any | any | any | **No sign** | 18 | DERIVED |
| **1.2** | starting | any | any | any | **Starting** | 18 | PROPOSED: `16.md` |
| **1.3** | unable to start | any | any | any | **Trouble** | 18 | WRITTEN: U5 forbids "Pictures are on". "!": `20.md` test 10 |
| **1.4** | not joined, or joined in a way it cannot read | any | any | any | **Not set up** | 18 | WRITTEN: RC1. `6-promise.md` 6.4 to 6.6 |
| **1.5** | joined | any | any | private | **Not this page** | 6 | WRITTEN when all is well. When failing or forgotten: MINE, finding 3 |
| **1.6** | joined | failing | any | ordinary, or cannot tell | **Trouble** | 6 | WRITTEN: U3, U5, U6. Before "forgotten": `17.md` |
| **1.7** | joined | all right | has forgotten it | ordinary, or cannot tell | **Forgotten** | 2 | PROPOSED: `17.md` |
| **1.8** | joined | all right | knows it, or cannot be reached | ordinary, or cannot tell | **On** | 4 | WRITTEN: card. Home away: `14.md`, `6-promise.md` 6.3 |

- **Home being away changes nothing.** Pictures *are* on. What waits is explained on My pictures.
- **Being left alone changes nothing.** It still says "On", though no picture is due. A sign that changed after two minutes would teach a child to sit still. MINE.
- **An update waiting changes nothing.** PROPOSED: `tune/17.md`, under "Never".
- **Two windows, two signs.** Each speaks for its own page. "!" shows in every window whose page is not private. DERIVED.
- **Starting is short.** If it is still there after a minute, something is wrong. The figure is MINE.

## 2. What does the sign think of the page?

The sign must use the **same judgement as the camera** (WRITTEN: card), with one difference: where the camera is unsure, it takes no picture, and the sign says "on".

8 combinations, 5 rows.

| | The address | Looking inside gave | Camera | Sign | Counts as a fault? | Status and source |
|---|---|---|---|---|---|---|
| **2.1** | private by itself | anything, or nothing yet | No | **Private** | Never | WRITTEN: card, RB7. Judge the address first, so a slow help site is still crossed: patch E6 |
| **2.2** | ordinary | nothing private | Yes | **Ordinary** | No | WRITTEN: card |
| **2.3** | ordinary | something private that counts | No | **Private** | Never | WRITTEN: design 3 |
| **2.4** | ordinary | no answer in time | No | **Cannot tell**, so "on" | No | WRITTEN: card. PROPOSED in detail: E6, `3-promise.md` |
| **2.5** | ordinary | Chrome refused the look | No | **Cannot tell**, so "on" until the count is full, then Trouble | **Yes**, 30 minutes | WRITTEN: card and U3. See the note below |

**Note on 2.5.** Patch E6 keeps "No pictures of this page" when Chrome refuses. The card and `3-promise.md` say "on". Both are safe. But if Chrome refused everywhere, the first would tell a child for ever that every page is private, and "!" would never show. Follow the card, together with the count.

| Kind of page | Sign | From |
|---|---|---|
| Help site, or a help site in any frame, seen or hidden | Not this page | design 3 |
| Search naming a help service | Not this page | Rule 9, U1, V6 |
| Any other search, or words typed and not yet searched for | On | `2-promise.md` S6, S7 |
| Bank, sign-in page, password box, in the page or in a frame that shows | Not this page | design 3 |
| The same in a **hidden** frame, as in Google Docs | **On** | design 3 |
| New tab, Chrome settings, blank tab, a file opened from the laptop | Not this page | Card. The last two DERIVED: they are left out by address |
| Leftajar's own pages, and the parents' page | Not this page | `2-promise.md` K14, E1 |
| A page still opening | By the address it is going to | `3-promise.md` section 5 |
| A page the child has made private on purpose, such as a made-up sign-in | Not this page | Kept on purpose. **Hiding this would be secret watching:** `ACCEPTED-GAPS.md`, "Never build" |

## 3. When must it change?

8 combinations, 5 rows. "Told" means Chrome said something happened: a new address, tab, window or page load.

| | Page was | Page is now | Told? | By when | If late | Status and source |
|---|---|---|---|---|---|---|
| **3.1** | either | the same kind | either | No change, not even a flicker | | DERIVED: steady |
| **3.2** | ordinary | private | yes | Within 2 seconds | Safe: it says "on" and nothing is taken | The figure is MINE. The lab saw up to 2 |
| **3.3** | ordinary | private | no, such as a password box opening | By the next minute | Safe | PROPOSED: `2-promise.md` N5 |
| **3.4** | private | ordinary | yes | Within 2 seconds, **and always before the first picture** | **Breaks line 3** | DERIVED |
| **3.5** | private | ordinary | no, such as after signing in | **Before the first picture** | **Breaks line 3** | PROPOSED: E6 |

So the order each minute is: judge the page, mend the sign, take the picture. Never the other way round.

| Other changes | By when | Status |
|---|---|---|
| The count fills, or a picture clears it | The same minute, on **every open page**, not only the one in front | DERIVED |
| Joined | "!" goes at once, everywhere | WRITTEN: `1.md`, `6-promise.md` |
| Home says it does not know this laptop | The same minute | DERIVED. Not when home is only silent |
| Joined again | "Forgotten" goes at once | DERIVED |
| Leftajar or Chrome starts, updates or wakes | Every page in front is judged afresh. None is left on "Starting", or on what it said before | MINE |
| 50 address changes at once | Right for the last page | WRITTEN: U59 |

## 4. When does "!" for trouble come and go?

"Limit" is 10 failed pictures or saves in a row, or 30 minutes of refused looks. The counts are kept apart (`3-promise.md`, section 9).

15 combinations, 6 rows.

| | Before | This minute | After | Status and source |
|---|---|---|---|---|
| **4.1** | any | A picture was taken **and saved** | **No "!".** Counts at nought | WRITTEN: U3. "And saved": U6, E5 |
| **4.2** | below the limit | A real fault | No "!". One more counted | WRITTEN: U3, nothing at 29 |
| **4.3** | one short of the limit | A real fault of that kind | **"!"** | WRITTEN: U3 |
| **4.4** | "!" | A real fault | "!" stays | DERIVED |
| **4.5** | any | Private page, or laptop not in use | No change, either way | WRITTEN: U3, 125 minutes and the mixed run |
| **4.6** | any | A restart | No change. Restarting is not mending | PROPOSED: `3-promise.md` |

- "No change" in 4.5 is about the count. While the private page is in front, "!" is not drawn (1.5).
- If settings cannot be saved, 4.1 does not clear it: that is a fault of its own (`4-promise.md` 3.2).
- 4.6 may fail when the laptop is too full to save the count. Then "!" may return only after ten more minutes. Accept it.
- Clicking the sign never clears "!". There is no "OK" that hides a fault. MINE: the card lists an [OK] button, which belongs on a page.
- If our timer stops altogether, as in the clock fault in `must-fix.md`, nothing is left to change the sign. It says "on" with no picture. Untrue, but on the safe side.

## 5. If Chrome refuses to redraw the sign

6 combinations, 3 rows.

| | Last drawn on this page | The page now | The picture | Status and source |
|---|---|---|---|---|
| **5.1** | anything | private | None, as always | WRITTEN: design 3 |
| **5.2** | "Starting", or any words but "No pictures" | ordinary | **Taken** | WRITTEN: U4 |
| **5.3** | "No pictures of this page" | ordinary | **Skipped,** and counted as a fault | MINE: finding 1 |

**In every row** the hello to home, sending and updates go on. WRITTEN: U4. A redraw that hangs counts as refused after one second (PROPOSED: patch E6).

## 6. Is it true? The check to run on every test

For each minute and each window, compare what the sign said at the moment of the picture with whether that page was pictured. **This one check is worth more than all the others.**

14 combinations, 8 rows.

| | The sign said | Pictured? | Verdict |
|---|---|---|---|
| **6.1** | Not this page | yes | **Never.** The worst thing it could do. Stop the release |
| **6.2** | Not set up | yes | **Never** |
| **6.3** | Starting | yes | A fault. The sign is mended before the camera (3.5), unless Chrome refused (5.2) |
| **6.4** | Trouble | yes | Allowed for the one picture that clears it, or while only settings cannot be saved |
| **6.5** | On, or Forgotten | yes | Right |
| **6.6** | No sign | yes | Allowed only where Chrome gives it no place (table 9), and the child has been told |
| **6.7** | On, or Forgotten | no | Allowed. Safe, and expected: not in use, the page still opening, a fault still being counted, a window beyond the eighth |
| **6.8** | Anything else | no | Right |

6.7 must stay the exception. If an ordinary page in use says "on" for ten minutes with no picture of any kind, something is wrong that ought to have been counted.

## 7. Split screen

Chrome pictures only the half in use. One toolbar serves both halves. This table is for a joined laptop with nothing wrong.

9 combinations, 2 rows.

| | Half in use | Other half | Says | Status and source |
|---|---|---|---|---|
| **7.1** | private | anything | "No pictures of this page." The other half is not pictured either, so this is true of both | WRITTEN: card. `2-promise.md` H4 to H6 |
| **7.2** | ordinary, or cannot tell | anything | "Pictures are on, **for the half you are using.**" | MINE: finding 5 |

- 7.2 says the same whatever is in the other half. It gives nothing away.
- Clicking into the other half makes that the half in use: change as in 3.2 and 3.4.
- Trouble, Forgotten and Not set up keep their own words.

## 8. What happens when it is clicked?

10 combinations, 6 rows.

| | Leftajar is | Home answers | Opens | It must also give | Status and source |
|---|---|---|---|---|---|
| **8.1** | starting | any | The right page, as soon as it has started | | MINE |
| **8.2** | unable to start | any | A plain page, if Chrome can show one: "Leftajar has gone wrong. It is not your fault. Please tell a grown-up." | 0800 1111, and a link | MINE. `16.md` says nothing opens today |
| **8.3** | not joined | any | The set-up page | 0800 1111, and a link | WRITTEN: V24 and E19. Help: `6-promise.md` section 7 |
| **8.4** | joined, but forgotten | any | "This laptop has lost touch with home. It is not your fault. Pictures are still being taken." | A button to My pictures and Childline, and a line for a grown-up | PROPOSED: `tune/12b.md` change 2 |
| **8.5** | joined | yes | **My pictures** | The way to Childline | WRITTEN: design 6 |
| **8.6** | joined | no | My pictures, with the newest waiting (up to 30) and "Your grown-ups cannot see new ones just now." | The same | WRITTEN: V24, B2 |

- **From a private page, and while pictures are failing, it opens the same page as from anywhere else.** It opens beside the page the child was on and never replaces it. DERIVED.
- A second click goes to the page already open. PROPOSED: E19.
- **A click is never recorded, counted or told to anyone.** DERIVED. "Never build" already says it for the Childline button.
- The page it opens is ours, so the sign there reads "No pictures of this page", or "Not set up".
- No server address in Google's settings counts as "home does not answer". The waiting pictures still show. DERIVED.
- A right-click shows Chrome's own menu. The lab could not open it (`ship-vm-run.md`). It must not let the child remove Leftajar. DERIVED from gate G3.

---

## 9. Where can it be seen?

| Where | Pictured? | Sign on show? | Status |
|---|---|---|---|
| Ordinary Chrome window | Yes | **Yes, always.** Pinned by policy, so the child cannot unpin it | WRITTEN: design 6, card. Not seen on a real laptop |
| The same with the pin setting missing | Yes | Behind the puzzle icon | **Not good enough.** The set-up page should say so (PROPOSED: `tune/18b.md`). Do not join a real child |
| Full-screen page or game | Yes | No | WRITTEN: card. Say so aloud |
| A site installed as an app | Yes | Probably not | V5 will tell |
| Small pop-up window made by a site | Yes | No: Chrome gives it no place | `23.md`. V5 |
| Floating video | No | No | PROJECT |
| Android app, Files, Settings app | No | No, or the sign of a Chrome window behind it, which is true of that window | PROJECT |
| Locked, or the sign-in screen | No | No | design 3 |
| Guest, the old account, a friend's laptop | No | No | `3.md`. **No sign there means no pictures by us.** It does not mean nobody else is watching |

**So the notice read aloud must say pictures go on "even when our sign is hidden".** Drop those words only if V5 finds it on show everywhere. Do not add a second sign or a banner to cover these cases: a sentence said once is enough. MINE.

## 10. Words for trouble

What is really happening, for each cause:

| Cause | Being taken? | Being kept? | "Not working" true? |
|---|---|---|---|
| Chrome refuses the picture | No | No | Yes |
| Chrome refuses our look inside | No | No | Yes |
| No room to save pictures | Yes | No | Yes, in effect |
| Pictures saved, settings cannot be | **Yes** | **Yes** | **No** |
| Leftajar cannot start | No | No | Yes |
| Home has forgotten the laptop | Yes | Yes | **No**, so it has its own words (1.7) |

Three wordings are on the table: the card ("You can carry on"), `14.md` ("You can tell a grown-up") and `20.md` ("Leftajar has a problem. Pictures may still be taken").

**Suggested, true for every cause:** "Pictures are having trouble. Some may still be taken. It is not your fault. You can tell a grown-up." MINE, joined from the last two. Until it is agreed, tests should check *which state* the sign is in, not the sentence.

## 11. With limits, 0.2

**Nothing here changes the sign.** Limits speak on the page and on My pictures.

| When | The sign | Status |
|---|---|---|
| Fun left, 10 minutes left, 3 minutes left | As table 1. No number | MINE: finding 4 |
| Fun used up, stopped by a parent, or the laptop closed for the night | As table 1. Clicking it leads to who stopped fun and until when | PROPOSED: `24.md` |
| A game under our cover | On: the page is still ordinary and may be pictured | DERIVED |
| Our own page shown in place of a shut one | Not this page | DERIVED: K14 |
| "For school" or "Just finding out" pressed | No change. Never a tick or a book: it would look like a verdict | MINE |
| Fun shut because the laptop has not joined | Not set up | DERIVED from 1.4 |
| Limits have failed, pictures are fine | No change. The page says it | MINE. "!" here would make the words about pictures untrue |

`24.md` proposes "The Leftajar sign shows who did it, and until when." The sign itself does not. Say **"Click the Leftajar sign to see who did it, and until when."**

## 12. When what is watched is about to change

| More is watched? | Child already told? | Must happen | Status |
|---|---|---|---|
| Yes | Yes | It starts. The sign looks as before | WRITTEN: card sign.new |
| Yes | No | **It must not start.** Pictures as before go on | WRITTEN: "It starts after you have read this" |
| No, less or the same | Either | It may start at once. Tell them when convenient | MINE |

The card would have the software hold the change until it is read. The later plan is that **a parent talks first, then sends out the version** (`future/child-experience/PLAN.md`, step 4). Take the second: it needs no code. The weak point is that updates install themselves, so a parent who forgets breaks the promise. The release list must ask.

**If anybody ever looks live, or a picture is taken on request, this whole file must be written again.** Neither is planned.

---

## What it must never do

| Never | Status |
|---|---|
| Say or hint *which* private kind a page is, in words, drawing or colour | WRITTEN: card |
| Save, send or log which pages were crossed, or that a page was | WRITTEN: card |
| Flash, move or sound when a picture is taken | WRITTEN: card |
| Show that a parent is looking now, or has looked. My pictures says that | PROPOSED: `tune/17b.md` |
| Show a score, a count of pictures, a streak or a face | PROPOSED: `tune/12.md` |
| Stay "on" for a page we know is private, to stop a child finding a blind spot | WRITTEN: "Never build" |
| Have a "hide" setting, for a parent or anyone | DECIDED: no secret surveillance |

## Tests

Rows that already cover part of this: U3, U4, U5, U6, U59, V5, V24, V51, V52, V71, B2, RB7, RC1, and the tests in E1, E5, E6 and E19.

**I found no row for these.** The first three matter most.

1. **Table 6 as a running check** inside the whole test evening: every window, every minute. Any 6.1 or 6.2 fails the run.
2. **Table 1 in full:** 90 cases in one loop, with the drawing, the mark and the words read back **for the page in front**, not from Chrome's general setting.
3. **All private kinds alike:** the same drawing, mark and words for a help site, help search, bank, sign-in, password, new tab and our own page. Then once more while pictures are failing, and once more when forgotten. Nothing about the visit in storage, logs or messages.
4. **Several pages open when trouble starts,** and again when it clears: every one is right when the child turns to it.
5. **Row 5.3:** stuck on "No pictures", now ordinary. No picture, one fault, and the hello still goes.
6. **Table 4 at 9 and 10,** with a help visit in the middle and a restart at 5.
7. **Restart Chrome with Childline and a homework page open:** neither stays on "Starting". Use the stand-in, not the real site.
8. **Split screen, both ways round** (VM).
9. **A click from a help page, while failing, and when unable to start:** the page behind is still there, the help number shows, nothing is recorded.
10. **Real Chromebook, five minutes:** can you tell the crossed page from the plain one at arm's length? The lab could not judge it. Look at the right-click menu too.
11. **Each child, no help:** show the plain eye, the crossed one and the "!". "Is it taking pictures now? What does ! mean? Are you in trouble?" If they miss one, change the drawing or the words.

## Questions for a parent

| # | Question | Suggested |
|---|---|---|
| **1** | Should the sign also show minutes of fun left? | **No.** One sign, one meaning. Time left is one click away, with warnings at 10 and 3 minutes |
| **2** | A child can see from the sign which pages are never pictured, and could go there to play. Keep it honest? | **Yes.** Hiding it is secret watching. Talk about play if you need to, never about a gap |

## How far to trust this

- Every combination of the causes listed is covered. A cause nobody has thought of should fall to "On" if pictures may be happening, and never to "No pictures of this page".
- Rows marked MINE are one reader's judgement. The main ones are 1.5 while failing, 5.3, 7.2 and the words in section 10.
- Nothing about how the sign looks is proven on a real Chromebook. No child has seen it.

**Added on 29 December 2026.** Chris asked for a countdown that says whether the time counts as fun, in the bar at the bottom if it can be. ChromeOS lets an extension put only a dot there (`docs/vm-platform-tests.md`), so it is a sign at the bottom right of each page, just above the bar. When fun has run out the page says that this is why it is closed.
