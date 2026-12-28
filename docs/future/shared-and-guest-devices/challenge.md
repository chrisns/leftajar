# Challenge: friends, siblings and borrowed devices

22 December 2026. A second reader opened the sources behind `research.md` and the ChromeOS code behind its main claim. Reading only. Nothing was run.

**PROVEN** = seen in our own lab or code. **DOCUMENTED** = a vendor page or Chromium source says so. **GUESS** = neither. Chromium and ChromeOS source means the main branch today, which may be newer than what the laptops run.

## Verdict

**The main idea survives, with corrections.** A parent keeps the Google password and the child has a way in that works on one laptop only. The setting is real, free and off by default. I found nothing in the source I read that refuses it on a laptop nobody enrolled. That is encouraging, not proof.

**What does not survive is the size of the claim.** The PIN plan was already here. The patch clashes with one already queued and leaves out a step. It does not touch a child's old account. And it cannot be cleared in "one evening".

**Do this:** replace the PIN row already queued with the merged patch below, fold the tests into the plan that exists, and check two facts about each laptop first: its ChromeOS version, and whether it can take a PIN at sign-in.

The rest is sound and needs no work: no visitor mode, no account of ours on a school device, the child's own laptop goes visiting.

## What is wrong, worst first

### 1. "Nobody here had found it" is half true

Four red-team files already say that a managed account has no PIN unless Google Admin allows it, that the parent should keep the password, and give the policy line: `swarm/redteam/1.md`, `2.md`, `3.md` and `6.md`. It is also in accepted gap G26 and test RC3.

**What is new is a better setting.** The queued one is `QuickUnlockModeAllowlist` = `["PIN"]`. The new one, `AllowedLocalAuthFactors`, also allows a local **password**, which matters on a laptop without Google's security chip (point 2).

The danger is practical: whoever edits INSTALL.md would now find two PIN patches. **Only one is needed.** The source allows PIN unlock if either policy allows it [1]. DOCUMENTED.

### 2. On some laptops there will be no PIN at sign-in, only a typed password

At first sign-in ChromeOS skips the PIN step as the main way in if the laptop cannot use a PIN for signing in [2]. The parent then gets a password step instead. DOCUMENTED. The report mentions the chip only for the older setting, and none of its eight tests looks for it.

So on such a laptop, after every restart, a primary-school child types a local password. At the patch's "Medium" that is at least 8 characters, with a mix of kinds and no long runs or repeats [3]. "Low" is 6 characters with at least one letter or symbol [3].

- **Laptop takes a PIN at sign-in:** Medium. Six digits, no simple runs.
- **It does not:** use Low, or accept that a parent helps after a restart. The risk is a sibling guessing, not a stranger.
- The complexity setting is for the whole unit, not each laptop. A unit for each child makes this easy.

### 3. The patch leaves out the step where it can go wrong

Setting the policy does **not** stop the Google password being used to open the laptop. After the PIN step is skipped or turned down, an ordinary Google account is offered a choice between a local password and the Google one [4]. If the parent picks the Google one, a restart may want it, and the plan has failed quietly. DOCUMENTED for the choice, GUESS for the effect.

**It can be put right later.** The settings page lets a managed person change from the Google password to a local one when the policy allows it [5]. The other direction is refused while the policy is on [6]. DOCUMENTED. So the report's "otherwise in Settings" is right, and a mistake at first sign-in should not mean removing the account.

### 4. It says nothing about the old accounts, which is the easiest way round

A child who was on Family Link may keep that account, on the same laptop, with no Leftajar in it. Hiding a **new** password does nothing about an **old** one a child already knows. The old account:

- opens on the same laptop, with a second allowance (`3.md`, step 2; `4.md`, row 4);
- can be tried on a friend's or sibling's Chromebook, which is just what the report's table counts as needing a parent.

So "should close most sibling, friend and re-add holes" is true only of the new account. The existing answer still stands and must happen **the same day**: Family Link limit at zero or locked, and nobody knows anyone else's password. Delete nothing.

Also, where a child's Family Link account was first on the laptop, Google already asks for a parent's password before anyone is added [7]. On that laptop section 1 is a second lock. It matters most on a laptop a parent owns.

### 5. "One evening" contradicts its own gate

Section 1 says one evening. The gate says tests 2 to 5 must pass, and test 3 is **seven days** of PIN only. The honest cost is one evening, then a week of waiting. That is fine: no real child moves before 0.2.

### 6. Account recovery: Google's sources disagree, and the report quotes only one

The report says recovery reaches only accounts added **after** it is switched on. That is in the policy text [8]. Google's help page, which the report also cites, says existing people get it too, after signing in **at least twice** [9]. The source agrees with the help page: when recovery is compulsory and missing, ChromeOS adds it at sign-in [10]. DOCUMENTED.

**Effect:** set it first anyway, but do not remove and re-add an account just to get it. That would delete the files recovery is there to save.

### 7. The case against joining every child on every laptop is thinner than it looks

The report leans on ChromeOS removing the account unused for longest. True, but the source is narrower [11]. DOCUMENTED:

- people are removed only when free space is still under **768 MB** after caches are cleared, and then until 2 GB is free;
- only people who are signed out;
- **never the laptop's owner.**

INSTALL.md asks for well over 2 GB before starting. And the rule can hit the **main** child too: if a parent owns the laptop and is spared, and the sibling used it last, the main child goes first. So this is a reason to watch free space, not a reason about siblings.

The rule "join only if used most weeks" is still sensible, for the report's other reason: silent laptops make warnings people ignore. But it leans on section 1, which is untested, and swaps then need a parent **at home**. **Until test 2 passes, keep `4.md`'s advice: if two children really use a laptop, join both.**

### 8. Two of its unknowns can mostly be answered by reading

| Unknown | What Google says |
|---|---|
| 3. How often is the real password wanted inside the session? | Google's web session limit, 14 days by default, is **not enforced on ChromeOS**, and changing it is not in the Free edition [12][13]. Regular online sign-in is off when its box is empty [14]. DOCUMENTED. So expect it rarely: after a password change, a cookie reset or a security check (GUESS). RC3 still has to count |
| 4. Could a child make a passkey and skip the password? | Skipping the password with a passkey is **off** unless an admin allows it. A passkey can then be only a second step [15][16]. DOCUMENTED, though the "off by default" page is from June 2023. **Leave "Skip passwords" off** |

## What it missed

1. **"Forgot password?"** Cloud Identity Free includes people resetting their own password [13]. Google says it is off to begin with [9]. If anyone turns it on, and the child can reach the recovery phone or email, the parent no longer holds the key. **Check it is off for the children's units.**
2. **The feature is young.** It arrived in ChromeOS 150, due on 21 July 2026. That release's notes also say that a small share of managed people who added an account in late June and set a local PIN or password were put back to the Google password by the update [17]. DOCUMENTED. If something like it happened to us, a child would be stuck at a locked laptop. **Keep the password where both parents can reach it from a phone.**
3. **Moving a child between units can switch it off.** Google lists taking someone out of the unit as a cause of being forced back to the Google password [18]. Set it on **each** unit before anyone is put there.
4. **It turns a prank into a lock-out.** A signed-out person who is not the owner can still be removed in two clicks. Before, the child typed their password and carried on. Now they have no homework until a parent comes. That is a fair price, but tell a parent.
5. **It may weaken the stolen laptop plan.** `9.md` relies on resetting the Google password. A local PIN is separate from that password on purpose, so it may go on opening the laptop. GUESS. Run RE1 with the **new** setting on, not only the old PIN row.
6. **The release notes say "managed Chromebooks" [17].** Google's settings page says most user settings also reach people on unmanaged laptops, and exceptions are marked in the console [3]. The code reads the setting from the person's profile, and I saw no check there for an enrolled laptop [19]. Together that makes "works for us" likely, still a GUESS. **A parent can look for a mark beside the setting in one minute, before spending an evening.**

## What does not matter yet

- **School devices (section 5).** This matters only if a child is lent one. One source is a secondary school's agreement and the other an independent school's policy. That a UK primary would do the same is a GUESS. The two schools are quoted accurately. Keep the two letter questions and leave the rest until a device comes home.
- **Two-step sign-in, the visitor account, a borrowed laptop for weeks.** The report rightly says no, or not yet, or nothing special.
- **The £40 licence** is right: a yearly list price for each device [20].

## Merged patch for INSTALL.md

For whoever owns that file. **Use this in place of** the `QuickUnlockModeAllowlist` rows in `redteam/1.md`, `2.md` and `3.md`, and the two rows in `research.md`. In "The settings around it", for `Trial` first, then `Child 1` and `Child 2` before anyone is put in them:

```
| Local auth settings (under Security) | Allow the use of local auth factors. Allow PIN and local password. Medium complexity, or Low if this child's laptop cannot take a PIN at sign-in | `AllowedLocalAuthFactors`, `LocalAuthFactorsComplexity` | `["ALL"]` or both names; `3`, or `2` for Low | The child opens this laptop without knowing the Google password. Needs ChromeOS 150. **Unproven** |
| Account recovery | Activate account recovery | `RecoveryFactorBehavior` | `true` | A forgotten PIN must not lose files. **Unproven** |
```

Below the table:

```
In the Admin console's own Security settings, leave "Skip passwords" off, and leave password recovery by users off for these units. Either could let a child in without you.
```

In step 5, after "Sign in as the pretend child":

```
A parent types the Google password, out of sight. If you are offered a PIN, set one. If you are asked to choose between a password for this Chromebook and the Google Account password, choose the one for **this Chromebook**. If you picked the wrong one, change it in Settings, under Privacy and security, Lock screen. **Unproven.** Then restart and check that the child's PIN or password opens it. Use a different one for each child.
```

If the laptops cannot reach ChromeOS 150, or test 2 fails, go back to the `QuickUnlockModeAllowlist` row. There is no need to set both.

## Tests: fold in, do not add a second list

With the pretend child, on a real Chromebook unless it says otherwise.

| In `research.md` | Do |
|---|---|
| 1, 2 | **New, keep.** Add: write down every screen offered; pick the Google password once on purpose, then correct it in Settings; restart after each. **Pass:** the child's PIN or local password opens it after a restart |
| 3 | The same as **RC3**. Change RC3's "PIN row" to the merged row |
| 4 | **New, keep** |
| 5, 6, 7 | Mostly **RC1** and **V21**. Add to RC1: the second laptop on a phone hotspot |
| 8 | **Do first.** Add the ChromeOS version (150 or later). The chip shows itself in test 2: is a PIN offered first, and is there a PIN box after a restart? |
| Missing | **RE1** with a local PIN set. Write down whether that PIN still opens the laptop after a Google password reset, and correct the stolen laptop box to match |
| Missing | Extend **RB9**: the child's **old** account, at its lowest limit, on the other laptop too. **Pass:** shut there as well |

The first step costs nothing: a parent looks at **Local auth settings** in Google Admin for any mark about unmanaged laptops, and reads each laptop's version.

## Still open

1. Whether it works on an unenrolled laptop. More likely than the report could say, still a GUESS.
2. Who owns each laptop, its version and its chip. These decide more than any further reading.
3. Whether a local PIN survives a Google password reset.

## Links

All opened on 22 December 2026. "No date" means none was noted.

1. PIN allowed by either policy: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/quick_unlock/quick_unlock_utils.cc
2. PIN step and the hardware check: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/screens/pin_setup_screen.cc
3. Google, settings for users ("Local auth factors", and which settings reach unmanaged laptops): https://support.google.com/chrome/a/answer/2657289?hl=en (no date)
4. The password choice: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/screens/osauth/password_selection_screen.cc
5. Settings, lock screen page: https://github.com/chromium/chromium/blob/main/chrome/browser/resources/ash/settings/os_people_page/lock_screen_subpage.ts
6. Local to Google password refused while allowed: https://github.com/chromium/chromium/blob/main/chromeos/ash/services/auth_factor_config/password_factor_editor.cc
7. Google, a child's account on a Chromebook: https://support.google.com/families/answer/7680868?hl=en (no date)
8. Policy text, account recovery: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Signin/RecoveryFactorBehavior.yaml
9. Google, local data recovery: https://support.google.com/chrome/a/answer/14539268?hl=en (no date)
10. Recovery added at sign-in: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/osauth/auth_policy_enforcer.cc
11. Clearing space: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/cryptohome/cleanup/disk_cleanup.cc and disk_cleanup.h beside it
12. Google, web session length, including ChromeOS and editions: https://support.google.com/a/answer/7576830?hl=en (no date)
13. Google, Cloud Identity editions: https://docs.cloud.google.com/identity/docs/editions (no date)
14. "Google online login frequency", same page as 3
15. Google, skipping passwords, 17 December 2026: https://knowledge.workspace.google.com/admin/users/allow-users-to-skip-passwords-at-sign-in
16. Google, passkeys for Workspace and Cloud Identity, June 2023: https://workspaceupdates.googleblog.com/2023/06/passkey-open-beta.html
17. Google, earlier release notes, ChromeOS 149 and 150: https://support.google.com/chrome/a/answer/10314655?hl=en
18. Google, trouble with local sign-in: https://support.google.com/chrome/a/answer/17304258?hl=en (no date)
19. Where the setting is read: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/osauth/profile_prefs_auth_policy_connector.cc
20. Google UK, device licence: https://chromeos.google/intl/en_uk/products/device-management/ (no date)
