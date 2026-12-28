# Sign-in, sessions and limits on guesses. What must happen

22 December 2026. Written from the project's decisions, `design-v3.md`, the words written for the child, `TEST-PLAN.md` and the reviews. **No product code was opened and nothing was run on a laptop, phone or server.** Some reviews and patch notes quote code. Where one says only "this is what the code does", it is marked PROPOSED here, not taken as a promise.

**How complete it is:** 146 combinations in 10 tables, folded into 53 rows. A script checked that each combination fits exactly one row. Tables 3, 6, 7 and 14 are grids or lists. This proves no gap or overlap *inside* a table. It does not prove the answers are right.

**Not repeated here:** joining and cutting off laptops (`6-promise.md`), whose pictures and who looked (`9-promise.md` 6 and 8), and sign-in pages the child visits, which are never pictured (`2-promise.md` K8 to K12).

## Words

- **Signing in** is a parent giving their own name and passphrase to the parent page. **A sign-in** is what that browser then holds, until it ends.
- **A used browser** has signed in as that parent before, since that parent's last new passphrase. Anything else is **new**.
- **Home** is the server in the house. **The page lock** is planned for 0.2 (table 9).
- **Unlocking the pictures** is a second, separate passphrase, typed after home restarts. Whether to have it is finding 1.

## The promise in twelve lines

1. Each parent has their own name and their own made-up passphrase. No shared name once a real child is pictured.
2. A child never signs in to us. Their laptop's own place shows them their own day, and nothing else.
3. A wrong name and a wrong passphrase get the same words and the same wait.
4. Ten wrong tries in ten minutes, then a wait. The wait never says that the last try was right.
5. Somebody guessing on another device cannot keep a parent off a browser that parent already uses.
6. No guess by anybody ever touches pictures arriving, limits, homework or help.
7. A sign-in ends 30 days after it began. Using it does not make it longer.
8. A new passphrase ends every sign-in of that parent, and nobody else's.
9. "Sign out" takes the pictures off the screen at once, whatever home says, and never claims more than it knows.
10. A press made after a sign-in has ended changes nothing, and says so.
11. Leftajar never asks for a parent's passphrase on a child's laptop. Only a joining code.
12. No email, text or question gets anybody back in. Only the person who runs home can set a new passphrase.

## Marks

| Mark | Meaning |
|---|---|
| **DECIDED** | The project decided it, or it is a fixed rule of the job |
| **WRITTEN** | design-v3, the child's words, the test plan or a study it relies on says it. It has not been agreed separately |
| **DERIVED** | Follows from the above. No source says it in so many words |
| **PROPOSED** | Only a review, a plan or a patch note says it |
| **MINE** | Nobody has said it. A guess to be agreed |
| **OPEN** | Sources disagree or are silent. Do not build a guess |

**DOCUMENTED** and **GUESS** are used only for what Google or a phone maker does. **Almost nothing here has been agreed.**

*design n* = `design-v3.md` section n. *custody* = `topics/screens-custody.md`. *Lock plan* = `future/passkeys-and-access/PLAN.md`. S, P, C, E and NP numbers = `FIX-QUEUE.md`. U, V, RB, RC and RE = `TEST-PLAN.md`. G = `ACCEPTED-GAPS.md`. *Roadmap 23* = row 23 of `future/ROADMAP.md`.

## Findings: settle these first

| | Finding | Suggested answer | Who |
|---|---|---|---|
| **1** | **Must somebody type a passphrase after each restart of home, before any picture opens?** design 7 says yes. The later plan (`future/end-to-end-pictures/PLAN.md`, question 3) recommends no. It matters here because a new passphrase needs a restart: with a yes, a parent who has just lost their phone also finds the pictures shut | **No**, as the later plan says. Then mend design 7, which promises that a stolen server is protected. If yes, table 8, and it must never hold back a gift or an answer | A parent |
| **2** | **"Wait ten minutes" can be untrue.** G50 says that is how long a parent is locked out. On a *new* phone, somebody who keeps guessing can keep them out for as long as they like | Say: "Too many wrong tries. It may not have been you. Use a phone or browser you have used before, or wait ten minutes and try again." If it goes on, restarting home clears the count | Builder: words |
| **3** | **Signing out could turn a parent into a stranger.** Line 5 needs the browser to be remembered. If Sign out, or 30 days passing, wipes that memory, the careful parent is the one who gets kept out. I found this in none of the reviews | Both end the sign-in and keep the memory. The memory lets nobody in, and nobody can read a name in it | Builder |
| **4** | **Two promises about wrong joining codes.** `6-promise.md` 2.3 and `redteam/8.md` keep "Too many wrong codes". The later patch note (S3) says they are no longer counted, because the count let a child stop every laptop joining | No count. A code has about a million million values and lives ten minutes. Even 100 guesses a second against two live codes has about 1 chance in 9 million. Then remove 2.3 and its words | Owner of 6 |
| **5** | **Five papers give five answers to "when must a parent prove it is them again?"** Before a picture (`security-privacy.md`). Before pictures, after 15 minutes (custody). Only before a lasting change (`parent-ux.md`). After 15 quiet minutes or one hour (Lock plan). The same, without its one free gift (Roadmap 23) | Roadmap 23, the latest: table 9. After a quiet spell "Give 15" then takes longer than the 5 seconds `parent-ux.md` wants. Until it is built, whoever opens a parent's phone is that parent | A parent: is 15 minutes right? |
| **6** | **"Sign me out everywhere" is both planned and struck out.** U63 tests it. `redteam/9.md` wants it before 0.2 is relied on. `redteam/8.md` and the Lock plan say do not build it, because a new passphrase does it | Build the small one. The other way needs the person who runs home, and the parent with the lost phone may be the *other* one | Builder |
| **7** | **Nothing says how a parent is taken out,** for example if two parents separate | Table 3, row 5. Custody also says pictures stop until both agree afresh. Google's console, the domain, the Wi-Fi and home itself need the same care: our sign-in is the smallest part | A parent |
| **8** | **Somebody else in the house can shut a child out of their laptop for up to 12 hours** with 20 wrong PINs. Homework waits, and the child did nothing | Both parents can reach the child's Google password at any time. It should open the laptop during the wait, if that password is a key on that laptop (table 12) | A parent |
| **9** | **Nobody has asked a parent about 30 days.** It is a builder's number. And once the page lock exists the passphrase is typed far more often, so "It stays signed in for 30 days" (G49) will mislead | Keep 30. Change G49 with the lock: "It remembers you for 30 days, and locks after 15 quiet minutes" | A parent |

## 1. Pressing Sign in

48 combinations, 9 rows. "Ten" means ten or more wrong tries in the last ten minutes. A new browser has no count of its own: it shares one count, for that typed name, with every other new browser.

| | Home | The browser | Its own wrong tries | Wrong tries at that name by new browsers | Passphrase | What must happen | Status and source |
|---|---|---|---|---|---|---|---|
| **1.1** | no answer | any | any | any | any | "The server at home did not answer. Try again." Never "wrong" | PROPOSED: `tune/14.md` |
| **1.2** | answers | used | few | any | right | **In, as that parent. Strangers' guesses do not matter** | By name WRITTEN: design 7. The rest PROPOSED: S3 |
| **1.3** | answers | used | few | any | wrong | "That name or passphrase is not right." One added to this browser's count only | PROPOSED: S3 |
| **1.4** | answers | used | ten | any | any | The "too many" words, **the same whether or not it was right** | PROPOSED: S3. The same words are DERIVED |
| **1.5** | answers | new | any | few | right | In. The browser is now a used one | PROPOSED: S3 |
| **1.6** | answers | new | any | few | wrong | As 1.3, but added to the shared count for that name | PROPOSED: S3 |
| **1.7** | answers | new | any | ten | any | The "too many" words, even if right. **A real parent can be kept out here:** finding 2 | PROPOSED to accept: G50 |
| **1.8** | answers | not a parent's name | any | few | any | **Exactly as 1.6:** same words, same count, about the same time taken | PROPOSED: S8 |
| **1.9** | answers | not a parent's name | any | ten | any | **Exactly as 1.7** | PROPOSED: S8 |

- The name may be typed in capitals or not. The passphrase must match exactly. PROPOSED: S8 for the name. MINE for the passphrase.
- One browser remembers one parent, the last to sign in. If both share it, the other counts as new there. PROPOSED to accept: S3.
- Nothing pressed before signing in is sent again afterwards (5.3). MINE.
- **A weak passphrase is refused when it is made, not when it is used.** At least 12 characters, made up by a password manager. Ten tries in ten minutes is about 525,000 a year. Four random words would last thousands of millions of years. A pet's name and a year might not last one. PROPOSED: `redteam/8.md`.

### What adds to a count

| What | Counts? | Status and source |
|---|---|---|
| A wrong passphrase, or a name nobody has | Yes, once | PROPOSED: S3, S8 |
| A right one, or an empty box | No | MINE |
| **A try refused with "too many"** | **No.** Otherwise a parent who keeps trying never gets in | MINE |
| Another website sending tries from somebody's browser | No. Refused before it is counted | PROPOSED: `redteam/11.md` |
| A wrong joining code | No, if finding 4 is agreed. Never on the same count as a passphrase | OPEN |
| A laptop that is refused | No. Laptops and people never share a count | DERIVED: line 6 |
| Home restarting | Clears every count. That is the cure for a parent kept out | PROPOSED: `redteam/8.md` row 7 |
| Home's clock being put right | Must not lengthen a wait. Measure it by a steady counter, not the clock | MINE |
| Many made-up names at once | Each has its own count, up to a limit. Filling it must not free a real name that is waiting | Limit PROPOSED: S8. The last part MINE |

**Signing in rightly clears that browser's own count.** It should leave the shared count alone, or a parent signing in gives a guesser ten more. S8's note judged that not worth mending. Agreed: this is the wish, not a fault to chase.

## 2. Is this sign-in still good?

24 combinations, 6 rows. Asked afresh on **every** call. Nothing is trusted because the page is already open.

| | The browser holds | Passphrase changed since | That name is still a parent | Page lock due | Answer | Status and source |
|---|---|---|---|---|---|---|
| **2.1** | nothing, or something home does not know | any | any | any | Not signed in. The plain form | WRITTEN: design 7 |
| **2.2** | a sign-in 30 days old or more | any | any | any | Ended. "You have been signed out. Sign in again." | PROPOSED: S18, `redteam/14.md` |
| **2.3** | a sign-in under 30 days old | yes | any | any | Ended. The same words | PROPOSED: `redteam/8.md` E |
| **2.4** | a sign-in under 30 days old | no | no | any | Ended. The same words | MINE: finding 7 |
| **2.5** | a sign-in under 30 days old | no | yes | yes | Locked: table 9 | PROPOSED: Roadmap 23 |
| **2.6** | a sign-in under 30 days old | no | yes | no | Good. **Home says who it is, never the page** | WRITTEN: `prototypes/screens/SPEC.md`, "Take who is asking from the sign-in, never the request" |

- **Home holds the end date.** A browser that keeps its cookie longer gains nothing. Just before 30 days, good. At 30 days, ended. PROPOSED: S18.
- If home's clock jumps forward, sign-ins may end early. Harmless: sign in again. If it is slow, they last a little longer. Accept both. MINE.
- **If an old copy of home's records is ever put back, delete every sign-in in it first,** and look for laptops that had been cut off. Otherwise a lost phone comes back to life. No such copy is planned today. MINE.

## 3. What ends what

Every square filled.

| | What happens | This browser | That parent's other browsers | The other parent | Laptops, pictures, limits | Status and source |
|---|---|---|---|---|---|---|
| 1 | Sign out | Ends | Stay | Stays | No change | PROPOSED: `redteam/9.md` D |
| 2 | 30 days | Ends | Each has its own 30 | Stays | No change | PROPOSED: S18 |
| 3 | "Sign me out everywhere" (0.2) | Ends | **End** | Stays | No change | WRITTEN: U63. Finding 6 |
| 4 | New passphrase, then home restarts | Ends | **End**, and all become new browsers | Stays | No change. **A laptop an intruder joined goes on working** | PROPOSED: `redteam/8.md` E |
| 5 | A parent is taken out | Ends | **End** | Stays | Gifts and limits they set stay until changed. Their name stays on old lines | MINE: finding 7 |
| 6 | Home restarts, or is updated | Stays | Stay | Stays | No change. See finding 1 | DERIVED |
| 7 | Home is rebuilt empty | Ends | End | Ends | Laptops: `6-promise.md` 8.6 | DERIVED |
| 8 | The browser's data is cleared, or a private window shut | Ends, and it is new again | Stay | Stays | No change | PROPOSED: S3 |
| 9 | The other parent signs in on this browser | Ends. Theirs begins | Stay | Now signed in here | No change | PROPOSED: Lock plan |
| 10 | The phone is off, away or flat | Stays, if under 30 days | Stay | Stays | No change | DERIVED |
| 11 | A laptop joins, or is cut off | Stays | Stay | Stays | `6-promise.md` | DERIVED |
| 12 | Home's address changes | Ends in effect, on **every** browser. Sign in again at the new one | The same | The same | Laptops stay joined: `6-promise.md` 14 | DERIVED. Tell each parent the day before: MINE |

**Never undo a gift, a stop or a set of limits because the parent who made it has signed out.** It was theirs to make when they made it. MINE.

## 4. Pressing Sign out

6 combinations, 3 rows. **In all of them the pictures, names and titles go from the screen at the press,** before home answers.

| | Home | A reply asked for earlier comes late | What must happen | Status and source |
|---|---|---|---|---|
| **4.1** | ends it / had already ended it | no | The sign-in form | PROPOSED: P9 |
| **4.2** | ends it / had already ended it | yes | The sign-in form. **The late reply draws nothing** | PROPOSED: NP3 |
| **4.3** | no answer, or a fault | any | "You may still be signed in." What that means, and Try again. No picture comes back on that screen | PROPOSED: P9, `tune/14.md` |

- In 4.3 a reload can bring the pictures back. The words must say that anybody who opens the page on this phone at home could see them. PROPOSED: P9.
- The page keeps the parent's name until sign-out has worked. PROPOSED: NP9.
- The Back button must not bring pictures back after 4.1. MINE. The phone's own small picture of the page, in its list of open apps, is a gap to write down.

## 5. Pressing something when the sign-in may have ended

18 combinations, 7 rows. "Change" is anything that alters something: give, stop, limits, an answer, a code, Keep, cut off.

| | The sign-in | Home | The press | What must happen | Status and source |
|---|---|---|---|---|---|
| **5.1** | good | answers | look / change | Done, under that parent's own name | WRITTEN: design 7 |
| **5.2** | ended | answers | look | The form, with "You have been signed out". Everything on the page goes | PROPOSED: `tune/9.md` |
| **5.3** | ended | answers | change | **Nothing changes.** "You have been signed out. Nothing was changed." After signing in it is **not** sent by itself: a different parent may be holding the phone | MINE |
| **5.4** | locked | answers | look / change | The locked page. Nothing changes and nothing shows | PROPOSED: Roadmap 23 |
| **5.5** | any | no answer | look | "Cannot reach home." What is on screen is not called new. A locked page stays locked | PROPOSED: `tune/9.md`. Locked: Lock plan |
| **5.6** | any | no answer | change | "We could not tell whether that was done." Trying again counts **once** | WRITTEN for gifts: design 11, "tapped twice, gives 15". DERIVED for the rest |
| **5.7** | any | any | sign out | Table 4 | |

A locked page can always sign out. PROPOSED: Lock plan.

## 6. Who may do what

Every square filled. "Own" is that laptop's child.

| | A parent, signed in | A locked parent page (0.2) | A joined laptop | A laptop cut off | A laptop not joined | Anybody else |
|---|---|---|---|---|---|---|
| See a child's day or picture | Any child. Recorded by name | No | **Own only.** Not a "look" | No. Only what still waits on it | No | No |
| See what waits: a call for help, a question | Yes | **Only that something needs a parent** | Its own questions | No | No | No |
| Give time, stop, set limits, answer | Yes | No: finding 5 | **Never** | No | No | No |
| Ask for time or a site | Not needed | Not needed | Yes, for own (0.2) | No | No | No |
| Make a joining code | Yes | No | Never | No | No | No |
| Use a joining code | Not here | Not here | No: already joined | Yes | Yes | Only with a good code |
| Cut off a laptop | Yes | No | Never | No | No | No |
| Send pictures and minutes | **Never** | Never | Yes, for own | No | No | No |
| Keep a picture, or lock it away | Yes. The child sees Keep | No | Never | No | No | No |
| Set a passphrase, or see one | Never. Only at home itself | Never | Never | Never | Never | Never |
| Learn a name, or whether a child or day exists | Yes | Own name and "something needs a parent" | Own | No | No | **No** |

Sources: design 6 and 7, `6-promise.md` 6, `9-promise.md` 6, U63, S8 and the Lock plan. A locked page this bare is PROPOSED. **Help sites are not in the table because they need nobody's leave:** they open for everyone, in every state, whatever we know or do not know. DECIDED.

- **A child's laptop where a parent has also signed in:** the two never mix. The page acts for the parent, and Leftajar acts for the child. The laptop's key never gains a parent's powers, and a parent's sign-in never files a picture. DERIVED.
- **Another website** can use neither, even in the same browser. PROPOSED: `redteam/8.md`.
- **Over plain http, or with a certificate that does not match:** no name, passphrase, key or picture is ever sent. A phone typing the bare name must not be shown a form that way. PROPOSED: C4, `redteam/8.md` step 2. Save the https address as a bookmark at home.
- A refusal never says "that is a different child". `9-promise.md` 6.2 and 6.5.

## 7. Who holds which secret

| Secret | Who knows it | Opens | If a child learns it |
|---|---|---|---|
| **A parent's passphrase** | That parent. One each | Every child's pictures. In 0.2, limits | New one that day: table 13. No telling-off: thank them for showing you |
| **The PIN of a parent's phone** | That parent | The same, because the page is already signed in | Change the PIN. No code of ours helps |
| **A child's Google password** | Both parents. **Not the child** | Any Chromebook, and coming back after being removed | Change it. `6-promise.md` 11 says why |
| **The laptop's PIN** | That child. A parent may | That one laptop | If another child learns it: change it |
| **A joining code** | On a parent's screen, for ten minutes, once | One place, for one child | Nothing, unless it is used: `6-promise.md` 4 |
| **The laptop's own key** | Nobody. Never shown or logged | Sending, and that child's own day | Cut off, then join again |
| **Passphrase for unlocking the pictures** | Both parents, if it is built at all | Every picture at home | Finding 1. The child's page never asks for it |

WRITTEN: G26 for the Google password and PIN. PROPOSED: the roadmap's gate, line 7, for named parents and phone PINs. The rest DERIVED. **No box of ours ever asks a child for a passphrase.** A page that does is not us. PROPOSED: `redteam/11.md`.

## 8. If pictures must be unlocked after a restart

**Only if finding 1 is answered yes.** With a no, none of this exists and every row is as 8.1.

8 combinations, 5 rows.

| | Since home restarted | Who or what | What must happen | Status and source |
|---|---|---|---|---|
| **8.1** | unlocked | any | As usual | |
| **8.2** | not unlocked | a signed-in parent | "Pictures are locked. Type the passphrase." Gaps, limits and buttons still work | WRITTEN: custody 3. Still working: PROPOSED, `end-to-end-pictures/PLAN.md` |
| **8.3** | not unlocked | the child's own page | "We cannot get your pictures right now. It is not your fault." No passphrase box | MINE, in the words of `9-promise.md` 5.8 |
| **8.4** | not unlocked | a laptop sending pictures | Taken and sealed. Nothing is held up or lost | WRITTEN: custody 3. `4-promise.md` Q7 |
| **8.5** | not unlocked | a gift, a stop, an answer, new limits | Reaches the laptop as usual | PROPOSED: `end-to-end-pictures/PLAN.md` |

Only a signed-in parent may try. Wrong tries wait like table 1, counted for that parent, and never stop them signing in. MINE. Forget it and those pictures are gone: a week, plus anything kept. WRITTEN: custody.

## 9. The page lock, from 0.2

8 combinations, 4 rows. Home decides. The page also locks itself, in case home is away.

| | The lock | Since the last touch or key | Since signing in | The page | Status and source |
|---|---|---|---|---|---|
| **9.1** | not built, or off | any | any | Open, until the sign-in ends. To be said plainly to a parent | PROPOSED to accept for 0.1: Lock plan |
| **9.2** | on | under 15 minutes | under an hour | Open | PROPOSED: Roadmap 23, Lock plan |
| **9.3** | on | under 15 minutes | an hour or more | **Locked.** Two minutes before: "This page locks in 2 minutes. Save what you are writing." | PROPOSED: Lock plan |
| **9.4** | on | 15 minutes or more | any | **Locked** | PROPOSED: Roadmap 23 |

- The page asking for news by itself is **not** a touch.
- A locked page shows the parent's name, the passphrase box and Sign out. If a child has called for help or asked for something: "Something needs a parent. Unlock to see it." Never who or what. PROPOSED: Lock plan.
- **The lock must never hide that a child has called for help.** DERIVED from design 4: a call comes first.
- Unlocking is signing in again, so table 1 holds. That is why finding 3 matters: a locked phone is still a used browser. Ten wrong tries **on that very phone** do make its parent wait ten minutes there. Accept: the phone was in the child's hand, and the parent's other browsers still work. MINE.
- No "15 minutes from a locked phone": Roadmap 23 leaves it out.

## 10. What the lock really stops: a child holding a parent's phone

8 combinations, 4 rows.

| | Leftajar on that phone | The child can open the phone with a PIN, face or finger | The phone asks for one before filling in the passphrase | The child is | Status and source |
|---|---|---|---|---|---|
| **10.1** | open, not locked | any | any | **In, as the parent** | PROPOSED to accept: Lock plan |
| **10.2** | locked | any | no | **In.** The phone types the passphrase for them. The lock is worth nothing here | The same |
| **10.3** | locked | yes | yes | In, as a rule. An iPhone with Stolen Device Protection on Always should refuse the PIN. A face or finger still works | The same. DOCUMENTED: [Apple](https://support.apple.com/en-gb/120340), 1 December 2026, read by others |
| **10.4** | locked | no | yes | **Stopped** | The same |

This takes it that the phone itself is already open in the child's hand. A child who knows the passphrase is in from any device at home.

So the first cure needs no code: **no child knows the PIN, or has a face or finger on it.** Try the fill-in on each phone before building the lock.

## 11. On which device?

6 combinations, 4 rows.

| | Device | Moment | What must happen | Status and source |
|---|---|---|---|---|
| **11.1** | the parent's own | typing / signed in | The right place. Let a password manager keep the passphrase, if it asks before filling in | PROPOSED: Lock plan |
| **11.2** | one that a child also uses | typing / signed in | Do not. If it has happened: sign out there, and remove the saved passphrase | PROPOSED: Lock plan |
| **11.3** | a child's laptop, in the child's account | typing | Do not: a child can watch, and Chrome may offer to save it. **Never pictured**, like any password box | Rule: G49. Picture: design 3 |
| **11.4** | a child's laptop, in the child's account | signed in | **Our parent page is never pictured there,** or one child would see another's day. Sign out there. If it was left open, "Sign me out everywhere" | PROPOSED: E1, `redteam/9.md` D |

Our page cannot safely refuse a child's laptop: it cannot tell one from a parent's Chromebook. MINE. Blocking the address by a Google setting might do it, but might stop sending too. Test V15 first. PROPOSED: `redteam/2.md`.

## 12. The laptop's own lock

Google's work, not ours. We only choose settings and must not promise more than they do. **"Chip"** is Google's security chip.

12 combinations, 6 rows.

| | What happened | The laptop | Wrong PINs in a row | What the child meets | Status and source |
|---|---|---|---|---|---|
| **12.1** | lid shut, slept or locked | any | under 4 | PIN or password, **before any page shows.** No picture while locked | WRITTEN: V23, RB2, RC3 |
| **12.2** | lid shut, slept or locked / restarted or signed out | with the chip | 4 or more | A wait: 30 seconds after 4, then longer, up to 12 hours after 20. **A parent's Google password should open it meanwhile.** Nobody assumes it was that child | DOCUMENTED below. Password: GUESS |
| **12.3** | lid shut, slept or locked | without the chip | 4 or more | Probably the password after a few tries | GUESS |
| **12.4** | restarted or signed out | with the chip | under 4 | PIN | DOCUMENTED below. RC3 |
| **12.5** | restarted or signed out | without the chip | any | A password, not a PIN. Either a parent types Google's, or the child has one for that laptop only | DOCUMENTED below |
| **12.6** | removed, reset, or a different Chromebook | any | any | Google's password, so a parent. Then a joining code | WRITTEN: G26. `6-promise.md` 11 |

- **A locked laptop opens no help site.** Tell a child the other way: 0800 1111 from any telephone. MINE.
- No setting may demand an online sign-in on ordinary days. In a broadband failure it would stop homework. PROPOSED: `platform/9.md`.
- Leftajar sees none of this, and must not guess. An hour locked out reads as any other hour with nobody there. DERIVED.
- Signing out and in, or restarting, never needs a new code. `6-promise.md` 14.

## 13. Getting back in

8 combinations, 5 rows. "Runs home" is the parent who can change the family file and restart the server.

| | What happened | Who is there | Do this | Status and source |
|---|---|---|---|---|
| **13.1** | phone lost, passphrase safe | any | From another device: "Sign me out everywhere". Until it exists, a new passphrase, so only the one who runs home can. Also lock the phone with its maker's own tool | WRITTEN: U63. Maker's tool: MINE |
| **13.2** | passphrase may be known / both | runs home | **In this order.** New passphrase and restart. Sign in at once. Wait ten minutes, so any code already made has died. Cut off any laptop you cannot point to. Read what was opened. In 0.2 put back limits and answers that were not yours, and tell the child | PROPOSED: `redteam/8.md` E. "At once" is MINE: every browser is now new, and the restart has just cleared the count |
| **13.3** | passphrase may be known / both | only the other parent | "Everywhere" is **not enough**: whoever knows it can sign in again. Ring the one who runs home. If it cannot wait, turn the home computer off: laptops keep their limits, and up to 7 days of pictures wait | MINE |
| **13.4** | passphrase forgotten | runs home | A new one, then restart. Nothing is lost | PROPOSED: Lock plan |
| **13.5** | passphrase forgotten | only the other parent | Wait. If the other parent can still sign in, do not share theirs: the record would name the wrong person | PROPOSED: Lock plan. Not sharing is DERIVED |

**While both are locked out:** pictures still arrive, limits hold, help and homework open. Pictures over 7 days old go as promised. Nobody can give time.

## 14. What is written down, and who reads it

| | Written down | Parents see | The child sees | Status and source |
|---|---|---|---|---|
| A parent signs in | Who and when. A year | Only at home, with a command | Nothing | Time kept DERIVED: custody 4, "the rest for a year" |
| A parent looks | Who, which child, which day | The same | "Alex looked at this day" (0.2) | `9-promise.md` 8 |
| Wrong tries | **Not for now** | Only the "too many" words | Nothing | PROPOSED: `redteam/8.md` D. S3 had wanted it |
| **What was typed** | **Never,** in a log, error or record. People type a passphrase in the name box | Nothing | Nothing | PROPOSED: `redteam/8.md` D |
| Signed out, or locked | Nothing needed | Nothing | Nothing | MINE |

- **Neither parent is told when the other signs in.** That would be watching each other. PROPOSED: `redteam/8.md` G.
- **No message ever says that a child was guessing.** Home cannot know who it was, and it may be a tired parent. DERIVED.
- With one shared name the record cannot say who looked, and "looked at this day" means little to the child. So two names come **before** a real child. PROPOSED: the roadmap's gate, line 7.

## What Google does

Read for us in `platform/9.md`, `9a.md` and `9b.md` on 22 December 2026. I did not open these again. **None has been seen on a real Chromebook that nobody enrolled.**

| Claim | Mark |
|---|---|
| Wrong PINs bring waits, not a lock for good: 30 seconds after 4, up to 12 hours after 20, with the chip | DOCUMENTED: [source, ChromeOS 158](https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/release-R158-16868.B/cryptohome/auth_blocks/pin_weaver_auth_block.cc#116) |
| A PIN is off for a managed account until a parent allows it | DOCUMENTED: [policy text](https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/QuickUnlock/QuickUnlockModeAllowlist.yaml), no date |
| With the chip a PIN works after a restart. Without it, a PIN only unlocks | DOCUMENTED: [Google](https://support.google.com/chrome/a/answer/2657289?hl=en), no date |
| The laptop still takes the Google password during a PIN wait | GUESS. Only possible if that password is a key on the laptop. Which PIN setting to use is still to be ruled on (`platform/9.md` C) |

## Tests

**Already planned:** U54, U63, V15, V21, V23, RB2, RC1, RC3, RE1, and the tests in the patch notes for S3, S8, S18 and P9. I did not find these in `TEST-PLAN.md`:

| | Do | Pass |
|---|---|---|
| **L1** | Sign in on a phone. Sign out. From another browser, ten wrong tries at that name. Sign in on the phone. Again when the first sign-in has reached 30 days | In, both times (finding 3) |
| **L2** | A new browser: ten wrong tries, then the right one every 20 seconds for eleven minutes | Refused, then in as soon as ten minutes have passed since the wrong ones. Trying did not lengthen it |
| **L3** | L2 with a name nobody has. Compare every reply | The same words and codes at the same points, until L2's gets in |
| **L4** | While a name is waiting, a laptop sends a picture, checks its limits, and another joins. The other parent signs in | All work |
| **L5** | Sign out with a reply held back, then let it go. Then press Back | Only the form, both times |
| **L6** | End a sign-in at home. On the open page press "Give 15". Sign in as the **other** parent | Nothing given, before or after. The page says so |
| **L7** | Two browsers for each parent. New passphrase for one parent, restart | Two sign-ins end and two stay. Joined laptops send on |
| **L8** | Take one parent out of the made-up family file, restart | Their sign-ins end. A gift they made this evening still counts |
| **L9** | Type a made-up passphrase in the name box, ten times. Search every log, record and reply for it | Found nowhere |
| **L10** | A made-up child's laptop key asks for: another child, a gift, a code, cutting off, the front page. A parent's sign-in tries to send a picture | All refused. No refusal says whether a child or day exists |
| **L11** | Page lock on. Leave the page open and untouched for 16 minutes while it asks for news. Meanwhile a child calls for help | Locked. "Something needs a parent", no picture, no child's name. Unlocked, the call is first |
| **L12** | During a 30-second PIN wait on a real laptop, a parent types the Google password | Write down whether it opens. Finding 8 rests on it |

**First three to write:** L1, L6, L2. L12 fits into RC3.

## Not worth building

- **Counting by where a try comes from.** Behind a front proxy every try may look the same, and a child can change address. S3's note gives the reasons.
- **Longer and longer waits, or locking a name for good.** It gives a child a way to shut both parents out.
- **Picture puzzles, "are you a robot", secret questions, or a code by email or text.**
- **A log of wrong tries on the parent page,** while home is private. It would point a finger, often at the wrong person.
- **A list of every phone signed in.** Two parents and "everywhere" are enough.
- **A passphrase or PIN on My pictures.** An open laptop shows the child's mail as well (G18).
- **Passkeys, for now.** Only for a phone that fills in a passphrase without asking (Lock plan, step 3).
- **Any way to give time by typing a parent's secret on the child's laptop.** They will watch it being typed.
