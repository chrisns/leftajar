# Platform and enrolment: how to force-install an extension a child cannot remove

Research date: 2026-12-22. Research only, nothing built or tested on a device.

## Answer

1. **Family Link cannot do it.** It has no force-install, and Google says a child can remove an extension without a parent's permission.
2. **A managed (Cloud Identity Free or Workspace) account can do it for £0**, on an ordinary unenrolled Chromebook. The extension is locked to that account. The device is not locked: guest mode, other accounts, powerwash and developer mode are outside user policy.
3. **An enrolled Chromebook closes those holes.** It needs a ChromeOS Enterprise Upgrade, listed at £40 per device per year in the UK, bought online with no stated minimum. The laptop must be wiped first.
4. **Moving to a managed account means leaving Family Link on that laptop.** Screen time, bedtime and approvals must be replaced. Device-level downtime exists as a policy, but only on enrolled devices.

Suggested route: managed child accounts plus enrolment (option 3). Prove it on one laptop with the free 30-day trial before designing around it. Option 2 is a sensible first step for building the extension, not a secure end state.

**First thing to confirm:** are the laptops Chromebooks, Googlebooks, or Mac/Windows? A Googlebook cannot be enrolled until at least the second half of 2027.

## How to read the evidence

- `curl` to Google's hosts timed out, so web pages were read through a fetch tool that returns a summarised reading. Words in quotation marks are fragments it returned from the page. Re-read the page before relying on exact wording.
- developer.chrome.com was blocked at first and became readable late in the work. Only the distribution pages there were read.
- Chromium policy definitions and source were downloaded directly from `main` (HEAD was 6256487b66a3aa1c1b9013cf523bfe2a763ed651 when checked shortly afterwards). "Policy YAML" means a file under `components/policy/resources/templates/policy_definitions/` in that repo.
- Most Google Help pages show only "©2026 Google", not an article date.

## Comparison (Chromebook options)

| | 1. Family Link child account | 2. Managed account, device not enrolled | 3. Managed account, enrolled device | 4. Developer mode / unpacked |
|---|---|---|---|---|
| Force-install | No | Yes, for that account | Yes, for that account | No |
| Child can remove extension | **Yes**, no permission needed | No | No | Yes (inference) |
| Incognito | Off for the child | Off if you set the policy (default is allowed) | Same | Available unless otherwise controlled |
| Guest mode | Parent turns it off as device owner | Same. Owner setting, not policy | Off by device policy | Not controlled |
| Adding other users | Parent password once child is signed in; owner can limit sign-in | Owner can limit sign-in | Allowlist by device policy | Not controlled |
| Extra Google account inside the session | Blocked for child accounts outside Incognito | Block with SecondaryGoogleAccountSigninAllowed | Same | Not controlled |
| Extension developer mode page | Not confirmed | Block by user policy | Same | Needed |
| ChromeOS developer mode | Not documented by Google; assume open | Open | Disabled while forced re-enrolment is on | It is the bypass |
| Powerwash | Not documented by Google; assume open | Open | Can be disallowed; a wiped device re-enrols | Open |
| Downtime | Yes, built in | No device schedule. Extension must do it | DeviceRestrictionSchedule, plus the extension | None |
| Cost | £0 | £0 plus a domain | £40 per device per year, plus a domain | £0 |

## 1. Family Link supervised account

- Removal: "To remove a Chrome app or extension on a Chromebook, a parent doesn't need to give permission." Adding it back needs approval. https://support.google.com/chromebook/answer/9900680?hl=en
- Incognito is off for a child account. On Windows, Mac, Linux, iPhone and iPad a child can sign out of Chrome and the settings then do not apply to that session. https://support.google.com/families/answer/7087030?hl=en
- Google tells the parent to be the device owner, turn off guest mode and control who can sign in, because otherwise the child may avoid Family Link settings. https://support.google.com/families/answer/7680868?hl=en
- Supervision after 13: "Children need parent approval to stop supervision until they turn 18." Older material saying a child can opt out alone at 13 (including the earlier project's research, `docs/analysis/research/research_20251208_parental_control_market_landscape.md:384`) is out of date. https://support.google.com/families/answer/7106787?hl=en
- Best use of our extension here: detect only. The server can alert when the extension stops reporting. It cannot prevent removal.

### The hybrid that does not work

One vendor guide (https://whitelist.video/blog/chromebook-parental-controls-complete-guide-2026, modified 2026-09-21) suggests force-installing through Workspace and also using Family Link. The primary sources do not support that for a single session:

- Family Link's documented second account is an Education school account. https://support.google.com/chromebook/answer/9900467?hl=en
- A managed account used as a secondary account does not have its policies enforced. The policy YAML says a secondary account "would only receive policies when the account is signed-in as a primary account in a browser Profile" (`Miscellaneous/SecondaryGoogleAccountUsage.yaml`; the policy itself is deprecated, the description explains the behaviour).
- If the managed account is added as its own user on the sign-in screen, Family Link controls do not apply to it (stated by Google for school accounts, same page).

So each session is either Family Link or our forced extension, not both. An enrolled device can still permit Family Link users through `Signin/DeviceFamilyLinkAccountsAllowed.yaml`, but that would give the child a session without our user policy. Leave it off.

## 2. Managed account, no device licence

**It works.** User policies are listed as available with Cloud Identity and Workspace, and "Apply when users sign in with a managed Google Account on any device". https://support.google.com/chrome/a/answer/2657289?hl=en Force-install: "Users can't remove items that are force-installed." https://support.google.com/chrome/a/answer/6306504?hl=en

**Cost.** Cloud Identity Free gives 50 user licences by default. https://cloud.google.com/identity/pricing It needs a domain you control. https://docs.cloud.google.com/identity/docs/set-up-cloud-identity-admin?hl=en Workspace Business Starter is £5.90 per user per month plus tax, minimum one user, and is needed only if you want Gmail and Drive on those accounts. https://workspace.google.com/intl/en_uk/pricing

**What stays open.**
- Guest mode and sign-in limits are owner settings, not policy. The parent must sign in first, then use Settings > Privacy and security > Manage other people. https://support.google.com/chromebook/answer/1059252?hl=en
- Anyone at the signed-out screen can press Ctrl+Alt+Shift+R and powerwash. The first account to sign in afterwards "will be the owner account". https://support.google.com/chromebook/answer/183084?hl=en The parent's owner settings are therefore lost and the child could become owner.
- Developer mode can be entered by key presses at boot, and wipes the device. https://www.chromium.org/chromium-os/developer-library/guides/device/developer-mode/
- After any of these, the managed account is still managed if used, but the child can use guest mode or another account instead. The only defence is noticing that the extension has gone quiet.

## 3. Enrolled device with ChromeOS Enterprise Upgrade

**Which licence.** ChromeOS Enterprise Upgrade (formerly Chrome Enterprise Upgrade), standalone annual. Not the £20 Kiosk & Signage Upgrade, which is for kiosks and signs. Not Education: only recognised schools qualify, and "Organizations that are not schools do not qualify" (page updated 2026-12-17). https://knowledge.workspace.google.com/admin/getting-started/editions/qualifications-for-google-workspace-for-education?hl=en

**Price.**
- UK: £40 per device per year MSRP. The page does not say whether VAT is included. https://chromeos.google/intl/en_uk/products/device-management/
- US: about $50 per device per year, from secondary sources only. Google's page served UK prices to me. Low confidence.

**Can a family or small business buy one?** Yes as far as the documents go. Direct purchase is in the Admin console by a super administrator, up to 50 at first, with no minimum stated and no flexible monthly plan. There is a 30-day trial for up to 50 devices. If billing is added during the trial, it converts to a purchase automatically. https://support.google.com/chrome/a/answer/7613771?hl=en The upgrade falls under the Chrome Online Agreement (modified 28 May 2026), made with "the entity agreeing to these terms". It has no consumer, business-only or age clause that I could find. The word "entity" fits a small company cleanly; a private household is not excluded, but is not mentioned either. https://chromeenterprise.google/terms/chrome-online-agreement/

**Do existing consumer Chromebooks qualify?** Probably. The UK page describes the standalone upgrade as an add-on to an existing ChromeOS device, and annual upgrades can move to a standalone device of any model in the same domain. https://support.google.com/chrome/a/answer/7613772?hl=en No page says "consumer Chromebook" outright, so the trial is the proof. Check each model's update expiry date: after it, "existing and future policies may not work as intended". https://support.google.com/chrome/a/answer/6220366?hl=en

**Googlebook is the exception.** Page updated 2026-09-23: it "does not yet support domain enrollment or centralized fleet management", and management starts rolling out in the second half of 2027. Google says ChromeOS devices get updates through mid-2034. https://support.google.com/chrome/a/answer/16634428?hl=en A managed account on a personal Googlebook does support ExtensionInstallForcelist, so option 2 works there. https://support.google.com/chrome/a/answer/6306504?hl=en

**What enrolment closes** (https://support.google.com/chrome/a/answer/1375678?hl=en unless noted)
- Wiped devices re-enrol automatically by default.
- "if forced re-enrollment is turned on, developer mode is disabled for the device."
- Powerwash can be disallowed. The default is allowed. A pending TPM firmware update is the one exception.
- Guest mode can be disabled. The default outside K-12 is **allowed**, so it must be set.
- Sign-in can be limited to named accounts.
- Device restriction schedule: weekly windows when the device cannot be used and open sessions close. ChromeOS 132+, device-only (`Miscellaneous/DeviceRestrictionSchedule.yaml`). It is a fixed weekly timetable, not a daily allowance. The Family Link-style daily quota policy (`ParentalSupervision/UsageTimeLimit.yaml`) exists in Chromium, but I found nothing showing a parent admin can set it.

**What it does not close**
- Lapsed licence. Google's pages differ: the renewal page says "Current policies still apply on users' devices" while admin changes are suspended (https://support.google.com/chrome/a/answer/6080658?hl=en); the Directory API says a DELINQUENT device "no longer receives policies and settings" (https://developers.google.com/workspace/admin/directory/reference/rest/v1/chromeosdevices). Treat renewal as critical.
- Published unenrolment exploits exist for older ChromeOS versions and boards. I saw these in search results only and did not confirm current status. Low confidence. Keep devices updated.
- ChromeOS Flex on an old PC: re-enrolment always asks for a username and password, whatever setting you choose. https://support.google.com/chrome/a/answer/6352858?hl=en

**Admin steps**
1. Own a domain. Sign up for Cloud Identity Free and verify the domain.
2. Create a parent super admin with strong two-step verification. Create one managed account per child in a "Children" organisational unit. Children never get admin rights.
3. Start the ChromeOS Enterprise Upgrade trial.
4. Set the policies below **before** enrolling.
5. Back up anything local, then wipe the laptop. "You must enroll devices before anyone signs in to them." https://support.google.com/chrome/a/answer/1360534?hl=en
6. At the setup or sign-in screen press Ctrl+Alt+E, sign in as the enrolling admin, choose the enterprise option.
7. If you abandon the trial, deprovision the laptop with a factory reset before the trial lapses. Forced re-enrolment is on by default and settings cannot be changed once service is suspended. https://support.google.com/chrome/a/answer/3523633?hl=en Google's page does not spell out how deprovisioning interacts with re-enrolment.
8. Sign in as the child. Check `chrome://policy`, then try every bypass by hand.

## Policy set to start from

| Policy | Value | Why |
|---|---|---|
| ExtensionInstallForcelist or ExtensionSettings `force_installed` | our extension | Cannot be removed or turned off in Chrome's interface |
| IncognitoModeAvailability | 1 (disabled) | The forcelist "doesn't apply to Incognito mode". Incognito is allowed by default outside K-12 |
| SecondaryGoogleAccountSigninAllowed | false | Stops another Google account in the browser or Android apps. Default for managed users is allowed |
| ChromeOsMultiProfileUserBehavior | not-allowed | Stops side-by-side sessions |
| ExtensionInstallBlocklist | `*` with an allowlist | Stops VPN and proxy extensions |
| DeveloperToolsAvailability | 2 | Default already protects forced extensions; 2 also blocks editing pages |
| ExtensionDeveloperModeSettings | 1 | Stops unpacked extensions. Chrome 128+ |
| TaskManagerEndProcessEnabled | false | Stops the child ending the extension's process |
| CrostiniAllowed | false | Linux programs would be outside the extension's view |
| ArcEnabled | false (already the default for managed users) | Android apps and the Android YouTube app are outside Chrome policy |
| ForceGoogleSafeSearch, ForceYouTubeRestrict | on, 2 | Replaces defaults a child account would have had |
| Forced re-enrolment, guest off, powerwash off, sign-in allowlist, restriction schedule | device policies | **Option 3 only** |

The Linux and Android reasons are drawn from what an extension can see, not a quoted source. All policy names and values are from the policy YAML files, except ExtensionSettings (https://support.google.com/chrome/a/answer/7532015?hl=en) and the re-enrolment setting (device settings page above).

Note: the extension YAML says a user might still alter an extension's source through developer tools, and calls removal protection "best efforts" on some operating systems. The server must treat silence as an event.

## 4. Developer mode or unpacked

Useful for development only. An unpacked extension is not policy-installed, so nothing stops the child removing it (inference from how the policy is defined). ChromeOS developer mode wipes the device and weakens its security, and is itself a route round controls.

## 5. If the laptops are Macs or Windows PCs

- **Plain policy file, no Google management.** On a Mac, a configuration profile can set ExtensionSettings to `force_installed`, so users "can't disable or remove them". https://support.google.com/chrome/a/answer/7517624?hl=en On Windows the same setting is in Group Policy under Administrative Templates > Google > Google Chrome > Extensions. https://support.google.com/chrome/a/answer/7532015?hl=en I did not confirm the equivalent registry path.
- The simple version is a **Web Store hosted (unlisted) extension** plus that machine policy, since the off-store block below would not apply (inference). If Google greylists the extension on such a machine, Chromium lets the user turn it off: `extension_management.cc:514-534`, `standard_management_policy_provider.cc:78-84`.
- **Chrome Enterprise Core** is Google's cloud management for desktop Chrome "at no additional cost". https://support.google.com/chrome/a/answer/9116814?hl=en The enrolment token must be set at machine level: Windows registry or Group Policy, or a file under `/Library/Google/Chrome/` on a Mac. "Each macOS user must enroll separately." https://support.google.com/chrome/a/answer/9301891?hl=en
- **The child must have a standard, non-administrator OS account**, or they can undo it (inference from the machine-level requirement).
- **Off-store extensions are restricted.** They can be force-installed only when the machine is domain-joined, MDM-managed (Mac), or enrolled in Chrome Enterprise Core (`Extensions/ExtensionInstallForcelist.yaml`). Chromium enforces this on Windows and Mac only: `chrome/browser/extensions/extension_management.cc:550-577`. A plain local policy file plus a self-hosted extension will not hold.
- Also set BrowserGuestModeEnabled false, BrowserAddPersonEnabled false, BrowserSignin and RestrictSigninToPattern, and CloudManagementEnrollmentMandatory true.
- **Other browsers bypass all of it.** Safari, Edge and Firefox need blocking through OS parental controls. This is a much weaker base than an enrolled Chromebook.

## Distributing the extension

| Route | Fits | Notes |
|---|---|---|
| Chrome Web Store, private to domain | Best if available | "Only users in your domain can see and install". https://support.google.com/chrome/a/answer/2663860?hl=en Google documents it for Workspace domains where an admin has enabled it, and does not mention Cloud Identity. https://developer.chrome.com/docs/webstore/cws-enterprise |
| Chrome Web Store, unlisted | Good fallback | Anyone with the link can install it. No secrets in the package |
| Self-hosted | Works on ChromeOS | No Windows/Mac style off-store block on ChromeOS: the low-trust check returns false there (`extension_management.cc:570-577`) |

Every visibility setting goes through review (https://developer.chrome.com/docs/webstore/cws-dashboard-distribution), and there is a one-time registration fee (https://developer.chrome.com/docs/webstore/register). Third-party guides say $5; Google's page did not show the amount. Low confidence on the amount.

If self-hosting, three design points:
- The policy's update URL must point to the update manifest XML, not the CRX. OSM learned this: its `README.md:38-52`.
- That URL is "only used for the initial installation". Later updates use the extension's own manifest unless `override_update_url` is set (`ExtensionInstallForcelist.yaml`; https://support.google.com/chrome/a/answer/7532015?hl=en).
- Losing the signing key changes the extension ID, and devices will not take the rebuild as an update: OSM's `contrib/README.md:138-141`. Back the key up from day one.

## Children on Workspace or Cloud Identity outside Education

**No general age ban found in what I read.** The fetched copy of the Workspace service terms was cut short, so a later clause could have been missed. The Workspace terms (modified 12 October 2026) have no minimum age clause and make the customer "responsible for any consents and notices required". https://workspace.google.com/terms/premier_terms/ The Google Cloud terms, which also cover Cloud Identity, have the same consent duty and no age clause in the text I searched. https://cloud.google.com/terms/ The consumer minimum age (13 by default, which covers the UK) "may not be applicable to Google Workspace". https://support.google.com/accounts/answer/1350409?hl=en The Acceptable Use Policy (modified 13 October 2025) has no age or household clause, but bans recording audio or video communications without legally required consent, which matters if the extension captures screens during calls. https://workspace.google.com/terms/use_policy/ This is a reading of the terms, not legal advice, and Google does not promote this use for families.

**Specific limits do exist.**
- Generative AI: "The Customer will not allow End Users under the age of 18 to use Workspace Generative AI Services" (clause 12.6, modified 12 October 2026). https://workspace.google.com/terms/service-terms/ Turn Gemini off.
- Additional Products (YouTube, Maps and so on): the customer must obtain parental consent for under-16s, or the relevant UK minimum age, and other under-18s. Applies to Cloud Identity too. https://workspace.google.com/terms/additional_services/ The parent is both customer and consenting adult.

**Google will not treat the account as a child's.** The under-18 designation is "only available to Google Workspace for Education editions" (updated 2026-12-17). https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age?hl=en I found no equivalent for other editions. The automatic protections below would not apply, so we must set them:

- YouTube: no channels, uploads, comments, live chat or personalised ads
- Search: SafeSearch on by default
- Play: teen rating ceiling, no purchases
- Maps: no Location History, Timeline or sharing
- Photos: no partner sharing
- Groups: no public groups
- Restricted even when switched on: Blogger, Google Ads, AdSense, Google Pay, Google Cloud, Play Console, Location History and others

Practical answer: turn off every Additional Google Service, including those with no individual switch, and enable only what each child needs. Supervised YouTube is documented as a parent-managed experience for under-13s and I found no sign that it works with managed accounts. Expect to lose it on the laptop. https://support.google.com/youtube/answer/10314940?hl=en

## What the earlier project assumed

- The extension path was a "Sideload path independent of any store; Android app detects extension tampering": `docs/archive/prd.md:179`.
- Installation "works on managed Chromebooks (Google Admin policies permitting)": `docs/archive/epics.md:2342` and `docs/sprint-artifacts/stories/9-2-extension-installation-flow.md:24-27`. That treats management as someone else's, such as a school's.
- It planned to alert when monitoring stops: `docs/archive/epics.md:3544-3550`.
- A search of `docs/` for forcelist, force-install, enterprise enrolment, Chrome Enterprise and powerwash found nothing. The family owning the management layer looks like the main missing idea. Keep the "went quiet" alert.

## Not confirmed

1. Laptop type, model and update expiry date.
2. Consumer Chromebook enrolment on a Cloud Identity Free domain with the trial. Test it.
3. Private Web Store publishing from a Cloud Identity Free domain.
4. Whether powerwash and developer mode are available to a Family Link child. Google's Family Link page does not say.
5. Who becomes owner when a managed account signs in first on an unenrolled Chromebook.
6. Whether a child's school account is also used on the laptop. If so, a sign-in allowlist must include it, and our extension will not run in that session.
7. Whether the £40 price includes VAT.
