# A child's Android phone: what a home-made app can really do

Research, 22 December 2026. No phone, account or Admin console was touched. Read `docs/topics/roadmap.md` section 4 first. This file adds to it and corrects it in two places.

**PROVEN** = I read it in Android's or Chrome's own source code or tests. It does not mean we ran it. **DOCUMENTED** = the maker or the project says so. **REPORTED** = press, forum or shop. **GUESS** = my reasoning, needs a test. Numbers like [3] are links in section 10. All were opened on 22 December 2026 unless marked.

## 1. Short answer

1. **Build nothing until a child has, or is about to have, an Android phone.** Family Link stays the right control there.
2. **If the parents then want one picture a minute, a small picture-only app beside Family Link looks possible.** This is the main new finding. The roadmap says our own controls cannot sit alongside Family Link. That holds for full device control ("device owner"). It does not hold for pictures, which need a much smaller permission.
3. **Full control is technically strong and a bad trade.** It means emptying the phone, giving up Family Link there, and maintaining our own lock software. Keep it as a last resort.
4. **The child can switch the picture app off in Settings** unless we take full control. We can show the gap quickly. We cannot prevent it. For a phone, that may be the honest bargain.
5. **Google's app rules tighten from January 2027.** A free hobby account looks like the answer. A USB cable remains the fallback.
6. **No paid management service is needed for any of this.** None of the free ones fits either.

## 2. The four ways to do it

| | A. Family Link only | B. Family Link plus our picture app | C. Android 17's own PIN controls plus our picture app | D. Our app as device owner |
|---|---|---|---|---|
| Wipe the phone | No | No | No | Plan on yes |
| Daily limit, bedtime, app limits | Yes, from a parent's phone | Yes, same | Yes, but **only on the child's phone, with a PIN** | We write it all |
| Approve new apps, find the phone | Yes | Yes | No approval or location listed | We write it all |
| Picture a minute | No | Yes, likely | Yes, likely | Yes, likely |
| Child can stop the pictures | Not relevant | Yes, and it shows | Yes, and it shows | Harder, not impossible |
| A second homework account on the phone, if a child has one | No, only a *school* account can be added [1] | No | **Perhaps.** No Family Link account is needed | Perhaps |
| Code to own | None | Small | Small | Large |
| Verdict | **Default** | **Try this first if pictures are wanted** | Worth one look | Last resort |

**Why B is believable.** Bark, a commercial child-monitoring app, publishes current steps for installing its app on a phone supervised by Family Link: the parent turns on "Apps from unknown sources" for that phone, installs, and carries on [2] (11 June 2026). It has a separate help page about the accessibility permission [2]. Truple's Android app, whose Play listing says it takes random screen pictures and uses accessibility, was updated on 16 December 2026 [4]. The listing does not say that accessibility is how it takes them, or that it was tested with Family Link. DOCUMENTED. I did not find Google promising that such apps will keep working beside Family Link. One review says another product, Qustodio, advises turning Family Link off first. REPORTED, page not opened.

**Why C is interesting.** Android 17 put parental controls into ordinary Settings, behind a PIN: daily limit, downtime, app limits, blocked apps and web filters. They need the latest Android 17 and no work profile or private space [5]. DOCUMENTED. The route might allow one homework account on every device, which Family Link forbids. Google's page does not say whether a company-style account is accepted. GUESS. The price is walking to the phone for every change.

## 3. Taking the pictures

### The method that fits: an accessibility service

- An accessibility service can ask Android for a picture of the whole screen, with no prompt each time, once the permission is on [6]. This exists from Android 11. DOCUMENTED.
- Android enforces a minimum gap between requests [7]. PROVEN that there is one. I did not confirm its length, though a sub-second gap is the commonly known figure. Our one a minute should be far slower. GUESS.
- **Protected windows are left out of the picture by Android itself.** Android's own test puts up a protected window, takes a picture, and checks that the window's contents are *not* in it. The picture still succeeds [8]. PROVEN. So some banking, private-browsing or film screens will be blank. Label it "this app hides its screen", not "nothing was open".
- It can also read text on screen, such as the address in Chrome. That is the likely way to spot help sites. GUESS, and fragile.

### The method that does not fit: screen recording permission

- Normal screen capture needs the child's consent for every session, and a consent can be used once [9]. DOCUMENTED.
- A computer on a USB cable can grant an app a lasting exemption. Android's code honours it: the consent screen is skipped, and capture survives the lock screen [10]. PROVEN in the main source branch, not on any phone. It is a developer back door with no promise behind it. **Do not build on it.** It is a fallback experiment only.

### Leaving things out

Never picture the phone or contacts apps. For browsers, picture only when the address can be read and is not a help site. **If the address cannot be read, skip the picture and say so.** Skipping on doubt loses some pictures, which is the right way round. A child might ring or read Childline on a phone more than on a laptop, so this must be proven before any real use.

### Cost of the pictures

At one a minute for three hours, that is 180 pictures a day. At a guessed 100 KB each, 18 MB a day and about 540 MB a month. Send on Wi-Fi only by default and queue the rest. The server cost is about the same as one more laptop. Battery cost is unknown.

## 4. Time and app use

- **Usage access** gives which app came to the front and when, but detailed events are kept for only a few days, and a person must switch the permission on in Settings [11]. DOCUMENTED. It can count minutes and block nothing.
- The accessibility service already knows the front app. If we have it, usage access is a second opinion, useful for filling a gap after a restart. GUESS.
- Time in a floating video window is easy to miss. TimeLimit has an open fault about exactly that [12] (25 November 2026). DOCUMENTED.
- **Family Link already reports time per app.** Do not rebuild it for its own sake.

## 5. What full control ("device owner") really gives

DOCUMENTED in [13] unless marked:

| Wanted | Possible? | Notes |
|---|---|---|
| Stop chosen apps when time runs out | Yes | "Suspend" stops an app opening and hides its notices. **Android refuses to suspend the default phone app**, which is a useful safety floor |
| Stop our app being removed or force-stopped | Yes | |
| Block resetting from Settings | Yes | The text covers Settings only [14]. Assume the hardware-button reset still works, and test it |
| Set Chrome's site block list and turn off private browsing, with no Google management | Likely | Device owner can pass settings to an app [13], and Chrome lists both policies for Android [15]. GUESS that the two meet cleanly |
| Log which addresses each app contacts | Yes | Names only, and Google says some apps bypass it [16] |
| Read ordinary text messages | Yes, in Google Messages only | Made for company record-keeping. The page says only fully managed phones, not work profiles [17]. **WhatsApp and others are not covered** |
| Turn on accessibility silently | **No** | Android's list of settings a device owner may change does not include it [18] PROVEN. It can restrict *which* accessibility apps are allowed, but not switch ours on |
| Take pictures directly | None found | It still needs section 3 |

**The way in has narrowed.**

- The easy route, scanning a code on a fresh phone, now accepts only management apps Google has approved [19]. DOCUMENTED. Google's own sample app was reported blocked from 19 September 2026 [20]. Headwind, a free open-source manager, says home-made builds have been blocked since 2026 [21].
- Google's approval rules exclude apps made only for monitoring [19]. Do not apply. We would be asking for something they say they refuse.
- The USB route still exists: the phone must have no accounts and no extra users [22] PROVEN. Google's test guide says to reset the phone first [23]. TimeLimit says removing the accounts is enough [24]. Plan for a reset and be pleased if it is not needed.
- With a device owner in place, Android refuses to add the "profile owner" kind of supervisor to the same user [22] PROVEN. TimeLimit confirms that Family Link and device owner cannot be set up together, short of editing system files [24]. **Do not edit system files.**

## 6. The rules on installing home-made apps

Three separate gates. People often mix them up.

| Gate | What it does | Way through for us |
|---|---|---|
| **Play Protect** | Blocks an app that uses accessibility if it comes from a browser, message or file manager [25] DOCUMENTED | Install by USB cable. That is not on Google's list of blocked sources, but Google does not promise it either. GUESS |
| **Restricted settings** | Greys out accessibility for downloaded apps since Android 13, and usage access and more since 15 [26] | An app installed by USB is not marked as downloaded, so it should not be greyed out [27] PROVEN in source. A phone maker can differ. The parent can also clear it by hand [28] |
| **Developer verification** | From January 2027, apps must be registered to a known developer. It starts with seven app shops, then spreads to all countries and all sources "over several months" [29] | Free hobby account, or USB |

**The free hobby account.** Google calls it "limited distribution": no fee, no identity document, up to 50 phones, and "personal use" is a listed purpose. It does need a Google account with two-step sign-in and a payments profile holding a legal name and address [30] (page dated 1 December 2026). DOCUMENTED. A parent must decide whether to open it. **The roadmap does not mention it.** It relies on USB staying exempt, which Google still says [31], but USB alone would end silent updates.

**Updating itself.** An app may update itself without a tap if it asks correctly and targets a recent enough Android [32]. DOCUMENTED. Once verification reaches the UK, an unregistered app cannot be updated except by USB or a slow opt-in with a 24-hour wait [33]. REPORTED. So register *before* relying on self-update. I found no UK date. Whether Play Protect also objects to a self-update that uses accessibility is untested.

**Being device owner is not a clear exemption.** Google exempts phones enrolled in company management [34]. A forum question about a home-made device owner set by USB got only a community answer: do not assume it counts [35]. UNRESOLVED.

## 7. Evidence against option B

- **Android is steadily closing this door.** In Android 17, turning on Advanced Protection removes accessibility from anything that is not a disability tool [36]. It is optional today. If Google makes it the default for children, option B ends. Watch each Android release.
- **We must not claim to be a disability tool.** Google says monitoring apps are not [37], and Play Protect warns about false claims [25].
- **The permission is very powerful.** The app could read almost everything on the screen. A stolen signing key or a bad update would be far worse than on the laptop. Keep it tiny: no internet address except ours, no reading of typed text, and a parent-held signing key.
- **It may stop silently.** Phone makers are widely reported to kill background apps, and a customer reports picture gaps even with a paid product [4]. Every missing minute must show as missing.
- **Phones hold other people's words.** Messages from classmates who agreed to nothing would be pictured more often than on a laptop. This is a family decision, not a technical one.
- **There may be no need.** Smartphone ownership jumps from 56% of ten-year-olds to 83% of eleven-year-olds [38]. Schools in England are now expected to be phone-free all day (REPORTED, official text not opened). A first phone might be calls and texts only, which needs none of this.

## 8. Dead ends

- **Becoming Android's official "supervision" app.** Only the phone maker can grant that role, and only to built-in apps [39]. DOCUMENTED.
- **Google's Android Management API, or approval as a management app.** Closed to us. See the roadmap and section 5.
- **Headwind or similar for a home.** Built for fleets, would still replace Family Link, and I saw nothing in it like our pictures. GUESS on fit.
- **Publishing on Google Play.** A 25 dollar account, a review of accessibility use, and 12 testers for 14 days before release (REPORTED). Child accounts were said to be barred from internal tests in an old forum reply. Not worth it for one phone.
- **Our Chrome extension on a phone.** Chrome's source builds extensions only for *desktop-style* Android [40]. PROVEN. One policy file says "Android 146 onwards" for forced extensions [41], which looks exciting and is not about phones. It may matter for Googlebooks, which is a different job.
- **Replacing the phone's Android with another version.** It avoids Google's gates and brings a permanent maintenance job. Reject.
- **A second phone app for calls, messages or location.** Family Link and the phone do these better.

## 9. If a phone arrives: the plan

**Step 0. Decide, no code.** Is it a smartphone at all? If yes, Family Link only for the first month. Write down what the parents could not see and wished they could. No named problem means stop here.

**Step 1. A spare phone, no family data.** Use a child account only if a parent chooses to create one. Build the smallest app: one accessibility service, one picture a minute, saved on the phone, a permanent notice saying it is on. Record pass or fail:

| Test | How | Pass |
|---|---|---|
| Lives with Family Link | Install by USB with supervision on, turn accessibility on, turn developer options off again, restart | Pictures resume with no taps |
| Regular | Play a game, a video and a browser for three hours | At least 171 of 180 minutes pictured (95%), and every miss recorded |
| Overnight | Leave idle ten hours, then use it | First picture within two minutes of unlocking |
| Battery | Same day's use with and without, three days each, from Android's battery page | Under 3 points a day extra |
| Hidden screens | Open a private tab and a protected app | Marked "hidden by the app", never "nothing open" |
| Help | Open a help site in two browsers; ring a spare phone | **Zero** pictures and zero log lines. Any failure stops the project |
| Switched off | Turn accessibility off by hand | Parent page shows it within five minutes of the phone being online (needs step 2's server link) |
| Downtime | Let Family Link lock the phone | Our app neither breaks the lock nor gets in the way of the emergency call screen. Do not dial |
| Android update | Repeat after the next monthly update | Still working |

**Step 2. Only if step 1 passes.** Register the app with a free hobby account, prove one self-update, and send pictures to the same server using the same picture record as the laptop with a new source, "phone". No new parent page.

**Step 3. Limits.** Leave them with Family Link. If they fail in a named way, try TimeLimit before writing anything. It is maintained (version 8.0.0, 25 November 2026) [42], can use our own server (see the roadmap), and is GPL-3, so run it and copy nothing. A third party also offers a web page for parents, but its screens are in Russian and it has no visible following yet [43].

**Never do:** hide the app, disguise its name, read typed text, or picture without the permanent notice.

### Costs

| Item | Cost |
|---|---|
| Family Link, Android's own controls, hobby account | £0 |
| TimeLimit | Free to use. The makers list a premium version at 10 euros a year in Germany [24]. How that applies to our own server was not checked |
| Spare test phone | £0 if there is an old one on a supported Android version. Otherwise a Galaxy A17 4G was listed from £167 and a Pixel 10a at £499 list, less in sales (REPORTED, search results only, prices move) |
| Paid picture product instead | Truple covers up to 15 devices on one subscription [44]. Its price page did not load. It sends pictures to someone else's server, though it offers end-to-end encryption |

### Dates to watch

| Date | What |
|---|---|
| January 2027 | Developer verification begins its worldwide spread [29] |
| 26 May 2027 | UK under-16 social media rules expected (see roadmap). May remove the need for some monitoring |
| Mid 2027 | Next big Android version. Check accessibility rules before upgrading the child's phone. GUESS on timing |

## Corrections to suggest for `docs/topics/roadmap.md`

1. Section 2 table, Android row, "Main thing you cannot have". Replace "Our own controls alongside it" with "Our own *limits* alongside it (a picture-only app probably can sit beside it, see `docs/future/android-phone/research.md`)".
2. After "That route is not closing." add: "Worldwide spread starts in January 2027. A free hobby account (50 phones, no identity document) now exists and would allow self-updates."

## Not settled

- Whether Family Link ever switches off another app's accessibility permission. This is the first thing to test.
- Whether a free managed account works with Android 17's PIN controls, and whether those controls work with a device owner present.
- Whether Play Protect later removes a USB-installed app that uses accessibility.
- Whether the same small app would run on a Chromebook and picture Android games there. That would answer a known gap, so it deserves its own check. GUESS, not researched here.
- Samsung, Xiaomi and others may differ. A Pixel is the plainest test phone and proves nothing about them.

## 10. Sources

1. Family Link FAQ, one extra school account only: https://families.google/familylink/faq/
2. Bark with Family Link, 11 June 2026: https://support.bark.us/hc/en-us/articles/360050416571-Installing-or-Updating-Bark-for-Kids-on-Androids-Supervised-with-Family-Link (its accessibility page is listed there, not opened)
3. Truple features by platform (the ticks did not come through as text, so treat it as background only): https://truple.io/features
4. Truple on Google Play, updated 16 December 2026, with reviews: https://play.google.com/store/apps/details?id=com.camhart.netcountable&hl=en_GB&gl=GB
5. Android on-device parental controls: https://support.google.com/android/answer/16766047?hl=en
6. AccessibilityService, takeScreenshot: https://developer.android.com/reference/android/accessibilityservice/AccessibilityService
7. Android source, screenshot handling: https://github.com/aosp-mirror/platform_frameworks_base/blob/master/services/accessibility/java/com/android/server/accessibility/AbstractAccessibilityServiceConnection.java
8. Android's own test, "testTakeScreenshotWithSecureWindow": https://android.googlesource.com/platform/cts/+/refs/heads/main/tests/accessibilityservice/src/android/accessibilityservice/cts/AccessibilityTakeScreenshotTest.java
9. Media projection, user consent: https://developer.android.com/media/grow/media-projection
10. Android source, projection permission and stop rules: https://github.com/aosp-mirror/platform_frameworks_base/blob/master/packages/SystemUI/src/com/android/systemui/mediaprojection/permission/MediaProjectionPermissionActivity.java and https://github.com/aosp-mirror/platform_frameworks_base/blob/master/services/core/java/com/android/server/media/projection/MediaProjectionStopController.java
11. UsageStatsManager: https://developer.android.com/reference/android/app/usage/UsageStatsManager
12. TimeLimit open faults: https://codeberg.org/timelimit/timelimit-android/issues
13. DevicePolicyManager: https://developer.android.com/reference/android/app/admin/DevicePolicyManager
14. UserManager, DISALLOW_FACTORY_RESET: https://developer.android.com/reference/android/os/UserManager
15. Chrome policies with platform lists: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml and https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/IncognitoModeAvailability.yaml
16. Network activity logging: https://developer.android.com/work/dpc/logging
17. Google Messages archival, 23 October 2026: https://developer.android.com/work/dpc/rcs-messages-archival
18. Android source, device owner settings list: https://github.com/aosp-mirror/platform_frameworks_base/blob/master/services/devicepolicy/java/com/android/server/devicepolicy/DevicePolicyManagerService.java
19. Approved management apps: https://support.google.com/work/android/answer/16694822?hl=en
20. Test DPC blocked, 19 September 2026: https://github.com/googlesamples/android-testdpc/issues/283 (a later reply says the newest build works)
21. Headwind, custom builds restriction: https://h-mdm.com/open-source/
22. Same file as 18, conditions for setting a device or profile owner
23. Device owner test set-up, 22 September 2026: https://source.android.com/docs/devices/admin/testing-setup
24. TimeLimit help: https://timelimit.io/en
25. Play Protect developer guidance, 14 December 2026: https://developers.google.com/android/play-protect/warning-dev-guidance
26. Android 15 restricted settings, 12 September 2024: https://www.androidauthority.com/android-15-restricted-settings-sideloading-3481098/
27. Android source, restriction check and the USB installer's default: https://android.googlesource.com/platform/packages/modules/Permission/+/refs/heads/main/service/java/com/android/ecm/EnhancedConfirmationService.java and https://github.com/aosp-mirror/platform_frameworks_base/blob/master/services/core/java/com/android/server/pm/PackageManagerShellCommand.java. One developer saw the same on an Android 16 emulator: https://github.com/charlesnchr/bento/pull/46
28. Allow restricted settings: https://support.google.com/android/answer/12623953?hl=en
29. January 2027 rollout, 19 and 23 November 2026: https://www.androidauthority.com/android-sideloading-rules-developer-verification-global-3737188/ and https://www.heise.de/en/news/Starting-January-2027-Google-expands-Android-developer-verification-worldwide-11534186.html. Google's own page says only "2027": https://developer.android.com/developer-verification
30. Limited distribution accounts, 1 December 2026: https://developer.android.com/developer-verification/guides/limited-distribution
31. Verification FAQ, USB installs: https://developer.android.com/developer-verification/guides/faq
32. PackageInstaller, setRequireUserAction: https://developer.android.com/reference/android/content/pm/PackageInstaller.SessionParams
33. Ways to keep installing, 1 October 2026: https://www.androidauthority.com/how-to-bypass-android-developer-verification-sideloading-rules-3718002/
34. Verification and company apps: https://support.google.com/work/android/answer/17266330?hl=en
35. Forum question, 20 and 25 November 2026: https://www.androidenterprise.community/android-enterprise-general-discussions-3/clarification-on-android-developer-verification-exemption-for-adb-provisioned-device-owner-devices-and-self-updates-via-packageinstaller-3221
36. Advanced Protection updates: https://blog.google/security/android-advanced-protection-updates/
37. Google Play on accessibility: https://support.google.com/googleplay/android-developer/answer/10964491?hl=en
38. Ofcom, children's media lives, 2026: https://www.ofcom.org.uk/online-safety/protecting-children/younger-phone-owners-the-rise-of-ai-and-consumption-over-creation-our-latest-look-at-uk-childrens-media-lives
39. Android roles, SUPERVISION: https://source.android.com/docs/core/permissions/android-roles
40. Chrome source, extension build switches: https://github.com/chromium/chromium/blob/main/extensions/buildflags/buildflags.gni
41. Chrome forced extension policy: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
42. TimeLimit on F-Droid: https://f-droid.org/en/packages/io.timelimit.android.aosp.direct/
43. Third-party parent page for TimeLimit: https://github.com/mpashka/timelimit-parent
44. Truple: https://truple.io/
