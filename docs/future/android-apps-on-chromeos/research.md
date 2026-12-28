# Android apps on a Chromebook under a free managed account

Research, 22 December 2026. Nothing was run on a Chromebook. Google's help pages carry no date, so "read" means read on 22 December 2026. Chromium links are fixed to that day's code (version 162, ahead of what laptops run).

Marks: **PROVEN** = seen working by us. **DOCUMENTED** = the maker's page or source code says so. **GUESS** = my reasoning, needs a test. Nothing here is PROVEN.

Not repeated here: Android is off by default, an extension cannot see into it, and Family Link's own timer only runs for Family Link children (docs/research/platform-apis.md, platform-apis-verify.md).

## The answer

| Want | Under a free managed account | Mark |
|---|---|---|
| **Allow** chosen apps, block the rest | Very likely yes, £0, no wipe | DOCUMENTED, not tried on Cloud Identity Free |
| **Time** all Android use as one lump | Yes, roughly, with what 0.1 already records | DOCUMENTED in parts, GUESS overall |
| **Time** each app, or stop it at a limit | Not with Google's tools. A small Android app of our own might | GUESS, with good outside evidence |
| **See** a picture of an Android app | Not with window pictures. Screen sharing should, with a click each session | GUESS |

**Advice**

1. Leave Android off for 0.1 and the trial. A child on Family Link can keep games there.
2. Before anyone moves across for good, write down each Android game by name. For each one, look for a version that runs in a Chrome tab. That is the only route that gives pictures, time and blocking together.
3. If one or two games have no such version, allow only those by name. Show the time as "Outside Chrome". Say plainly that Leftajar cannot stop them.
4. Do not build our own Android app unless step 3 causes a real, named, weekly problem.
5. **Never use the Android on/off switch as a timer or a punishment. It wipes the games' saved data.** See below.

## What is true today

### Allowing apps

- A managed account can use Android apps on a laptop nobody has enrolled, if Android is turned on for that account. The code allows it, and the separate "unaffiliated devices" setting starts as allowed. DOCUMENTED: [ArcEnabled](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/ArcEnabled.yaml), [UnaffiliatedDeviceArcAllowed](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/UnaffiliatedDeviceArcAllowed.yaml), [the check itself](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/arc_util.cc#L252).
- Google's own guide says that without the paid ChromeOS upgrade "you can manage Android apps for users only". That is all we need. DOCUMENTED: [Deploy Android apps](https://support.google.com/chrome/a/answer/7131624?hl=en) (read).
- The set-up has two extra steps: a super administrator accepts the Google Play terms, and the "Android Enterprise" subscription is added under Billing. The guide does not give a price. I expect £0. **Stop if the page asks for a card.** DOCUMENTED for the steps (same page), GUESS for the price.
- Choose "Block all apps, admin manages allowlist". The child then sees only the apps we name. With a list like this, they also cannot switch the Play Store to a second account. DOCUMENTED (same page).
- Google's age filter on Play (nothing above Teen, no buying) is described for **Education** accounts only. For us the list of names is the age filter. DOCUMENTED: [age-based access](https://support.google.com/a/answer/10651918?hl=en) (read).
- No source I found covers "Cloud Identity Free" and "Android on a Chromebook" together. This is the first thing to test.

### Turning it off destroys saves

- When Android is turned off by policy, ChromeOS removes the Android data. It does this at once if the child is signed in, and again at the next sign-in. DOCUMENTED: [while signed in](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/session/arc_play_store_enabled_preference_handler.cc#L197), [at sign-in](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/session/arc_play_store_enabled_preference_handler.cc#L102).
- Blocking one app also uninstalls it, and Google says its data goes too. DOCUMENTED: [ArcPolicy](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/ArcPolicy.yaml), [Deploy Android apps, "Remove apps"](https://support.google.com/chrome/a/answer/7131624?hl=en) (read).
- So a schedule that flips either setting at bedtime would lose any game not saved online. Games that save online would come back after a fresh download.
- The "unaffiliated devices" switch looks gentler: if it is off at sign-in, the code stops before the part that removes data. But changing it while the child is signed in reaches a check marked as "should never happen", which may crash the session. GUESS from reading: [start-up](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/session/arc_service_launcher.cc#L256), [the check](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/arc_util.cc#L435). Do not build on it.

### Timing

- Google's app usage report covers Android, but only for "affiliated" users, meaning an enrolled laptop. The code stops at sign-in for everyone else. Enrolling means a wipe and a licence. DOCUMENTED: [ReportAppUsage](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/UserAndDeviceReporting/ReportAppUsage.yaml), [the code](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/policy/reporting/metrics_reporting/metric_reporting_manager.cc#L297).
- "Android reporting" in the Admin console only lists forced installs, and only for managed laptops. DOCUMENTED: [Monitor installs](https://support.google.com/chrome/a/answer/7632230?hl=en) (read).
- The per-app limit policy exists and supports Android apps, but its text says it is "only used for child users". DOCUMENTED: [PerAppTimeLimits](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/ParentalSupervision/PerAppTimeLimits.yaml).
- An extension can tell that no Chrome window has the focus. DOCUMENTED: [chrome.windows](https://developer.chrome.com/docs/extensions/reference/api/windows) (read). It can also tell that somebody is using the laptop, because that measure is kept for the whole system, not just Chrome. DOCUMENTED: [idle code](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/ui/base/idle/idle_chromeos.cc). Together they mean "something outside Chrome is in use". They cannot say what.
- Version 0.1 already does this: `otherAppInFront` and the `other-app` gap in `contract/src/laptop.ts`, shown as "Outside Chrome". No new code is needed for the lump.
- That lump also holds Files, Settings and the calculator, so never call it "game time".

### Seeing

- Window pictures miss Android (docs/topics/screens-capture.md).
- Sharing the whole screen should include Android windows, because it copies the finished screen. It needs a click each session. GUESS: nobody here has tried it with Android.
- An Android app can also ask to record the whole ChromeOS desktop. ChromeOS shows a screen picker and a recording notice. That is no better than our own screen share. DOCUMENTED: [the interface](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chromeos/ash/experiences/arc/mojom/screen_capture.mojom), [the picker](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/screen_capture/arc_screen_capture_bridge.cc#L93). **Dead end.**

## Evidence against "it cannot be done"

Two companies sell parental controls that cover Android apps on Chromebooks. Both pair an extension with an Android app:

- **Bark** tells parents to open Play Store settings, "Manage Android preferences", then Accessibility, and turn Bark on. The page is dated 12 June 2026. DOCUMENTED: [Bark](https://support.bark.us/hc/en-us/articles/360050416591).
- **Qustodio** says its Android app on a Chromebook reports app use and can block apps. Its page refused my reader, so this comes from a search extract. Treat as weak. [Qustodio](https://help.qustodio.com/hc/en-us/articles/360016915997-How-to-install-Qustodio-for-Chromebook).

So the Android side of a Chromebook seems to let one app watch the others, if a person grants it by hand. But it sees only Android: a developer reported in February 2019 that their Accessibility app on a Pixelbook got events from Android apps and nothing else. [CommonsWare archive](https://community.commonsware.com/t/google-pixelbook-accessibility-events/260). One old report.

School tools point the other way. GoGuardian says it "cannot directly filter apps on the Play Store" and sends schools to the Admin console. DOCUMENTED: [GoGuardian](https://docs.goguardian.com/products/admin/filter-apps-and-extensions) (read).

## What a family could do

| Option | Allow | Time | Stop | Picture | Cost | Verdict |
|---|---|---|---|---|---|---|
| A. Android off | none | n/a | n/a | n/a | £0 | Right for the trial. A real loss afterwards |
| B. Play the browser version | by web address | yes | yes, from 0.2 | should work | £0, or a game subscription | **Best where it exists** |
| C. Allow named apps, count "Outside Chrome" | yes | one lump | no | no | £0 | **Fair for one or two gentle games** |
| D. C plus our own small Android app | yes | per app | perhaps | perhaps | £0 plus upkeep | Only for a proven need |
| E. Keep games on the Family Link account | yes | per app, by Google | yes | no | £0 | Works today, but it is two accounts |
| F. Enrol the laptop | yes | report only | whole laptop only | screen share only | licence and a wipe | No |

**B, browser versions**

- **Roblox** opened a browser beta at the start of December 2026, for Chrome on Windows, Mac and Android. ChromeOS is not on the list, so the Android app is still the Chromebook route. Voice and chat are missing from the beta, which may suit us. Trade press: Chrome Geek and 9to5Google, both 2 December 2026 (links left out). Look again in March 2027.
- **Streamed games** such as Cloudgame are ordinary Chrome tabs. Picturing one on a real Chromebook is still to be tested.
- **Any other game** has to be checked one by one.

**C, the honest limits**

- At the limit, Leftajar can close or cover Chrome pages but not an Android game. The child could go on playing. The parent page should say "Outside Chrome since 17:40", and a person decides.
- Never allow the YouTube app, another browser, or a chat app. They dodge the web rules. Android apps do not have to follow the web block list (docs/research/platform-apis.md).
- Do not turn on the policy that disables screenshots. ChromeOS passes it to Android as well. DOCUMENTED: [mapping](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/policy/arc_policy_bridge.cc#L382).

**D, our own Android app, if ever**

- What it would do: read Android's own usage record and send "app X, 14 minutes" to the home server. Nothing else at first.
- That record needs a special permission, normally granted by a person in settings. DOCUMENTED: [UsageStatsManager](https://developer.android.com/reference/android/app/usage/UsageStatsManager) (read). I found no page confirming that settings screen exists on ChromeOS. GUESS that it does.
- It can be delivered privately and free: private apps published from the console need no registration fee and are usually ready in about 10 minutes. DOCUMENTED: [private apps](https://support.google.com/googleplay/work/answer/9146439?hl=en) (read). Where Google is the management provider, this can be done from the Admin console: [methods](https://support.google.com/googleplay/work/answer/6145139?hl=en) (read).
- It can be forced on and given the server's address by policy, and from ChromeOS 160 started at sign-in. DOCUMENTED: [ArcPolicy](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/ArcPolicy.yaml), [AutoLaunchAndroidApps](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/components/policy/resources/templates/policy_definitions/Arc/AutoLaunchAndroidApps.yaml). I did not find the start-up setting in Google's Admin help, so it may not be on offer yet.
- An Android app with Accessibility rights can take pictures without a prompt, except of windows marked secure. DOCUMENTED for Android: [AccessibilityService](https://developer.android.com/reference/android/accessibilityservice/AccessibilityService) (read). On ChromeOS: GUESS. That right also lets an app read what is on screen in other Android apps, so the child must be told, and help apps must be left out.
- The child can probably withdraw the permission, or stop Android. The page must then say "Android not reporting", not "no Android use".
- It is a second app, second language and second update route. That is how a small project grows. Bark and Qustodio suggest it is possible, not that it is worth it.

**E, two accounts**

Family Link's per-app limits work on Chromebooks from version 83. DOCUMENTED: [Google](https://support.google.com/chromebook/answer/9891921?hl=en-GB) (read). This is the only free route supported by Google that I found for timing Android per app on a Chromebook. It breaks "one account per child", and Leftajar would not see that account. Android runs only for the first person signed in, so the two cannot be mixed in one session. DOCUMENTED: [code](https://github.com/chromium/chromium/blob/c4f41c102b880018caff3b9b9650aec2a26971b8/chrome/browser/ash/arc/arc_util.cc#L252). For a child already on Family Link, it is a sound place to stay until B or C is ready.

**Home router, as a helper.** Blocking a game's servers at the router could stop an online game at home. It works per laptop, not per child, fails away from home, and does nothing for offline games. GUESS. Not worth building.

## Costs

- A, B and C: £0 in Google fees, as far as I can tell. Check the Billing page.
- **Games already bought do not move.** Licences stay with the account that bought them. A managed Google account can have its own payment method and buy again. Independent expert: [Bayton](https://bayton.org/android/android-enterprise-faq/managed-play-paid-apps-no-longer-available/) (read).
- Work accounts cannot join a Google family group, so family sharing will not help. From a search extract of [Google's page](https://support.google.com/families/answer/6317858?hl=en).
- Progress tied to the old Google account may not follow. Test before promising a child their game will still be there. GUESS.

## Dates and traps

| When | What | Mark |
|---|---|---|
| Now | **Some Chromebooks released before 2021:** taking "extended updates" removes Android and the Play Store for good and erases their data. Refusing means no more updates. Read the notice before pressing yes | DOCUMENTED: [Google](https://support.google.com/chromebook/answer/14514725?hl=en) (read) |
| Now | **Googlebooks** (the Android-based successor): managed Google Play is not available there, but a work account can use the open Play Store. So our list of allowed apps would not apply | First part DOCUMENTED: [Google](https://support.google.com/chrome/a/answer/18359124?hl=en) (read). Last sentence GUESS |
| Second half of 2027 | Management for Googlebooks starts to arrive | DOCUMENTED: [Google](https://support.google.com/chrome/a/answer/16634428?hl=en) (read) |
| Mid-2034 | ChromeOS updates end | DOCUMENTED (same page) |

So: do not buy a child a Googlebook, and do not accept a move to Googlebook OS, until its app controls are known. Any Android app we wrote for ChromeOS would need rethinking there. That is one more reason not to write it now.

## Dead ends

- Family Link's app timer on a managed account.
- Google's Android usage report without enrolling.
- Turning Android off and on by timetable. It deletes saves.
- An Android app as a way to picture the whole desktop without a click.
- Expecting the extension to name the Android app in front. It gets "not Chrome" and no more.
- Android's management service for companies: already ruled out for our use in docs/topics/roadmap.md.

## Tests

Use a spare Chromebook that supports Android and a made-up managed account, never a child's. The ChromiumOS test machine and ChromeOS Flex are no use for this. Turning Android on is a Google Admin change and needs the parent's yes.

1. **Does it work free?** Turn on Android, list mode, one free offline game. Pass: only that game shows in Play, it installs, and Billing shows £0. Fail: stop, and choose A or B.
2. **The lump.** With 0.1 running, use the game for 10 minutes by the clock, then Files for 5, then leave the laptop alone for 10. Pass: 14 to 16 minutes "Outside Chrome", then "not in use" once the idle wait has passed.
3. **Side by side.** Put the game beside a homework page. Play for 5 minutes, then type for 5. Pass: at least 9 of the 10 minutes say the right thing was in front. Also try a game controller, which may look like nobody is there.
4. **Screen share.** Share the entire screen from a test page with the game open. Pass: the game is visible, not black. Repeat with the game full screen.
5. **Data loss.** Reach level 2 in the offline game. Turn Android off in Admin, wait for the policy, turn it on, reinstall. I expect level 1. This confirms the warning. Do it last.
6. **Only if D is ever wanted.** On the same laptop open Settings, Google Play Store, Manage Android preferences, and look for a "Usage access" page. If there is none, D's simple form is dead without writing any code.

## Suggested changes for others to make

1. `leftajar/INSTALL.md`, the paragraph beginning "**Android apps are off for a managed account**". Add at its end: "Once they are on, do not turn them off to end a session: Chrome deletes the Android games and their saved progress."
2. The help text beside "Outside Chrome", once limits arrive: "This may be an Android app, Files or Settings. Leftajar cannot tell which, and cannot stop it."
3. Ask the parents: which Android games, by name, and which of them matter? What model and year is each Chromebook? The first decides B or C. The second shows whether Android has a future on that laptop.
