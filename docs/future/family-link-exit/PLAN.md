# Plan: leaving Family Link safely

Written 22 December 2026. This is for a child who has a Family Link account. If a family has none, skip it.

**PROVEN** = seen working by us: nothing about Family Link here is. **DOCUMENTED** = a vendor page or source code says so. **GUESS** = needs a test. Google's help pages were read for the research on 22 December 2026, not again for this plan, and carry no date. ChromeOS code is fixed to that day's version.

## Verdict: wait, then do it on paper
You do not leave Family Link. You stop using it on the laptops. **Wait until Leftajar 0.2 (limits and blocking) is proven**, then move one child at a time, with a checklist and no code. Until then nothing changes for a child.

Useful now: a 15 minute look at each laptop (step 1), and the wording changes (step 2). Do not count on "Lock" for the old account, which can open again overnight. The install guides never say to shut it.

**Never:**
- **Delete a child's Google account**, or press "Delete account" to get it off a laptop. Work, games and photos go, and a signed-in laptop may lock until wiped [1]. DOCUMENTED.
- **Try to end supervision under 13.** It cannot be done with the account kept [2]. DOCUMENTED. Do not enter a false birthday either.
- **Rely on "Lock".** In the code it ends at the next daily reset, or when a bedtime ends [3]. DOCUMENTED. That the app's button uses this code is a GUESS.
- **Wipe a laptop just to change its owner.** On a child-owned one it throws away the parent code that guards "Add person".
- **Build anything:** no Family Link link-up, "leaving" screen, reminder or plan for turning 13. One line covers 13: a parent may then stop supervision and keep the account [2], if the rule has not changed.

## Background
- Leftajar is a home-built replacement for Family Link: a Chrome extension put on by a free managed Google account, a home server and a parent page. It takes one picture a minute.
- A child may end up with more than one account: the **new** managed one, the **old** Family Link one, and perhaps **another**, such as a school one, which may have no Family Link limits.
- Leftajar runs only in the new one. Any other account left open on a laptop is a way round it.
- Any Android games a child plays exist only in the old account.

**The laptop's owner (the first account ever used on it) decides the method:**

| Owner | Old account, if the games can go | Why |
|---|---|---|
| **A parent** | **Take it off the laptop.** Limit who can sign in, guest off | Simplest and strongest |
| **The child's old account** | It cannot come off without a wipe [1]. **Set its daily limit to zero, and watch it lock while online** | ChromeOS fixes guest off and "new people allowed" on, so sign-in cannot be limited [4]. A parent code guards "Add person" [5]. DOCUMENTED |
| **Another account, the child's or anyone else's** | **Stop and ask a parent.** The child may hold the owner's switches, and no parent code is asked for | GUESS from the same code. The cure may be a wipe, so decide it before moving day |

**Why "watch it lock".** A child's sign-in uses the rules already saved on the laptop and does not wait for new ones [6]. DOCUMENTED. So a zero set on a phone may do nothing on a laptop that has not been online since. GUESS for what the child sees.

### The allowed list puts people back
Read in the code on 22 December [7]. DOCUMENTED for the code, GUESS for the screen.
- When the owner opens **Manage other people**, ChromeOS adds **everyone still on the laptop** to the allowed list. So you cannot keep an account on the laptop and just leave it off the list.
- Taking somebody off at the **sign-in screen** does not clear their name from that list. If the page was ever opened before, they could be added again.
- Removing somebody **inside that page** does both: off the list, and off the laptop with their local files.

So on a parent-owned laptop: copy Downloads, remove them **inside the page**, close it, open it again, and see that the name has not come back.

## Smallest useful version
One new block in two guides, a corrected line elsewhere, and one hour of a parent's time per child, plus the document copy (GUESS). No server, extension or parent page change. **Interfaces: none.**

## Steps, in order
**1. A parent looks, and changes nothing (now).** This is test RA1. For each laptop: who owns it, and which faces are on the sign-in screen. For each child: which Android games matter, is there a tablet or phone, and is there any other account, such as a school one. Look at the sign-in screen first: opening **Manage other people** may change the list, as above. In any notes for the project write only a letter for each laptop, facts about the machine, and kinds of account ("parent", "old account"). Everything about a child, such as games and who issued any other account, stays on the parents' paper sheet, out of git. (Project ruling, 22 December 2026.)

**2. An agent corrects the wording (now).** Check who owns each file first. Find the text by its words, as line numbers move.

*a.* In `leftajar/INSTALL.md` (about line 199) and in 0.2's copy of it (about line 184), after "it is also what keeps guest browsing off." add:

~~~markdown
**Decide what the old account is for.** Leftajar does not run there. Android games are only there. Choose one, for every laptop the child uses, on the day they move:

- **Shut it, and a parent owns the laptop.** Copy out Downloads. As the owner, open Settings > Privacy and security > Manage other people. Turn on the sign-in limit, turn guest off, and remove the old account from the list. This also clears its files from this laptop. Close the page, open it again, and check the name is not back and the new account is there.
- **Shut it, and it owns the laptop.** Leave it there. In Family Link set its daily limit to zero, or the least it allows, on all seven days. Sign in to it with Wi-Fi on and wait until the screen locks. Then restart with Wi-Fi off and check it is still shut. If the child has a tablet or phone, check that first: the limit may reach it too.
- **Keep it for games.** Set a small daily limit and see it take effect. Each laptop counts separately. Take those minutes off Leftajar's. Tell the child there are no pictures there.

Do not rely on Lock. It can end overnight. A bonus or a parent code opens the old account again, so both parents must know it is meant to stay shut.

**Any other account of the child's comes off every laptop's sign-in screen too,** once its files are copied. It may have no limits. A parent keeps its password. If the school owns it, it may be used inside the new account, never as a person on the sign-in screen.

**Delete no account, and do not change the old account's password.** A change signs the child out everywhere, and Family Link stops working on any tablet or phone until they sign in again.

**To go back tonight:** put the old limits back first. If a parent owns the laptop, allow the old account and add it. See its limits work. Then any other account. Take the new account off last, after its work and waiting pictures are safe.
~~~

*b.* [The design](../../design-v3.md), line 130: replace "set its limit to zero, or it is" with "shut it as INSTALL.md says, or it is".
*c.* Wherever any other wording says "set it to zero or lock it" or "or lock it", step 2a of this plan supersedes it.

**3. Wait for the gates. All of them:**
- 0.2 has passed its tests for replacing Family Link, two weeks alone included.
- The new account has passed the gate in `docs/future/google-account-ages/PLAN.md`. Google can suspend an under-13's managed account and delete it 30 days later.
- Documents are copied and checked.

**4. Prove the shutting and the way back** with the tests below, on a non-school night.

**5. Moving day, one child, not a school night.** Photograph the Family Link settings. Copy Downloads out of the old and any other accounts: a nearly full Chromebook deletes the longest-unused people first, though never the owner [8]. DOCUMENTED. Sign in to the new account and see limits and a picture work. **Then** shut the old account by the block above, and take any other account of the child's off **every** laptop the child uses. No child knows another's password.

**6. Trial, five school days.** Then half a term with nothing else changed. **Every week of the trial, a parent copies new homework** outside the managed organisation: the new account is the one most likely to vanish. After that, once each half term.

**7. Any other child**, the same way. Afterwards a parent signs in to each old account once a year. Google may delete accounts unused for two years, unless they have bought something [9]. DOCUMENTED.

## Tests
**Fails today, runs anywhere.** From the top of the project. Each file prints 0 now and should print 3:

~~~sh
grep -cE 'Decide what the old account is for|Do not rely on Lock|comes off every laptop' leftajar/INSTALL.md
~~~

**By a parent, on a child's laptop.** Write down every setting first and put it back after. "Today" is a guess from reading. Skip the rows that do not fit the owner.

| # | Do | Pass | Today |
|---|---|---|---|
| 1 | **Child-owned. Does zero shut it?** (a) Sign out, Wi-Fi off. (b) On the phone set today and tomorrow to 0. (c) Sign in offline and time it, up to 5 minutes. (d) Wi-Fi on: time until it locks. (e) Restart offline, sign in, time it. (f) Look after breakfast | (e) and (f) locked within 1 minute. Staying open at (c) proves the warning. (d) is the wait to write in the guide | (c) stays open |
| 2 | **Does the limit reach a tablet or phone, if there is one?** Look for a choice of device under the daily limit. If there is none, set 0 and watch that device for 10 minutes | It is unchanged. If not, do not use zero | Not known. Google shows no device choice [10] |
| 3 | **Parent-owned. Does it stay off?** Do the first bullet of the block with the **pretend child's** account. Close and open the page, sign out, try to add it | Name not back, adding refused, no guest button | Refusal likely: our lab saw "Add Person" greyed out (test-machine runs) |
| 4 | **Way back.** The parent who did not set this up follows the last paragraph of the block, with a stopwatch | Under 10 minutes, old limits seen working. Also test RF4 | Not known |
| 5 | Old account at 0, pretend child signed in for 30 minutes | No interruption | Should pass |

If the app refuses zero, use the least it allows plus a Downtime window over waking hours, and run test 1 again. GUESS.

## What needs a parent
1. **Android games: end them on the laptop, or keep a small fixed time with no pictures?** This is an accepted gap. Ending them is simpler. It is a real loss, so talk to the child first. Progress saved only on the laptop goes if the account is removed.
2. **If a tablet or phone shares the limit** (test 2) and the child owns the laptop: keep the small games time. Do not zero it by accident.
3. **When to go back.** Suggested: homework lost once because of the move, limits failing two days running, or either parent says so. No debate that night.
4. **If more than one child is moving, who goes first,** and who tells them.

YouTube is not a reason to hurry or wait. If the UK's under-16 rules (due 26 May 2027) follow Australia's, supervised YouTube goes either way. GUESS. Avoid moving that week.

## Running cost
£0. The old account and Family Link are free. The new account is free if free accounts can edit Docs, still untested. About 10 minutes a week of copying in the trial. Buy nothing a second time for a month. If anything was ever bought on the old account, check whether it still charges.

## Privacy
- The new account is pictured and the old one is not. Say so to the child, both ways: "We do not see pictures of your old account. It is not a secret, and nothing in it has been thrown away."
- Family Link still tells parents and Google what it always did about the old account.
- Homework copies are the child's work on a parent's computer. Keep one, replace it each time.
- Help sites are unaffected in the new account. In a shut account nothing opens, so check that the new one opens Childline **before** shutting the old.

## Undo
Nothing here is one way unless an account is deleted. Order: **old limits on, old account in and seen to obey, any other account back, new work copied, new account off.** Any other order leaves a gap with no controls. If Google has suspended the new account, do **not** remove it: find out how to rescue its files first. If a child account is deleted by mistake, a parent should try Google's restore page the same day [11]. The time limit is not stated.

## When to stop
- Either parent is content with Family Link, or 0.2 never passes its gates. Staying is a good answer.
- Test 1 (e) or (f) fails twice, and the parents do not want the small games time. Do not move a child on that laptop.
- Going back takes over 10 minutes, or only one parent can do it.
- Once every child moved has had a settled half term, close this topic.

## Sources
All read 22 December 2026. Code: `github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/` + the path given.
1. Deleting or removing: https://support.google.com/families/answer/9182020?hl=en-GB
2. Ages: https://support.google.com/families/answer/9055704?hl=en-GB and https://support.google.com/families/answer/7106787?hl=en-GB
3. `chrome/browser/ash/child_accounts/usage_time_limit_processor.cc`, lines 743 to 753, 1021
4. `chrome/browser/ash/settings/supervised_user_cros_settings_provider.cc`, lines 20 to 25
5. `chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc`, line 82. If it cannot tell who the owner is, it does not ask
6. `chrome/browser/ash/policy/core/user_cloud_policy_manager_factory_ash.cc`, lines 204 to 220
7. `chrome/browser/ash/extensions/users_private/users_private_api.cc`, `GetUsersList` (line 126) and `RemoveUser` (line 224)
8. https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/cryptohome/cleanup/disk_cleanup.cc
9. https://support.google.com/accounts/answer/12418290?hl=en-GB
10. Limits: https://support.google.com/families/answer/7103340?hl=en-GB . Password change: https://support.google.com/families/answer/7103262?hl=en-GB
11. https://support.google.com/families/answer/15934650?hl=en-GB
