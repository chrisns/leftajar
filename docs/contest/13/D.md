# Job 13: moving day from Family Link

Written 23 December 2026. Reading only: nobody signed in, and no account, laptop or setting was touched.

**PROVEN** = seen working by us. **DOCUMENTED** = vendor page or Chromium source, read, not run. **GUESS** = needs a test. Nothing here about a real account or Chromebook is PROVEN. Code links are Chrome 158.0.8127.138. Pages were read 22 or 23 December 2026.

## The answer

This is for a child who has a homework account apart from their Family Link one.

**Do not move the schoolwork. Bring the old homework account with you.**

- The child signs in to the laptop as the new managed account. Leftajar is there.
- Inside that session they add their present **homework** account as a second Google account.
- Documents stay where they are, owned by whoever owns them now. Nothing is copied, shared, imported or frozen.
- **Family Link is not touched** until limits work. Games and their limits stay as they are.
- So there are two small changes, months apart, not one big day. The first carries homework. The second changes one number for play.

The first change takes over from the **homework** account, not the Family Link one. This takes it that the account has no Family Link limits and no pictures: check that. The new session has pictures and no incognito. Nothing Family Link controls is given up.

## Stop first: two things to look up

A parent looks, and changes nothing. About 5 minutes a laptop (GUESS).

| Look | Carry on if | Otherwise |
|---|---|---|
| What is the homework account's address? | It is an ordinary Google account, or a school one whose school allows it as a second account | School refuses: see "If the school says no" |
| Is it a separate person on the sign-in screen, with no Family Link limits? | Yes | **Stop.** If homework is done inside the Family Link session today, step 2 takes it out from under a limit. Ask a parent first |

Also note which account owns each laptop ("(owner)" beside a name).

## Exact behaviour

### Step 1. Pretend child, no real child

The tests under "How to prove it". Do not go on if T1, T2, T3 or T4 fails.

### Step 2. Homework comes in (needs 0.1 with "Keep this" and "Lock this away")

One child, any day. There is no freeze, so no weekend is needed. A parent sits with them. About 15 minutes (GUESS).

1. The child signs in to the new account at the sign-in screen. On a laptop a Family Link child owns, a parent's code is asked.
2. Join the laptop to Leftajar. See one picture on the parent page.
3. Settings, Accounts, **Add account**: the child types the homework account's address and password.
4. Add one bookmark, "Homework": `https://drive.google.com/drive/my-drive?authuser=<homework address>`. The `ManagedBookmarks` policy can set it. That the `authuser` form opens the right account is a GUESS (T2).
5. The child opens three recent documents, types a word in one, and sees it on the parent page a minute later.
6. **Change nothing else.** The homework account stays on the sign-in screen. Family Link stays as it is.

The child is told: "Your homework is where it was. Sign in here to get to it. A picture of the screen is taken each minute, homework included, and this is where you can see what is kept. Games are the same as before."

Optional, a parent's choice: if a streamed game comes out of a child's Family Link game time, list its site in `URLBlocklist` in the new account only (`cloudgame.example`, say; which address it uses is a GUESS until seen on a picture), so the new session is not a way round Family Link's game time. The policy stops pages loading ([policy text](https://github.com/chromium/chromium/blob/158.0.8127.138/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml), DOCUMENTED). Nothing else needs blocking: a separate homework account is already open.

### Step 3. Close the old homework door (after ten school days)

Only if a parent agrees and homework has been done through the new one.

1. Sign in to the old homework person once. Upload anything in **Downloads** to its own Drive and open two of the uploads.
2. Bring across bookmarks and saved passwords (export, import, delete the password file). Expect that an added account does not bring them: they belong to whoever signs in to the laptop (GUESS).
3. Remove that **person from the laptop**. Never delete the account. If it owns the laptop it cannot be removed: leave it, and accept that work done there is not pictured.
4. On a parent-owned laptop, turn on "Limit who can sign in", or the child can add it back. On a Family Link child's laptop, adding it back asks a parent's code (DOCUMENTED, `docs/knowledge/21.md`).

### Step 4. Play moves (only when 0.2 is proven)

By now homework has been coming through the new account for weeks. This step carries **no documents, so no hand-in can be lost by it.**

Gate: 0.2's own tests, `mustJoin`, and every parent's yes. Then one evening, one child:

1. Photograph every Family Link limit.
2. Put those numbers into Leftajar. Lift the game block.
3. In Family Link set the laptop's daily limit to **zero on all seven days**, or a small figure if Android games are kept. **Never Lock**: it ends at the next daily reset. A tablet may share the limit, so check first. Watch the old account lock while online.

How to shut the old account in detail is already in `docs/future/family-link-exit/PLAN.md`. No gradual hand-over of half an hour each way: two clocks add together and nobody can explain that to a child.

## The way back

| From | Do | What must be rescued | Time (GUESS) |
|---|---|---|---|
| Step 2 | Sign out. Sign in with the homework account as before | **Nothing.** Every word typed since is in the same files | 2 minutes |
| Step 3 | Add the homework person back (parent's code if child-owned) | **No documents.** Only Downloads and bookmarks made since | 10 minutes |
| Step 4 | Put the Family Link numbers back from the photograph | **Nothing.** The new account stays as the way to homework | 5 minutes |
| Google suspends the new account over age | If step 4 was done, put the numbers back. Sign in with the homework account | **No documents: the homework was never in the new account.** Its Downloads and unsent pictures are at risk, so do not remove that person in a hurry | 10 minutes |

The last row is the main reason for this shape. Google can suspend an under-13's managed account (`docs/future/google-account-ages/PLAN.md`). Here it is never the home of a child's work.

## If the school says no

A school account added as a second account follows the **school's** setting. If the school chose "main account only", Chrome shows an error page and does not add it (DOCUMENTED, [signin_helper.cc](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ui/webui/signin/ash/signin_helper.cc), lines 182 to 196). You learn this in a minute, with nothing changed.

Then leave school work where it is, on the school's own person at the sign-in screen, and **say plainly that it is not pictured.** Do not copy school work into a family account.

A second catch: if the school manages Chrome and filters the web on its own person, expect that filter **not** to follow the account inside, because browser policy follows whoever signs in to the laptop (GUESS). Turn on SafeSearch in our own settings.

## Why this works

| Claim | Mark | Source |
|---|---|---|
| A managed session that is not a child's lets the user add another Google account, by default | DOCUMENTED | [SecondaryGoogleAccountSigninAllowed](https://github.com/chromium/chromium/blob/158.0.8127.138/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountSigninAllowed.yaml): unset or true allows it, except for child accounts |
| An **ordinary** Google account meets no restriction check when added | DOCUMENTED | [the check](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ui/webui/signin/ash/user_cloud_signin_restriction_policy_fetcher.cc) lines 134 to 140 and 198 to 205, then signin_helper.cc lines 173 to 179: add it |
| The add-account button and dialog work in a managed session | PROVEN for the dialog only, in the ChromeOS test machine. No real account was added | `docs/vm-platform-tests.md`, row 8 |
| Our install guide already leaves second accounts allowed | Seen in the file | an earlier copy of 0.1's `INSTALL.md`, line 104 |
| A picture is of the window, whichever Google account the page is signed in to | DOCUMENTED for the call, GUESS until T3 | [captureVisibleTab](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-captureVisibleTab) |
| Family Link's timer starts only in a child account's session, so work in the new session costs no Family Link time | DOCUMENTED | [user_session_initializer.cc](https://github.com/chromium/chromium/blob/158.0.8127.138/chrome/browser/ash/login/session/user_session_initializer.cc#L182-L191) |
| A free account has no storage of its own | DOCUMENTED | [Editions table](https://docs.cloud.google.com/identity/docs/editions): "None, but users can use Google Workspace* pooled storage" |
| A copy of a shared file uses the copier's storage | DOCUMENTED | [Google storage help](https://support.google.com/googleone/answer/9312312?hl=en-GB): "those new files use your storage" |

That Google's own add-account page will accept a **supervised** or under-13 personal account is a GUESS. The laptop's code above does not refuse it. Google's server might.

## What copying would cost, and this does not

The obvious move (`docs/topics/migration.md`, and the exit plan that points to it) copies documents into the new account. From the last two rows above: **on a domain with no paid licence, those copies have nowhere to go.** With a paid licence, borrowed space is still unproven (`docs/platform/21.md`). And even where copying works:

- old versions do not come (`docs/platform/25a.md`);
- a teacher's link still opens the old file, so a child can work in the wrong copy;
- work must stop while copying, and going back means copying again;
- "Sign in with Google" sites see a stranger. Here the same Google account is still there to pick;
- sharing outside the family has to be open for the copying.

Here there is one file and it does not move. Test M6.3 ("can a free account make a Doc") stops gating the move.

## How to prove it

Pretend child, one spare ordinary account standing in for "homework" (a parent makes it), invented words. About an hour for T1 to T6 (GUESS). No code to write.

| # | Do | Pass | If it fails |
|---|---|---|---|
| T1 | In the pretend child's session, add the spare account. Sign out, restart, sign in | Added, and still there | Do not use this plan. Copy, as `migration.md` |
| T2 | Click the "Homework" bookmark. Make a Doc, type, upload a photo. Look at the owner | Opens as the spare account, which owns both | Try `/u/1/` in the address. If the child cannot reliably land in the right account, stop |
| T3 | With Leftajar joined, type a made-up sentence in that Doc | It can be read on the parent page within two minutes | Stop |
| T4 | Sign out. Sign in as the spare account alone | Everything from T2 is there | Stop |
| T5 | As the new account, open `docs.new`. Then turn **Drive and Docs off** for the Children unit and repeat T2 and T5 | With it off, nothing can be made by mistake in the wrong account, and T2 still passes | Leave it on. Teach the bookmark |
| T6 | Mark a Doc from T2 for offline use, turn Wi-Fi off, open it | Opens. Google allows offline for [one account per browser profile](https://support.google.com/docs/answer/6388102?hl=en-GB) only, so the homework one must be that account | Accept "no homework offline on this laptop", or stop |
| T7 | On a real laptop, with the **real** homework account and a parent: add it, open one document | Added | Keep it as its own person and say it is not pictured |
| T8 | Before step 4, a parent who did not set it up does the step 4 way back with a stopwatch | Under 10 minutes, old limits seen working | Do not do step 4 |

A fail at T7 costs nothing: remove the added account in Settings.

## What it costs

- Money: £0.
- Code: none. One optional bookmark and block in Google's settings.
- Parent time per child: about 15 minutes for step 2, 20 for step 3, 20 for step 4 (all GUESS).
- Every day: Google pages may open as the new account, so the child must pick the homework one. The bookmark helps. This is the main friction.

## What it gives up

1. **Not one Google account per child.** One laptop sign-in with two Google accounts inside. `migration.md` already reads "one account" that way for a school account. Using it for a personal one needs a parent's yes.
2. **Second accounts stay allowed**, so a child could add any other: a friend's, say. Its pages should still be pictured (GUESS until T3), but it brings its own YouTube and search settings. `docs/platform/13a.md` shows how to block another child's managed account.
3. **The child keeps the homework password** and can use that account on other devices, unpictured, as today.
4. **Work stays in an account we do not manage.** No admin can reach it. A parent keeps its password and signs in once a year.
5. **Pictures cover only the new session.** Until step 3, a child can do homework through the old person and nothing is seen. There are no pictures of Family Link play until step 4.
6. **The Files app is expected to show only the new account's Drive**, so homework files are reached in the browser (GUESS).
7. **A single account later** is still possible, by copying, once storage is proven. Nothing here blocks it.
8. A parent must agree that step 2, on 0.1, still counts as "a child stays on Family Link until 0.2 is proven". All play does stay there. A separate homework account is not under Family Link.

## Questions for a parent

1. Who issued the homework account, if there is one?
2. Are two Google accounts behind one sign-in good enough?
3. May the homework account come across on 0.1, once "Keep this" and "Lock this away" are built?

## Not established

- Anything with a real account. The plan rests on T1 to T4 and T7.
- Whether Google's sign-in page lets the free account onto a Family Link child's laptop at all (`docs/FIRST-CHROMEBOOK.md`, part A). Every plan needs this.
- Which account ChromeOS gives offline Docs to by default.
- How often an added account is asked to sign in again.
