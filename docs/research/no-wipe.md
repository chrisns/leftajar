# Testing with no wipe

Research date: 2026-12-22. Documents and source code only. Nothing was tested on a device, no account was created and no setting was changed.

## Answer

**Yes, nearly all of it can be tested without wiping a Chromebook, and a VM is not needed for most of it.**

1. Build and debug the extension on a Mac, loaded unpacked in a spare Chrome profile. No account needed.
2. Sign a managed test account into a Chrome profile on a Mac. This tests user policy and force-install for real.
3. Add the same managed account as another person on a Chromebook already in use. No powerwash. This is the test that matters most, because it is the real operating system.
4. Only device enrolment, the device policies that depend on it, and a change of owner need a wipe. Do those on a spare machine, or leave them out of version one.

Steps 2 and 3 need one thing that may not exist yet: a managed account on a **domain-verified** Cloud Identity Free or Workspace domain.

**Main uncertainty:** the pieces of step 3 are each documented, but I found no Google page that describes the whole combination on a Chromebook whose owner is a supervised child, should that be so. It is a short test to settle (see "First test").

## How to read the evidence

- **[D]** Google documentation. **[S]** Chromium or ChromeOS source, current main branch. **[I]** my inference.
- **support.google.com began returning a bot check (HTTP 429) during this job. I did not try to get round it.** One plain retry later also returned 429. Pages from that site marked * were read as full copies downloaded earlier the same day. I did not open them live, so this falls short of opening every page cited.
- Source shows what the code does on the main branch. The version on a given laptop may differ.

## (a) Managed user added to an existing consumer Chromebook

| Question | Finding | Confidence |
|---|---|---|
| Can it be added without powerwash? | Yes. The owner can add accounts, and user policy is documented for a managed user on "an unmanaged device" [D1, D2] | High |
| Do user policies apply? | Yes: "Chromebook or other ChromeOS devices" is on the list for managed accounts. Cloud Identity is on the list of eligible services. The domain must be verified, not just an email address [D1] | High |
| Is the extension force-installed? | Yes. It is a user policy, and users "can't remove items that are force-installed" [D3] | High on documents, untested |
| Does a self-hosted (non-store) extension work? | Probably. The Windows and Mac block is compiled out on ChromeOS [S1] | Medium, untested |
| Does the account have to be its own user? | **Yes.** Added as a secondary account inside an existing session, its policies are not enforced [S2] | High |

### Who owns the Chromebook

- **Parent is owner.** Simplest case. The parent signs in, and if "Limit who can sign-in" is on, adds the test account to the list. Guest mode can be switched off there too [D2].
- **Supervised child is owner.** Google says that once a child is signed in to their Chromebook, "a parent's password is required to add new users" [D4]. So expect a parent password prompt, not a wipe. No page I read confirms the next step (a managed, non-Education account completing that flow). Medium confidence.
- **Family Link does not follow the managed account.** Google says this about school accounts added at the sign-in screen: Family Link controls "will not apply to that user account" [D5]. I infer the same for any managed account. So during the test, do not let the child have that account's password: it is a session with no Family Link limits.
- Google gives changing the owner as a reason for a factory reset [D6]. If a child is owner today, making a parent owner is a wipe item.

### Does existing data stay untouched?

Yes in normal use. Each user has a separate encrypted home directory [D7], and nothing I read says adding a user erases anything. Two cautions:

- **A nearly full disk is a real risk.** When free space falls below 768 MB and clearing caches is not enough, ChromeOS deletes whole local profiles, oldest first. On a consumer device it spares the owner and anyone signed in at the time, but **not other users** [S3]. If a parent is owner, a child's local Downloads could go. Files in Google Drive are not affected.
- So before the test: check there are several GB free, and copy anything in Downloads or Linux files to Drive or a USB stick.

To undo the test, remove the test person from the sign-in screen. That should delete only that person's local data [I].

### What this test cannot show

- Device policies: enforced curfew schedule, powerwash block, forced re-enrolment.
- Affiliated-user features. A managed user on an unmanaged device counts as unaffiliated [D1], so enterprise.deviceAttributes returns empty strings [D8]. The extension must identify the laptop another way, such as an ID it generates itself.

## (b) Managed user in a Chrome profile on macOS

**User policy: yes, for nearly all settings.** Google lists Chrome on Mac among the places where user policies apply at sign-in, with Cloud Identity eligible and a verified domain required [D1, D9]. The setting "Chrome management for signed-in users" is on by default [D1]. Accept the offer of a separate managed profile, so the existing profile stays apart. A few settings are marked as having no effect for managed users on unmanaged browsers. The ones I found only concern the new tab page footer notice [D1], so nothing this project needs.

**Force-install of a Chrome Web Store extension: yes.** That should include an unlisted or domain-private listing. The macOS limit concerns non-store extensions only. Domain-private publishing is documented for "any Google Workspace organization" [D10]. I found nothing confirming it for Cloud Identity Free.

**Force-install of a self-hosted extension: the documents and the code disagree.**

- The policy text says that on macOS, non-store extensions can be force-installed only if the instance is managed by MDM, joined to a domain via MCX, or enrolled in Chrome Enterprise Core [S4]. A signed-in managed profile is not on that list.
- The code is more lenient. It blocks only when trust is below TRUSTED [S1]. It takes the higher of platform trust and **profile** trust [S5]. A cloud-managed profile counts as CLOUD, and CLOUD maps to TRUSTED [S6, S7]. On that reading a managed profile alone is enough. A Chromium unit test for a neighbouring low-trust block sets profile authority to CLOUD and expects no block [S11]. It does not test this exact case.
- This does not contradict platform-enrolment.md. That report covers a local policy file on a Mac, which is low trust. This covers a cloud-managed profile.
- **Treat this as unproven.** Plan on the documented rule and take it as a bonus if the lenient one works. Medium-low confidence.

If it is blocked, the code keeps the extension disabled [S8]. The ways forward:

1. Test force-install of the self-hosted build on the Chromebook instead, where the block does not exist. **Preferred.**
2. Use an unlisted or private Web Store listing.
3. Enrol a Mac's Chrome in Chrome Enterprise Core, which has no extra cost [D11]. This puts a token under /Library/Google/Chrome/ [D12] and applies policy to whoever opens that Chrome, signed in or not [D1], so it would reach the parent's own profiles. Avoid it on a main work machine.

**What a Mac cannot stand in for:** ChromeOS lock and sign-in, suspend and lid behaviour, ChromeOS-only APIs, Android apps, or owner settings. A pass on a Mac is not a pass on the Chromebook.

## (c) Loading unpacked

- **On a Mac:** open chrome://extensions, turn on Developer mode, choose Load unpacked, pick the folder [D13]. No account, fee or review. Use a separate Chrome profile.
- **On a Chromebook account:** the same steps, with the folder copied to the Chromebook's Files app [I]. This Developer mode is a switch on the extensions page. **It is not ChromeOS developer mode, which wipes the device** [D14]. Do not confuse the two.
- **On a managed account:** allowed by default. Setting ExtensionDeveloperModeSettings to 1 blocks it, as does DeveloperToolsAvailability 2 when the first is unset [S9]. Keep a "Test" organisational unit without those settings, and a "Child" unit with them.
- **On a Family Link child account: no.** The code refuses with "Child account users cannot load unpacked extensions" [S12]. Use a parent's or test account on the same Chromebook.

An unpacked copy is good for logic, blocking, timers, the child's page, and server traffic. It does **not** prove:

- force-install, or that a child cannot remove it
- APIs that are only for policy-installed extensions, such as enterprise.deviceAttributes [D8]
- settings delivered through managed storage, which Google describes as for policy-installed extensions [D15]
- packaging, signing and automatic updates

Put a fixed "key" in the manifest from day one, so the unpacked ID matches the published ID [D16]. A force-installed ID cannot be overwritten by hand [S8], so load unpacked copies in a different account from the forced one, or give them a different key.

## What really needs a wipe

| Item | Wipe? | Why |
|---|---|---|
| Device enrolment | **Yes**, if anyone has ever signed in | "You must enroll devices before anyone signs in to them" [D17]. One code path agrees: it opens the enrolment screen only when there are no users [S10] |
| Device policies: restriction schedule, powerwash block, enforced guest-off, enforced sign-in list, forced re-enrolment, remote disable | **Yes**, through enrolment | They need an enrolled, licensed device |
| Affiliated-user APIs (directory device ID) | **Yes**, through enrolment | [D1, D8] |
| Changing the owner account, for example child to parent | **Yes** | [D6] |
| ChromeOS developer mode, entering or leaving | **Yes** | [D14]. The project does not need it |
| Proving what a child can do after a powerwash | **Yes**, by definition | Use the spare machine |
| Leaving enrolment after a trial | **Yes** | Google says to wipe the device if it was not factory reset during deprovisioning [D22] |
| Guest off and limited sign-in, set by the owner | No | Owner settings [D2] |
| User policy, force-install, blocklists, incognito off, extension time limits | No | User-level [D1] |

The first three rows are one wipe, not three. They also need a licence or the free 30-day trial of ChromeOS Enterprise Upgrade [D18]. Have the spare machine ready before starting the trial.

## Cheapest stand-in for the wipe items

| Option | Cost | Good for | Not good for |
|---|---|---|---|
| **Flex installed on a spare old PC** | £0, plus the trial | Enrolment, sign-in list, guest off, and probably the schedule [I] | Automatic re-enrolment (Flex always asks for a login) [D19], developer mode bypass (Flex has none) [D20], managed Google Play and Android apps (not on Flex) [D21] |
| **Used Chromebook** | About £85 to £150 for most models in one UK shop [P1] | Everything, including powerwash and re-enrolment | Costs money |
| A child's own Chromebook | £0, plus the trial | Everything | It is the wipe you want to avoid |

**Recommendation: buy nothing yet.** Steps 1 to 3 may show that version one does not need enrolment at all. If enrolment is wanted later, try Flex first if an old Intel or AMD PC is spare. Installing Flex replaces what is on that PC. Google officially supports only certified models [D21]. If the question is "can a child escape by wiping?", only a real Chromebook answers it.

Notes on a used Chromebook:

- The price is one retailer's listings today. Most were sold out, including the £84.99 one, so it is a rough guide. Private sales may be cheaper; I did not check.
- Ask for proof it is not still enrolled by a school. Wiped devices re-enrol to their old organisation by default [D20], so a locked one is useless here.
- Check the exact model's update expiry date on Google's list before paying.

I did not check Flex running live from a USB stick against a Google page I could open. A search summary says Google does not support enrolment that way, so assume a real install is needed.

A VM is a separate job in this project. On the evidence here, it would mainly stand in for the wipe items, not for steps 1 to 3.

## First test

Cheap, reversible, and it settles most of the above.

**Before starting:** a verified domain, one test account (not a child's), and an organisational unit called "Test" with one harmless policy and one harmless Web Store extension force-installed.

1. **Mac:** sign the test account into a new Chrome profile. Check chrome://policy shows the policy, and that the extension is present and cannot be removed.
2. **Mac:** add a tiny self-hosted extension to the force-install list. See whether it is enabled, disabled or missing. This settles the disagreement in (b).
3. **Chromebook:** check free space, copy Downloads elsewhere, note who the owner is.
4. **Chromebook:** add the test account as a new person at the sign-in screen, **not** through Settings as an extra account. Record any parent password prompt.
5. Check chrome://policy, both extensions, and that they cannot be removed.
6. Sign out. Sign in as the existing user and confirm files, apps and Family Link limits are as before.
7. Remove the test person.

**Stop if** any screen offers to enrol, reset or powerwash the Chromebook. None of these steps needs it.

## Not confirmed

1. A managed non-Education account added to a Chromebook owned by a supervised child.
2. Self-hosted force-install in a managed Mac profile with no other management.
3. Self-hosted force-install on an unenrolled Chromebook, end to end.
4. Private Web Store publishing from a Cloud Identity Free domain.
5. Whether a given Chromebook has a parent or a child as owner.

## Sources

Google documents (* = same-day saved copy, not opened live by me)
- D1* https://support.google.com/chrome/a/answer/2657289?hl=en
- D2* https://support.google.com/chromebook/answer/1059252?hl=en
- D3* https://support.google.com/chrome/a/answer/6306504?hl=en
- D4* https://support.google.com/families/answer/7680868?hl=en
- D5* https://support.google.com/chromebook/answer/9900467?hl=en
- D6* https://support.google.com/chromebook/answer/183084?hl=en
- D7 https://www.chromium.org/chromium-os/chromiumos-design-docs/protecting-cached-user-data/ (old design document)
- D8 https://developer.chrome.com/docs/extensions/reference/api/enterprise/deviceAttributes
- D9* "Manage user profiles on Chrome browser", Chrome Enterprise Help https://support.google.com/chrome/a/answer/9025411
- D10 https://developer.chrome.com/docs/webstore/cws-enterprise
- D11* https://support.google.com/chrome/a/answer/9116814?hl=en
- D12* https://support.google.com/chrome/a/answer/9301891?hl=en
- D13 https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world
- D14 https://www.chromium.org/chromium-os/developer-library/guides/device/developer-mode/
- D15 https://developer.chrome.com/docs/extensions/reference/api/storage
- D16 https://developer.chrome.com/docs/extensions/reference/manifest/key
- D17* https://support.google.com/chrome/a/answer/1360534?hl=en
- D18* https://support.google.com/chrome/a/answer/7613771?hl=en
- D19* https://support.google.com/chrome/a/answer/6352858?hl=en
- D20* https://support.google.com/chrome/a/answer/1375678?hl=en
- D21 https://chromeos.google/products/chromeos-flex/
- D22* https://support.google.com/chrome/a/answer/3523633?hl=en

Source code (base: https://chromium.googlesource.com/chromium/src/+/HEAD/ , commit cffe80108dd5 when checked; S3 is in chromiumos/platform2)
- S1 chrome/browser/extensions/extension_management.cc: ShouldBlockForceInstalledOffstoreExtension, IsLowTrustEnforcementActive
- S2 components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountUsage.yaml
- S3 https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/cryptohome/cleanup/disk_cleanup.cc and disk_cleanup.h
- S4 components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- S5 chrome/browser/extensions/management/management_util.cc
- S6 chrome/browser/enterprise/browser_management/browser_management_status_provider.cc: ProfileCloudManagementStatusProvider
- S7 components/policy/core/common/management/management_service.cc: GetManagementAuthorityTrustworthiness
- S8 chrome/browser/extensions/standard_management_policy_provider.cc: UserMayInstall, MustRemainDisabled
- S9 components/policy/resources/templates/policy_definitions/Extensions/ExtensionDeveloperModeSettings.yaml
- S10 chrome/browser/ash/login/wizard_controller.cc: ShowEnrollmentScreenIfEligible
- S11 chrome/browser/extensions/extension_management_unittest.cc: IsExtensionBlockedByLowTrust
- S12 chrome/browser/extensions/api/developer_private/developer_private_functions.cc, about line 898

Price
- P1 https://studentcomputers.co.uk/collections/refurbished-chromebooks
