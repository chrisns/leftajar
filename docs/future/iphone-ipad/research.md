# iPhone and iPad: what a private build can do

22 December 2026. Desk research only. No device, account or build was touched.

**Marks.** DOCUMENTED: I opened the page, and the maker says so. GUESS: my inference, or something seen only in a search summary (marked "search only"). PROVEN: tested here. **Nothing in this file is PROVEN.**

This adds to [roadmap.md](../../topics/roadmap.md), section "iPads and iPhones". It does not repeat it. Two lines there need correcting: see section 2.

## 1. Short answer

1. **Build nothing for iPhone or iPad now.** Start with Apple's own Screen Time, as the roadmap says. Only go further if a child gets such a device and something named is missing.
2. **One picture a minute of every app is possible on an iPad.** The roadmap calls it a dead end. A shop app already does it, and says so in its UK App Store listing [A1] (the maker's claim, untested). The trick: other apps stay blocked until the child starts screen recording. It is visible to the child, which suits our rules.
3. **It breaks one of our rules today.** I found no way for whole-screen recording to know that Childline is on screen and stop. Until that is solved, do not build it or buy it.
4. **A private build can read real usage in the UK, for development and testing.** Apple's European limit is on customer installs [A2, A3]. Living on a test build for years is a different matter, and unsettled.
5. **It cannot be done free.** Family Controls needs the paid developer programme, 99 USD a year [A4, A5].
6. **Do not supervise or enrol the device.** Supervising erases it [A6], and Apple's management licence terms exclude personal users [A7].

## 2. Corrections to the roadmap

| Roadmap says | What I found | Mark |
|---|---|---|
| Usage data: "The UK is out" | Out for customer installs. Apple says developers can develop and test it on devices in any region, using an Apple-provided provisioning profile | DOCUMENTED [A2, A3] |
| "Seeing the screen of an iPad" from our server is a dead end | Possible with recording the child starts. Not possible silently, and not advised yet because of help sites | DOCUMENTED that Apple allows recording [A8]; the maker's own claim that it works for children [A1] |

Everything else in that section still stands.

## 3. The ways to do it, against our rules

| Way | Pictures? | Usage? | Limits? | Wipe? | Child can see? | Help sites safe? | Cost a year | Verdict |
|---|---|---|---|---|---|---|---|---|
| Apple Screen Time | No | Parent's Apple device only | Yes | No | Yes | **Not checked**, see step 0 | None | **Use this**, after test 0 |
| Rules on a homework account in Chrome, if a child has one | No | No | Blocks sites in Chrome only | No | Yes | Yes, if allowed | None | **Worth one small test** |
| Own app, limits and usage | No | Yes on a test build | Yes | No | We must show it | Must be filtered out | 99 USD | Only for a named need |
| Own app, recording gate | Every app but protected video | With the above | Yes | No | Yes, indicator | **No** | 99 USD | Not until help sites are solved |
| Shop app with recording gate | Same | Not checked | Partly | No | Yes | **No evidence that it is** | About 15 USD a month (search only) | No: pictures go to a company |
| Safari extension in own app | Safari pages only | Safari only | No | No | Yes | Yes, it knows the address | 99 USD, or perhaps free with weekly reinstalls (GUESS) | Weak, but the only picture route that can obey the help rule |
| Developer tools over Wi-Fi | Yes | Not checked | No | No | Unknown | **No** | None | No |
| Apple Classroom | Live view, no history | No | Lock screen, open app | No | Not checked | **No** | None | No |
| Supervision or management | No screenshot command found | No | Strong | **Yes** | Yes | Depends | None to buy | No |
| Shortcuts automation | Perhaps | App opened | No | No | Yes | **No** | None | No, too easy to undo |

## 4. What is true today

### The paid membership and the entitlement

- "Family Controls (development)" is ticked for the paid Developer Program only. The free account and the enterprise programme are both blank. DOCUMENTED [A4].
- A free account's builds stop after 7 days, with 3 devices and 3 apps per device. DOCUMENTED [A9].
- Apple's membership table does not list the newer usage-data capability at all. That a paid member can switch it on without asking is a GUESS, settled by test 4.
- A paid member can start building at once with Family Controls. Apple's written permission is needed only before *distribution*. Ad hoc (installing on a list of registered devices) counts as distribution. DOCUMENTED [A10, A11].
- Each app extension needs the same permission. DOCUMENTED [A10].
- Apple's review rules say that an app only for family and friends does not belong in the App Store, and point to Xcode or ad hoc instead. DOCUMENTED [A12]. So a private family build is a use Apple expects.
- Registered devices may be yours, or belong to people affiliated with you. The limit is 100 of each type a year. DOCUMENTED [A7, A13].
- Builds check in with Apple on first launch and need the internet. DOCUMENTED [A14].
- A paid build runs for up to a year, then must be reinstalled. GUESS, search only [S1]. **If it lapses, assume the controls lapse too, and say so to the parent.**
- Waits for distribution permission run from days to over a month in developers' own reports. I found no published target. GUESS, search only [S2].

### What the Screen Time framework gives

All DOCUMENTED:

- **Limits and blocking.** Cover chosen apps, categories and sites; stop installs and removals; act on a schedule or after so many minutes [A15, A16].
- **A parent must approve it** on the child's device, in the same Family Sharing group. After that the child cannot delete the app or sign out of iCloud [A17].
- **A web filter without a wipe.** Content filters normally need a supervised device, but are also allowed in a Family Controls app on a child's device [A18]. The part that sees traffic is sealed and cannot send it anywhere [A19].
- **Real usage, from version 26.4.** App names, sites visited, and time per app and site. Apple describes it as export for use on another platform [A2]. Only one app at a time may hold this access on a device [A3].

Three things I could not settle. All GUESS:

1. **Does an ad hoc build count as a customer install?** Developers report that Xcode installs get the data, and TestFlight or store installs do not [S3]. So a family would have to live on a *development* build. The licence allows those for building and testing only [A7].
2. **May the data go to our server?** The licence limits it to providing family controls, and bars sharing beyond them [A7]. A parent's own server looks within that, but a developer asked Apple much the same thing and I found no answer [S4].
3. **Can Developer Mode be turned on, and kept on, for a Child Account?** Apple says it is needed for apps run from Xcode and for app files installed with Configurator, and that it reduces security [A20]. So assume **every private route needs it on the child's device**, ad hoc included. One old forum reply knew of no block [S5].

**Fallback without the data access:** ask to be told after each 5 minutes in a group of apps, and count. Developers report early, double and missed signals on versions 17 to 26 [S6]. Good enough for a hint, not for taking minutes from a child.

### Recording the screen

- From version 27, ScreenCaptureKit runs on iPhone and iPad and replaces the older method. No separate broadcast extension is needed. DOCUMENTED [A8].
- The person picks the whole screen in Apple's own panel. Capture continues behind other apps if the app declares the screen-capture background mode. DOCUMENTED [A21, A22].
- **So I conclude it cannot start silently.** The person must use the panel [A21], and the entitlement that gives lasting access is listed for Mac only [A23]. The conclusion is mine: GUESS.
- The licence requires a clear sign that recording is happening, and forbids recording people without their knowledge. DOCUMENTED [A7]. This matches our own rule.
- **The gate:** use Screen Time blocking to cover apps until recording is on. LivingRoom for Families says it does this, saves about one picture a minute, and cannot see protected video such as Netflix. DOCUMENTED as the maker's claim [A1]. Its UK listing had one rating, of 1 star, when I looked. "Impossible to bypass" is marketing.
- Unknown: whether recording survives locking the screen, how often the child must restart it, and battery cost. GUESS.
- App Store uploads using the new background mode were reported as rejected [S7]. That should not touch a private build. GUESS.

**Why help sites are the blocker.** The recorder receives a picture, not an address. Reading the address bar from the picture would sometimes fail, and one failure is the exact harm we promised to avoid. The maker's newest version adds a Safari extension, so the child no longer has to tap record before browsing [A1]. I could not see whether Safari is then pictured some other way. The same split might work for us: Safari pictured by an extension that knows the address, everything else by recording. A help page opened *inside another app* would still be pictured. GUESS.

### Safari extension

Safari extensions on iPad ship inside an app (search only [S8]). An extension can ask for a picture of the visible page, but developers report cropped and shifted pictures while scrolling [S8]. It sees Safari only. Forcing one on needs supervision [A24]. Without that, assume the child can turn it off. GUESS.

### Pulling pictures with developer tools

This surprised me. An open-source tool, pymobiledevice3, can take a screenshot from another computer, including over Wi-Fi after one USB set-up. On version 27 it can also stream and record the screen. DOCUMENTED by the project [B1, B2]. It costs nothing and needs no app.

**Do not use it on a child's device.** The same pairing lets the computer tap, type and read the clipboard [B2]. A break-in at our server would become full control of the child's iPad. It needs Developer Mode. I found nothing saying that the child would see a sign. It is also GPL-3 [B3], so running it is fine but copying is not. It is useful once, in a lab.

### Supervision and management

- Supervising by hand needs a Mac and a cable, and erases everything. DOCUMENTED, page dated 11 December 2024 [A6].
- **Restoring a backup no longer brings supervision back** on version 27. DOCUMENTED [A25]. An older Apple page says a backup restored to the same device stays supervised [A26]. I trust the newer one. Either way it fails "no wipe".
- Apple's licence defines management customers as organisations and excludes consumers and personal users, unless Apple agrees in writing. DOCUMENTED [A7]. A self-hosted management server still needs Apple's push certificate, so this is a terms problem, not only a technical one.
- The new free Apple Business service also has to verify an organisation, within 60 days (page dated 14 April 2026) [A27].
- **Management and Family Controls do not mix.** Apple staff on the forum say child approval fails on a managed device [S9]. GUESS, search only, but it means "supervise, and also use Screen Time apps" is probably not on offer.
- Management can ask a device to mirror to a screen, but only by prompting the person. DOCUMENTED [A28]. I found no command to take a picture.

### Apple Classroom

A parent can make a "nearby class" with no management, and view or lock the child's screen. DOCUMENTED, page dated 17 May 2022 [A29]. It works on iPads and Macs, not iPhones as far as that page shows. It is live only, needs Bluetooth and the same Wi-Fi, and does not work with managed Apple accounts. It keeps no history, so it does not do our main job.

### Our Google rules in Chrome on iPad

Chrome on iPhone and iPad can obey rules for a signed-in managed account, once an admin turns that on. DOCUMENTED [C1]. The site block list is supported there from Chrome 98 [C2]. **Our extension is not:** forced extensions list no iPhone or iPad support [C3]. So our block list could follow a homework account into Chrome, but not into Safari, and with no pictures. Whether Cloud Identity Free includes it needs a check. GUESS.

*Lead for the Android work: that same file lists forced extensions on Android from Chrome 146 [C3]. I did not check which Android devices.*

### Installing from outside the App Store in the UK

Not available. Apple lists the EU, Japan and Brazil only. DOCUMENTED [A30]. The UK regulator's current work is on payments, contactless and browsers; other steps are only being kept in mind. DOCUMENTED, updated 15 December 2026 [D1]. Do not plan around a change. It would not bring the EU-only usage data with it either.

## 5. What is possible

**Step 0. No code.** A Child Account and Apple Screen Time. Update every Apple device in the household to version 27 first. Apple's list starts at the iPad (9th generation), iPad mini (6th), iPad Air (4th), 11-inch iPad Pro (2nd) and 12.9-inch iPad Pro (4th) [A31]. Anything older stays on the old controls.

**Approve help sites in advance.** Under 13, Safari opens only approved sites by default. Apple lets its own help pages, and the pages they link to, through [A34]. Any other help site may be blocked, or make the child ask a parent first, which is just what we promised would not happen. Apple's activity view may also name sites visited: not checked. Do test 0 before relying on it. Stop at this step if it is enough.

**Step 1. No app.** If a child has a homework account, turn on Chrome's managed rules for it, and see whether our block list arrives.

**Step 2. Only for a named need.** A tiny private app on a development build that reads daily minutes and sends them to our server. It shows the child exactly what was sent. It drops help sites *on the device*, before sending. It never blocks anything. It needs Developer Mode and a Mac paired with the child's device, so keep that pairing on a parent's own Mac, if there is one, and never on the server. Pay the 99 USD only at this point.

**Step 3. Probably never.** Recording. Reopen it only if (a) an iPad becomes a main homework device, and (b) someone has a help-site answer that fails safe.

**Best alternative to steps 2 and 3:** keep homework on the Chromebook, where the pictures already work.

## 6. Costs

| Item | Cost | Mark |
|---|---|---|
| Apple Screen Time, Classroom, Configurator | Free | DOCUMENTED for Classroom needing no paid service [A29]; the rest is general knowledge, GUESS |
| Developer Program | 99 USD a year, local price shown at enrolment | DOCUMENTED [A5] |
| UK price | About £79 | GUESS, search only, unofficial and old sources |
| Fee waiver | Organisations only | DOCUMENTED [A5] |
| LivingRoom | Free to download, about 15 USD a month | Download DOCUMENTED [A1]; price GUESS, search only [S10] |
| Yearly upkeep | One reinstall per device, plus fixes after each September release | GUESS |

## 7. Dates

| When | What |
|---|---|
| Version 26.4 | Usage data access appears [A2] |
| 14 September 2026 | Version 27 parental controls released [A32] |
| 15 December 2026 | UK regulator's latest update lists no current work on alternative app stores [D1] |
| Each year | Membership and build renewal. Put it in a calendar |
| Each September | Recheck everything here |

## 8. Dead ends

- A free developer account for Family Controls.
- Starting whole-screen recording without the child.
- Sending data out of Apple's usage *report* screen: it is sealed. The newer data access is separate.
- TestFlight as a way round Apple's permission. Developers were told no [S11].
- An unlisted App Store app: it still needs full review [A33].
- Supervision with a backup and restore to avoid the wipe.
- Our Chrome extension on an iPad.
- Waiting for UK installs outside the App Store.

## 9. What to measure later, and how

Use an iPad on version 27 that is nobody's own, and a made-up child, never a real child's device or account. Creating accounts and paying need a parent. Run in order, and stop at the first failure that matters.

| # | Test | How | Pass |
|---|---|---|---|
| 0 | Apple's controls and help sites | Child Account under 13, default settings. Open Childline in Safari, first unapproved, then approved in advance. Read the parent's requests, notices and activity view | Once approved: it opens, no request is sent, and nothing about it shows to the parent |
| 1 | Chrome rules arrive | Sign a test managed account into Chrome on the iPad. Open chrome://policy. Try one blocked and one allowed site, and one help site | Block list shows OK, blocked site fails, help site opens |
| 2 | Child can escape test 1 | Try the same blocked site in Safari and in Chrome signed out | Write down what happens. A failure here means Apple's own web limit must do the job |
| 3 | Developer Mode on a Child Account | Connect to a Mac with Xcode. Turn it on. Restart. Leave for 7 days with Screen Time on | Still on after 7 days, and the test app still opens |
| 4 | Usage data in the UK | Development build asks for child approval with data access. Use three apps for a timed 10, 20 and 30 minutes | Status is approvedWithDataAccess, and each total is within 1 minute |
| 5 | Same, ad hoc | Needs Apple's permission first. Repeat test 4 | Settles whether a family can use it properly |
| 6 | Help site is dropped | Open Childline during test 4 and inspect what leaves the iPad with a proxy we control | No trace of the name or address, not even "1 item hidden" with a time |
| 7 | Recording lasts | Only if step 3 is reopened. Record for 3 hours. Lock and unlock 10 times, take a call, play a game, restart once | Every gap is shown to the parent. Note battery used per hour, against a 3 hour run without recording |
| 8 | Recording and help sites | Open a help site in Safari, in Chrome, and from a link inside another app, 50 times each | **Zero** pictures. One picture is a fail, and ends the idea |

## 10. Questions for the parent

1. Does a child have, or soon get, an iPad or iPhone? If not, file this away.
2. If so, what would you want to know that Apple's daily summary does not tell you?
3. Would you accept a child having to tap "record" before most apps open?

## 11. What I could not check

- **Apple's developer forum and another forum showed a browser check.** I did not work round it. Every [S] item is a search summary and could be wrong or out of date.
- The certificate agreement for management was only seen in a search summary. I relied on the developer licence instead, which says the same thing.

## 12. Links

All opened 22 December 2026, except the S list. Apple's documentation pages carry no date.

**Apple**

- A1 LivingRoom for Families, UK listing: https://apps.apple.com/gb/app/livingroom-for-families/id6748762489
- A2 Usage export: https://developer.apple.com/documentation/deviceactivity/deviceactivitydata/activitydata(filteredby:using:)
- A3 Data access status: https://developer.apple.com/documentation/familycontrols/authorizationstatus/approvedwithdataaccess
- A4 Capabilities by membership: https://developer.apple.com/help/account/reference/supported-capabilities-ios
- A5 Joining and fee: https://developer.apple.com/programs/enroll/
- A6 Supervision: https://support.apple.com/en-gb/guide/deployment/dep1d89f0bff/web
- A7 Developer licence (definitions, 2.1, 3.3.3 A and P, 7.3): https://developer.apple.com/support/terms/apple-developer-program-license-agreement/
- A8 ScreenCaptureKit: https://developer.apple.com/documentation/screencapturekit
- A9 Free and paid accounts: https://developer.apple.com/support/compare-memberships/
- A10 Requesting the entitlement: https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement
- A11 Configuring it: https://developer.apple.com/documentation/xcode/configuring-family-controls
- A12 Review guidelines (introduction, 2.5.14, 5.5): https://developer.apple.com/app-store/review/guidelines/
- A13 Device limits: https://developer.apple.com/help/account/devices/devices-overview
- A14 Provisioning check-in: https://developer.apple.com/help/account/provisioning-profiles/provisioning-profile-updates
- A15 ManagedSettings: https://developer.apple.com/documentation/managedsettings
- A16 DeviceActivity: https://developer.apple.com/documentation/deviceactivity
- A17 FamilyControls: https://developer.apple.com/documentation/familycontrols
- A18 Network filter rules, TN3134: https://developer.apple.com/documentation/technotes/tn3134-network-extension-provider-deployment
- A19 Content filters: https://developer.apple.com/documentation/networkextension/content-filter-providers
- A20 Developer Mode: https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device
- A21 Recording on iOS: https://developer.apple.com/documentation/screencapturekit/capturing-screen-content-on-ios
- A22 Background modes: https://developer.apple.com/documentation/xcode/configuring-background-execution-modes
- A23 Lasting capture, Mac only: https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.persistent-content-capture
- A24 Managed Safari extensions: https://developer.apple.com/documentation/devicemanagement/safariextensionsettings
- A25 Management changes in version 27: https://support.apple.com/en-gb/guide/deployment/depd638aa061/web
- A26 Unsupervising and backups: https://support.apple.com/en-gb/guide/apple-configurator-mac/cadbf9b585/mac
- A27 Apple Business sign-up: https://support.apple.com/en-gb/guide/business/axm402206497/web
- A28 Mirroring request: https://developer.apple.com/documentation/devicemanagement/requestmirroringcommand
- A29 Classroom without management: https://support.apple.com/en-gb/guide/deployment-education/edu1d311e8c0/web
- A30 Alternative app distribution: https://support.apple.com/en-gb/118110
- A31 iPad models: https://support.apple.com/en-gb/guide/ipad/ipad213a25b2/27/ipados/27
- A32 Version 27 parental controls: https://www.apple.com/uk/newsroom/2026/09/apples-new-child-safety-features-now-available/
- A33 Unlisted apps: https://developer.apple.com/support/unlisted-app-distribution
- A34 Website approval and help pages: https://support.apple.com/en-gb/guide/child-safety/block-or-allow-access-to-apps-and-websites-jymj24zqwaek/27/web/1.0

**pymobiledevice3** (release 11.82.0, 22 December 2026)

- B1 Tunnels and Wi-Fi: https://github.com/doronz88/pymobiledevice3/blob/master/docs/guides/ios17-tunnels.md
- B2 Screen mirroring: https://github.com/doronz88/pymobiledevice3/blob/master/docs/guides/screen-mirroring.md
- B3 Licence: https://github.com/doronz88/pymobiledevice3/blob/master/LICENSE

**Google**

- C1 Managing Chrome on iOS: https://support.google.com/chrome/a/answer/6304822?hl=en
- C2 URLBlocklist source: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml
- C3 ExtensionInstallForcelist source: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml

**UK regulator**

- D1 https://www.gov.uk/guidance/the-cmas-programme-of-work-across-mobile-platforms

**Search summaries only, pages not opened**

- S1 https://developer.apple.com/forums/thread/712540
- S2 https://developer.apple.com/forums/thread/809190 and https://developer.apple.com/forums/thread/827181
- S3 https://developer.apple.com/forums/thread/844541 and https://developer.apple.com/forums/thread/844623
- S4 https://developer.apple.com/forums/thread/857037 and https://developer.apple.com/forums/thread/849364
- S5 https://discussions.apple.com/thread/254915312
- S6 https://developer.apple.com/forums/thread/808470 and https://developer.apple.com/forums/thread/793747
- S7 https://developer.apple.com/forums/thread/840821
- S8 https://developer.apple.com/forums/thread/744718
- S9 https://developer.apple.com/forums/thread/746716 and https://developer.apple.com/forums/thread/724627
- S10 https://alternativeto.net/software/livingroom-app/about
- S11 https://developer.apple.com/forums/thread/766923
