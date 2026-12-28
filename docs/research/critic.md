# Completeness critic: contradictions, gaps and what they change

2026-12-22. Reading only. Nothing was run on a laptop, no account created, no setting changed.

**Evidence.** Chromium links are pinned to commit 21dd9dbd1697, read today. That is ahead of what a laptop runs, so source findings are medium confidence until tested. support.google.com returned a bot check to every live request and I did not try to get round it. Two of its pages were read as copies saved earlier the same day. Cloud Identity editions and the Workspace YouTube page were read directly.

## Bottom line

1. Build for a **managed account on an unenrolled Chromebook, no wipe**. It is stronger than the reports say. Enrolment is an optional later step, not a precondition.
2. What it cannot stop is a powerwash or developer mode. Detect those from the server. Enrol only if a child actually does it, or if you want the hard device curfew.
3. Before any code, set up the policy baseline and prove the homework path. That is the step most likely to sink the plan, and no reader put it first.
4. The first code is one thin slice: parent sets a rule, the laptop applies it, reports the version applied, and the parent sees sites visited and "last seen".

**Assumptions, not facts.** This assumes that the laptop is a Chromebook and that a wipe is unwelcome. It does not assume that nobody wants to pay, or that a Workspace tenant already exists. The plan below holds for a Chromebook only.

## Contradictions, resolved

### C1. Are guest mode and extra users open without enrolment?
platform-enrolment says open. platform-apis was corrected to "the owner can close them, but a child-first laptop probably needs a wipe". Source shows both understate it. The answer depends on who owns the laptop (normally the first account added):

| | Parent is owner | Supervised child is owner |
|---|---|---|
| Guest mode | Parent switches it off | **Forced off by ChromeOS** and not changeable |
| Adding a user | Parent can limit sign-in to a list | **Needs the parent access code** before Google sign-in appears |
| Need a wipe? | No | **No**, as long as the old child account stays |
| Powerwash | Always allowed | Always allowed |

- Child-owner settings: https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/chrome/browser/ash/settings/supervised_user_cros_settings_provider.cc line 20 (guest false, new users true, applied only when the device owner is a child). This provider is registered first (chrome/browser/ash/settings/cros_settings_holder.cc:28) and the first match wins (chromeos/ash/components/settings/cros_settings.cc:268), so it overrides the stored setting.
- Add-user gate: https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc (`kAddUser` returns `IsDeviceOwnedByChild()`) and https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/chrome/browser/ui/ash/login/login_screen_client_impl.cc.
- Powerwash: https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/chrome/browser/ash/login/screens/reset_screen.cc: "The consumer owned device is always allowed to powerwash."
- If the owner cannot be determined, the code skips the parent check. So test it.
- The gate follows the **owner**. Google's help says a parent's password is needed "after your child is signed in", but that line sits under "a new or factory reset Chromebook", where the child would normally be the first account and so the owner. For a Chromebook already set up it instead tells a parent owner to disable guest mode and control who can sign in. The two agree. (https://support.google.com/families/answer/7680868?hl=en, saved copy.)
- So a parent owner **must** switch both of those on by hand. Nothing does it for them.
- Not shown: that a managed non-school account completes sign-in on a child-owned laptop. That is the first device test.

### C2. "Turn off extra Google sign-ins" against "one account for homework and play"
platform-enrolment, platform-apis, OSM and family-link-baseline all put extra sign-ins off in the baseline. family-link-baseline also wants the school account added inside the managed session. **These cannot both be done.** With SecondaryGoogleAccountSigninAllowed false, ChromeOS sends the add-account dialog to an error page (https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/chrome/browser/ui/webui/signin/ash/inline_login_dialog.cc).

Likely answer, not mentioned in any report: leave that policy on and set **AllowedDomainsForApps** to the family domain plus the school domain. It limits Google sign-in and secondary accounts to listed domains (https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/components/policy/resources/templates/policy_definitions/Miscellaneous/AllowedDomainsForApps.yaml). The Admin console offers it as a user setting, "Allow users to only sign in to the Google Workspace domains set below" (https://support.google.com/chrome/a/answer/2657289?hl=en, saved copy). The policy text says "on a managed device", so behaviour on an unenrolled one needs testing. Low confidence until then. The school can still refuse secondary use on its side.

### C3. Bedtime: device policy or extension?
platform-enrolment says let the platform do bedtime. That needs enrolment, hence a wipe, and it cannot be overridden by our "ten more minutes". For the no-wipe route **the extension owns bedtime**. Do not design version one around DeviceRestrictionSchedule.

There is one hard stop without enrolment: the user policy SessionLengthLimit. Source shows a change applies live, and if the limit has already passed it signs the user out at once (https://github.com/chromium/chromium/blob/21dd9dbd1697efe6ceed9e1ae0ca797fb9603950/chrome/browser/ash/login/session/session_length_limiter.cc). Minimum 30 seconds. The child can sign back in, and a new session starts a new count (session_start_time_tracker.cc:48). Treat it as an optional backstop. Using it as "lock now" is my inference and untested.

### C4. Keep Family Link running, or give it up?
For a family already on it: both, but per account. Family Link never covers the managed session. During a trial the child has **two accounts and two time budgets**. Before handing over the managed account, set the old account's Family Link limit very low or lock it. If the child is the owner, do **not** plan to delete the old account: the sign-in screen will not remove the owner (chrome/browser/ash/login/screens/user_selection_screen.cc:183, `CanRemoveUser`), and it is what keeps guest off and the add-user gate on.

### C5. Can Cloud Identity Free do this?
Yes for policy: Google's editions page (updated 2026-12-10) ticks "User policies and reporting" under Chrome browser for the Free edition. No for homework storage: "None, but users can use Google Workspace* pooled storage". So a Free-only domain gives the child no Drive space. Options: homework stays in the school account, or a paid Workspace licence, or free users beside a paid tenant (needs a live test).
https://docs.cloud.google.com/identity/docs/editions

### C6. YouTube approvals as a replacement for supervised YouTube
The verifier suggested admin approval of single videos and channels. Google's page (updated 2026-12-17) says that for these settings to apply "the user must be signed into their Google Workspace for Education account", and that they do not apply to signed-out users. Other text on the page is more general, so it is unclear for a family domain. **Do not depend on it.** Use ForceYouTubeRestrict by policy and extension rules. The same page says Workspace accounts cannot use YouTube Premium, so expect adverts.
https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings

### C7. What to build first
Readers disagree: sites-visited list (family-link), limits and bedtime (old-extension), limits, then history, then screenshots (vision). They fit together once the policy baseline comes first; see the order below. All agree screenshots are not first.

## Gaps nobody covered

- **Time zone cheat.** ChromeOS asks for parent approval to change clock or time zone only for a child session or, at the sign-in screen, a child-owned device (parent_access_service.cc). A managed child gets no such gate, and the SystemTimezone policy is device-only. Bedtime must use a fixed family time zone and server-corrected time, never the laptop's local time.
- **Base filter without our code.** URLBlocklist and URLAllowlist (up to 1,000 exceptions) are user policies. ChromeOS holds a managed profile's start-up until policy has been checked, falling back to cache (user_cloud_policy_manager_factory_ash.cc). So they cover the cold start, and still work if our extension or server is broken. Put permanent blocks there and changing rules in the extension. URLBlocklist does not catch in-page address changes, so the extension must.
- **Fail-safe direction.** Nobody said what happens when our server is down on a school night. Suggested: keep the last rules, homework sites always open, bedtime still applies, extra time by offline parent code.
- **Blast radius.** If a child's account goes into a tenant already used for something else, a server that can edit policy there can affect that too. Version one needs no Admin API at all: rules go from our server to the extension. Keep admin access manual and give children their own organisational unit.
- **Leaving is a feature.** Write down the rollback before starting: unlock any old Family Link account, remove the managed user, delete the data.
- **Android games.** The extension cannot time them. If a child mainly uses Android games, version one replaces little of Family Link. This is the largest product risk after homework.
- **Help sites.** One reader says never log them; another says record every gap so a parent can tell it from tampering. Both work if the log says "help site, not recorded" with no address, and the child is told so. Whether to do that is for the parents to decide.
- **VM.** Not the critical path. The managed account can be tried in a desktop Chrome profile, then on a Chromebook without a wipe. A VM is useful for automated tests and a rehearsal of enrolment (see the vm-* reports). Any host for it needs checking for KVM.

## Suggested order

**Step 0, no code.** Domain, one test account, a Test organisational unit. Policy: incognito off, developer tools off, Task Manager end-process off, Linux off (CrostiniAllowed false), extension developer mode off for the child unit, other extensions blocked, SafeSearch and YouTube Restricted on, AllowedDomainsForApps set, a small URL blocklist, one harmless forced extension.
*Pass:* it signs in on the laptop without a wipe, the extension cannot be removed, guest is off, and **a real piece of homework can be opened, edited and handed in**.

**Step 1, first code.** Enrol a laptop with a one-time code and its own key. One rule type only: a block list plus bedtime, with homework sites always allowed. Heartbeat and sites visited. Parent page shows last seen and rule version applied.
*Pass:* works after restart, with Wi-Fi off, with the server off, and with the time zone changed.

**Then stop for a week.** One child, one laptop, real use. Start nothing else until it passes. This is the gate the earlier project lost.

**Step 2.** Daily play budget, 15/5/1 minute warnings, ask for more time or a site, offline parent code.

**Later.** Family Link, where used, stays on phones and as the way back. Screenshots, AI and enrolment are decided only after Step 2 has had its own week.

## Load-bearing claims still unproven

| Claim | How to settle it |
|---|---|
| Managed non-school account can be added to a laptop, whoever owns it | 10 minutes on the laptop |
| School account works inside the managed session | Same sitting, with the real school account |
| Self-hosted extension force-installs on an unenrolled Chromebook | Same sitting |
| AllowedDomainsForApps works without enrolment | Same sitting |
| Video with no input counts as idle | Laptop, once code exists |
| A primary-age child may hold a non-Education managed account | Terms read by two readers found no ban; parental consent applies. A reading, not advice |
| Android app rules under a managed account (FL-09), and whether always-allowed apps and school time work on Chromebooks (FL-11) | The verifier could not open Google's pages and no saved copy was found. Open the cited pages in a normal browser |
| The earlier project's extension popup was dead | Do not spend time on it. It changes nothing in a new build |

## Checked and found consistent
- Native ChromeOS daily limits start only for child accounts (user_session_initializer.cc), so daily quotas must be built.
- The first account to sign in can become owner on any unmanaged device, including a managed account (user_session_manager.cc). After a powerwash the child's managed account could therefore own the laptop and open guest mode.
- The earlier project's failure story agrees across all three readers: broken joins, no real-device proof.
