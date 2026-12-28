# Challenge: ChromeOS and Android merging

Checked on 22 December 2026 against `research.md` in this folder. I opened its Google pages, most of its press links and its Chromium files. Nothing was run, and I have not seen a Googlebook.

**PROVEN** = seen in our frozen code, or by comparing the source files. **DOCUMENTED** = a vendor page or Chromium source says so. **GUESS** = reasoning, or press only. The report's extra label, REPORTED, counts as GUESS (press) here.

## Verdict

**The advice stands: stay on Chromebooks, do not buy a Googlebook, do not port.** I tried to break the main facts and could not. Three things need changing:

1. It is **too kind about control** on a Googlebook. The policy hangs on being signed in to Chrome, and that sign-in is a separate step there.
2. Its **one job for this week is too small**. The update date alone does not show the danger to a child's Android games.
3. It is **too long for its answer**. A ten-step test plan for a laptop we say not to buy should wait.

## Held up

| Claim | Result |
|---|---|
| On sale since October; UK from £999 | Confirmed. DOCUMENTED [1] for the price, GUESS (press) [2] for the day |
| No enrolment yet; management starts in the second half of 2027, in phases | Confirmed. DOCUMENTED [3] |
| No list of Chromebooks that can move | Still none that I could find. DOCUMENTED as "to be shared later" [3] |
| Forced extensions work for a managed account | Confirmed, but only `ExtensionInstallForcelist` is named. DOCUMENTED [4] |
| Policy versions: `ExtensionSettings` 146, incognito 30, developer tools 154 | Confirmed. DOCUMENTED [5] |
| The ban on self-hosted forced extensions is for Windows and Mac only | Confirmed: the check simply answers "no" on every other system. DOCUMENTED in source [6] |
| Idle works differently | Confirmed, and stronger than stated. See 2 below |

## Wrong, or too strong

### 1. "About as strong as a Chromebook that is not enrolled"

Probably wrong. It is weaker.

- On a Chromebook the child signs in to the *laptop* with the managed account, and Chrome comes with it.
- On a Googlebook, Google's own steps have the person open Chrome and **sign in to Chrome** before policies apply. DOCUMENTED [7]
- A managed account may be only a second account inside a user, and Google explains how to remove it in Settings. DOCUMENTED [8]
- Google's pages differ in tone. One says browser management is something users can opt in to [3]. Another says it is on by default once signed in [9]. Both leave it depending on the sign-in.
- So a child might shed Leftajar by signing out of Chrome, removing the account, or using another browser from the Play Store. GUESS until tried.
- A policy to force Chrome sign-in exists for Android from version 153. DOCUMENTED [10]. It is marked as not working per profile, so whether a user policy from our free account can set it is unknown. It cannot help before the first sign-in. GUESS
- Against me: Chrome may sign in by itself with the laptop's account, as it often does on Android phones. GUESS. That would help the start, not the signing out.

This matters more than the idle fault. A wrong idle reading spoils some minutes. A lost sign-in loses everything.

**Also missed: Chrome is one app among many there.** If the child closes it, Leftajar may stop, and Android may stop it by itself. GUESS. The report touches this only as a memory worry.

### 2. Idle: right idea, wrong detail

- The report warns that it read unreleased code. I compared the file with the Android build released about 17 December (159.0.8154.112). **It is identical.** PROVEN. That caveat can go. I did not check which build a Googlebook receives.
- It says idle starts when the screen turns off. True inside that file, but Chrome checks "locked" first, and a screen that is off counts as locked. DOCUMENTED in source [11]. So we would see `active`, then `locked`, and hardly ever `idle`.
- Good news: both versions already treat `locked` as not in use (PROVEN: `minute.ts` line 29, `look.ts` `isUsed`). So the error does end when the screen goes off.
- Its test 5 should expect `active` then `locked`. Add one reading just after waking with **no screen lock set**. The code clears its idle mark only on Android's "user is present" signal, so that case could stick. GUESS
- "The one real fault a port would meet" is too bold. It is the one fault found by reading.

### 3. "I found no official general download" for trying it

Google's developer page points to a **desktop emulator** in the preview of Android Studio. DOCUMENTED [12]. Our own `test-lab/research.md` already has this. Whether it includes Chrome with extensions, or accepts a managed account, is unknown. GUESS

So tests 1 to 3 may not need a laptop at all. It is still not worth doing now.

### 4. "Unresolved conflict" over mid-2034 and June 2036

Overstated. The page says what happens: ChromeOS is updated to mid-2034, and qualifying laptops with later dates get help to move. DOCUMENTED [3]. What is open is which laptops qualify, and what happens to the rest.

Its headline, "Chromebooks keep ChromeOS updates to mid-2034", can mislead a parent. **That is the ceiling, not a promise for every laptop.** Many models end in June 2027. DOCUMENTED [13]

### 5. "What a supervised child can do in Terminal" is only half open

Terminal can install and run Linux programs with windows, and has a setting to open links in a browser inside Linux. DOCUMENTED [14]. Our policy would probably not reach that browser. GUESS. What stays unknown is whether a parent can switch Terminal off.

### 6. Smaller corrections

- Link 13 is not undated. It says last updated 5 October 2026.
- The report says recovery erases the laptop, but misses the page on unlocking the start-up protection. That erases the laptop and turns its security off. DOCUMENTED [15]. The page does not say whether a child who is not the administrator can do it.
- The settings page on a Googlebook offers "for my child" at first set-up. DOCUMENTED [16]. That is the Family Link road, not ours. Do not assume the two mix.
- **Split view:** the source comment only shows that an extension cannot *create* split tabs there. DOCUMENTED [17]. Googlebook has its own split screen of whole windows [18], which may suit our pictures better. GUESS
- **Not in its table:** managed storage, where Leftajar reads its server address. I found its code in the shared extension build, with no Android exclusion that I saw. DOCUMENTED in source [19]; that it works is a GUESS.

## Missed, and it matters now

### The Play Store can vanish from older Chromebooks

The report calls longer updates "a real choice for the parents". Two press trails say it has not always been one.

- July 2025: some Lenovo models lost the Play Store and every Android app without opting in. Google was reported as calling it a bug. GUESS (press) [20]
- July 2026: the same complaint after ChromeOS 150, mostly on "Grunt" models already on the opt-in list. Some owners said they had not agreed. Google was reported to be looking into it. GUESS (press, mainly one site) [21]. I found no confirmed fix.
- A way back was reported: reinstall the older system, which wipes the laptop. Lost game data does not return. GUESS (press) [21]

This only touches **starred** models near their first end date. If a child has one, it is a likelier loss than anything to do with Googlebook. Saying no is not free either: without opting in, updates stop. DOCUMENTED [22]

## Is it relevant here?

| Part of the report | Use to us |
|---|---|
| Stay put; check the laptops | High |
| Extended updates remove Android apps | High if a laptop is starred |
| Do not accept a move without a trial | Medium: no offer exists yet |
| Policy and source tables | Low until a Googlebook is in a home. Keep, do not extend |
| Ten-step test list | Low. Park it |
| Built-in Googlebook limits | Low. Not a reason to buy one |

**Step 3, sending `os`:** harmless, but oversold. It helps only if Leftajar comes back by itself after a move. If a move wipes the laptop or loses the Chrome sign-in, we get **silence**, not `android`. The existing "no word" gap is the real alarm. Add `os` only when the heartbeat is being changed anyway. It needs one field in the contract, one in `send.ts` and one line on the parent page. It does not deserve a story.

## Do this

**This week, about five minutes a laptop.** This replaces the report's step 1. Look, press nothing.

1. Settings, About ChromeOS, Additional details. Write down model, update date, version and channel.
2. Find the model in Google's table [13]. **Is there a star?**
3. Is any message about extended updates showing? Do not press it.
4. Is the Play Store there?
5. If starred: list the Android games that matter and whether each saves progress to an account. Then the parents decide between updates and games, before the date decides for them.

**Later, only if somebody proposes a Googlebook.** Run these four first, with a trial account. Stop if 1 or 2 fails.

1. Sign in to the laptop. Open Chrome **without** signing in to it. Is Leftajar there? Pass: it is, or Chrome refuses to open.
2. Sign out of Chrome, then remove the account in Settings, as a user who is not the administrator. Pass: both refused, or the parent page shows silence within its normal time.
3. Close every Chrome window for 10 minutes and use an Android app. Record whether minutes arrive, and whether the gap is honest.
4. The idle test as corrected above.

Then use the report's list.

## Suggested wording for other files (not changed by me)

- `research.md`, short answer 2: "Google updates ChromeOS until mid-2034. **Each laptop stops at its own date, which may be much sooner.**"
- `research.md`, "Ways round it", last line: "Probably weaker than a Chromebook that is not enrolled, because policy depends on staying signed in to Chrome. Untested."
- `docs/research/platform-enrolment.md`, line 81: the report's correction is right. Add "and the child must stay signed in to Chrome".
- `INSTALL.md`, the Android apps line: add "on ChromeOS" after "managed account". A Googlebook allows the Play Store by default for work accounts. DOCUMENTED [9]

## Could not settle

- Whether a child can sign out of Chrome on a Googlebook under our free account.
- Whether Cloud Identity Free counts among the editions allowed in by default. It is still not named. [9]
- Whether the July 2026 Play Store fault is fixed.
- Which Chrome build Googlebooks receive, and when.
- Not checked: report link 2 (not opened) and Jason Bayton's virtual machine account (report link 22, opened but not verified).

## Links

No date shown unless given. Chromium files read on 22 December 2026, `main` branch unless stated.

1. https://googlebook.google/intl/en_uk/
2. https://bayton.org/googlebook-work-profiles/ (built 22 December 2026)
3. https://support.google.com/chrome/a/answer/16634428?hl=en (23 September 2026)
4. https://support.google.com/chrome/a/answer/6306504?hl=en
5. https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/ : `Extensions/ExtensionSettings.yaml`, `Miscellaneous/IncognitoModeAvailability.yaml`, `Miscellaneous/DeveloperToolsAvailability.yaml`
6. `IsLowTrustEnforcementActive`: https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/extensions/extension_management.cc
7. https://support.google.com/chrome/a/answer/18359708?hl=en (step 2)
8. https://support.google.com/googlebook/answer/18178630?hl=en
9. https://support.google.com/chrome/a/answer/18359124?hl=en
10. https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserSignin.yaml
11. https://chromium.googlesource.com/chromium/src/+/main/ui/base/idle/idle.cc and https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/ui/android/java/src/org/chromium/ui/base/IdleDetector.java . Release date from https://chromiumdash.appspot.com/fetch_releases?channel=Stable&platform=Android&num=3
12. https://developer.android.com/googlebook
13. https://support.google.com/chrome/a/answer/6220366?hl=en
14. https://support.google.com/googlebook/answer/18119222?hl=en
15. https://support.google.com/googlebook/answer/17389679?hl=en
16. https://support.google.com/googlebook/answer/18072515?hl=en
17. https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/extensions/api/tabs/tabs_api.cc
18. https://support.google.com/googlebook/answer/18265149?hl=en
19. https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/extensions/BUILD.gn
20. https://techissuestoday.com/google-acknowledges-play-store-chromeos-glitch/ (31 July 2025)
21. https://helentech.jp/issue-chromeos-150-play-store-missing-89287/ (28 July 2026, Japanese)
22. https://support.google.com/chromebook/answer/14514725?hl=en
