# Windows, Mac and Linux: carrying Leftajar to other computers

Research, 22 December 2026. Nothing was installed, enrolled, signed in to or tested. Pages without a printed date were read on that day.

- **PROVEN**: read in our own frozen 0.1 code. Nothing about how Leftajar behaves on Windows, Mac or Linux is proven, because nobody has run it there under a managed account.
- **DOCUMENTED**: a vendor page, a standard, or Chromium source says so. Source is Chrome 159.0.8154.113, the stable Windows version today, unless marked "newest".
- **GUESS**: my reasoning, a forum, or something seen only in search results.

## Answer

1. **Do not build this now.** The extension would probably run. It would not do the main job, because a child usually wants a Windows or Mac computer for programs outside Chrome, and Leftajar cannot see those.
2. **The Chromebook design rests on something other computers lack.** On a Chromebook the managed account is the whole session. Elsewhere it is one profile inside one browser. Guest mode, a second profile, another browser and every ordinary program sit outside it.
3. **The boring way to use an old Intel or AMD computer is ChromeOS Flex.** It costs £0 and should need no new code. It wipes that computer and has no Android games.
4. **If a real Windows PC arrives, let Windows do the locking.** A standard account, Microsoft Family Safety for time, and Chrome with our extension for homework pictures. Accept that games are not pictured.
5. **A Mac is similar, with Screen Time. Linux is only worth it as a hobby.**
6. **Do not write a Windows, Mac or Linux screenshot program.** It is a second product, with three very different screen permission systems.

The one question for a parent: **is a computer that is not a Chromebook likely in the next year, and what for?** If the answer is a desktop game or another program, pictures of Chrome will miss the point.

## What already exists in docs, and is not repeated

- Forcing in a self-hosted extension on Windows and Mac, and the clash between Google's text and its code: `docs/research/platform-enrolment.md` section 5 and `docs/research/no-wipe.md` part (b).
- Google's change to free browser management in early 2027: `docs/future/chrome-platform-risk/research.md`.
- Screen sharing with the child's click, and why it is second choice: `docs/topics/screens-desktop-fallbacks.md`.
- Linux as a test bench: `docs/topics/test-strategy.md`.

## Side by side

Summary only. Sources and labels are in the sections below.

| | Chromebook today | Windows 11 | Mac | Linux |
|---|---|---|---|---|
| Our extension forced in from our own server | Worked in the test VM | Documented once Chrome is enrolled | Same | No store-only block. Policy file or enrolment |
| Guest mode and other profiles closed | Laptop owner's settings | Needs machine settings, set by a parent with admin rights | Same, per Mac user | Same |
| Other browsers | None, with Android and Linux off | Edge is built in, others can be installed | Safari is built in, others can be installed | Many |
| Pictures of Chrome windows | Yes | Likely | Likely | Likely, but positions are probably wrong on modern desktops |
| Pictures of games and programs | No | No | No | No |
| Time limit on the whole computer | Not from us | Family Safety | Screen Time | Timekpr-nExT |
| Upkeep for a parent | Low | High | Medium to high | High |

## The central finding: an account is not enough

Chrome's settings come in two kinds. Some can follow an account. Others apply only to the whole browser. The four that close the side doors are all in the second kind. DOCUMENTED, each marked `per_profile: false`:

| Setting | What it closes |
|---|---|
| [BrowserGuestModeEnabled](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserGuestModeEnabled.yaml) | Guest windows |
| [BrowserAddPersonEnabled](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserAddPersonEnabled.yaml) | New profiles |
| [BrowserSignin](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/BrowserSignin.yaml) | Using Chrome signed out. Windows and Mac since 70, Linux since 145 |
| [RestrictSigninToPattern](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/RestrictSigninToPattern.yaml) | Signing in as somebody else |

So signing a child into a managed Chrome profile on a family PC gives pictures of that profile only. Opening a Guest window ends them. The extension cannot report what happens in Guest, because it is not there. GUESS on the effect, from the documented scope.

**What fixes it: enrol the browser.** Google's free browser management takes a token, placed once by someone with admin rights. DOCUMENTED ([Google](https://support.google.com/chrome/a/answer/9301891?hl=en)).

- **Windows:** a registry value for the whole machine. It reaches **everyone who opens Chrome on that PC, parents included**.
- **Mac:** a file in `/Library/Google/Chrome/`. Each Mac user enrols separately.
- **Linux:** a file in `/etc/opt/chrome/policies/enrollment`.
- An option stops Chrome opening at all if enrolment fails. Leave it off for the trial.
- Create the token inside a separate unit such as "Child PC", so settings for a child's Chromebook are untouched.
- Enrolment also settles the off-store question: Google's own text then allows our self-hosted extension ([policy](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml)). There is no need to rely on the looser reading of the code.

**Dates.** The free product is called Chrome Enterprise Core. In the first quarter of 2027 it closes to new customers and becomes Chrome Enterprise Starter, free for up to 300 people or browsers. Anyone who joins later goes straight to Starter. DOCUMENTED ([Google](https://support.google.com/chrome/a/answer/18978602?hl=en); [announcement, 7 December 2026](https://www.androidenterprise.community/product-updates/evolving-our-browser-strategy-upcoming-changes-to-chrome-enterprise-core-3182)). **So there is no reason to rush a computer's enrolment before the deadline.**

**New since the older notes.** The code path that would accept a managed profile alone, without enrolment, is the same on Windows as on Mac. It is there in today's stable version and in the newest code. DOCUMENTED ([trust levels](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/core/common/management/management_service.cc), [profile check](https://github.com/chromium/chromium/blob/159.0.8154.113/chrome/browser/enterprise/browser_management/browser_management_status_provider.cc), [block](https://github.com/chromium/chromium/blob/159.0.8154.113/chrome/browser/extensions/extension_management.cc)). It contradicts Google's text, and it does not close Guest. Useful for a quick trial, not as a foundation.

**A store listing is the other way round the off-store block.** An unlisted item can be installed by anyone with its address ([Google](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution)) and needs a one-off [registration fee](https://developer.chrome.com/docs/webstore/register). DOCUMENTED. It also brings review, terms, and our code on view to anyone with the link. Not worth it when enrolment is free.

## Pictures

**What Leftajar does outside Chrome.** It lists Chrome's windows, pictures those, and notes "Outside Chrome" when no Chrome window has focus. PROVEN (`extension/src/minute.ts`, `parent/src/words.ts`). So an hour of a game would show as an hour of "Outside Chrome". That is honest, but useless for judging how the time was spent.

**A misleading case to fix first.** The code works out what is on show from Chrome's own windows only. PROVEN (`extension/src/windows.ts`). If a game covers half of a homework page, the parent would see the whole page as if it were in full view. The "Outside Chrome" line helps only when the game has focus. GUESS on the result.

**Covered windows.** On Windows, Chrome notices when other programs cover it and stops drawing, treating the page as if it were in the background. DOCUMENTED ([Chromium](https://github.com/chromium/chromium/blob/159.0.8154.113/docs/windows_native_window_occlusion_tracking.md)). Leftajar skips pages that say they are hidden, so this should help us. A Windows-only [policy](https://github.com/chromium/chromium/blob/159.0.8154.113/components/policy/resources/templates/policy_definitions/Miscellaneous/WindowOcclusionEnabled.yaml) can switch the behaviour off: leave it on. Mac is reported to behave alike. GUESS.

**Linux.** Many current desktops use Wayland, which by design never tells a program where its windows are. DOCUMENTED ([W3C discussion](https://github.com/w3c/window-management/issues/68)). Chrome then probably reports every window at the top left. GUESS. Our code would think windows of similar size cover each other, and drop some. GUESS, from reading `windows.ts`. The older X11 desktop should avoid this.

### Could we picture the whole screen?

An extension cannot, except with the child's click each session (already in docs). It would take a separate program on each system:

| System | What is possible | Catch |
|---|---|---|
| Windows | [Desktop Duplication](https://learn.microsoft.com/en-us/windows/win32/direct3ddxgi/desktop-dup-api) gives a program the screen. The page describes no prompt. The newer [capture service](https://learn.microsoft.com/en-us/windows/apps/develop/media-authoring-processing/screen-capture) shows a picker and a yellow border. DOCUMENTED | A background program, installer, updates and signing. [Smart App Control](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions) can stop programs it does not trust |
| Mac | Allowed only after someone approves it. A management profile **cannot grant it**. At most it lets a non-admin user approve ([Apple](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.TCC.configuration-profile-policy.yaml)). DOCUMENTED | macOS keeps asking again, about monthly. GUESS, press. The switch that stops the reminder (15.1 on) cannot be installed by hand: it needs a management server ([Apple](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.applicationaccess.yaml)). DOCUMENTED |
| Linux | Screen sharing through the desktop's own [portal](https://github.com/flatpak/xdg-desktop-portal/blob/main/data/org.freedesktop.portal.ScreenCast.xml), which can remember a yes. DOCUMENTED | Varies by desktop. A child can withdraw the yes. GUESS |

There is a privacy cost too. **A program that pictures the screen does not know which website is showing.** It could photograph Childline in any browser. It would have to ask our extension first and take nothing when unsure, and in another browser it would always be unsure. That breaks a fixed promise of the project unless it is solved. It is the strongest reason not to start.

## Time limits and blocking

Our 0.2 limits act on web pages. They cannot stop a program. The computer's own tools can, but they clash with two project rules.

| Tool | What it does | Needs |
|---|---|---|
| Microsoft Family Safety | Hours and daily totals for Windows and Xbox, set per day ([Microsoft](https://support.microsoft.com/en-us/family-safety/set-screen-time-limits-across-devices)). [Blocks named apps](https://support.microsoft.com/en-us/family-safety/block-or-unblock-apps-with-microsoft-family-safety). DOCUMENTED | A Microsoft account for each child |
| Apple Screen Time | Limits on apps and sites, and schedules. macOS 27 adds Ask to Browse, for Safari and "other supported" browsers ([Apple](https://support.apple.com/en-gb/127512)). DOCUMENTED. Chrome is not named | An Apple child account for each child |
| Timekpr-nExT (Linux) | Limits time and ends the session. Tracks X11 and Wayland sessions ([project](https://mjasnik.gitlab.io/timekpr-next/)). DOCUMENTED | A parent with admin rights |

**The clashes, for a parent to settle before buying anything:**

- These tools **take time away by themselves**. In Leftajar, software only suggests. A limit that a parent sets by hand may be acceptable. That is a parent's call.
- They count homework and play together, so homework would use up free time. The way round is a generous whole-computer limit used only as bedtime, with separate limits on named games.

**Traps**

- **Family Safety fights Chrome.** Its web filter is said to work only in Edge, and turning it on blocks Chrome. A parent reported in March 2026 that it kept switching itself back on and blocking schoolwork ([forum](https://learn.microsoft.com/en-us/answers/questions/5816517/how-to-stop-microsoft-family-safety-from-blocking)). GUESS: user reports, because I could not open Microsoft's filter page. Keep its web filter off and block Edge as an app, if Windows allows that.
- **The Family Safety app for Windows is being retired** (notice of November 2026). The phone app and website carry on. DOCUMENTED ([Microsoft](https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features)).
- **Children can install browsers without an admin password**, because some installers fall back to the user's own folder. GUESS, several guides agree. This is the largest hole in every plan here.
- **AppLocker may close it on Windows.** Microsoft says every edition of Windows 11 can now enforce it ([Microsoft](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/requirements-to-use-applocker), October 2024). DOCUMENTED. Many guides still say Home cannot. Home lacks the usual editor, so rules would go in by script. GUESS. A wrong rule can stop Windows working properly, so test on a spare PC.
- **On a Mac, Santa does the same job.** It is free and active, with a release on [21 December 2026](https://github.com/northpolesec/santa/releases). DOCUMENTED. It is built for companies. Screen Time's app list is the simpler choice.

**Edge cannot carry our self-hosted extension.** On a home PC it force-installs only from Microsoft's own store. DOCUMENTED ([Microsoft](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/ExtensionInstallForcelist)). Firefox can force one in ([Mozilla](https://firefox-admin-docs.mozilla.org/reference/policies/extensionsettings/), 18 December 2026), but ours would need porting, and Mozilla's signature (GUESS on the signature). Block both browsers instead.

## Other people's software

`docs/topics/buy-vs-build.md` said to look again when other devices come up.

- **[kidCTL](https://github.com/AdrianNoss/kidCTL)**: self-hosted, Windows 10 and 11 (Home too) and several Linux systems. Daily time, game limits, app allow list, child requests, and a "doesn't count" list for learning apps, which suits our homework rule. No pictures of the child's screen mentioned. AGPL licence, updated yesterday, 6 stars. DOCUMENTED. Its [list of gaps](https://github.com/AdrianNoss/kidCTL/blob/main/docs/limitations.md) is frank: time runs while a child is idle, and it cannot tell which window is in front. **The best fit if a gaming PC arrives.** Run it beside Leftajar and copy no code.
- **[Harbor](https://github.com/wcws-hq/harbor-parental-control)**: self-hosted, Windows and Mac, and its design notes list screenshots. It opens some encrypted web traffic on the child's computer, or all of it if asked. Six weeks old, no stars, and its licence forbids changes. DOCUMENTED. **Avoid.** Opening traffic that way could expose help sites and school sign-ins.

Both are young projects with full control of a child's computer. Read the code before trusting either.

## What fits which computer

| If this happens | Do this | Leftajar work |
|---|---|---|
| An old Intel or AMD laptop is spare | ChromeOS Flex, with the child's managed account | None expected. One evening of checks |
| A PC for games or other desktop programs | Windows 11, standard account, Family Safety or kidCTL for time. Chrome enrolled, for homework | Small changes below, after 0.2 is proven |
| A family PC a parent also uses | Separate Windows accounts. **Do not enrol Chrome**: it would reach the parent too. Supervise in the room | None |
| A Mac for a child | Standard account, Screen Time, Chrome enrolled for that user, Safari blocked if Screen Time allows it | As Windows |
| A school-owned laptop | Leave it alone. The school manages it | None |
| A Raspberry Pi or other Linux computer | Time limits by Timekpr-nExT. Learning together beats watching | None |

**On Flex.** Intel and AMD only, no ARM. Android is limited to some VPN apps, so no Play games. It lacks the Chromebook security chip, so its start-up protection is weaker. DOCUMENTED ([Google](https://support.google.com/chromeosflex/answer/11542901?hl=en)). Check the [certified list](https://support.google.com/chromeosflex/answer/11513094?hl=en) first. A child who can start the computer from a USB stick can replace it. GUESS. Installing it erases the computer, so copy files off first.

**On old Windows 10 PCs.** Home users can get security updates until 12 October 2027 by joining Microsoft's extension scheme. DOCUMENTED ([Microsoft](https://support.microsoft.com/en-us/windows/windows-10-support-has-ended-on-october-14-2025-2ca8b313-1946-43d3-b55c-2b95b107f281)). After that, Flex or recycling.

**Signing in to Windows with the child's Google account** is possible on the free Cloud Identity plan. It needs Windows Pro or better and does not support ARM. DOCUMENTED ([Google](https://support.google.com/a/answer/9250996?hl=en)). It adds a point of failure for little gain. Skip it.

## Costs

| Item | Cost | Label |
|---|---|---|
| Browser enrolment, now or as Starter in 2027 | £0 | DOCUMENTED |
| ChromeOS Flex | £0 | GUESS: no price page opened |
| Timekpr-nExT, kidCTL | £0 | DOCUMENTED |
| Family Safety, Screen Time | £0 with the computer | GUESS: no charge seen on the pages above |
| Chrome Web Store registration | One-off, about $5 | Fee DOCUMENTED, amount GUESS |
| Windows signing or an Apple developer account, only for our own screen program | Not priced here | Avoided by not building it |
| Parents' time looking after a Windows PC | The real cost | GUESS |

## If it is ever built: the smallest useful version

Only after 0.2 is proven on Chromebooks, and only for a computer the household owns.

1. **Say "computer", not "laptop"**, in the child's and parent's text, and change "such as an Android app" in `words.ts` to "such as a game or another program".
2. **Record the kind of system** from `chrome.runtime.getPlatformInfo()` when joining. In 0.1 the sender calls it only to stay awake. PROVEN (`send.ts`).
3. **On Windows, Mac and Linux, add a line to each picture:** "Other programs may have covered part of this."
4. **On Linux, do not drop windows as covered when every window reports the same corner.** List them side by side.
5. **Make a silent computer obvious to the parent.** Silence is the only sign of another browser, and it cannot be told from "not in use".
6. Do nothing else. No screen program, no Firefox or Edge version.

These are small edits. The testing on a real computer is the larger part, and needs a parent present.

## What to measure, and how

Use a spare Windows PC, not a parent's.

| # | Test | Pass |
|---|---|---|
| 1 | Make a unit "Child PC". Set the four side-door settings, force in the trial extension, enrol, restart Chrome | `chrome://policy` shows them. Guest and Add are gone. The extension cannot be removed |
| 2 | The same PC with no enrolment, only a managed profile signed in | Learn which reading is right. `[BLOCKED]` beside the entry in `chrome://policy` means it was dropped on loading. Installed but disabled as unverified means the trust check refused it |
| 3 | Homework page fully covered by Notepad for five minutes, then half covered | Fully covered: "Outside Chrome", no picture. Half covered: note exactly what the parent sees |
| 4 | A full-screen game for ten minutes, with a video playing in Chrome behind it | Ten minutes "Outside Chrome". The video is not shown as if it were on screen |
| 5 | As the child's standard account, try to install Firefox and a portable browser | Both refused. If not, the plan has failed |
| 6 | Childline in Chrome, then in Edge | No picture, address or record anywhere |
| 7 | Sleep, lid, clock set back, and a night asleep before an update | Gaps labelled. Pictures restart |
| 8 | On Linux with Wayland, two windows side by side. Read `chrome.windows.getAll()` | Note left and top. All zeros confirms the guess |
| 9 | On Flex, the steps in `INSTALL.md` | Same results as a Chromebook |

**Order:** test 9 first if an old laptop is to hand, because it might make the rest unnecessary. Then 1 and 5. If 5 fails, stop.

## Dead ends

- **An account-only set-up on Windows or Mac.** Guest mode walks round it.
- **A Mac profile installed by hand to approve screen pictures.** Apple does not allow that profile outside a management server. DOCUMENTED, link above.
- **Apple's free business management** ([launched 14 April 2026](https://www.apple.com/newsroom/2026/03/introducing-apple-business-a-new-all-in-one-platform-for-businesses-of-all-sizes/)) as that server. It is for businesses, and I found nothing saying a family qualifies. GUESS on eligibility. Even then it could not grant screen pictures.
- **Full Windows management from Google.** Not in the free plan. DOCUMENTED ([Google](https://support.google.com/a/answer/9250996?hl=en)).
- **Command-line switches to skip Chrome's sharing question.** The child starts the program and can start it without them. GUESS.

## Evidence against this advice

- A PC could arrive with little warning, and then "do nothing" is not a plan. That is why the table above leans on free tools that work without us.
- Windows may be easier to picture than a Chromebook: a small program could see everything, games included. If a parent decides that game pictures matter most, a Windows helper looks the simplest of the three. The help-site promise is the obstacle, not the code.
- Enrolled Chrome on Windows may prove as steady as a Chromebook for homework. I found nobody in our notes who has tried. Test 1 would show it.

## Still unknown

- Whether browser enrolment works on a free Google account exactly as Google's page describes.
- Whether Windows lets Family Safety block Edge completely.
- Whether Chrome obeys Apple's Ask to Browse.
- Whether AppLocker rules load cleanly on Windows 11 Home.

## Look again when

- a household is about to buy or be given a computer that is not a Chromebook
- Chrome Enterprise Starter opens, by the end of March 2027: re-read its limits
- 12 October 2027: the Windows 10 extension scheme ends
