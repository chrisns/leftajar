# Verification of family-link-baseline

Date 2026-12-22. Chromium read from main. Nothing was tested on a device. support.google.com returned a CAPTCHA block throughout, so those pages were not re-read; search summaries are named as such and are not treated as proof.

## FL-01: partly

klicksafe (opened) does say visited websites and search queries are not recorded or visible to parents. But it tested one smartphone for about a week, calls itself not systematic, and does not mention YouTube watch history. The only YouTube-history source is a Google help page about the assistant, which I could not open (support.google.com served a CAPTCHA block). So: websites and searches well supported, YouTube history and Chromebook-specific behaviour inferred from absence.

**Corrected claim:** Family Link shows parents time per app; an independent phone test found no view of websites visited or searches. Absence of YouTube watch history, and the same gap on a Chromebook, are likely but not directly evidenced (medium).

## FL-02: confirmed

Read in Chromium main: app_activity_registry.cc lines 517-520 skip web apps and 609-614 copy the Chrome limit to every contributing entry; ContributesToWebTimeLimit excludes only kAlwaysAvailable. I looked for a URL-level exemption: a url_list constant remains in app_time_policy_helpers.cc, but the allowlist wrapper reads only app_list and no web-time-limit enforcer file is in the folder. Nuance: a policy-supplied allowlist exists (who sets it was not established), and an allowlisted installed web app is exempt, by app and not by site.

**Corrected claim:** On ChromeOS all websites and web apps share Chrome's time limit, except individual apps on a policy-supplied allowlist. No per-site or per-category budget was found in client code.

## FL-03: confirmed

The Google page was CAPTCHA-blocked for me. protectyoungeyes.com (opened) reproduces Google's text: a school account added on the sign-in screen means Family Link parental controls 'will not apply to that user account', and a secondary school account obeys Family Link screen time. Chromium keys the EDU flow and the child checks to profile->IsChild(), which fits. The 'ChromeOS 89+' detail is unchecked.

**Corrected claim:** As claimed. Direct reading of the Google page by a second person is still outstanding.

## FL-04: confirmed

Chromium supervised_user_extensions_manager.cc (opened) gates loading and enabling only, has no removal or modify-settings block, and OnExtensionUninstalled just withdraws the approval. whitelist.video (opened) says Family Link cannot stop a child disabling or removing an extension, nor force-install one. Google's own page was CAPTCHA-blocked. Note the child can also simply switch it off, not only remove it.

**Corrected claim:** Under Family Link a child can disable or remove an approved extension without permission; only installing or re-adding needs approval. A parent cannot pin or force-install one.

## FL-05: confirmed

The families.google FAQ (opened) says children 'are only allowed to add a Google Workspace for Education Account'. inline_login_handler_impl.cc 100-110 routes every secondary add in a child session to the EDU flow. SecondaryGoogleAccountUsage.yaml says policies are not enforced on OS-level or in-profile secondary accounts. The file is in Miscellaneous/, is marked deprecated and moved server-side at M122. Rejection of a non-Education account happens on Google's servers and is stated policy, not visible in client code.

**Corrected claim:** As claimed; the Education-only restriction rests on Google's stated policy, not on client code.

## FL-06: partly

The policy text and cros_settings.cc 142-162 say what is claimed, so coexistence is real. The 'reversible trial' conclusion misses a blocker: Chromium docs/enterprise/enrollment.md says only devices without an owner can be enrolled, and the first user to sign in becomes owner. A Chromebook already in use must be factory reset first, removing the supervised user and local data. The supervised user is then re-added. Undoing it needs release from management and probably another reset. The policy is also redundant if exact addresses are allowlisted (the code accepts an allowlist match first).

**Corrected claim:** Supervised and managed accounts can be separate users on one enrolled Chromebook, via DeviceUserAllowlist entries or DeviceFamilyLinkAccountsAllowed. Enrolment requires a factory reset first, so the trial is reversible but not in place: back up local files and re-add the child account.

## FL-07: confirmed

signin_helper.cc 199-230 blocks on primary_account_signin or a failed check; a further failed ARC-policy lookup (241-249) also blocks. The child helper upserts directly after parental consent. Mitigating fact omitted: the policy default is 'all' (secondary use allowed), so refusal needs the school to have opted in or a failed lookup. The same check applies to any non-child session, not only managed ones.

**Corrected claim:** As claimed, but the default setting allows secondary use, so this is a risk to test, not the expected outcome.

## FL-08: partly

The Workspace page (opened) confirms Strict and Moderate Restricted Mode. Saying that is the admin replacement is incomplete: the same page describes approvers who can allow specific videos and channels for the organisation. The family-plan page and the supervised-account FAQ were CAPTCHA-blocked; a search summary of the FAQ says supervised accounts are for personal accounts only. Also missed: a new paid Workspace has limited YouTube until 30 days old or about $30 is paid (page updated 2026-12-17), and ForceYouTubeRestrict has no effect on the Android YouTube app.

**Corrected claim:** A managed account does not get supervised YouTube levels. Admins get Strict or Moderate Restricted Mode plus approval of individual videos and channels; check that this works on the chosen edition. A new Workspace may have limited YouTube for up to 30 days. Family-plan exclusion was not re-verified.

## FL-09: unverifiable

Both cited pages are on support.google.com and were CAPTCHA-blocked on every retry. The families.google FAQ (opened) says only that a work or school account cannot be used to manage a family group, not that it cannot join. ExtensionInstallForcelist.yaml does confirm Android apps can be force-installed from the Admin console using Google Play. No evidence contradicts the claim.

**Corrected claim:** Likely true, not independently confirmed. Confirmed parts: a work or school account cannot manage a family group, and admins can force-install Android apps.

## FL-10: confirmed

Chrome Geek (2 Dec 2026, opened) says ChromeOS is not on Roblox's supported list, other combinations are blocked by default, and the Android app is still the usual Chromebook route. 9to5Google mentions Googlebooks and desktop Chrome but not ChromeOS. Roblox's own post was not read. The so-what is slightly too broad: the extension cannot see Android games, but the Android app allowlist can remove Roblox altogether.

**Corrected claim:** As claimed, medium confidence, trade press only.

## FL-11: unverifiable

Both cited pages were CAPTCHA-blocked. A search summary of Google's help says always-allowed apps are supported on Android 7+ devices, which fits the claim. Against it, Chrome Geek's Chromebook guide (opened) gives steps for always-allowed homework apps on a Chromebook, and Chromium has a kAlwaysAvailable state on ChromeOS. The agent also did not cite Google's Chromebook page on Play app time limits (support.google.com/chromebook/answer/9891921), which I could not open either.

**Corrected claim:** Not settled. Always-allowed apps may work per app on Chromebooks (low confidence); school time there is unconfirmed. Check the real device. Either way, no exemption for individual websites in a Chrome tab was found.

## FL-12: confirmed

The Google help page was CAPTCHA-blocked. Tap Guardian and Chrome Geek (both opened) state that the daily limit applies separately to each device, and Tap Guardian attributes this to Google; a search summary of Google's text agrees. See 'missed' for a reported difference with per-app limits.

**Corrected claim:** As claimed, for the daily device limit only. Do not extend it to per-app limits.

## FL-13: confirmed

Both READMEs opened. One open-source project states there is no official API and warns of terms breach and account suspension; familylink-mcp says the API is not public and reads the parent's Chrome session cookies. It lists school time and website lists as read-only or missing. Absence of an official API is the clients' statement, but nothing contradicts it.

**Corrected claim:** As claimed.

## FL-14: partly

The ADB part is wrong: crostini_features.cc 175-180, directly after the cited child check, also denies ADB sideloading on enterprise-managed devices and managed profiles. The Linux part is overstated: lines 123-126 deny Linux to an affiliated user (same domain as the enrolled device) when no policy value is set. I did not check what the Admin console sends by default, and an unenrolled Chromebook has no affiliated user. Incognito is correctly cited. The re-enrolment page was CAPTCHA-blocked; enrollment.md confirms the mechanism but not the default.

**Corrected claim:** Moving to a managed account loses the child-account Incognito block and the hard Linux block, but not the ADB sideloading block. Still set the whole baseline explicitly: no Linux, developer mode, guest, Incognito, history deletion, developer tools or extra sign-ins, with forced re-enrolment on.

## Missed

- Enrolment requires a factory reset of a Chromebook that already has an owner (Chromium docs/enterprise/enrollment.md). This is the biggest omission for the migration plan: it wipes local files and Android app data.
- The baseline must disable developer tools. ExtensionInstallForcelist.yaml says users can alter an extension through developer tools and names DeveloperToolsDisabled as the fix. FL-14's list omits it. The same policy does not apply to Incognito, so Incognito must be off for monitoring to hold.
- Enrolled versus unenrolled is the central choice and the findings blur it. Device rules (guest, sign-in allowlist, re-enrolment) need enrolment. User rules such as force-install follow the managed account. On an unenrolled Chromebook the child could avoid them through guest or another user. Cost and whether a free tier covers user-level force-install remain unanswered.
- YouTube admin approval of individual videos and channels exists (knowledge.workspace.google.com) and may cut the custom YouTube work. Edition support needs checking, since the page's note mentions Workspace for Education accounts.
- New paid Workspace accounts have limited YouTube until 30 days old or about $30 paid (knowledge.workspace.google.com, updated 2026-12-17). Start the account early if YouTube matters.
- ForceYouTubeRestrict does not affect the Android YouTube app. Its policy text says to disallow that app if restriction matters. This also keeps YouTube where the extension can see it.
- The one-account homework plan depends on the managed account being primary with the school account inside it. Policies follow the primary account, so the extension should still see school sites there. Not tested, but it is the arrangement to test first.
- Verification gap: I read none of the support.google.com pages. Every request returned a CAPTCHA block, from my first parallel batch through later single retries, and I did not try to get round it. FL-09 and FL-11 rest mainly on those pages; FL-01, FL-03, FL-04, FL-08, FL-12 and FL-14 partly do. They need a later or human re-read.
- Per-app limits may already pool: Chrome Geek says they sync across the child's Android and ChromeOS devices, unlike the daily limit. Single secondary source, low confidence, but relevant to what counts as an improvement.

## Sources opened

- https://www.klicksafe.eu/en/jugendschutzprogramme/google-family-link
- https://families.google/intl/en-GB_ALL/familylink/faq/
- https://knowledge.workspace.google.com/admin/youtube/manage-your-organizations-youtube-settings
- https://www.chromegeek.com/roblox-web-play-chrome/
- https://9to5google.com/2026/12/02/roblox-web-google-chrome-public-beta/
- https://github.com/jantoebes/familylink-mcp
- https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/child_accounts/time_limits/app_activity_registry.cc
- https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/child_accounts/time_limits/app_time_limit_utils.cc
- https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/supervised_user/supervised_user_extensions_manager.cc
- https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ui/webui/signin/ash/inline_login_handler_impl.cc
- https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ui/webui/signin/ash/signin_helper.cc
- https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Signin/DeviceFamilyLinkAccountsAllowed.yaml
- https://chromium.googlesource.com/chromium/src/+/main/chromeos/ash/components/settings/cros_settings.cc
- https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ash/crostini/crostini_features.cc
- https://chromium.googlesource.com/chromium/src/+/main/components/supervised_user/core/browser/supervised_user_pref_store.cc
- https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountUsage.yaml
- https://chromium.googlesource.com/chromium/src/+/main/docs/enterprise/enrollment.md
- https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- https://knowledge.workspace.google.com/admin/youtube/access-to-youtube-during-your-google-workspace-trial
- https://knowledge.workspace.google.com/admin/youtube/add-youtube-video-approvers-for-your-organization
- https://www.protectyoungeyes.com/devices/chromebook-parental-controls
- https://whitelist.video/docs/devices/chromebook/family-link
- https://tapguardian.io/blog/family-link-time-limit-not-working
- https://www.chromegeek.com/how-to-use-parental-controls-to-manage-your-childs-screen-time-on-chromebook/
