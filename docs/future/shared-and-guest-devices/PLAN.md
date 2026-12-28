# Plan: friends, siblings and borrowed laptops

Written 22 December 2026. "New here" marks what earlier research did not say.

**PROVEN** = seen working by us. **DOCUMENTED** = a vendor page or Chromium source says so. **GUESS** = needs a test. Nothing about PINs is PROVEN.

## Verdict: TRY FIRST one free Google setting. NEVER build code for this

**Try:** a parent keeps the child's Google password. The child opens the laptop with a PIN or password that works on that laptop only. Then using another Chromebook, or coming back after being removed, needs a parent. Google allows this from ChromeOS 150, off by default [1]. That it works on laptops nobody enrolled is likely, but a GUESS.

**Never:** a visitor mode, a "friend is here" button, a visitor account, guest browsing for friends, guessing who is typing, joining a laptop automatically, or our account on a school's or a friend's device.

A friend sits beside the child, on the child's account, and is told about the pictures. The child's own laptop goes with them when they visit.

## What you need to know first

- Leftajar is a replacement for Family Link: a Chrome extension put on by a free managed Google account, a home server and a parent page. It takes one picture a minute. It runs only in the child's **new** managed account, and only after a parent joins the laptop with a code.
- The weak spot is "Remove this user" at the sign-in screen: two clicks, no password (DOCUMENTED). If the child knows the Google password they can sign straight back in, not joined: no pictures, no limits.
- **This idea was already queued, with an older setting.** An earlier proposal asks for `QuickUnlockModeAllowlist`. Use the setting here instead. One is enough, because ChromeOS allows a PIN if either does [2]. DOCUMENTED.
- **The old accounts are a separate hole.** A child's Family Link account, and any other account a child uses, has no Leftajar in it. `docs/future/family-link-exit/PLAN.md` shuts them on moving day. It says not to rely on "Lock". Delete no account.
- `mustJoin` (fun stays shut until a laptop is joined, 0.2) is the second lock. It is a planned fix. This plan does not replace it.

### Four traps
1. **Some laptops cannot take a PIN at sign-in.** ChromeOS then asks for a typed local password [3]. DOCUMENTED. At Medium that is 8 or more mixed characters. At Low it is 6, with a letter or symbol [4].
2. **ChromeOS may still offer the Google password as the way in** [5]. DOCUMENTED. A parent must pick the one for **this Chromebook**. A wrong choice can be changed in Settings.
3. **Leaving complexity unset means no rule at all**, not even a length [6]. DOCUMENTED. New here: always set both.
4. **Do not remove a real child's account to get account recovery.** The policy text says only accounts added afterwards get it. Google's help page and the source say existing ones get it at later sign-ins (earlier research). DOCUMENTED. Removing deletes files. Test 2 removes the **pretend** child only.

## Smallest useful version

Three settings, two switches left off, one new paragraph in two guides, and five sentences to say at home. Both switches are off by default (DOCUMENTED, earlier research). **Interfaces: none.** No change to the server, extension, contract or parent page.

## Steps, in order

### Step 1. A parent looks. Ten minutes, changes nothing
Test rows RA1 and RA2. Write in a private note, with no names: the owner, everyone on the sign-in screen, the guest button, the ChromeOS version and free space. Look at the sign-in screen **before** opening "Manage other people", which can change its own list (`docs/future/family-link-exit/PLAN.md`).

Then in Google Admin: Devices, Chrome, Settings, Users & browsers, find **Local auth settings**. Google marks settings that do not reach unmanaged laptops [4]. **If this one is marked, or a laptop cannot reach ChromeOS 150, go to "If it fails".**

### Step 2. An agent changes both guides. Any time
Files: `leftajar/INSTALL.md` and the 0.2 copy of it. One writer at a time. Find text by its words.

*a.* In "The settings around it", after the row that starts "Linux virtual machines":
~~~markdown
| Local auth settings (under Security) | Allow the use of local auth factors: PIN and local password. Medium complexity | `AllowedLocalAuthFactors`, `LocalAuthFactorsComplexity` | `["ALL"]` or both names; `3` | The child opens this laptop without knowing the Google password. Needs ChromeOS 150. **Unproven** |
| Account recovery | Activate account recovery | `RecoveryFactorBehavior` | `true` | A forgotten PIN must not lose files. **Unproven** |

If a child's laptop cannot take a PIN at sign-in, Low complexity (`2`) on that child's unit is kinder than Medium.

In the Admin console's own Security settings, leave "Skip passwords" off, and leave password recovery by users off for these units. Either could let a child in without you.
~~~
*b.* In step 5, straight after "Sign in as the pretend child.":
~~~markdown
   A parent types the Google password, out of sight. If Chrome offers to save it, choose Never. If you are offered a PIN, set one. If you must choose between a password for this Chromebook and the Google Account password, choose the one for **this Chromebook**. To put a wrong choice right: Settings > Privacy and security > Lock screen. Restart, and check that the PIN or local password opens it. **Unproven.**
~~~
*c.* Under "For a real child", at the end:
~~~markdown
**A parent keeps the Google password,** in a password manager that each parent can open from a phone. The child gets a PIN or password for this laptop only, different from anyone else's. If the account is ever removed, or Google asks for the real password, a parent types it, and joins the laptop again if it shows a **!**.

**Friends and other devices.** Tell the child:
- "This PIN opens this laptop. A grown-up helps you use a different one."
- "Tell friends the laptop takes a picture of the screen every minute, and that we can see it."
- "Friends do not sign in to anything of theirs here."
- "Take your own laptop when you visit. Do not sign in on anyone else's."
- "If your laptop breaks, ask. We will set you up on another."
~~~
*d.* In "Unproven on a real Chromebook", add: "- That a PIN or password for one laptop can be set, survives a restart, and rarely needs the Google password."

### Step 3. A parent sets it on `Trial` only, then runs tests 1 to 4. One evening
Pretend child, a real Chromebook, not a school night. An agent must not touch Google Admin.

### Step 4. Seven days of ordinary use (test 5), then tests 6 to 8. About another evening (GUESS)

### Step 5. Before a real child is put in their own unit
If the gate passes, set the same rows on the `Leftajar` unit, so that the units inside it inherit them (as T18.2 does). Give a child's unit its own complexity only if trap 1 applies. Moving someone out of a unit that has the setting can force them back to the Google password [7]. DOCUMENTED.

### Step 6. Moving day
Follow `docs/future/family-link-exit/PLAN.md`. A real child never learns the new password, so there is nothing to change later.

**Shared laptops.** Until the gate passes, join each child on any laptop they really use. Afterwards join a child on another laptop only if they use it most weeks. Otherwise a swap means asking a parent.

## Tests

**Fails today, runs anywhere.** Each guide prints 0 now and must print 5:
~~~sh
for f in leftajar/INSTALL.md path/to/0.2/INSTALL.md; do
  grep -cE 'AllowedLocalAuthFactors|RecoveryFactorBehavior|leave "Skip passwords" off|the one for \*\*this Chromebook\*\*|A parent keeps the Google password' "$f"
done
~~~

**By a parent, on a real Chromebook, as the pretend child:**

| # | Do | Pass | Today | Test rows |
|---|---|---|---|---|
| 1 | Before setting anything, look in Settings, Lock screen, for a PIN | None offered. Write down the words | Expected to pass: it shows the setting is what makes the difference | New |
| 2 | Set the rows. Reload policies. Sign out, remove the person, add them again. Write down every screen. Restart | `chrome://policy` shows all three, **OK**. The PIN or local password opens it after the restart | Fails: no PIN allowed | New |
| 3 | In Settings, try to change the local password to the Google one. If the first screens offered the Google one, choose it once, then put it right | Ends on the local one, and a restart takes it | Not known | New |
| 4 | Save a file in Downloads. "Forget" the PIN. A parent gets back in with the Google password | In, and the file is there | Not known | New |
| 5 | Only the PIN for seven days: lid, sleep, restarts, one update, one evening offline. Tally each time the Google password is wanted | None is ideal. **Once is acceptable. Twice or more fails** | Fails | Replaces the setting in RC3 |
| 6 | Row RE1 with the **new** setting on: reset the Google password and see if the local PIN still opens the laptop | Write it down and correct any advice about a stolen laptop. Not a gate, but tell a parent | Not known | Changes RE1 |
| 7 | Rows V21 and RC1: remove the account, then add it here and on another laptop. **Put it on the allowed list first**, or a refusal proves only the list | Google password asked for each time. No PIN accepted | Not known | Adds to both |
| 8 | Row RB9 on any **other** laptop too: the old account | Shut there as well | Not known | Adds to RB9 |

**Gate for a real child:** 1 to 5 and 7 pass. Test 8 belongs to the Family Link exit plan.
The ChromeOS test machine can rehearse test 2, but a failure there means little: it has no real Google account and a different chip.

### If it fails
Clear the new setting. Try `QuickUnlockModeAllowlist` = `["PIN"]`, then tests 2, 4 and 5 again. Without the security chip that PIN only unlocks, and the full password is wanted after a restart and at least weekly (earlier research, DOCUMENTED). If that fails too, the child must know their password. Then `mustJoin` is the only lock, and **no real child moves until it works.**

## What a parent must decide
1. **Is it acceptable that homework can stop until a parent types a password?** After "Remove this user", even as a prank, or when Google asks. Suggested: yes, if each parent can reach the password.
2. If a laptop takes no PIN at sign-in: an easier password (Low), or a grown-up helping after each restart? Suggested: Low. The risk is someone else at home guessing.
3. Whether to tell friends' parents about the pictures. Suggested: yes, for a friend who comes often. See `docs/future/uk-law/PLAN.md`.
4. If test 6 shows the local PIN survives a password reset: accept that for a stolen laptop, or not use local PINs? Suggested: accept, with a PIN nobody can guess.

Not now: two-step sign-in. Consider it only if a child learns the password.

## Running cost
£0 a month. Two evenings with a week of waiting between, then about ten minutes for each child on each laptop (GUESS). After that, a parent types a password now and then: test 5 counts it.

## Privacy
- Leftajar collects nothing new. Parents hold the account's key, so tell the child so, and why.
- **A friend's page can be pictured.** They must be told first. A sticker on the lid helps (G17). A picture shows whose account it was, not whose hands. Ask before blaming.
- Google Admin already lists which devices an account used (earlier research, DOCUMENTED; that it shows unenrolled laptops well is a GUESS). Look only when something seems wrong, tell the child it exists, and never copy it into Leftajar.
- Help sites are unaffected.

## How to undo it
1. With a parent there, online and holding the Google password: clear **Local auth settings** on that unit.
2. Reload policies, sign out and in. Google sends people back to the Google password [7]. DOCUMENTED, not seen.
3. Leave account recovery on. Do not remove the account to undo this: that deletes files and waiting pictures.

## When to stop
- The gate passes: finish step 5 and close this topic. This is the likely end.
- Both settings fail: stop, and rely on `mustJoin`. Do not write code to imitate a PIN.
- The child is locked out of homework twice in one month: give them the password and rely on `mustJoin`.
- Look again only if a school lends a laptop, or a child gets a phone signed in to the managed account, which might be another way in (GUESS). Ask the school: may someone else at home use it, may we set limits, and is there a parent's app?

## Sources
Read 22 December 2026. Items marked * were read again for this plan. The rest are as earlier readers reported. "CP" = https://github.com/chromium/chromium/blob/main/ (that day). Google's help pages show no date.
1. * CP + `components/policy/resources/templates/policy_definitions/Signin/AllowedLocalAuthFactors.yaml`
2. CP + `chrome/browser/ash/login/quick_unlock/quick_unlock_utils.cc`
3. CP + `chrome/browser/ash/login/screens/pin_setup_screen.cc`
4. Google, settings for users: https://support.google.com/chrome/a/answer/2657289?hl=en
5. CP + `chrome/browser/ash/login/screens/osauth/password_selection_screen.cc`
6. * Same folder as 1, `LocalAuthFactorsComplexity.yaml` and `RecoveryFactorBehavior.yaml`
7. Google, trouble with local sign-in: https://support.google.com/chrome/a/answer/17304258?hl=en
