# More than one child, and a borrowed laptop. What must happen

23 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md`, the reviews and the other promise files. **No product code was opened, and nothing was run on a laptop or server.** Some reviews quote code. Where one says only what the code does, it is not taken as a promise.

**How complete:** 81 combinations in six tables, folded into 47 rows. A script checked that each combination fits exactly one row. That shows no gap or overlap inside a table. It does not show the answers are right, or that no table is missing.

**Not repeated here:** joining, the wrong child's code and removing a person (`6-promise.md`), one child on two laptops (`22-promise.md`), who may see what on the server (`10-promise.md`), gaps (`3-promise.md`). What is school work is decided by one replaceable function, and not here.

## The promise in eight lines

1. **We know the account, never the person.** Every picture, minute, question and gift belongs to the account signed in.
2. No software says, guesses or hints who was at the keys. Ask before you blame.
3. Each child has their own account on every family laptop they use, joined with their own code.
4. Another child's account on the same laptop shows nothing of this child's.
5. An open laptop is not protected by us. The lock is the protection, and the child is told so.
6. A borrowed device that is not the family's is never joined.
7. A parent never does their own business in a child's account.
8. Help pages are never pictured, counted or logged, whoever opens them.

## Marks

**DECIDED** project or fixed rule. **WRITTEN** design, child's words or a study, not separately agreed. **DERIVED** follows from those. **PROPOSED** only a review, plan or other promise file. **MINE** nobody has said it: a guess to agree. **PROVEN** a review says it read it in our code; I did not check. **DOCUMENTED** a vendor page or source. **GUESS** needs a test. G = `swarm/ACCEPTED-GAPS.md`. RA1, RC2 = `swarm/TEST-PLAN.md`. "Shared devices plan" = `future/shared-and-guest-devices/PLAN.md`.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **A parent who borrows a child's open session puts their own life in front of the child.** Their mail or work page is pictured, shows in My pictures and on the other parent's page. I found nothing that warns a parent | One line in INSTALL.md and the parents' help: "Never use a child's account for your own things." Use your own device or account. The removal command (U24) is the only mend | Project |
| **2** | **"We will not show someone else" is only true of a locked laptop** (G18). At an unlocked one they open My pictures from the sign | Say it as it is: "We will not show them. Lock your laptop, or they can look." No second PIN | Project: words |
| **3** | **Another child or a friend can press "Someone was horrible to me" in this child's name,** and a parent may act on the wrong child | The parent page says nothing extra. The parents' card for a call says first: "Ask them. Somebody else may have pressed it" | Builder: words |
| **4** | **When the children swap accounts or one borrows a session, "Stop fun" misses** (table 5) | "Go and look" on any unconfirmed stop. In a hurry, stop the other child too | Builder: words |
| **5** | **In 0.1, and in 0.2 without "must join first", a child on another child's laptop that never joined them is invisible and unlimited** | Join each child on each laptop they may use, before any real child. Then check the name | Project |

## 1. Whose account is signed in?

Which account is signed in decides everything. Nothing asks, or guesses, who is holding the laptop.

21 combinations, 10 rows.

| | The account in use | Version | Pictures | Limits | The parent page | Status and source |
|---|---|---|---|---|---|---|
| **1.1** | this child's, joined here | 0.1 | That child's, whoever is at the keys | None. Family Link does not reach this account | That child's strip | DECIDED. `design-v3.md` 3 and 11 |
| **1.2** | this child's, joined here | 0.2, "must join first" off / 0.2, "must join first" on | The same | That child's pot and hours, whoever is at the keys | That child's strip and card | WRITTEN: design 8. G14 |
| **1.3** | a child's, never joined here | 0.1 | None | None | Nothing. It looks like a laptop that was off | PROVEN by reading: `redteam/4.md` C |
| **1.4** | a child's, never joined here | 0.2, "must join first" off | None | **None.** Unlimited | Nothing (a "hello", if built, would say) | The same. "Hello" PROPOSED |
| **1.5** | a child's, never joined here | 0.2, "must join first" on | None | Fun shut. Help and Google's homework open | Nothing, or the "hello" line | PROPOSED: `6-promise.md` 7 |
| **1.6** | a child's, joined under the other child | any | **Filed under the other child,** who can see them | The other child's (0.2). None in 0.1 | Shows under the wrong name until put right | `6-promise.md` table 4 |
| **1.7** | guest | any | None | None | Nothing | Guest must be off: design 9. To check on each laptop: RA1 |
| **1.8** | an old or school account | any | None | Only what Family Link sets on a Family Link account, on each laptop separately | Nothing | DOCUMENTED for the per-device limit: https://support.google.com/families/answer/7103340?hl=en-GB, read 22 December 2026 (`redteam/4.md`) |
| **1.9** | a parent's own | any | **None, ever** | None | Nothing | DERIVED: only the children's accounts get Leftajar (design 9) |
| **1.10** | a friend's own | any | None | None | Nothing | The same. A friend does not sign in here: `future/shared-and-guest-devices/PLAN.md` |

## 2. Somebody else at this child's open laptop

Holds for any version that has the button named. A, the child whose account it is, is "this child".

24 combinations, 14 rows.

| | They | Who | What happens | What must be true afterwards | Status and source |
|---|---|---|---|---|---|
| **2.1** | reads or does homework | any | Pictured under **this** child | Nobody is accused from a picture. Ask first | To accept: G14, G17 |
| **2.2** | plays something fun | the other child / a friend | Pictured, and in 0.2 it comes off **this** child's pot | A parent gives it back as a gift, the same day. No button moves it to the other child | DERIVED: `15-promise.md`, `redteam/4.md` A |
| **2.3** | plays something fun | a parent | The same, in the child's name | The parent gives the minutes back, and says so. Better: never borrow a child's session | MINE. Finding 1 |
| **2.4** | opens a help page | any | Not pictured, counted, timed or logged | Nobody, this child included, can learn from us that it was opened. Chrome's own History may show it | DECIDED. G23 |
| **2.5** | types a password, or opens a bank | any | Not pictured while the password box or bank page is on show | Nothing typed there is kept by us. Chrome may offer to save it in the **child's** account: say Never | Not pictured: design 3. Saving: MINE |
| **2.6** | opens My pictures | the other child / a friend | They see this child's days, unsent pictures included | **"We will not show someone else" cannot be kept by software.** Lock it when you leave it | To accept: G18. Finding 2 |
| **2.7** | opens My pictures | a parent | They see what the child sees. It is not written down as a parent's look | To have it recorded, a parent uses the parent page | DERIVED: `10-promise.md` finding 9 |
| **2.8** | asks for time, or presses "For school" (0.2) | the other child / a friend | It is this child's question, and this child's daily "For school" minutes. The answer shows to whoever is there | A parent can answer "no" without blame. Whatever is given goes to this child | PROVEN by reading: `redteam/4.md` A |
| **2.9** | asks for time, or presses "For school" (0.2) | a parent | The same | A parent uses the parent page instead | MINE |
| **2.10** | presses "Someone was horrible to me" (step 2) | the other child / a friend | It reaches the parents **under this child's name**, and keeps this child's pictures | The parent goes and asks who pressed it. The call is never refused or doubted on screen | MINE. Finding 3 |
| **2.11** | presses "Someone was horrible to me" (step 2) | a parent | The same | A parent does not use the child's button to test it. Use the pretend child | MINE |
| **2.12** | signs in to their own email inside the session | the other child | Pictured as this child. The account **stays** until removed, and this child can open it | Block adding a second managed account. **Unproven** | DOCUMENTED that the setting exists: https://support.google.com/chrome/a/answer/2657289?hl=en-GB, read 22 December 2026. RC2 |
| **2.13** | signs in to their own email inside the session | a friend | The friend's mail is pictured as this child, and may stay open afterwards | Friends do not sign in here. If one did, remove the account that evening | PROPOSED: shared devices plan |
| **2.14** | signs in to their own email inside the session | a parent | **The parent's private mail is pictured, and the child can read it in My pictures** | A parent never signs in to anything of theirs in a child's account. If it happened, use the removal command | MINE. Finding 1. Removal: `5-promise.md` 14.7 |

## 3. The laptop changes hands

A shut lid locks only if the lock-on-sleep setting is on, and it is not proven (`redteam/4.md`).

12 combinations, 7 rows.

| | Left like this | Next person knows this child's PIN or password | Who picks it up | Whose everything is, from then | What must happen | Status and source |
|---|---|---|---|---|---|---|
| **3.1** | open and unlocked | any | any | This child's | Table 2. After two minutes untouched with nothing playing, no pictures until somebody touches it | design 3 |
| **3.2** | locked, or lid shut | yes | any | This child's, once unlocked | Table 2 | `redteam/4.md` B |
| **3.3** | locked, or lid shut | no | the other child | Their own, if they can leave this session and sign in as themself | Nothing of this child's shows. This child's unsaved typing may be lost if the session is ended | GUESS that the lock screen lets another person in. Not tried |
| **3.4** | locked, or lid shut | no | a friend | Nobody's | They cannot get in. Guest is off | DERIVED: design 9 |
| **3.5** | signed out | yes | any | This child's | Signing in as someone else is the same as table 2. Change the password or PIN once a parent knows | MINE |
| **3.6** | signed out | no | the other child | Their own | Table 1: joined or not | Table 1 |
| **3.7** | signed out | no | a friend | Nobody's | No guest button, and they are not on the allowed list | DERIVED. "Limit who can sign in" needs a parent to own the laptop: RA1 |

## 4. A borrowed or visiting laptop

"The other laptop" is the household laptop the child does not usually use, another child's included.

14 combinations, 10 rows.

| | The device | The child | Pictures | What must happen | Status and source |
|---|---|---|---|---|---|
| **4.1** | the other laptop, joined for them | signs in with their Leftajar account | Yes, as theirs | One pot over both laptops. Lock it and sign out after | `22-promise.md` |
| **4.2** | the other laptop, never joined for them | signs in with their Leftajar account | **None** | A parent joins it that day (needs the home network). Until then table 1 | `6-promise.md` 13.2 |
| **4.3** | the other laptop, joined for them / the other laptop, never joined for them | uses whatever is already signed in | As the account left signed in | Table 2 | Table 2 |
| **4.4** | their own laptop, taken on a visit | signs in with their Leftajar account | Yes. They wait on the laptop and go when it is home | Tell the hosts that it takes pictures. Say to the child that nothing is sent until home, and only days still kept arrive | Waiting: DECIDED. `4-promise.md` 2 |
| **4.5** | their own laptop, taken on a visit | uses whatever is already signed in | As above | The same | The same |
| **4.6** | a Chromebook in a friend's or another household | signs in with their Leftajar account | **None**: not joined. Leftajar itself probably arrives | **Never join a borrowed device.** The child does not sign in there: they take their own, or go without. If they did, a parent removes the account from it | Arrives: GUESS (`knowledge/23.md`). Rule: PROPOSED, shared devices plan |
| **4.7** | a school's laptop | signs in with their Leftajar account | None | Never put our account on a school laptop | PROPOSED: `knowledge/23.md` |
| **4.8** | somebody else's Windows PC or Mac | signs in with their Leftajar account | None | Homework in Docs works. Nothing of ours runs, so no limits either | DOCUMENTED that forcing an extension on Windows or Mac needs a managed computer or browser: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml, read in `knowledge/23.md`, 23 December 2026. Not tried |
| **4.9** | a phone or tablet | signs in with their Leftajar account | None | Not covered in 0.1. A phone is outside this | DECIDED: Chromebooks first |
| **4.10** | a Chromebook in a friend's or another household / a school's laptop / somebody else's Windows PC or Mac / a phone or tablet | uses whatever is already signed in | None | Outside Leftajar. The hosts' rules apply | To accept: G30 |

## 5. A parent presses something while the children have swapped (0.2)

The button names a child. It reaches that child's account, not the person.

6 combinations, 3 rows.

| | Pressed for child A | A is really using | What happens | What the parent page must do | Status and source |
|---|---|---|---|---|---|
| **5.1** | any | their own account | It reaches A on whichever household laptop it is | The ordinary words: waiting until the laptop confirms | `22-promise.md` 6 |
| **5.2** | Give time / Yes to a question | the other child's account | Nothing changes where A sits. A's account gets it when it is next in use | "Not on the laptop yet". It must not guess that A is on the other account | DERIVED: orders follow the account |
| **5.3** | Stop fun | the other child's account | **A plays on.** The stop reaches only A's account | Say "Not confirmed. Go and look." A parent in a hurry stops the other child too | PROVEN by reading: `redteam/4.md` B |

## 6. One child's laptop is broken or gone, and they borrow another's for days

The other child keeps their own account on that laptop. Nobody is removed to make room: removing a person loses their unsent pictures.

4 combinations, 3 rows.

| | A on that laptop | Home | What a parent does | What the child has until then | Status and source |
|---|---|---|---|---|---|
| **6.1** | A is joined there already | any | Nothing. A signs in as themself | Everything as usual. Away, pictures wait | `22-promise.md` |
| **6.2** | A is not joined there | home can be reached | Makes a code under **A**, sits with A in A's account, reads the name aloud | Joined within minutes | `6-promise.md` 3 |
| **6.3** | A is not joined there | away from home | Cannot join. Tells A before the trip, or waits | 0.1: no pictures. 0.2 with "must join first": fun shut, Google's homework open, school's own sites may stay shut | `6-promise.md` finding 2 |

## What the child is told

Read aloud only when true of that version. PROPOSED or MINE.

- "If someone else uses your laptop while you are signed in, it counts as you."
- "When you stop, lock it."
- "Borrowing someone else's? Sign in as you."
- "At a friend's house, use your own laptop. Do not sign in on theirs."
- "Tell friends this laptop takes pictures."

## Never

| Never | Why |
|---|---|
| Guess who is typing, by face, keys or habits | Secret, wrong often enough to blame the wrong child |
| Move a picture or a minute from one child to the other | A mistake there is worse than the one it mends (`6-promise.md` 4) |
| A "someone else was using it" button, a visitor mode, a "who are you?" prompt | Not worth building (`redteam/4.md`, shared devices plan). Look again if wanted twice |
| Say on any page that two children shared an account | We do not know it |

## Tests

These rows are not all in `TEST-PLAN.md`. RC2, RA1, V87 and U63 cover parts.

| | Do, with two pretend children | Pass | Version |
|---|---|---|---|
| **BL1** | Join both on laptop A. Use one, sign out, use the other | Two strips. Neither child's My pictures holds a picture of the other's | 0.1 |
| **BL2** | Queue pictures as one with home off. Sign out. Sign in the other with home on, then the first again | Nothing of the first is sent while the second is signed in. Then all of it arrives under the first | 0.1 |
| **BL3** | Sign in a child on a laptop not joined for them | No picture, no call that names a page. In 0.2 with the setting on, a game is shut, a document and a help stand-in open | 0.1, 0.2 |
| **BL4** | Lock one child's session. Try to get in as the other | Write down what the lock screen offers, and whether the first child's page is ever seen | 0.1 |
| **BL5** | Sign in a parent's own account on a child's laptop, and use it | No Leftajar sign, nothing sent | 0.1 |
| **BL6** | Sign a pretend child in on a spare Chromebook that is not the family's | Write down whether Leftajar arrives. No picture either way. Remove the account | 0.1 |
| **BL7** | Press "Stop fun" for one child while they use the other's account | The card does not say done. It says to go and look | 0.2 |

## Questions for a parent

1. Should each child be joined on every household laptop? (Suggested: yes, where they may use it.)
2. Should a parent never use a child's account for their own things? (Suggested: yes.)
3. May a child ever sign in on a friend's Chromebook? (Suggested: no. Nothing is pictured there and we never join it.)
4. Should each child have a PIN or password the other does not know? (Suggested: yes. Whether a PIN works on a given Chromebook is untested.)

## How far to trust this

- Tables 1, 4 and 6 rest mostly on reviews and plans. Table 2 leans on my own guesses about what a parent should do.
- Nothing has run on a real Chromebook. The lock screen, a friend's Chromebook and the second-account setting are untested.
