# Challenge: Windows, Mac and Linux computers

Checked on 22 December 2026 against `research.md` in this folder. I opened most of its sources and read the Chromium files at the version it names. Nothing was installed, enrolled, signed in to or run.

**PROVEN** = read in our frozen code. **DOCUMENTED** = a vendor page or source code says so. **GUESS** = reasoning, a forum, or a search summary only. No behaviour on a desktop computer is proven, here or in the report.

## Verdict

**The advice stands: build nothing now, and do not write a screenshot program.** I tried to overturn it and could not. Five things need changing:

1. **It missed that Chrome can be closed.** On Windows and Linux, shutting the last window probably stops Leftajar. A game would then show as "No word", not "Outside Chrome".
2. **Enrolling the browser is not the only way to close Guest.** Four settings in the Windows registry should do it, perhaps for the child's Windows account alone.
3. **It argues from games that nobody has been shown to want.**
4. **Its strongest reason against a screen program is weaker than it says.** Windows and Mac can both picture one named program and nothing else.
5. **kidCTL is oversold** as "the best fit". It cannot leave homework in Chrome out of the count.

## Held up

| Claim | Result |
|---|---|
| The four side-door settings do not follow an account | Marked `per_profile: false`, all four. DOCUMENTED [1]. Chrome also has a [message](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy_strings.grdp) saying a setting is ignored because it cannot be set for one profile. That these four show it is still GUESS: test I |
| Google's text wants enrolment for a self-hosted extension; the code would accept a managed profile | Confirmed, same code on Windows and Mac. DOCUMENTED [2] |
| Windows token covers the whole machine; each Mac user enrols separately | Confirmed. DOCUMENTED [3] |
| Free product becomes Starter in early 2027, up to 300, newcomers included | Confirmed. DOCUMENTED [4]. It is worded for businesses, as the report says of Apple's service |
| Chrome on Windows stops drawing when covered | Confirmed. DOCUMENTED [5] |
| A Mac profile can refuse screen pictures but never allow them, and the switch that stops the reminders cannot be installed by hand | Confirmed. DOCUMENTED [6] |
| Wayland hides window positions | Confirmed. DOCUMENTED [7] |
| Edge cannot take our self-hosted extension at home | Confirmed. DOCUMENTED [8] |
| AppLocker works on every edition | Confirmed on Microsoft's page. DOCUMENTED [9]. Some guides still say Home ignores it. GUESS, so test it |
| Windows 10 security updates to 12 October 2027 | Confirmed. DOCUMENTED [10] |

Also opened, and as the report states: Windows' screen copying, the Linux sharing portal, Apple's business service, the Web Store fee and unlisted pages, Smart App Control, Timekpr's sessions, the Family Safety app's retirement, the Google sign-in tool's limits, and the dates for Harbor and Santa.

## Wrong, or too strong

### 1. "An hour of a desktop game would show as an hour of Outside Chrome"

Only if a Chrome window stays open. The report labels this PROVEN, but only the wording is.

- On a Chromebook, Chrome is always running. On Windows and Linux, closing the last window normally ends it.
- Chrome can stay on in the background, but that is off at first, and the icon can always be closed. It is marked browser-wide. DOCUMENTED [11]. So an account probably cannot turn it on. GUESS
- Even then, Chrome stays open only for extensions with the `background` permission. DOCUMENTED [12]. Ours does not. PROVEN (`extension/static/manifest.json`)
- So the likely result is "No word". The parent's text says the laptop was "off, away from the internet, or not running Leftajar". PROVEN (`words.ts`). True, but it cannot tell a game from a sleeping computer. GUESS on the result.
- On a Mac, Chrome usually stays open with no windows until somebody quits it. GUESS

This strengthens the advice not to build. It also means the report's smallest version (a line saying other programs may cover the page) misses the bigger gap. **If ever built, add the `background` permission and `BackgroundModeEnabled` on Windows and Linux, and treat it as a help, not a lock.**

### 2. "What fixes it: enrol the browser"

There is a smaller fix. Chrome reads settings straight from the Windows registry, with no Google enrolment. Without company management it throws out only settings marked sensitive, and forced extensions from outside the store. None of the four side-door settings is marked. DOCUMENTED [1] [13]

| Setting, under `Software\Policies\Google\Chrome` | Value |
|---|---|
| `BrowserGuestModeEnabled` | 0 |
| `BrowserAddPersonEnabled` | 0 |
| `BrowserSignin` | 2 (must sign in) |
| `RestrictSigninToPattern` | the household's managed addresses |

- **Forcing sign-in already does much of the work.** It turns Guest off by default and locks profiles that are not signed in. DOCUMENTED [1]
- **It may spare a parent's own account.** Chrome also reads the part of the registry that belongs to one Windows user. DOCUMENTED [13]. A parent with admin rights could set these for the child's Windows account only. An ordinary user should not be able to change that part. GUESS: search results only, and one old Chromium bug report describes a way round it.
- **The extension would still come from the child's Google account.** That relies on the lenient code, against Google's text. An unlisted store copy is the fallback.
- **Enrolment is still the documented route** for a self-hosted extension. It is not the only way to shut Guest.

So "do not enrol a family PC, supervise in the room" is too quick. Two milder choices exist: registry settings for the child's Windows account, or enrolment carrying **only** the side-door settings, with the extension left on the child's account. The second does not put Leftajar in a parent's profile, but Guest closes for everybody. GUESS on both until tried.

**Test 1 needs changing for the same reason.** It forces the extension in through the browser unit. That puts it in every profile on the PC, parents' included. Force it through the child's account instead.

### 3. "Children want Windows and Mac computers for programs outside Chrome"

True of many children. Do not assume it of any one child.

- A streamed game runs in a Chrome tab. We should picture it on Windows or Mac as on a Chromebook. GUESS: a made-up stream worked in the lab, but nobody has pictured a real one with our extension on a desktop.
- A streamed game may also run in Edge on a PC, and there we would see nothing. GUESS: the service's own page would not load for me.
- Android games are the real loss, on both Windows and ChromeOS Flex.

The better question for a parent: **is there anything a child wants that needs more than a streamed game in Chrome?** If not, a desktop adds work and gains nothing.

### 4. A screen program "does not know which website is showing"

Right for a picture of the whole screen. Wrong as a rule.

- Windows lets a program picture **one chosen window**, without the picker the report describes. DOCUMENTED [14]. The yellow border stays unless the user agrees to remove it [15]. That suits us: the child can see it.
- A Mac can limit a picture to **named programs**, once screen pictures are allowed. DOCUMENTED [16]
- A helper that pictured only named games, and never a browser, would avoid the Childline problem in browsers. It would not cover web pages opened inside a game or its launcher. GUESS

I still would not build it. The honest reasons are cost, signing, updates and a second product to look after. But if a household gets a gaming PC and game pictures matter, **start there, not with the whole screen**.

### 5. kidCTL, "the best fit if a gaming PC arrives"

Too warm for something nobody here has run.

- The project appeared on 14 October 2026, so it is **ten weeks old**. The report gives Harbor's age but not this one's. DOCUMENTED [17]
- Its helper has full control of the computer, its Windows installer is unsigned, and it needs its own database and Traefik. DOCUMENTED [18]
- When time runs out on Windows, it disables the child's account. DOCUMENTED [18]
- It turns off encrypted name lookups in browsers and logs blocked sites. DOCUMENTED [18]. Check what it does with help sites first.
- **Homework would still use up free time.** The report says its "doesn't count" list "suits our homework rule". The project says browsers cannot be put on that list. Homework done in Chrome would still count. DOCUMENTED [18]

**The report also undersold it.** A "trust mode" gives reminders instead of signing out when the daily time is used up, which is closer to our rule. Bedtime and blocked hours still apply. It can stop programs running from the child's own folders, which is the browser hole the report calls the largest. DOCUMENTED [18]. Its own limits page admits gaps [19].

Better wording: "worth a trial on a spare PC, after reading the code". For a PC tomorrow, Windows' own tools are safer.

## Family Safety: now settled, and one new trap

- The report could not open Microsoft's filter page. I could. The filter works only in Edge, and **other browsers are blocked while it is on**. One browser can be unblocked by hand. DOCUMENTED [20]. This moves from GUESS to DOCUMENTED.
- So there is a second choice the report missed: filter **on**, Edge set to allowed sites only, and Chrome unblocked. That might close the "installs another browser" hole for £0. GUESS
- Against it: a forum user said the filter kept switching itself back and blocking schoolwork [21]. The reply there is written by a machine, so it is not evidence. Test both ways.
- **New trap: activity reporting.** Family Safety can show parents the sites a child visited and their searches in a supported browser. DOCUMENTED [22]. A visit to Childline in Edge could appear there, which breaks our promise. **Turn activity reporting off for web, and block Edge.** The report's test 6 would not catch this unless somebody looks in Microsoft's report too.

## ChromeOS Flex: right choice, missing facts

- **It can be tried without wiping anything.** Google supports running it from the USB stick with the computer's own files left alone. DOCUMENTED [23]. In that mode there are no automatic updates and no enrolment. DOCUMENTED [24]. We do not need enrolment, so **test 9 can begin this way**.
- **Certified models have an end year.** Support stops on 31 December of that year. Dozens end in 2025, 2026 or 2027. DOCUMENTED [25]. An old laptop may be past it already. The report says to check the list, but not that this is what to look for.
- **£0 is now DOCUMENTED**: Google says it is free to install [26].
- **"Should need no new code" is fair.** I found no ChromeOS-only call in our source. PROVEN by search. Whether everything works there is still GUESS.
- **Family Link on Flex is unknown.** A child on Family Link should stay on it until 0.2 is proven, so a Flex laptop should wait until then, or be used only with the pretend child. I found no Google page either way.
- **Its future is unclear.** See `../aluminium-os/research.md`: nothing found says what happens to Flex when ChromeOS and Android merge.

## Smaller points

- **One of test 2's two signs probably cannot appear.** In the files I read, `[BLOCKED]` is written for settings from the computer itself (registry or Mac file), not from a Google account [13]. With only a managed profile, expect a refusal to show as an extension that is present but turned off. GUESS from source, untested.
- **Firefox:** forcing in a self-hosted file is documented by Mozilla. Whether Mozilla must sign it is still unchecked. Blocking Firefox remains the right answer.
- **Incognito is never mentioned.** Our extension does not run there. The setting does follow the account [1], and `INSTALL.md` already sets it, so the hole is shut. Add it to test 1.
- **Harbor:** its sketch lists screenshots, as the report says. Agree: avoid.
- **It is too long for its answer.** Two thirds serves computers a household may not own. The first section, the decision table and the Flex test are enough until a household has one.

## What to measure later, and how

Use a spare PC and the pretend child. Test A needs no wipe. Stop after it if a Chromebook-like laptop is all that is wanted.

| # | Do this | Pass |
|---|---|---|
| A | Start a spare Intel or AMD laptop from a Flex USB stick, choosing to try it first. Sign in as the pretend child. Use it for 30 minutes with two windows and one streamed game | Extension arrives. At least 29 minutes accounted for. The game is visible, not black |
| B | Windows, Chrome with a managed profile only. Close every Chrome window, play any game for ten minutes, reopen Chrome | Write down exactly what the parent sees. Expected: "No word". Repeat with Chrome left open and a game controller, in case Chrome calls the child idle |
| C | As B, with `BackgroundModeEnabled` on and a trial build that has the `background` permission | Ten minutes of "Outside Chrome". Then close the tray icon and record the result |
| D | Set the four registry values for the child's Windows user only. Restart Chrome as the child, then as the parent | Child: no Guest, no Add, must sign in. Parent: unchanged |
| E | As the child, try to delete or change those four values | Refused |
| F | With D in place and no enrolment, does the self-hosted extension run? | Installed and on. If off, use enrolment or an unlisted store copy |
| G | Family Safety filter on, Chrome unblocked. Try Edge, then a portable browser. Repeat after two days | Only Chrome works, and the settings have not moved |
| H | Visit a help site in Edge with activity reporting off, then look in Microsoft's report | Nothing there |
| I | Managed profile only, no registry values. Set the four settings for the pretend child in Google Admin. Read `chrome://policy`, then look for Guest in the profile menu | Expected: Guest is still there. If it has gone, the report's central finding is wrong |

**Order:** A, B, I, D, E, F. If D or E fails, set the values for the whole computer and accept that adults lose Guest too. If F fails, enrol. If G fails, block Edge by name and accept the gap.

## Not checked

- The game service's list of supported devices: the page returned an error.
- Whether a standard Windows user really cannot edit the per-user settings. Only a computer will show it (test E).
- Whether Chrome obeys Apple's Ask to Browse. Apple still names no other browser [27].
- A Mac version of the registry idea. Settings from a hand-installed profile may work the same way. GUESS
- Not opened: Santa's documentation, and the Family Safety and Screen Time prices.

## Sources

Read on 22 December 2026. Chromium files are version 159.0.8154.113. A date is given where the page showed one.

1. Policy files: [Guest](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserGuestModeEnabled.yaml), [Add person](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserAddPersonEnabled.yaml), [Sign-in](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserSignin.yaml), [Pattern](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/RestrictSigninToPattern.yaml), [Incognito](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/IncognitoModeAvailability.yaml)
2. [Forced list policy](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml), [block](https://github.com/chromium/chromium/blob/159.0.8154.113/chrome/browser/extensions/extension_management.cc), [higher of computer and profile trust](https://github.com/chromium/chromium/blob/159.0.8154.113/chrome/browser/extensions/management/management_util.cc)
3. https://support.google.com/chrome/a/answer/9301891?hl=en
4. https://support.google.com/chrome/a/answer/18978602?hl=en
5. https://github.com/chromium/chromium/blob/159.0.8154.113/docs/windows_native_window_occlusion_tracking.md
6. Apple: [privacy profile](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.TCC.configuration-profile-policy.yaml), [restrictions](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.applicationaccess.yaml)
7. https://github.com/w3c/window-management/issues/68
8. https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/ExtensionInstallForcelist (9 July 2026)
9. https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/requirements-to-use-applocker (24 February 2025)
10. https://support.microsoft.com/en-us/windows/windows-10-support-has-ended-on-october-14-2025-2ca8b313-1946-43d3-b55c-2b95b107f281
11. https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BackgroundModeEnabled.yaml
12. https://github.com/chromium/chromium/blob/159.0.8154.113/chrome/browser/background/extensions/background_application_list_model.cc
13. [Windows loader](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/core/common/policy_loader_win.cc), [filter](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/core/common/policy_loader_common.cc), [when it filters](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/core/common/async_policy_loader.cc)
14. https://learn.microsoft.com/en-us/windows/win32/api/windows.graphics.capture.interop/nf-windows-graphics-capture-interop-igraphicscaptureiteminterop-createforwindow (11 April 2024)
15. https://learn.microsoft.com/en-us/uwp/api/windows.graphics.capture.graphicscapturesession.isborderrequired (23 July 2026)
16. https://developer.apple.com/documentation/screencapturekit/sccontentfilter/init(display:including:exceptingwindows:)
17. https://api.github.com/repos/AdrianNoss/kidCTL (created 14 October 2026)
18. https://github.com/AdrianNoss/kidCTL
19. https://github.com/AdrianNoss/kidCTL/blob/main/docs/limitations.md
20. https://support.microsoft.com/en-us/family-safety/filter-websites-and-searches-using-microsoft-family-safety
21. https://learn.microsoft.com/en-us/answers/questions/5816517/how-to-stop-microsoft-family-safety-from-blocking (11 March 2026)
22. https://support.microsoft.com/en-US/family-safety/view-device-and-app-use-with-family-safety-activity-reporting
23. https://support.google.com/chromeosflex/answer/11543105?hl=en
24. https://support.google.com/chromeosflex/answer/11550703?hl=en
25. https://support.google.com/chromeosflex/answer/11513094?hl=en (2 September 2026). Counted by a page reader from a cut-off list, so numbers are rough
26. https://chromeos.google/products/chromeos-flex/
27. https://support.apple.com/en-gb/127512
