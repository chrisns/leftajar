# Challenge: a child's Android phone

22 December 2026. Challenges `research.md` in this folder. No phone, account or console was touched.

**PROVEN** = I read it in Android's source. Nobody ran it. **DOCUMENTED** = the maker says so on a page I opened. **REPORTED** = press, forum or search extract. **GUESS** = needs a test. Android source quoted here is the `android-17.0.0_r1` tag unless I say otherwise. Links are at the end.

## Verdict

**The advice stands: build nothing until a child has a phone, and keep Family Link there.** Nothing I found argues for starting sooner.

**Four things need correcting before anyone builds from the report:**

1. "We cannot prevent the child switching it off" is wrong. There are ways without full control. I still advise against using them.
2. The self-update plan has a cost it does not mention: "apps from unknown sources" must probably stay on for that phone, all the time.
3. The Android source it calls "main" stopped changing in March 2025. It is older than Android 16. Its "PROVEN" marks said nothing about Android 17. I rechecked the important ones.
4. One of its own tests cannot pass alongside its own privacy rule.

It also missed that a free managed Google account can probably block sites in Chrome on a phone.

## 1. What I tried to break

| Claim in the report | Result | Mark |
|---|---|---|
| A picture-only app beside Family Link looks possible | **Holds, and is stronger than it said.** See 2.1 | DOCUMENTED in part |
| Bark shows the way in | **Weaker.** Bark is installed through the browser with unknown sources on, and its page says to turn Developer Options *off* [1]. That is not the USB route the report recommends. It supports accessibility beside Family Link, not USB beside Family Link | DOCUMENTED |
| The child can stop the pictures and we cannot prevent it | **Wrong.** See 2.2 | Mixed |
| Android leaves protected windows out | Holds in Android's own test (March 2025 copy, not rechecked on 17). Truple says protected apps are by far the most common cause of black pictures [3] | PROVEN, DOCUMENTED |
| A minimum gap between pictures exists, length not confirmed | **Now settled: 333 milliseconds.** Irrelevant at one a minute | PROVEN |
| An app installed by USB is not greyed out, "PROVEN in source" | **Only on some phones.** See 2.4 | PROVEN, conditional |
| A device owner cannot switch accessibility on | Holds in Android 17: the short list of settings it may change is the same | PROVEN |
| USB installs skip developer verification | Holds. The Android 17 code skips the check for USB. But a switch in the same code would end the skip, so Google can reverse it | PROVEN |
| Google's rules tighten from January 2027 | Holds, but softer than the headline sounds. It starts with seven app shops, then other sources over several months [5][6]. Google's own page still says only "2027" [7]. **No UK date found.** Some press give 1 March 2027. I could not trace that to a Google page, so do not plan around it | REPORTED |
| Free hobby account, 50 phones, no identity document | Holds [8]. Missed: **each phone must be authorised first**, using a code made on that phone. Taking a phone off the list stops installs and updates there [9] | DOCUMENTED |
| Advanced Protection removes our kind of app | Holds. A code comment says a company-style control policy takes precedence, so option D might escape it. B would not | PROVEN |
| Phone-free school day, "official text not opened" | **Opened.** Guidance for England became statutory on 29 June 2026, to be followed from 1 September [10] | DOCUMENTED |
| TimeLimit is a fallback for limits | Holds. Its makers say using it with Family Link can be useful, and that only the full-control permission clashes [11]. **So the roadmap line "you cannot have our own controls alongside it" is too strong for limits as well as pictures.** Weaker limits can sit alongside | DOCUMENTED |

## 2. The findings that matter

### 2.1 A paid product already seems to work this way

The report could not say how Truple takes pictures. Its help page says that on Android 11 and later it **no longer uses the screen-recording permission** (23 March 2026) [2]. A search extract of its shop listing says accessibility is used to see which apps and sites are open. Accessibility pictures are the obvious remaining method. GUESS, but a good one.

This is useful in two ways:

- The method probably survives real use on many makes of phone.
- **Its known faults are our likely faults.** A company that uses Truple's app says Android can withdraw the permission *while Settings still shows it as on*, and that pressing the accessibility shortcut withdraws it too [4] (23 March 2026). Truple says phone makers' battery savers stop background apps [12] (11 November 2026).

**So do not trust "permission is on".** The only honest sign of life is a picture that arrived. The report's "switched off" test checks only the simple case.

I found no page saying Truple works beside Family Link. That is still the first thing to test.

### 2.2 The child switching it off can be resisted, and probably should not be

Three ways the report missed. None needs a wipe or full control:

| Way | Evidence | Catch |
|---|---|---|
| Grant the app one extra permission over USB, once. It could then turn its own accessibility back on | The permission is marked as grantable from a computer, and the list of switched-on services is a setting it covers. PROVEN piece by piece. One TV app documents using it to switch accessibility on [13]. I found nobody showing it on Android 17 with Family Link | Force-stopping the app still beats it. That permission also reaches many other phone settings |
| The app watches for its own Settings page and covers it | Bark says current versions keep the child out of Accessibility without a parent's code [14] (12 June 2026). How it does so is not stated; this is my GUESS | It is a fight with the phone. A bug could lock someone out of settings they need, including real accessibility help |
| Old-style "device administrator" to slow removal | Truple's listing says it uses this to report removal attempts (REPORTED, search extract) | It mainly warns |

**My advice: use none of them at first.** "You can turn this off, and we will see that you did" suits a family better. But the parents should choose it knowingly, not because they were told nothing else exists.

### 2.3 Self-update means leaving a door open

The report says the app may update itself without a tap. True, but there is an earlier check in the code. Android first asks whether the app may install from unknown sources. **If that is blocked for the user, or not granted to our app, the silent route is refused.** PROVEN.

Bark's page shows Family Link has a switch with that name, per phone [1]. The two are very likely the same block. GUESS.

So silent updates probably mean leaving "apps from unknown sources" on in Family Link for good. A child could then allow another app, such as a browser, to install things too. That weakens the approval of new apps, which is one of the best reasons to keep Family Link.

**Better plan for one phone:** leave the switch off, and update by USB cable. A tiny picture app should rarely change. This also removes the need for the hobby account, for as long as Google leaves USB alone. The cost is a parent with a cable, and no quick fix if an update is bad.

### 2.4 "Not greyed out" depends on the phone

The rule in the code: if the phone maker lists *no* trusted installers, a USB-installed app is free. If the maker lists *any*, an app with no trusted installer behind it is treated as restricted. That would catch a USB install with no installer named, and an app that installed its own update. PROVEN. The public version of the list is empty. Real phones can ship a different one, and I could not see one.

What this means: check it on the actual model, **once after installing and again after an update**. A parent can clear it by hand, so it is a nuisance, not a blocker.

### 2.5 The tests contradict the privacy rule

- Section 3 says: if the browser address cannot be read, skip the picture.
- Section 9 says: during a game, a video **and a browser**, at least 171 of 180 minutes must be pictured.

A browser can hide its address while scrolling, and a web page inside another app may show none. GUESS, but likely on most phones. Skipping correctly would then fail the test, which tempts a builder to weaken the safety rule. **Count a correct skip as a pass.**

The rule is also not enough. A message preview from Childline or a friend can drop down over *any* app. And reading the address and taking the picture are two separate moments.

**Safer first version: picture only apps the parents have named, such as games and video. No browsers, messages, phone or contacts.** Skip when the notification shade or keyboard is open. That answers "what is this game like?" and leaves out most of the risk.

It cannot read a shared document for abuse. That is a job for the laptop, where homework already lives.

### 2.6 Missed: a free, no-code way to block sites on a phone

The Admin console has a setting that applies our Chrome user rules to **Chrome on Android** when someone signs in there with a managed account. It is off by default. Cloud Identity is on the page's list for user rules, but the page does not say outright that the free edition covers phones [15]. DOCUMENTED, with that gap.

Both the site block list and the "no private browsing" rule list Android. The report cites these rules but links them only to full control.

- Works with option C, where the homework account might be on the phone. Not with A or B, because Family Link allows only a *school* account as an extra.
- Stops when the child signs out, or uses another browser. It is a fence for a willing child, not a lock.
- Expected to cost £0 and no code, so **test it before writing any phone app** if option C is ever chosen. Turning it on is a Google Admin change and needs the parent's yes.

### 2.7 Option C needs a warning

Google's page on phone-only parental controls also says that for children under the age of consent, **parents are required to manage their Google Accounts** [16]. So C does not look like a way to run a child's *ordinary* account without Family Link. It means either no Google account on the phone, or a managed one. The page does not say whether a managed one works. Put this in the table, or someone will try to unsupervise a child's existing account to get C.

### 2.8 The app must also declare itself

The report asks for a permanent notice, which is right. Google's definition of stalkerware also expects parental monitoring apps to carry a **monitoring flag** [17], with the value `child_monitoring` [18]. The flag page is written for the Play shop, but the definition is on Play Protect's own page. One line costs nothing and may avoid a warning or removal. GUESS that it helps an app installed by USB.

## 3. What does not matter yet

- **Most of section 5 (full control).** Text message records, network logs and stopping factory reset answer needs nobody has stated. Keep "last resort" and drop the detail.
- **"Would the same app picture Android games on a Chromebook?"** The report leaves this open. A sibling report has looked: `docs/future/android-apps-on-chromeos/research.md`. It found old evidence that such an app sees only Android there, and it counts Googlebooks as a reason not to write one. Send readers there.
- **The Play Store route, Headwind, replacing Android.** Correctly dismissed.

## 4. Changes to make to `research.md`

1. **Section 1, point 4.** Replace with: "The child can switch the picture app off in Settings. There are ways to resist that without full control (see challenge.md, 2.2). We advise against them. We show the gap instead."
2. **Section 2 table, row "Child can stop the pictures", columns B and C.** Replace "Yes, and it shows" with "Yes, by our choice, and it shows".
3. **Section 2, option C.** Add: "Only with no Google account on the phone, or a managed one. Google requires a parent to manage an under-age child's ordinary account."
4. **Section 2, "Why B is believable".** Add: "Truple says it stopped using screen recording on Android 11 and later. Bark installs through the browser, so it does not prove the USB route."
5. **Section 3.** Replace "I did not confirm its length, though a sub-second gap is the commonly known figure." with "It is 333 milliseconds." Replace the "Leaving things out" rule with the named-apps rule in 2.5.
6. **Section 6, Restricted settings row.** Replace "PROVEN in source" with "PROVEN only where the phone maker lists no trusted installers. Check after install and after each update."
7. **Section 6, "Updating itself".** Add: "This probably needs unknown sources left on in Family Link. For one phone, update by USB instead."
8. **Section 9, step 2.** Replace "Register the app with a free hobby account, prove one self-update" with "Prove one update by USB cable. Open a hobby account only if the cable proves a real nuisance."
9. **Section 9 tests.** Make the changes in section 5 below.
10. **Section 10, sources 7, 10, 18, 22 and 27.** Point the Android framework links at the `android-17.0.0_r1` tag, or the tag of the phone in hand. The "master" and "main" copies stopped on 26 March 2025.
11. **Its suggested roadmap wording.** Replace "Our own *limits* alongside it" with "Our own *strong* limits alongside it (pictures and weaker limits probably can)".

## 5. What to measure later, and how

Only once a phone is coming. Spare phone, invented data, never a child's account. In this order. Test 1 applies only to option C.

| # | Test | How | Pass |
|---|---|---|---|
| 1 | No-code first | Managed test account, turn on the Chrome on Android setting, block one site, sign in to Chrome on the phone | Blocked site will not open, private tab unavailable, billing £0. Record what happens on sign-out |
| 2 | USB beside Family Link | In Family Link allow Developer Options, install by cable, switch accessibility on, turn Developer Options and unknown sources off, restart | A picture arrives with no taps |
| 3 | Update by cable | Turn Developer Options back on, install a second version over the first by USB, touch nothing else | Pictures resume. Accessibility is neither off nor greyed out |
| 4 | Silent loss | Separately: press the accessibility shortcut, force-stop the app, turn on battery saver, leave overnight | Parent page shows "no pictures since" within five minutes of the phone being online and in use, **even if Settings still says on** |
| 5 | Named apps only | List one game. Use the game, a browser, messages and a call to a spare phone for ten minutes each. Send an invented help-line message so its preview drops over the game | Pictures from the game only. Zero showing the preview. **Any failure stops the project** |
| 6 | Completeness | Three hours of named apps | Every minute is a picture or a stated reason. At least 95% pictures of the minutes not correctly skipped |
| 7 | Is self-update worth it? | Only if wanted. Turn unknown sources off in Family Link, attempt a self-update | I expect it to ask or be refused. If it works silently, 2.3 is wrong and the hobby account becomes attractive |

## 6. Not settled

- USB install, accessibility and Family Link together on Android 17. I found nobody showing all three.
- Whether Family Link's "unknown sources" switch is the same block I read in the code.
- Which phones ship a list of trusted installers.
- Whether a managed account works on a phone using the PIN controls.
- When the new install rules reach the UK.

I could not read Truple's shop page, Qustodio's help site or the November Hansard debate. A search extract of that debate says the government will tighten the guidance on unsecured phones in bags. Not checked.

## Sources (all opened 22 December 2026)

Android 17 source, at https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-17.0.0_r1/ unless stated:

- 333 ms: `core/java/android/accessibilityservice/AccessibilityService.java`, line 788
- Self-update needs unknown sources: `services/core/java/com/android/server/pm/PackageInstallerSession.java`, about lines 1240 to 1250, and `ComputerEngine.java` in the same folder, line 3980
- USB skips verification, and the switch that could end it: `PackageInstallerSession.java`, `shouldUseVerificationService`, about line 3132
- USB-grantable permission: `core/res/AndroidManifest.xml`, line 5768 (WRITE_SECURE_SETTINGS, marked "development")
- Accessibility list is watched, and force-stop removes an app from it: `services/accessibility/java/com/android/server/accessibility/AccessibilityManagerService.java`, about line 6430, and line 1158. Advanced Protection rule: `getPermittedServicesStrictApm`, same file
- Device owner settings list: `services/devicepolicy/java/com/android/server/devicepolicy/DevicePolicyManagerService.java`, line 719
- Restricted settings: `data/etc/enhanced-confirmation.xml`, and `isPackageEcmGuarded` in https://android.googlesource.com/platform/packages/modules/Permission/+/refs/tags/android-17.0.0_r1/service/java/com/android/ecm/EnhancedConfirmationService.java
- "main" last changed 26 March 2025: https://android.googlesource.com/platform/frameworks/base/+log/refs/heads/main

Pages:

1. Bark with Family Link, 11 June 2026: https://support.bark.us/hc/en-us/articles/360050416571-Installing-or-Updating-Bark-for-Kids-on-Androids-Supervised-with-Family-Link . Updates "through the browser", 12 June 2026: https://support.bark.us/en/articles/13461180-update-the-bark-kids-app-on-android
2. Truple, screencast permission, 23 March 2026: https://support.truple.io/articles/android/screenshot-accountability-streaming
3. Truple, black pictures, 23 March 2026: https://support.truple.io/articles/android/completely-black-screenshots
4. ScreenKin, accessibility problems, 23 March 2026: https://support.screenkin.com/articles/android/accessibility-permission-issues
5. Android Authority, 19 November 2026: https://www.androidauthority.com/android-sideloading-rules-developer-verification-global-3737188/
6. heise, 23 November 2026: https://www.heise.de/en/news/Starting-January-2027-Google-expands-Android-developer-verification-worldwide-11534186.html
7. Google timeline, no page date seen: https://developer.android.com/developer-verification
8. Limited distribution guide: https://developer.android.com/developer-verification/guides/limited-distribution
9. Limited distribution help, no page date: https://support.google.com/android-developer-console/answer/17131204?hl=en
10. Department for Education, updated 29 June 2026: https://www.gov.uk/government/publications/mobile-phones-in-schools
11. TimeLimit, "Parallel operation with Family Link", no page date: https://timelimit.io/en
12. Truple battery page, 11 November 2026: https://support.truple.io/articles/android/android-battery-optimization-issues
13. tvQuickActions, no page date: https://tvdevinfo.com/tvquickactions/troubleshooting/
14. Bark accessibility, 12 June 2026: https://support.bark.us/en/articles/13461419-enable-accessibility-for-bark-on-android
15. Google Admin, Chrome user settings, no page date: https://support.google.com/chrome/a/answer/2657289?hl=en . Android support in the rules: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Miscellaneous/IncognitoModeAvailability.yaml and `URLBlocklist.yaml` in the same folder
16. Android phone-only parental controls, no page date: https://support.google.com/android/answer/16766047?hl=en
17. Play Protect, harmful app types, no page date: https://developers.google.com/android/play-protect/phacategories
18. Monitoring flag, no page date: https://support.google.com/googleplay/android-developer/answer/12955211?hl=en
