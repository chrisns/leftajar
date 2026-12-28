# Plan: Windows, Mac and Linux computers

## Verdict: WAIT

Build nothing for desktop computers. Leftajar cannot see programs outside Chrome, which are the usual reason to want one. Come back only when **all three** are true: 0.2 is proven on the Chromebooks, a parent says a particular computer is coming for a child, and it needs something a Chromebook cannot do.

- **Never:** our own program that pictures the whole screen. Also never a Firefox or Edge version, or a Linux version.
- **One cheap try is allowed first:** ChromeOS Flex from a USB stick, if an old Intel or AMD laptop is spare. A parent does it. No wipe, no code.

Written 22 December 2026. **Nothing here has been run on any desktop computer.**
**PROVEN** = read in our own code. **DOCUMENTED** = a vendor page or Chromium source says so. **GUESS** = reasoning, or not checked. Links were read on 22 December 2026 and carry no date of their own unless one is given. Chromium links are version 159.0.8154.113.

## What you need to know first

- Leftajar is a self-hosted replacement for Google Family Link: a Chrome extension put on Chromebooks by policy through a free managed Google account, a home server, and a parent web page. One picture a minute of the Chrome windows. Start with `leftajar/README.md` and `leftajar/INSTALL.md`.
- **On a Chromebook the managed account is the whole session. On a PC it is one profile in one browser.** Guest windows, a second profile, Edge and every program are outside it. The settings that shut Guest and extra profiles do not follow an account. DOCUMENTED ([Guest](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserGuestModeEnabled.yaml), [new profiles](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserAddPersonEnabled.yaml): `per_profile: false`).
- **Closing Chrome probably stops Leftajar on Windows.** Staying on in the background is off at first. DOCUMENTED ([setting](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BackgroundModeEnabled.yaml)). Our manifest does not ask for it. PROVEN (`leftajar/extension/static/manifest.json`). So an hour of a PC game probably shows as "No word", the same as a computer that is off. GUESS.
- **A streamed game runs in a Chrome tab,** so it needs no PC. Flex has no Play Store games. DOCUMENTED ([Google](https://support.google.com/chromeosflex/answer/11542901?hl=en)).

## Smallest useful version: two questions and a table, no code

Ask the parents:

1. Is a computer that is not a Chromebook likely for a child in the next year?
2. What would it do that a Chromebook, with any game streamed in Chrome, does not?

If the first answer is no, stop here. If yes, use this:

| Computer | Do | Leftajar work |
|---|---|---|
| Old Intel or AMD laptop | Try A below, then Flex after 0.2 is proven | None expected |
| Windows PC for games | Child's own standard Windows account. Family Safety for bedtime only. Chrome for homework, after tests B to H. Games are not pictured, and the parents must accept that | Steps 1 to 4 |
| PC the parents share | Separate Windows accounts, used in a shared room. No Leftajar unless test D shows the parents are unaffected | None |
| Mac for a child | Standard account and Screen Time. No Leftajar without a new plan | None |
| Linux or Raspberry Pi | A hobby to share with a parent | None |
| School-owned | Leave it alone | None |

## Try A: Flex from a USB stick (one evening, a parent present)

An agent must not download the tool, make an account or sign in. **Making the stick erases the stick.** Needs a 16 GB stick and a 64-bit Intel or AMD laptop with 4 GB of memory ([Google](https://support.google.com/chromeosflex/answer/11552529?hl=en)). DOCUMENTED.

1. Find the model in the [certified list](https://support.google.com/chromeosflex/answer/11513094?hl=en) (2 September 2026). If its end year has passed, stop.
2. Start from the stick and choose to **try it, not install it**. The laptop's own files stay. This mode has no automatic updates, cannot be enrolled, has little storage and is meant only for testing. DOCUMENTED ([live boot](https://support.google.com/chromeosflex/answer/11550703?hl=en)). We do not need enrolment.
3. Sign in as the **pretend child** (`INSTALL.md` steps 1 to 4), never a real one. Family Link on Flex is unknown.
4. Follow `INSTALL.md` steps 6 to 8. Then use two windows for 20 minutes and, if one is used, a streamed game for 10. If the game service needs a sign-in, a parent does it.

**Pass:** the extension arrives by itself, at least 29 of 30 minutes have a picture or a true reason, and any game tried is visible, not black. Write it up. Installing Flex for real **wipes that laptop**, so it needs a separate yes from a parent. Test an update after a night asleep only then.

## What must be proven before any Windows code

Use a spare PC and the pretend child, never a parent's PC. A parent signs in and makes the settings.

| # | Do | Pass |
|---|---|---|
| B | Chrome with the managed profile only. Close every window, play a game for 10 minutes, reopen. Repeat with Chrome open, by keyboard, then by controller only | Record exactly what the parent sees. Expected: "No word", then "Outside Chrome". "Not in use" with the controller is a false record: note it |
| I | Set the four settings below for the pretend child in Google Admin, with nothing in the registry | Guest is still there. If it has gone, the settings follow an account after all: skip D and E, and correct this plan |
| D | Put the four values in the registry **for the child's Windows account only**. Restart Chrome as child, then as parent | Child: no Guest, no Add, no Incognito, must sign in. (Incognito is shut by the account, `INSTALL.md` step 4.) Parent: unchanged |
| E | As the child, try to change or delete the values, then install Firefox and a portable browser | All refused. Otherwise see "when to stop" |
| F | With D in place and no enrolment, look at `chrome://extensions` | Leftajar is there, **on**, with no Remove button. Present but off means refused |
| G | Family Safety web filter on, Chrome unblocked. Try Edge and a portable browser. Look again after two days | Only Chrome works, and the settings have not moved |
| H | A help site in Chrome. Then in Edge, with web activity reporting off. Look at our parent page **and** at Microsoft's report | No picture, address or hint in either |

**Order: B, I, D, E, F, G, H.** Values for D, under `Software\Policies\Google\Chrome`:

| Name | Type | Value |
|---|---|---|
| `BrowserGuestModeEnabled` | DWORD | 0 |
| `BrowserAddPersonEnabled` | DWORD | 0 |
| `BrowserSignin` | DWORD | 2 (must sign in) |
| `RestrictSigninToPattern` | text | The managed domain only. Keep the real value out of this repository |

- **Trap:** a registry editor opened with a parent's password edits the *parent's* settings under `HKEY_CURRENT_USER`. Use the child's own branch under `HKEY_USERS` while the child is signed in. GUESS: usual Windows behaviour, no source opened.
- Chrome reads one user's part of the registry as well as the whole machine's. DOCUMENTED ([loader](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/core/common/policy_loader_win.cc)). That a standard user cannot change it is GUESS: test E.
- **Force the extension in through the child's Google account**, as on a Chromebook. Doing it through an enrolled browser puts it in the parents' profiles too.
- F leans on code that is looser than Google's own text, which asks for an enrolled browser ([policy](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml), [code](https://github.com/chromium/chromium/blob/159.0.8154.113/chrome/browser/extensions/extension_management.cc)). DOCUMENTED. A Chrome update could end it.
- If F fails: enrol this PC's Chrome, in its own unit, with the token holding only the side-door settings ([Google](https://support.google.com/chrome/a/answer/9301891?hl=en)). That covers everyone who uses Chrome on the PC, so ask the parents. The free service changes name in early 2027 and stays free to 300 ([Google](https://support.google.com/chrome/a/answer/18978602?hl=en)). DOCUMENTED. There is no need to rush.

## Steps in order, only if B to H pass

Check that the paths still exist. By then the trial copy may have replaced `leftajar`. No contract or server change is needed: do not add one.

1. **Stay on when Chrome closes.** In `extension/static/manifest.json` add `"background"` to `permissions`. It makes Chrome start at sign-in and stay after its last window closes, with no warning listed. DOCUMENTED ([Google](https://developer.chrome.com/docs/extensions/reference/permissions-list)). On the PC also set `BackgroundModeEnabled` (DWORD 1) beside the four values. It is a help, not a lock: the icon by the clock can always be closed. DOCUMENTED (setting linked above).
2. **Words.** In `parent/src/words.ts`, say "computer" for "laptop" in `not-in-use`, `no-room`, `no-word` and the first line of `notice`. Change `other-app` to: "Something outside Chrome was in use, such as a game or another app. We cannot picture those." Keep the first six words: `parent/test/browser.ts` looks for them.
3. **Say what may be hidden.** Add one line to `notice`: "Another program may have been in front of part of a page. The picture does not show that." It is true on every computer, so nothing needs to know which kind it is.
4. **Guide.** New `leftajar/INSTALL-WINDOWS.md`: the registry steps, tests B to H as "you should see", and how to back out.
5. **Release to `trial` only.** The manifest is shared, so this also reaches the pretend child's **Chromebook**. Check there that Leftajar updates, stays on and stays joined before `promote`. GUESS that a forced extension accepts a new permission silently.
6. **Repeat B on the PC.** Ten minutes of "Outside Chrome" with every window closed. Then close the icon: "No word". Leave it a week, with sleep, a restart and one update.

## Tests that would fail today

| File | Test | Today |
|---|---|---|
| `extension/test/parts.test.ts`, in "builds a package" | `expect(manifest.permissions).toContain('background')` | Fails: not there |
| `parent/test/pages.test.ts` | `gapWords('other-app').long` contains "a game" and not "Android" | Fails |
| same | No `gapWords` text, and no line of `notice(30)`, contains "laptop" | Fails |
| same | `notice(30)` has a line with "in front of part of a page" | Fails |

Already covered, so keep it passing: `worker.test.ts`, "notes when only an Android app was in use", which has no Chrome window open. The fake browser cannot show Chrome really closing. Only test B and step 6 can.

## What needs a parent's decision

1. The two questions above.
2. Is it acceptable that PC games show only as "Outside Chrome", never as pictures?
3. May Windows enforce a bedtime? Family Safety stops the computer by itself and counts homework with play ([Microsoft](https://support.microsoft.com/en-us/family-safety/set-screen-time-limits-across-devices), DOCUMENTED that it limits the whole device). Our rules say software never takes time and homework is free. **Suggested:** bedtime hours only, set by hand, and no daily total.
4. It needs a Microsoft account for each child. Yes or no?
5. Wiping any laptop for Flex, or enrolling Chrome on a PC.

## Running cost

- Money: £0. Flex is free ([Google](https://chromeos.google/products/chromeos-flex/)), and so is enrolment (link above). DOCUMENTED. Family Safety £0: GUESS, no price page opened.
- Storage and sending: about the same per minute as a Chromebook. GUESS. Measure in step 6: bytes for each pictured minute, median and largest, against the Chromebook's.
- The real cost is a parent looking after Windows, and a second system to test at each release.

## Privacy effect

- The child is told the same things, in the same words, before it is switched on. The sign stays pinned.
- **Turn Family Safety's web activity reporting off, and block Edge.** The report can show parents the sites and searches of a visit to Childline. DOCUMENTED ([Microsoft](https://support.microsoft.com/en-US/family-safety/view-device-and-app-use-with-family-safety-activity-reporting)). That breaks a fixed promise.
- The web filter works only in Edge and blocks other browsers until each is unblocked by hand. DOCUMENTED ([Microsoft](https://support.microsoft.com/en-us/family-safety/filter-websites-and-searches-using-microsoft-family-safety)).
- Parents' own Windows accounts must never carry Leftajar.
- **Why no screen program:** a picture of the whole screen could catch a help site in any browser. Windows can picture one chosen window instead ([Microsoft](https://learn.microsoft.com/en-us/windows/win32/api/windows.graphics.capture.interop/nf-windows-graphics-capture-interop-igraphicscaptureiteminterop-createforwindow), 11 April 2024, DOCUMENTED), but it would still be a second product to sign, update and mend.
- **kidCTL** (someone else's Windows time limiter) is not the answer yet: created in October 2026, full control of the PC, unsigned installer, and it cannot leave browser homework out of the count. DOCUMENTED ([project](https://github.com/AdrianNoss/kidCTL)). Run nothing of it without reading the code.

## How to undo it

1. Flex stick: shut down, take it out, start as normal. Nothing on the laptop changed. An *installed* Flex cannot be undone without reinstalling the old system.
2. Windows: delete the registry values, then remove the child's profile from Chrome on that PC, which takes Leftajar off it. Pictures not yet sent are lost. Leave their Google unit alone, or their Chromebook loses Leftajar too. Delete no account.
3. Enrolled Chrome: remove the token from the PC **and** the browser from the Admin console.
4. Code: take `background` out, then `npm run release`. Or `npm run undo -- <last good version>` in `leftajar/release`.

## When to stop

- The parents' answer is "no such computer", or "streamed games and homework". A Chromebook does both.
- Try A: the model's support has ended, the extension does not arrive, or the streamed game is black. Do not write Flex-only code.
- **Test E fails** and neither Edge nor another browser can be shut. Do not start building rules for which programs may run. Use a shared room.
- **Test H fails.** Stop at once: this is not open to a trade.
- Test D changes a parent's Chrome, and either parent minds.
- Anyone proposes picturing games on a PC. That is a new product and needs its own verdict.
- Two evenings of parent time have gone and B to F are not finished.

**Look again:** when a computer is about to arrive, or by the end of March 2027 when Google's free browser service changes. A Windows 10 PC gets home security updates only to 12 October 2027, if it is signed up for them. DOCUMENTED ([Microsoft](https://support.microsoft.com/en-us/windows/windows-10-support-has-ended-on-october-14-2025-2ca8b313-1946-43d3-b55c-2b95b107f281)).
