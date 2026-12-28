# Challenge: leaving Family Link safely

22 December 2026. This challenges `research.md` in this folder. I opened its Google pages as full text, not summaries, plus the source code and the draft law. No account, laptop or setting was touched, so nothing here is PROVEN.

**DOCUMENTED** = a vendor page, law or source code says so. **GUESS** = my reading, or press only. Google's help pages carry no date; all were read on 22 December 2026. Chromium links are fixed to the version of that day.

## Verdict

**Keep the main answer:** copy into a new account, delete nothing, keep Family Link on the old account. I tried to break it and could not.

**Change how the old account is shut.** The report makes "daily limit at zero, every day" the default. That has three faults: it may not bite until the laptop has fetched it, it ends any Android games there, and it may hit a tablet too. The right answer depends on who owns the laptop:

| Laptop's owner | What to do with the old account |
|---|---|
| **A parent** | First decide about the games. If they can go, **take the old account off the laptop** and turn on "Limit who can sign in" without it. That is simpler and stronger than a zero limit |
| **The child's Family Link account** | It cannot come off without a wipe. Leave it. Use the limit, and **watch it lock once, online**, before trusting it |

**Cut the rest.** Eight steps, nine tests and a birthday plan are too much for a home. The short version is at the end.

## What is wrong

### 1. A limit set on a parent's phone does not shut a signed-out account at once

The report says to shut the old account "that same evening". It does not say how a parent knows it worked.

- When a Family Link child signs in, ChromeOS deliberately does **not** wait for fresh rules. It starts with the saved ones, because it cannot ask Google until the session is running ([source, lines 204 to 220][a]). DOCUMENTED.
- If fresh rules cannot be fetched, the saved ones carry on ([source, lines 507 to 514][b]). DOCUMENTED.
- So a new limit may not bite until the laptop has fetched it. How well it holds has not been tested against a determined child.
- The code also waits 15 seconds after sign-in before one of its checks ([source, line 41][c]). DOCUMENTED. A brief view of the desktop would not mean failure.

**The report's test 5 misses this.** It never says to fetch the zero first or to look for it. Use test 1 below.

### 2. "Limit who can sign in" is not available on a child-owned laptop

The report says this setting "sits with the child's account". It does not. When the owner is a Family Link child, ChromeOS fixes three things in code: guest off, names shown, and new people allowed ([source, lines 20 to 25][d]). DOCUMENTED. `docs/future/school-accounts/challenge.md` found the same.

The guard there is the parent code asked for when adding a person ([source, line 82][e]). So the report's advice not to wipe a child-owned laptop is right, for a better reason than it gives.

### 3. "Almost nothing is destroyed" hides the loss a child will notice

The table says paid games are "kept, but only in the old account". The plan then shuts that account. On the laptop they are gone, and a child may well notice.

- Where a child plays Android games, turning Android off is a real loss to them. The report never mentions it.
- `docs/swarm/redteam/5.md` had already corrected this: shutting the old account is **a choice for a parent**, because any games are only there. The report turns it back into a default.
- If a child plays a streamed game, it runs in a browser tab, so it probably does not need the old Google account. Whether it works in the new one is a separate test. GUESS.

**Two honest choices:**

- **Shut it.** Android games on the laptop end.
- **Leave a small, fixed games time.** Family Link limits it. There are no pictures of it, and it adds to Leftajar's play time. Tell the child both facts.

### 4. The fallback, "a parent keeps the password", has a trap

If the child knows the password, keeping it means changing it. Google says that signs the child out of their devices, and that supervision settings **will not work until the child signs in again** ([Google][8]). DOCUMENTED. A tablet could be left without controls that evening.

If it must be changed: do it with every device in hand, and have the parent sign each one back in before giving it back. Better, do not change it. Take the account off a parent-owned laptop instead.

### 5. YouTube in May is not a cost of leaving

The report says going back is "worth less" after 26 May 2027 because supervised YouTube may go. If the UK follows Australia, it goes **whether or not the family leaves**. It is no reason to hurry or to wait.

- In Australia, supervised under-13s on ChromeOS lost YouTube altogether ([Google][17]). DOCUMENTED there. If the UK copies that, staying on Family Link is the worse place for YouTube, as others may still watch signed out. GUESS.
- **Missed:** ministers also said on 8 December they will stop endless feeds for signed-out users ([statement][n]). DOCUMENTED as a promise, not law. Signed-out YouTube may shrink too.
- **Missed:** YouTube Kids was untouched in [Australia][au], DOCUMENTED. UK press reports disagree about it, so GUESS here. Do not make it the only fallback.
- I searched the text of [Ofcom's consultation][of], 10 December 2026, for "supervised" and "YouTube Kids". Neither appears. The report's advice to look for wording on family accounts there will find nothing under those names yet.

### 6. Smaller errors

| The report says | What I found |
|---|---|
| Unknown whether an under-13 account can use Takeout; Google's notice is unclear | The notice is clear for a full account: a parent **signs in to it** and can export ([Google][27]). The delete page also links to the normal download page ([Google][10]). DOCUMENTED. Try it, but do not list it as a mystery |
| Apps marked "Unlimited time" are a way in | On a Chromebook this limit locks the **whole screen**, and that code has no exception for apps ([source, lines 217 to 269][c]). DOCUMENTED. Google's page speaks generally and may mean Android. Clearing the list could upset a tablet for nothing. GUESS |
| Sign in once a year or the account may be deleted | A good habit, but it omits Google's exceptions: an account that has **bought a digital item**, or holds a gift card balance, counts as active ([Google][25]). DOCUMENTED. `migration.md` had the first |
| Deleting the family group is a danger to guard against | Google will not allow it while an under-13 is in it. The child's account must be deleted or passed on first ([Google][24]). DOCUMENTED. The one real danger is "Delete account" |
| Two kinds of child account | There is a third: an existing account where a parent **consented to continued use**. Google says some features work differently and has separate removal wording ([Google][1], [Google][24]). DOCUMENTED |
| A May 2026 blog as a source on leaving at 13 | The same blog says supervision cannot be restarted on that account. Google says it can ([Google][24]). Drop the blog |
| By 7 May, from a news report | Correct. Better source: the [draft regulations][r], regulation 9 |

## What it missed

1. **A second homework account, if a child has one.** It sits outside Family Link's limits (`docs/research/family-link-baseline.md`, section 3.3). The report never mentions it. Leaving it on the laptop makes the zero limit pointless: the child just uses the other face. If there is one, it must come off **every** laptop in step 4. It must also be in "how to go back", as it may hold older homework.
2. **The new account may be the thing that fails.** `docs/future/google-account-ages/research.md` found that Google can suspend a managed account as underage and delete it after 30 days ([Google][g1], 17 December 2026). DOCUMENTED. In that case "copy new work back" may be impossible. During the trial, copy new homework to a parent **every week**.
3. **Unlocking by habit.** The parent code, Unlock or bonus time can reopen the old account. In the source, a code typed on the laptop lifts a used-up limit until the next reset ([source, lines 232 to 262][c], [lines 743 to 753][f]). DOCUMENTED for the code. Each parent needs to know the old account is meant to stay shut.
4. **Local files in an unused account are not safe.** When the disk is nearly full, ChromeOS deletes whole people, longest unused first, but never the owner ([source][k]). DOCUMENTED. An old account sitting shut is first in line. Google's copies are unaffected. Copy anything in Downloads **before** shutting it, not at step 7.
5. **A fallback if the app refuses zero.** Family Link's Downtime uses a separate rule in the same code, a daily closed window. The lowest limit plus a window covering waking hours should come close. GUESS. Try it only if zero is refused.
6. **One number, several devices.** Google says the limit applies to **each** device, and shows Lock and bonus time under a device name but the weekly limit under none ([Google][23]). DOCUMENTED. That suggests a zero would shut a tablet too. GUESS. If a child has one, do not use zero until test 2 is done.

## What holds

- Under 13, supervision cannot end with the account kept. Google's page is plain ([Google][1]).
- A first-on-the-laptop account needs a wipe to remove ([Google][10]).
- Deleting loses everything, and may lock a signed-in laptop ([Google][10]).
- "Lock" lapses at the next daily reset or when a bedtime ends ([source, lines 743 to 753 and 1021][f]). DOCUMENTED for the code. Whether Google's servers send a fresh lock each day is unknown. With the advice above it no longer matters: **drop test 4**.
- A zero limit works in the code: used time must only equal it ([source, line 615][f]). DOCUMENTED. Whether the app accepts zero is still unknown.
- Going back in the order "limits on, old account in, new account off" is right. Raise the limits **and see them take effect** before handing the laptop over.

## Not worth doing

- Anything about turning 13. For a primary-age child it is a long way off, and the rule can change first. One line is enough.
- Play balance transfers, refund rules and passing supervision to another parent, unless a real case appears.
- Testing whether Lock lapses. Do not use Lock for this.
- Any code. The report is right about that.

## The short version

1. **Now, 15 minutes, change nothing.** For each laptop: who is the owner, and which faces are on the sign-in screen? For each child: which Android games matter, and is there a tablet or phone?
2. **Wait for 0.2.** A child already on Family Link stays on it.
3. **A parent decides:** do any Android games on the laptop end, or keep a small fixed time?
4. **Moving day, one child.** Copy out Downloads. New account in. Any second homework account off every laptop. Then:
   - Parent-owned, games ending: old account off, sign-in limited, guest off.
   - Child-owned, games ending: zero limit, then test 1.
   - Games kept: set the small limit, then see it take effect.
5. **Each week of the trial,** copy new homework to a parent.
6. **To go back:** old limits on, old account in and seen to obey them, any second homework account back, new work copied, new account off.
7. **Never press "Delete account".**

## Exact wording for other files

These replace the report's "Changes needed elsewhere", items 1 and 2. Items 3 and 4 there are fine.

**`docs/design-draft.md`, line 57.** Replace "from step 4, Family Link's daily limit is zero, or the account locked, and its games are blocked" with:

> from step 4, if a parent owns the laptop, the old account is taken off it and left out of the sign-in list. If the child's old account owns the laptop, its Family Link daily limit is zero, and a parent has seen it lock while online. Lock is not used: it can end at the next daily reset. If a parent chooses to keep Android games, the old account keeps a small fixed limit instead, with no pictures

**`docs/swarm/redteam/5.md`, line 257** (the suggested INSTALL.md text). The report cites line 214, which has moved. Replace "then lock it in Family Link, or set its daily limit to the least it allows, on every Chromebook they use. Check on the laptop that it is shut." with:

> then, if a parent owns the laptop, remove it from the sign-in screen and leave it out of "Limit who can sign-in". If it owns the laptop, set its daily limit to zero in Family Link, or the least it allows, sign in to it once with Wi-Fi on, and wait until the screen locks. Do not rely on Lock. It can end overnight.

**`docs/swarm/redteam/3.md`, line 241.** Drop "or lock it" and point to the text above, so there is one version.

## To measure later

A parent and a child's laptop are needed. Use a non-school night.

| # | Question | Exactly how | Pass |
|---|---|---|---|
| 1 | Does zero really shut it? | (a) Write down the limits and sign the old account out. (b) On the parent's phone set today and tomorrow to 0. (c) Sign in on the laptop with Wi-Fi on and time how long until it locks. (d) Restart, sign in again, and time it. (e) Look again after breakfast. (f) Put the limits back | (d) and (e) locked within 1 minute. (c) is the wait to put in INSTALL.md |
| 2 | Does the limit hit other devices? | In Family Link, Screen time, Time limits, look for a choice of device. If there is none, set 0 for today and look at the tablet for 10 minutes. Put it back | Tablet unchanged. Otherwise do not use zero |
| 3 | Can the old account be kept off a parent-owned laptop? | After copying Downloads, remove it at the sign-in screen. As owner: Settings, Privacy and security, Manage other people, turn on the limit, leave the old account out, guest off. Sign out and try to add it | Refused, and no guest button |
| 4 | Does going back work? | After test 3, allow the old account again, add it, and wait for its limits. Use a stopwatch | Under 10 minutes, with the old limits seen working |
| 5 | Does shutting the old account touch the new one? | Old account at 0, pretend managed account signed in for 30 minutes | No interruption |

## Not settled

- Who owns each laptop, and whether a child has a tablet or phone. **These two answers decide most of this.**
- Whether the app accepts zero.
- How long a deleted account can be restored. Google still says only "limited".
- What Google will do about YouTube in the UK.
- Hansard refused my tool, so I have not read the minister's own words on YouTube Kids.

[a]: https://github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/chrome/browser/ash/policy/core/user_cloud_policy_manager_factory_ash.cc#L204-L220
[b]: https://github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/chrome/browser/ash/policy/core/user_cloud_policy_manager_ash.cc#L507-L514
[c]: https://github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/chrome/browser/ash/child_accounts/screen_time_controller.cc
[d]: https://github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/chrome/browser/ash/settings/supervised_user_cros_settings_provider.cc#L20-L25
[e]: https://github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc#L82
[f]: https://github.com/chromium/chromium/blob/5b097f2f8706e4889d16648011ccf5dc51507332/chrome/browser/ash/child_accounts/usage_time_limit_processor.cc
[k]: https://chromium.googlesource.com/chromiumos/platform2/+/refs/heads/main/cryptohome/cleanup/disk_cleanup.cc
[1]: https://support.google.com/families/answer/9055704?hl=en-GB
[8]: https://support.google.com/families/answer/7103262?hl=en-GB
[10]: https://support.google.com/families/answer/9182020?hl=en-GB
[17]: https://support.google.com/youtube/answer/16758081?hl=en-GB
[23]: https://support.google.com/families/answer/7103340?hl=en-GB
[24]: https://support.google.com/families/answer/6286986?hl=en-GB
[25]: https://support.google.com/accounts/answer/12418290?hl=en-GB
[27]: https://families.google.com/familylink/privacy/notice
[g1]: https://knowledge.workspace.google.com/admin/users/restore-a-suspended-user?hl=en
[n]: https://www.gov.uk/government/speeches/lisa-nandys-statement-on-social-media-regulations-to-raise-the-age-of-social-media-access-to-16
[au]: https://blog.google/intl/en-au/products/whats-changing-on-youtube-in-australia/
[of]: https://www.ofcom.org.uk/online-safety/protecting-children/consultation-guidance-for-social-media-services-on-new-duties-to-raise-the-user-age-to-16
[r]: https://www.legislation.gov.uk/ukdsi/2027/9780348289893/contents
