# Friends visiting, siblings swapping laptops, borrowed and school devices

Date: 22 December 2026. Reading only. Nothing was tried on a laptop or in Google Admin.

**PROVEN** = seen in our own code or lab, by us or an earlier report named here. **DOCUMENTED** = the vendor's page or Chromium's source says so. **GUESS** = my reasoning, or something seen only in a search summary. The numbers in square brackets are links at the end.

Not repeated from `swarm/redteam/3.md` (the older friend), `swarm/redteam/4.md` (siblings), `future/school-accounts`, `future/desktop-computers`, `future/enrolment-option` and `future/uk-law`. "Ada" and "Ben" are made-up names, as in `4.md`.

## The answer

**Almost no code. One free Google setting does most of it, and nobody here had found it.**

1. **Let each child sign in with a PIN or password that works on one laptop only, and never tell them their Google password.** This is new in ChromeOS 150 and off until a parent turns it on [1][2]. Without the Google password a child cannot open their account on a friend's Chromebook, on a sibling's laptop where it is not already set up, or again after it was removed. A parent has to be there each time, which is exactly when Leftajar gets joined.
2. **Our plan does not work without a setting like this.** `INSTALL.md` has the parent keep the password, and `redteam/4.md` and `6.md` want the child to use a PIN. For a managed account, PINs are **off** unless Google Admin allows them [1][3]. As written, a child could not open a locked laptop without a parent.
3. **A visiting friend sits beside the child, on the child's account, and is told about the pictures.** For anything longer, use the television, a console or the friend's own device. Do not build a visitor mode.
4. **The child's own laptop goes with them.** Do not sign them in on anyone else's.
5. **A school's device stays the school's.** Never put our account on it. Ask the school what a parent can see.

The patch is in section 1. It needs one evening with the pretend child, and it must pass before any real child moves.

## 1. The setting: a PIN for this laptop only

### What Google says

| Fact | Mark |
|---|---|
| "Local auth settings" chooses whether a managed person may use a PIN, a local password, or both, **for signing in as well as unlocking**. The default is neither | DOCUMENTED [1][2] |
| It arrived in ChromeOS 150. Our lab machine was on 160 | DOCUMENTED [1], PROVEN for the lab |
| It is a user setting: its policy file has no "device only" mark. Google says most user policies also reach a managed person on an unmanaged device, and it marks the exceptions in the console | DOCUMENTED [1][2]. **That it works on an unenrolled laptop is a GUESS until tested** |
| The older "Quick unlock" setting is also off for managed people. Its PIN can be used to sign in only on laptops with Google's security chip | DOCUMENTED [2][3] |
| With Quick unlock alone on a laptop without that chip, the full password is wanted again after a set time. The longest choice is a week | DOCUMENTED [4][5] |
| A forgotten PIN or local password can lose what is stored on the laptop, unless **Account recovery** is on. It is off at present | DOCUMENTED [2][6] |
| Turning the setting off later sends people back to the Google password | DOCUMENTED [2][7] |
| Account recovery reaches only accounts added **after** it is switched on, so set both before the child is added | DOCUMENTED [27] |

Family Link children are treated differently: Chromium does not apply these managed defaults to them [8]. So a child may have a PIN today and lose it on the day they move. DOCUMENTED for the code, GUESS for what the child sees.

### What it closes

| Hole already on our list | With the Google password unknown to the child |
|---|---|
| Ben signs in on Ada's laptop, never joined, no pictures, no limits (`4.md`, C) | Needs a parent the first time |
| Ada is removed at the sign-in screen, then comes back unjoined (`4.md`, C) | Needs a parent |
| Chrome clears an unused account to make room, and it comes back unjoined | Needs a parent |
| The child signs in on a friend's Chromebook (`3.md`) | Needs a parent |
| A factory reset, then their own account again | Needs a parent. **Guest, or a stranger's account, may still be open** (`2.md`, `3.md`) |
| Ben uses Ada's account on **another** laptop, so two children share one pot | Closed, unless Ada was set up there too |
| Ben picks up Ada's **open** laptop, or knows Ada's PIN | **Not closed.** Lock on sleep, and different PINs |

GUESS throughout, from the documents. It does not replace the "hello" fix in `3.md`. It makes that fix a safety net and no longer the only net.

### Patch for `leftajar/INSTALL.md`

For whoever owns that file. Add to the table "The settings around it", so that both are set before anyone is added to a laptop:

```
| Local auth settings (under Security) | Allow the use of local auth factors. Allow both PIN and local password. Medium complexity | `AllowedLocalAuthFactors` | `["ALL"]`, or both names listed | The child opens this laptop without ever knowing the Google password. **Unproven** |
| Account recovery | Activate account recovery | `RecoveryFactorBehavior` | `true` | A forgotten PIN must not lose homework. **Unproven** |
```

Add to step 5, after "Sign in as the pretend child":

```
A parent types the Google password, out of sight. Then set a PIN or password for this laptop only: at first sign-in if ChromeOS offers it, otherwise in Settings, under Privacy and security, Lock screen. **Unproven.** The child knows this one and not the Google one. Use a different one for each child, and tell each child that it is theirs alone.
```

### What it costs the child

- They cannot reach their home documents from a school computer. If homework needs that, share the one document with the school account.
- Now and then Google will want the real password, and homework stops until a parent comes. How often is not known. Test 3 counts it.
- Tell the child why, in one line: "This PIN opens this laptop. A grown-up helps you use a different one."

### Is two-step sign-in worth adding?

**Not at first.** Cloud Identity Free includes it [9]. A parent could hold the second step, so a password seen over a shoulder would not be enough. But it adds a way to be locked out when that parent is away. Turn it on only if a child learns the password, or once the PIN has worked for a month. Then:

- keep the code generator in a password manager both parents can open, with printed spare codes;
- set it for the children's units only;
- try it on the pretend child first. That "Add person" asks for the second step on those laptops is a GUESS, though Google's sign-in pages normally do.

## 2. A friend visits

Google's own answer is guest browsing: it is described as the way to let someone borrow a Chromebook [10]. We tell parents to turn it off, because it is also the easiest way round everything. **That pushes the friend into the child's pictured session.** Nobody had said so plainly.

| Choice | What happens | Verdict |
|---|---|---|
| **The child's account, child present** | Pictures and limits run as usual. The friend's page may be pictured. Time comes from the child's pot, and a parent can give some back | **Use this.** Tell the friend first |
| Television, console, the friend's own phone | No Leftajar | **Best for long visits** |
| Guest, for one visit | Only if a parent owns the laptop, and only the owner can switch it [11]. No filter, no pictures, and somebody must switch it off again | No |
| Friend's own Google account at the sign-in screen | No Leftajar and no Google settings of ours. If the friend has Family Link, their own family's rules should come with them (GUESS) | No, unless the friend's parent asks |
| Friend signs in **inside** the child's session | Their mail stays behind, and is pictured | No. The domain list in `school-accounts` section 4 should refuse it |
| A "Visitor" account of ours | See below | Not now |

**Words for the child to say, taught once:** "This laptop takes a picture of the screen every minute, and my grown-ups see it. Don't sign in to anything of yours." The lid sticker in `3.md` does the same job when they forget.

**If the friend's parents care,** the message is in `uk-law`. Common Sense Media's advice is to state your own screen rules when you host, so other parents know them [12]. It is American and sensible, not evidence.

**The parent rule from `4.md` matters most here:** a picture shows what was on the account, not whose hands were on it. After a visit, ask first.

### The visitor account, worked out and turned down

It could be done for nothing: a spare managed account in its own unit, safe search on, a short list of open sites, no Leftajar, and Google's **Maximum user session length** set to 90 minutes. That setting is an ordinary user one, with a countdown on screen [2][13].

I would still not do it. The 90 minutes start again at each sign-in, and the children of the house would have a session with no pictures and no pot whenever they learned its PIN. It also leaves its data on the laptop: Google's "wipe on sign-out" is for enrolled laptops only [14], and the user version is not for ChromeOS [15]. **Look again only if friends ask three times in one term.**

## 3. Siblings swapping laptops

`4.md` advises joining every child on every laptop. **There is a case against doing that by default.**

- When space is short, ChromeOS removes the account **unused for longest** [16]. DOCUMENTED. On each laptop that is the sibling's spare one. It then comes back unjoined, which is the hole we were closing.
- A laptop that never answers makes warnings that people stop reading (`4.md`, rows 11 and 12).

**Rule:** join a child on a second laptop only if they use it most weeks. Otherwise leave their account off it. With section 1 in place they cannot add it themselves, so a swap means asking a parent, and the parent joins it then. That takes about five minutes, at home.

**When one laptop is broken,** in this order:

1. The sibling's laptop, with the child's **own** account, joined by a parent. Agree who has it when.
2. A parent's computer, in the same room, parent signed in, for homework only.
3. A borrowed Chromebook (section 4).

**Before taking an account off any laptop,** wait until the parent page shows nothing waiting. Removing it deletes unsent pictures and downloads. Then remove the laptop on the server, or it will say "No word" for ever.

**What families do.** A Google-led study of household sharing names borrowing, mutual use and accidental use among its types, and found trust and convenience behind most of it. GUESS: I saw only summaries, as the paper refused me. It fits the plain view that swaps will happen because a laptop is nearer, not to cheat. Make the honest route quick.

## 4. Borrowed devices, and other people's houses

| Situation | What works | Do |
|---|---|---|
| **The child's laptop at someone else's house** | Pictures wait until it is home. Limits run offline in 0.2, on what the laptop last heard | Send it with them. The easy case |
| **Someone else's Chromebook, the child's account added** | Google's settings follow the account [2]. **Leftajar itself does not arrive away from home**, because its package is served only from the house. Even if it arrived, it could not join. So: filters, no pictures, no limits, no message | Avoid |
| **A Chromebook lent to us for weeks** | As our own, once added and joined at home | Fine. Its owner signs in first and stays the owner. Remove the account before giving it back |
| **A friend's Windows or Mac computer, signed in to Chrome** | Google's settings arrive in that profile. Ours does not: outside the Web Store, an extension can be forced only on computers their owners manage [17] | Avoid. Section 1 prevents it |
| **A friend's phone, tablet or console** | Nothing of ours | A matter for the two families |

The row about someone else's Chromebook comes from how updates are hosted today and was not tried: GUESS. If updates later get a public address (`swarm/tune/6b.md`), the package would arrive but still not join. That is right. **Pictures should never start on somebody else's computer, and the joining code is what guarantees it.** Keep it so, and never add automatic joining.

**Never let the child's account be the first on a wiped Chromebook,** borrowed or not. The first account usually becomes the owner [16], and the child could then open guest.

### Did their account turn up somewhere else?

Google already keeps the list, free, with nothing to install.

- In Google Admin, **Devices**, then **Endpoints**. The basic kind of management covers ChromeOS, is applied automatically, and shows who signed in, on what, and the first and last sync [18][19]. It is in Cloud Identity Free, with remote sign-out [9]. DOCUMENTED. That an unenrolled Chromebook shows up properly is a GUESS: test 6.
- The sign-in log is also in the free edition and is kept for six months [9][20].
- **Look when something seems odd, and once a term.** Do not feed it into Leftajar. The log holds internet addresses [21], which hint at where the child was, and we chose not to track that. Tell the child the list exists.

## 5. School devices

`school-accounts` section 7 says a school-owned Chromebook cannot be ours. New here:

- **The loan agreement may forbid sharing it.** One UK school's June 2026 policy says it is not for recreation at home and that **other people in the household should not use it**. DOCUMENTED for that school. So "Ben can use Ada's school laptop" may break a rule the parent signed.
- **The school may watch it at home.** The same policy monitors typed words at home, sends alerts to school staff, and still calls the parent the main safeguard there. A Scottish school asks parents to agree to monitor use at home. So a school laptop in a shared room is better than one in a bedroom.
- **There may already be a parent's app.** GoGuardian's shows activity and can pause the internet out of school hours, but only if the school turns it on [22], page dated 15 November 2026. Linewize offers something similar through Qustodio for schools that buy it (GUESS, search summary only). Neither would tell homework from play the way we want. It costs one question.
- **Do not add our account to it,** even if it lets you. We would be putting our rules, and perhaps pictures, on somebody else's machine.
- **Its time is not in the pot.** Leftajar cannot see it. If the school laptop becomes the games laptop, that is a conversation, not a feature.

Two questions to add to the letter in `school-accounts` section 9:

> 7. If the school lends a device, may a brother or sister use it, and may we set limits at home?
> 8. Do you have an app that shows parents what was used?

## 6. Costs and dates

| Item | Cost |
|---|---|
| Local PIN setting, account recovery, device list, sign-in log, two-step sign-in | £0 |
| Setting it up and testing it | One evening |
| Doing it once more for each child on each laptop | About ten minutes each (GUESS) |
| Leftajar code | None beyond the "hello" already queued |
| Managed guest sessions, wipe on sign-out, a sign-in list that survives a reset | A device licence, £40 a laptop a year list price [23]. Not worth it for this |

| Date | What |
|---|---|
| ChromeOS 150 | Local PINs and passwords for managed people [1]. Each laptop must be at least this new |
| Not announced | Account recovery will become on by default. Google says it will email first [6] |
| January to March 2027 | Google's free Chrome management changes name (`chrome-platform-risk`). Check afterwards that both new settings are still set |

## 7. What to measure later, and how

With the pretend child. V can be tried in the lab machine. L needs a real Chromebook.

| # | Do | Pass |
|---|---|---|
| 1 V, L | Set nothing. Add the managed account. Look in Settings, Privacy and security, for a PIN | Expect no PIN offered. Write down what it says |
| 2 V, L | Set the two rows in section 1. Remove the person, add them again, parent types the password | `chrome://policy` shows both. A PIN or local password can be set |
| 3 L | Use only the PIN for seven days: lid, sleep, restarts, one update, one evening offline | The Google password is never asked for. If it is, write down when. **More than once a week: do not use this on a school night yet** |
| 4 L | Forget the PIN on purpose. A parent recovers it with the Google password | Back in, and a test file in Downloads is still there |
| 5 L | Without the Google password, try to add this account to the other laptop, then remove it from the first and add it back | Both stop at the password |
| 6 L | Sign the pretend child in on the second laptop. Wait a day. Look in Devices, Endpoints | Both listed, with names you can tell apart and a first sync time |
| 7 L | Turn off Wi-Fi at home, use a phone hotspot, and add the pretend child to a laptop it has never been on | Expect settings but no Leftajar. Write down whether it says anything |
| 8 L | On each laptop: who is the owner, is there a guest button, how much space is free | Written down for both |

**Gate:** 2 to 5 pass before a real child uses the account. If 2 fails, try **Quick unlock** set to PIN, with the password asked for weekly, and run 3 again. If that fails too, the child must know their password, and the "hello" fix becomes the only thing between us and an unjoined laptop.

## 8. Dead ends

- **Visitor mode in Leftajar,** or a "friend is here" button. A child would press it, and a parent has "Give" already. It would also need a new kind of gap, which older laptops may refuse.
- **Working out who is typing.** Already refused in `4.md`.
- **Google's profile reports** as a way to spot other devices. They cover Windows, Mac, Linux and phones. ChromeOS is only marked as planned [24].
- **Approving each new device in Google Admin.** Not in the free edition [25].
- **Automatic sign-out from the last laptop.** It is a user setting from ChromeOS 142 [26], but Google describes it for managed laptops [2], and `4.md` was right that it could cut off homework. Section 1 deals with the cause.
- **Google's "off hours" and sign-in lists by timetable.** Enrolled laptops only.
- **Counting time on a school or friend's device by hand.** Parents would stop within a week.

## 9. Still unknown

1. Whether the local PIN works for a managed account on a laptop nobody enrolled. Everything in section 1 rests on it.
2. How the child is offered the PIN, and in what words.
3. How often Google asks for the real password on web pages inside the session, for example after a long gap.
4. Whether a child who already has a session could make a passkey or other way in without the password. Try it as the pretend child, at the account's security page.
5. Who owns each laptop. It decides more than any other fact here.
6. How many UK children this age share a laptop. Ofcom's reports did not give me the figure, and it changes nothing here.

## Links

All read on 22 December 2026. "No date" means none was seen. Chromium files are the main branch that day.

1. Policy text, local PINs and passwords, ChromeOS 150 onwards: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Signin/AllowedLocalAuthFactors.yaml
2. Google, Chrome policies for users ("Local auth settings", "Quick unlock", "Account recovery", "Maximum user session length", "Automatic sign-out across devices"): https://support.google.com/chrome/a/answer/2657289?hl=en (no date)
3. Policy text, Quick unlock: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/QuickUnlock/QuickUnlockModeAllowlist.yaml
4. Policy text, how often the password is wanted: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/QuickUnlock/QuickUnlockTimeout.yaml
5. ChromeOS source, where only the PIN without the chip is held to that time: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/login/quick_unlock/pin_backend.cc
6. Google, local data recovery: https://support.google.com/chrome/a/answer/14539268?hl=en (no date)
7. Google, trouble with local sign-in: https://support.google.com/chrome/a/answer/17304258?hl=en (no date)
8. ChromeOS source, managed defaults not applied to a child user: https://github.com/chromium/chromium/blob/main/chrome/browser/ash/policy/core/user_cloud_policy_manager_ash.cc
9. Google, what each Cloud Identity edition includes: https://docs.cloud.google.com/identity/docs/editions
10. Google, use a Chromebook as a guest: https://support.google.com/chromebook/answer/1057090?hl=en (no date)
11. Google, owner's settings: https://support.google.com/chromebook/answer/1059252?hl=en (no date)
12. Common Sense Media, telling other parents your rules: https://www.commonsensemedia.org/articles/how-do-i-tell-other-parents-my-media-rules (reviewed 17 July 2025)
13. Policy text, session length: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SessionLengthLimit.yaml
14. Policy text, wipe on sign-out (device only): https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Signin/DeviceEphemeralUsersEnabled.yaml
15. Policy text, throwaway profiles (not ChromeOS): https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceEphemeralProfiles.yaml
16. Google, removing an account, automatic removal, and the owner: https://support.google.com/chromebook/answer/1059260?hl=en (no date)
17. Policy text, forced extensions and the limits on Windows and Mac: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
18. Google, managing computers, 17 December 2026: https://knowledge.workspace.google.com/admin/devices/overview-manage-users-computers-and-smart-home-devices
19. Google, what the device page shows: https://knowledge.workspace.google.com/admin/devices/view-computer-and-smart-home-device-details
20. Google, how long logs are kept: https://knowledge.workspace.google.com/admin/reports/data-retention-and-lag-times
21. Google, what the sign-in log holds: https://knowledge.workspace.google.com/admin/reports/user-log-events
22. GoGuardian Parent, 15 November 2026: https://docs.goguardian.com/products/parent-app/get-started-with-goguardian-parent
23. Google UK, device licence list price: https://chromeos.google/intl/en_uk/products/device-management/ (no date, tax not stated)
24. Policy text, profile reports: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/CloudReporting/CloudProfileReportingEnabled.yaml
25. Google, approving devices, with editions: https://knowledge.workspace.google.com/admin/devices/require-admin-approval-for-device-access
26. Policy text, automatic sign-out: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/FloatingSso/AutoSignOutEnabled.yaml
27. Policy text, account recovery: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Signin/RecoveryFactorBehavior.yaml

**Seen only in search summaries, so not relied on:** the household sharing study (Matthews and others, CHI 2016, https://dl.acm.org/doi/10.1145/2858036.2858051, refused me) and Linewize's page on parents' rules for school devices (https://help.linewize.com/hc/en-gb/articles/12126063398940-Extended-Rules-FAQ, refused me).
