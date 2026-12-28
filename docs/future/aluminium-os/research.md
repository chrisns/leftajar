# ChromeOS and Android merging: what it means for Leftajar

Read on 22 December 2026. Research only: nothing here was run on a Googlebook.

**PROVEN** = seen in our own frozen code. **DOCUMENTED** = stated by a vendor page, or read in Chromium source (the `main` branch, which is newer than what any shipped laptop runs). **REPORTED** = press or a named blogger only. **GUESS** = my reasoning. "No date" means the page shows none, so treat it as read on 22 December 2026.

## Short answer

1. The merger has happened. "Aluminium" was the codename. It shipped as **Googlebook OS** on new laptops in October 2026.
2. **Existing Chromebooks stay on ChromeOS.** Google promises updates to mid-2034. Some newer models will be offered a move. No model list, date or method is published.
3. **Extensions survive.** Googlebook OS runs the same kind of extension, and the forced-install policy is supported for a managed account. Most of what Leftajar uses looks present. It is not tested.
4. **Whole-laptop management does not exist there yet.** Google says it starts in the second half of 2027.
5. **Do nothing now.** Stay on Chromebooks. Do not buy a Googlebook for a child, do not accept a move on a child's laptop without a trial, and do not write a port.

The one thing to find out this week: each laptop's model and its last update date.

## Dates

| Date | What | Status |
|---|---|---|
| 12 Jun 2024 | Google says ChromeOS will be built on large parts of Android | DOCUMENTED [1] |
| Jul 2025 | Google's head of Android says the two will become one platform | REPORTED [2] |
| 3 Feb 2026 | Court papers reported: trusted testers in 2026, full release in 2028 including schools and business, ChromeOS phased out in 2034, most existing Chromebooks unable to run the new system | REPORTED [3] |
| 25 Feb 2026 | Chrome 146, the first version whose policy files list forced extensions on Android | DOCUMENTED [4][5] |
| 12 and 13 May 2026 | Googlebook announced. Google says new Chromebooks are still coming and existing promises stand | REPORTED [6] |
| 23 Sep 2026 | Google's administrator page updated: mid-2034, and management from the second half of 2027 | DOCUMENTED [7] |
| 4 and 5 Oct 2026 | On sale in the US, then the UK | REPORTED [8] |
| 17 Dec 2026 | Apps Lab preview: Linux desktop programs on Googlebook | REPORTED [9] |
| Second half of 2027 | First wave of real device management, then in stages | DOCUMENTED plan [7] |
| Mid-2034 | End of the update promise for ChromeOS | DOCUMENTED [7] |

The 2028 date was wrong for home buyers. It may still be about right for full management, because Google calls that a plan over several years. Do not treat "second half of 2027" as a finish line.

## Existing Chromebooks

- They keep getting updates for their supported life, and existing management licences keep working. DOCUMENTED [7]
- Many newer models will be able to move. One part of Google's page says newer *commercial* models, another says its newest devices. Whether a home-bought laptop counts is unclear. DOCUMENTED, and vague [7]
- Not stated anywhere I found: which models, when, whether it wipes the laptop, whether it can be undone, whether it stays optional, or what happens to ChromeOS Flex. Any list of eligible models online is guesswork.
- **Unresolved conflict.** Google's page says updates run to mid-2034 [7]. Its own model table still lists dates up to June 2036 [10]. Google says it will help qualifying laptops with dates past 2034 to move. Some press reads this as a cut promise, others as no change. It only matters if a laptop's own date is after mid-2034.
- **The nearer cliff is each laptop's own date.** Press counts about 60 models losing updates in 2027 (REPORTED [11]). After its date a laptop's policies may stop working as intended (DOCUMENTED [10]).
- **Trap for older laptops.** Some models from before 2021 must opt in to their last years of updates. Opting in permanently removes Android apps and their data. DOCUMENTED [12]. If a child plays Android games, this is a real choice for a parent. Google's table marks those models with an asterisk.

## Extensions on Googlebook OS

Google has a page for extension authors [13] (no date). It says the platform is the same with some gaps. Pages saying Chrome for Android has no extensions are about phones, not these laptops.

What Leftajar asks for today (PROVEN, from the frozen 0.1 manifest and the 0.2 trial manifest) against what I could find:

| Leftajar needs | On Googlebook OS | Status |
|---|---|---|
| Pictures of each window (`captureVisibleTab`) | I saw no block for Android in the shared code path | DOCUMENTED in source [14]; that it works is a GUESS |
| Screen sizes (`system.display`) | An Android version exists in source | DOCUMENTED in source [15] |
| Blocking rules (`declarativeNetRequest`) | The permission file does not limit it to other systems | DOCUMENTED in source [16]; that it works is a GUESS |
| Alarms, storage, tabs, scripting, page navigation | Google's page lists no gap | GUESS |
| **Is the child there?** (`idle`) | **Behaves differently, see below** | DOCUMENTED in source [17] |
| Split view | Source notes that split tabs are not supported there yet | DOCUMENTED in source [14] |

Google's page lists as missing: `system.storage`, printing, file system providers, and working links to local programs. Leftajar asks for none of them (PROVEN).

A Googlebook claims to be ChromeOS in its browser name string, but the extension call `getPlatformInfo` says `android`. DOCUMENTED [13]. Never identify the laptop from the name string.

### The one real fault a port would meet

On ChromeOS, "idle" means nobody has touched the laptop for a while. In Chromium's Android code the idle clock starts only when the **screen turns off**. With the screen on, it reports no idle time at all. DOCUMENTED in source [17].

Leftajar asks this in `minute.ts` line 28 and `update.ts` line 40 (0.1), and in `enforce/src/look.ts` line 25 and `enforce/src/worker.ts` line 198 (0.2). So on a Googlebook, when a child walks away from a lit screen, it would probably:

- go on taking a picture each minute until the screen sleeps;
- go on **counting their free time** in 0.2, which is unfair to them;
- hold back a waiting update until the longest wait runs out or the screen sleeps.

The size of the error is about the screen timeout. A port would need its own sign of life, such as recent input seen by the page script. That misses use of Android apps, so it needs care. GUESS until measured.

## Policies and accounts on Googlebook OS

- Signing in to Chrome with a managed account applies the organisation's browser policies. Forced and blocked extension lists are supported. DOCUMENTED [18][19][20] (no dates)
- Chromium's policy files list these for Android: `ExtensionSettings` and `ExtensionInstallForcelist` from 146, `IncognitoModeAvailability` from 30, `URLBlocklist` from 86, `DeveloperToolsAvailability` from 154. Stopping deletion of history is listed only as future for Android. DOCUMENTED [5]
- **Our self-hosted file.** Chrome on Windows and Mac refuses forced extensions from outside the Web Store unless the computer or browser itself is managed. In source that check is compiled for Windows and Mac only, not Android. DOCUMENTED in source [21]. So a self-hosted Leftajar could well install. But Google's Googlebook help names only the two older lists, not `ExtensionSettings` or self-hosting, and we rely on `ExtensionSettings` with `override_update_url`. GUESS until tried.
- **Which editions.** Sign-in is on by default for editions without Google's advanced device features, and off for others. Cloud Identity Premium is named as off. Cloud Identity Free is not named. It probably falls in "other editions", so on. GUESS from [18]
- Google tells the user that some apps, extensions and settings from the account will not be available on the laptop. It does not say which. DOCUMENTED [18]
- **Android apps.** The Play Store is allowed by default for managed work accounts, and there is no managed Play Store to choose approved apps. The switch is the Google Play service setting. DOCUMENTED [18]. So the advice in our INSTALL.md that Android apps are off unless turned on is for ChromeOS, and must not be carried over.
- Android's separate work area is not supported. One blogger got it running in a modified copy on 23 October 2026, so the parts exist. REPORTED [22]
- Chrome there had no multiple profiles at launch. Google staff said they are coming, with no date. REPORTED [23]

### Correction to our own notes

`docs/research/platform-enrolment.md` line 81 says option 2 (managed account, not enrolled) works on a Googlebook. That is too strong. Suggested wording: "Google documents forced extensions for a managed account on a Googlebook. Cloud Identity Free, a self-hosted file and Leftajar itself are untested there."

### Ways round it

- The first user is the administrator and can add and remove users. Make that a parent. Guest use is **on** by default and an administrator can turn it off. DOCUMENTED [24]
- Recovery by a key press at start-up erases the laptop. The page does not say who is allowed to do it. DOCUMENTED [25]
- Apps Lab can install a second, Linux copy of Chrome, which our policy might not reach. It is reported as refusing to run when a managed or supervised account is on the laptop. REPORTED, preview only [9]. The older Terminal app is a separate question I could not answer.

This is about as strong as a Chromebook that is not enrolled, with less known about it. GUESS

## Family Link and the built-in controls

- Family Link works on Googlebook. DOCUMENTED [26]
- There are also **built-in controls that need no Family Link**: a parent PIN, a daily limit, downtime, app limits, and web filters. DOCUMENTED [27]
- Two catches. They cannot be turned on when a laptop has several profiles such as a work profile, and the explicit-site filter sends visited addresses to Google. DOCUMENTED [27]. Whether they work beside a managed account is not stated.
- If a family ever has a Googlebook, these could limit Android apps, which our extension cannot see. That is worth one test, and is much less work than building it.

## What is possible for a family

| Choice | Cost | View |
|---|---|---|
| Stay on current Chromebooks | £0 | **Do this** |
| Replace a dead laptop with a new Chromebook | Not researched here | Best next step when one is needed. Check its update date first |
| Buy a Googlebook for a child | From £999 list price, DOCUMENTED [28] | No. Dear, new, and weaker control than an enrolled Chromebook |
| Move an existing Chromebook across | Not known | Wait. Trial on a parent's or spare laptop first |
| Enrol a Googlebook | Licence price not published [7] | Not possible yet |

Do not assume a ChromeOS licence would carry over to a moved laptop. Google says a new licence structure will apply. DOCUMENTED [7]

## What to do

**Now, minutes only**

1. On each laptop: Settings, About ChromeOS, Additional details. Write down the model and update date. This decides everything else.
2. If a laptop offers longer updates or a move to Googlebook OS, stop and read this page first. The longer-updates choice cannot be undone.

**Cheap insurance, when that code is next open (not a story of its own)**

3. Send `os` from `chrome.runtime.getPlatformInfo()` in the regular report. The call is already made in `send.ts` line 59 as a way to stay awake, and its answer is thrown away (PROVEN). If the answer is ever not `cros`, the parent page should say: "This laptop has changed system. Pictures and time may be wrong." That catches a surprise move.
4. Keep the server, rules and stored data free of ChromeOS ideas. No new layer is needed for this.

**Look again** when any of these happens: Google publishes the model list; management opens; a laptop has under 12 months of updates left; or a laptop dies. Otherwise check once in July 2027.

## Test list for later, on a real Googlebook

Only if one is already in a home. Use a trial account, not a child's. Change no code in the first pass. Stop at the first failure of 1 to 3.

1. **Sign in** with a Cloud Identity Free account. Pass: accepted, with no message that device management is unsupported.
2. **Policy.** Open `chrome://policy`, reload. Pass: `ExtensionSettings`, incognito and developer tools all show OK with our values, and the Leftajar section holds `serverUrl`.
3. **Self-hosted install.** Pass: Leftajar appears by itself, cannot be removed, and moves from one version to the next by itself.
4. **Pictures.** Two Chrome windows side by side for 30 minutes. Pass: at least 29 minutes pictured, both windows, each within 20 pixels of its true place.
5. **Idle.** Set the screen to stay on for 10 minutes. Touch nothing, no sound. Log `chrome.idle.queryState(120)` every 30 seconds. ChromeOS should say idle after 2 minutes. If this says active until the screen goes off, the source reading above is right.
6. **Android app in front** for 5 minutes. Pass: minutes are labelled as another app, never as nothing happening.
7. **Sleep.** Close the lid for 10 minutes, open it. Pass: pictures restart within 2 minutes and the gap shows.
8. **Memory.** Open 20 tabs and a game for 30 minutes. Pass: no silent gap. Android may stop Chrome in the background more readily (GUESS).
9. **Ways round.** Try guest, adding a user, Terminal, Apps Lab and a second browser from the Play Store. Write down which ones escape pictures.
10. **Built-in daily limit** beside the managed account. Pass: it can be turned on and locks the laptop.

## Dead ends

- Lists of Chromebooks that will move: none is official.
- Trying the system on an old laptop: I found no official general download. A blogger ran a recovery file for a shop model in a virtual machine with its boot protection off [22]. That would prove little about a normal laptop.
- Using an outside company's device manager now: accounts that need one are blocked from signing in. DOCUMENTED [18]
- Picturing Android apps from the extension: nothing I found allows it. A separate Android program would be a new project. Not worth starting for this.
- Two Chromium tracker entries about extensions on this platform showed only a sign-in page, so I have not used them.

## What I could not settle

- Whether home-bought Chromebooks qualify for a move, and whether a move wipes them.
- Whether Leftajar installs and pictures correctly on the version of Chrome shipped today.
- Whether mid-2034 or a later model date wins.
- What a supervised child can do in Terminal.

## Links

Chromium files were read on the `main` branch on 22 December 2026.

1. Google, 12 June 2024: https://blog.google/chromium/building-faster-smarter-chromebook/
2. SiliconANGLE, 14 July 2025 (search summary only, not opened): https://siliconangle.com/2025/07/14/google-reveals-plans-combine-chromeos-android/
3. 9to5Google, 3 February 2026: https://9to5google.com/2026/02/03/chromeos-phased-out-court-docs-android-desktop-pcs/
4. Chrome release dates, updated 25 November 2026: https://support.google.com/chrome/a/answer/10314655?hl=en
5. Chromium policy files: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionSettings.yaml , with `ExtensionInstallForcelist.yaml` beside it and the others in `../Miscellaneous/`
6. Android Authority, 12 May 2026, updated 13 May: https://www.androidauthority.com/google-chromebooks-future-3664970/
7. Google, updated 23 September 2026: https://support.google.com/chrome/a/answer/16634428?hl=en
8. Jason Bayton's tracker, built 22 December 2026: https://bayton.org/googlebook-work-profiles/
9. Android Authority, 17 December 2026: https://www.androidauthority.com/googlebooks-apps-lab-linux-3747898/ . Linux Chrome through Apps Lab, 19 December 2026, weak source: https://digitalcontentzoneofficial.com/googlebooks-apps-lab-linux-apps-desktop-chrome/
10. Google update policy and model table, no date: https://support.google.com/chrome/a/answer/6220366?hl=en
11. Blaze Trends, date not checked (search summary only, not opened): https://blazetrends.com/around-60-chromebooks-stop-getting-chromeos-updates-in-2027/
12. Google, extended updates, no date: https://support.google.com/chromebook/answer/14514725?hl=en
13. Google, adapting extensions for Googlebook OS, no date: https://developer.chrome.com/docs/extensions/how-to/googlebook
14. https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/extensions/api/tabs/tabs_api.cc and https://chromium.googlesource.com/chromium/src/+/main/extensions/browser/api/web_contents_capture_client.cc
15. https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/extensions/system_display/display_info_provider_android.cc
16. https://chromium.googlesource.com/chromium/src/+/main/extensions/common/api/_permission_features.json
17. https://chromium.googlesource.com/chromium/src/+/main/ui/android/java/src/org/chromium/ui/base/IdleDetector.java and https://chromium.googlesource.com/chromium/src/+/main/ui/base/idle/idle_android.cc
18. Google, managed accounts on personal Googlebooks, no date: https://support.google.com/chrome/a/answer/18359124?hl=en
19. Google, Chrome policies on personal Googlebooks, no date: https://support.google.com/chrome/a/answer/18359708?hl=en
20. Google, forced install, no date: https://support.google.com/chrome/a/answer/6306504?hl=en
21. Function `IsLowTrustEnforcementActive`: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/extensions/extension_management.cc
22. Jason Bayton, 23 October 2026: https://bayton.org/blog/2026/10/enrolling-a-googlebook-work-profile/
23. Chrome Unboxed, 15 October 2026: https://chromeunboxed.com/one-of-the-biggest-missing-features-in-googlebooks-chrome-browser-is-getting-fixed/
24. Google, administrators and guests, no date: https://support.google.com/googlebook/answer/16970728?hl=en
25. Google, recovery, no date: https://support.google.com/googlebook/answer/17452429?hl=en
26. Google, Family Link on Googlebook, no date: https://support.google.com/googlebook/answer/17122012
27. Google, built-in parental controls, no date: https://support.google.com/googlebook/answer/17122022?hl=en
28. Google UK product page, no date: https://googlebook.google/intl/en_uk/
