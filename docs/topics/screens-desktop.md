# The whole desktop, once a minute: what worked

Date: 22 December 2026. Tested on a ChromiumOS test machine (version 160), with a fake managed user. **Nothing here has run on a real Chromebook or with a real child's account.** "Works" below means "worked on the test machine". Section 10 says what should carry over to a real laptop.

Checked again the same day against the saved pictures, raw records and Chrome 160 source. Corrections are listed in section 11.

## 1. Recommendation

**Build way 1: Leftajar rebuilds the desktop from its Chrome windows.**

It needs no click from the child, carries on by itself after a lock, and pictures the pages of overlapping windows and web apps in the right places. It is a close copy, not a true photograph: Files, Settings, menus and the shelf are missing or grey. One thing must be proven first. A simpler test extension did wake by itself each minute on this image (`vm-platform-tests.md`, section 5), but this one was held awake by my test tools, so the full picture job from a cold start is still to be tried.

The two ways that give a true picture both have a problem we cannot fix:

- **Google's "approved app" route is shut.** Our app is refused because it is not on a list that Google keeps. The picture is excellent once a developer flag is on, but that flag is for testing and is not something to leave on a child's laptop.
- **Screen sharing works, but every lock ends it.** Chrome does this on purpose (section 5). The child must then make three clicks before pictures start again.

Keep screen sharing in reserve, for use only if the grey boxes turn out to hide something that matters.

## 2. The three ways compared

Each way was tried over the same 16 scenes, one a minute. One of the 16 was the lock screen, where no picture is wanted.

| | 1. Rebuild | 2. Screen share | 3. Approved app |
|---|---|---|---|
| Works with ordinary policies, on the test machine | **Yes** | **Yes** | **No.** Refused. One refusal is saved as proof |
| Pictures made, of 15 unlocked minutes | 15 | 13 | 15, developer flag only |
| Clicks by the child | None | 3, and 3 more after each lock | None to take pictures, but I installed and opened the app by hand |
| True picture | Close copy | Yes | Yes |
| After unlock | Carries on by itself | **Stops** | Carries on by itself |
| After 75 seconds asleep, no lock (one try, nothing saved) | Carries on | Carries on | Share did not report ending, but I did not wait for a new picture |
| Help site on screen | That window is grey, the rest is kept | No picture that minute | **Was pictured.** The test app has no check |
| What the child sees | Nothing on screen | On the test machine, a small arrow by the clock. **A real laptop may show a fixed notice with a Stop button instead** (section 5) | "Your administrator is recording your screen", and an icon by the clock |

Way 1 shows the child nothing, so the promise that they are told rests on us. Leftajar should show them the last picture and say when it was taken.

## 3. The approved app

**Ordinary policies, no developer flag.** I built our own signed app and set the policies to install it and let it take pictures. Chrome accepted all the policies, then refused the app: "Not in the managed allowlist". It never downloaded it. Proof: `iwa-refused-no-flags.txt`.

**What the developer flag changes** (`IsolatedWebAppDevMode`):

- The policy install is **still refused**, with the same message (seen live, not saved).
- The app can be installed by hand from a developer page, and then it works. This needs developer tools to be allowed. The setting `DeveloperToolsAvailability=2`, tested for the children in `vm-platform-tests.md`, turns this route off. So our app is sound, and the list is the only thing seen stopping it.
- It took a true 1280 x 800 picture each minute, even while minimised. Pictures were 13 to 45 KB.
- Locking stopped it. The first try while locked was refused. It restarted by itself at the first minute after unlock, about 4 seconds late.

I did not use Chrome's switch that skips the list, or Google's own test app names. Both would be ways round Google's protection. How to ask Google for a place on the list is in `screens-desktop-source.md`. I would not wait for it.

## 4. What each picture showed

I looked at every picture beside the true screen of the same moment. "As the true screen" means I saw no difference except the clock, up to about 2 seconds apart (3 for the approved app in the first minute after unlock). A dot by dot check agreed: 0.15% of dots or fewer clearly differed, mostly the clock.

| Scene | 1. Rebuild | 2. Share | 3. Approved app, flag on |
|---|---|---|---|
| One page | Page right. Tab strip shows only the title, with no web address. Shelf grey | As the true screen | As the true screen |
| Three overlapping windows | Order and places right. Wallpaper grey | As the true screen | As the true screen |
| Installed web app over a page | Both right | As the true screen | As the true screen |
| Files over a page | Grey box named Files. Page behind right | As the true screen | As the true screen |
| Settings over a page | Grey box named Settings. Page behind right | As the true screen | As the true screen |
| Chrome split view | **Only the half in use.** Other half grey, name kept. Page drawn 13 dots too far right and 13 too low | As the true screen | As the true screen |
| Two windows side by side | Both right | As the true screen | As the true screen |
| Second desk | Page on desk one left out, as it should be. **Settings on desk one wrongly drawn** as a grey box behind | As the true screen | As the true screen |
| Full screen | Right | As the true screen | As the true screen |
| Launcher open | Launcher missing, but a note says something may be in front | As the true screen | As the true screen |
| Help site (a local stand-in) | Window grey, no name | No picture | Pictured |
| Floating video | **Video box missing, no note** | As the true screen | As the true screen |
| Quick settings open | **Panel missing, no note** | As the true screen | As the true screen |
| Four windows, one brought back with Alt+Tab | Order right | As the true screen | As the true screen |
| Locked | Skipped | Skipped | No picture |
| After unlock | Right | **None. The lock ended the share** | As the true screen |

Rebuilding took 0.3 to 2.6 seconds, longest with four windows. Pictures were 10 to 40 KB.

## 5. Screen sharing: what the child meets

- **Three clicks:** Start, the picture of the screen, Share. The picker opens on "Entire Screen".
- **Picking one window is caught.** Our page says "That was only one window" and fun stays shut.
- **Cancel is safe.** Fun stays shut and homework stays open.
- **Locking ends the share.** Fun pages then go to the Start page. Chrome's own code [stops every screen share on lock](https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/content/browser/renderer_host/media/video_capture_manager.cc#1049) on all its desktop versions, so expect the same on a real Chromebook.
- **Stop is unclear.** I pressed the item in the panel by the clock and the share went on. I did not find a Stop button, but did not search everywhere. The panel I saw is a video call feature that is [off unless ChromeOS turns it on for that model](https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/ash/constants/ash_features.cc#1484). Where it is off, ChromeOS instead shows [a fixed notice with a Stop button](https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/ash/system/privacy/screen_security_controller.cc#137). I have not checked which one any particular laptop gets. Assume the child can stop the share with one press. Our own page should have a plain Stop either way.
- The screens-only picker is simpler, but still needs a click on the picture and on Share, and depends on its page staying open.

One small fault: after the lock, our page still said "Fun time is open" although it was shut.

## 6. Fix in way 1 before real use

1. **Windows on another desk.** Chrome cannot say which desk Files or Settings is on. Label those boxes "may be on another desk".
2. **Split view.** Correct the 13 dot error. Say plainly that half the screen was not seen.
3. **Floating video and panels.** The code gives no sign that it missed them. Say so in the parent's help text.
4. **Web address.** Write it on the picture, since the real address bar is not shown. Leave it off for help sites.

For a shared Google Doc, way 1 should show the open page. If two Docs are side by side in a split view, only the one in use is seen. I used plain test pages, not real Google Docs.

## 7. Still to try on a real Chromebook

In this order. The first four decide whether way 1 is good enough.

1. A child's real managed account, with the extension set in the Admin console. **Leave it for an hour untouched by developer tools.** My test tools kept this extension awake, so the picture job from a cold start is not proven here.
2. A real Google Doc, alone and in split view.
3. **A streamed game.** Does it show, or is it black? Try it in a tab, full screen, and as an installed app.
4. **An Android app.** I expect way 1 to miss it or show a grey box. The test machine had no Android.
5. Only if sharing is wanted: see whether the laptop shows the video call panel or the notice with Stop. Press Stop and check fun shuts.
6. Lid shut for ten minutes, then a night, with the lock screen on.
7. A film from a paid service. It may be black.
8. Camera and Gallery, a side panel, and a second display.
9. Battery use and speed over an afternoon.
10. A restart: is the window order still right?

## 8. How far to trust this

- **The true screen** came from ChromeOS's own screenshot tool, run at the same moment. The virtual machine's screen dump was sometimes slow to update in early tries, so I did not rely on it alone. In the two full runs they agreed in all 32 scenes, with 0.15% of dots or fewer clearly different.
- **The extension was held awake** by developer tools in both runs. Chrome normally stops it after about 30 seconds idle and wakes it for the next minute. A simpler extension with a 60 second alarm was seen to do that on this image without developer tools. This one was not, and ways 1 and 2 both depend on it. That earlier test also found that **setting the clock back stops the alarm completely**, so pictures would stop until the extension reloads itself.
- **Test changes to the extension:** it sent each picture to a local test server and started on the whole minute. The changes are in `rig/extension-test-changes.diff`.
- **The test machine** ran with test settings that a real laptop lacks, such as a pretend policy server. The developer flag in section 3 was separate, and off for the first run.
- **The first sign-in failed**, after I restarted the machine during its first start. A fresh disk fixed it. Every later sign-in worked.
- **One slip:** while setting up the Childline stand-in, one test request went to the real address on an unused port. It got no reply and held no personal details. After that the name pointed at the test machine only.
- **Sleep** was one 75 second test, and the screen did not lock on waking. No record was saved. If the laptops lock when the lid shuts, way 2 will stop each time.

## 9. Proof

Everything is in `docs/desktop-shots`:

| File | Shows |
|---|---|
| `run-a-ordinary/00` to `15.webp` | True screen, way 1, way 2, side by side. No developer flag |
| `run-b-developer-flag/00` to `15.webp` | True screen, way 1, way 3. **Developer flag on** |
| `minutes.txt` in each | What was made each minute, and when |
| `iwa-refused-no-flags.txt` | The refusal |
| `iwa-dev-flag-recording-notice.png` | The notice a child would see |
| `share-real-picker.png`, `share-what-the-child-sees.png` | Chrome's picker, and the panel by the clock |
| `screendump/` in each run folder | The virtual machine's own screen dumps |
| `true-screen-differences.txt` | The dot by dot check of ways 2 and 3 |
| `rig/` | The scripts and container settings |

The lock and sleep results here replace the "Unknown" rows in `screens-desktop-fallbacks.md`. That report found nothing that stops a share on lock because it read a different file.

## 10. What should carry over to a real, unenrolled Chromebook

These are readings of source and documents, not tests.

| Claim | Likely on a real one? | Why |
|---|---|---|
| Our own extension can be installed by user policy, without enrolment | Likely | The block on extensions from outside the Web Store is [built for Windows and Mac only](https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/extensions/extension_management.cc#544). The test used a pretend policy server with its signature check off, so the real Admin console and a free account are unproven |
| Way 1 pictures each window | Likely | Ordinary extension features. I know of no rule tied to Google branding, but did not search all of Chrome |
| Way 1 speed | Unknown | The test machine is not a cheap laptop |
| Way 2 ends on lock | Very likely | Shared Chrome code |
| Way 2 looks the same to the child | **Do not assume it** | Depends on the model (section 5) |
| Way 3 is refused | Very likely | The [list check](https://chromium.googlesource.com/chromium/src/+/160.0.8195.16/chrome/browser/web_applications/isolated_web_apps/policy/isolated_web_app_installer.cc#172) has no exception for enrolment or branding |
| Way 3 works with the developer flag | Unknown, and not wanted | Seen only on the test machine, with developer tools forced on |

## 11. Corrected on checking

- Split view error: 13 dots each way at full size, not 8. On the shrunken comparison picture it is about 8.
- The two "true screen" sources differ by up to 0.15%, not under 0.12%.
- "Refused at every sign-in" now says one refusal is saved.
- Waking each minute was partly tested before, by a simpler extension.
- The arrow and panel in way 2 may be missing on a real laptop, which may show a Stop button instead.
- Lock ending the share is Chrome's design, not a quirk of the test machine.
