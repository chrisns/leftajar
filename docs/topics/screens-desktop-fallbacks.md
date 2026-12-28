# Whole-screen pictures: the fallbacks

Date: 22 December 2026. For use if the approved-app route (getAllScreensMedia) does not work on a laptop.

**[ran]** I saw it in headless Chromium 151 on a desktop computer. **[source]** read in Chromium source, main branch today unless a version is given. **[docs]** documentation. **[search]** seen only as a search extract, because Google's help site refused my requests. **[expect]** my reasoning. **Nothing here has run on a Chromebook.**

## 1. The answer

1. **Best fallback: rebuild the screen from its Chrome windows.** No click, no prompt, no device licence. It works in Chromium today. With Android and Linux off, almost everything a child reads, writes or plays is in a Chrome window, including a shared Google Doc.
2. **It is not a true photograph.** It cannot picture Settings, Files, Camera, Gallery, menus, the shelf, or the second half of a split Chrome window. Those become grey boxes or notes.
3. **Asking the child to share the screen gives a true picture, at a price:** about three clicks each time they sign in, and again whenever sharing stops. "No sharing, no fun; homework stays open" works in the prototype. Keep it in reserve.
4. **Google's admin tools are not a fallback.** They need an enrolled laptop, and none gives a routine picture of a signed-in child's screen.

**Do next:** try way 1 on one laptop, using the list in section 7. Build way 2 only if the grey boxes turn out to hide something you care about.

## 2. Compared

| | 1. Rebuild | 2. Screen share | 3. Admin tools |
|---|---|---|---|
| Child must click | Never | Each session, and after every stop | Yes, for a signed-in child |
| Needs an enrolled device | No | No | Yes, except Remote Support by code |
| Child can stop it | No, if the extension is force-installed | Yes, by design. Fun then shuts | Yes |
| True picture | Close copy, taken over 1 to 5 seconds | Yes | Yes, live |
| Help site on screen | That window is grey, the rest is kept | The whole picture is skipped | Would be seen |
| Second display | Yes | One share for each display | Not checked |

## 3. Way 1: rebuild from windows

Chrome lists each window's position, size and state. The extension pictures each window that shows, then draws them in place. Chrome allows two pictures a second across the whole extension; a third is refused **[ran]**. One window took between 0.2 and 2.5 seconds over five runs, measured just after the browser started. A screen showing five windows, three of which could be pictured, took about 3 **[ran, on a desktop computer]**. The prototype stops at eight.

| Case | What happens | Evidence |
|---|---|---|
| Overlapping windows | Drawn in order. **Chrome does not give the stacking order**, so it is worked out from which was used last. After a restart it is partly a guess, and the picture says so | [ran] with use order supplied by the test |
| Fully covered window | Not pictured. Listed by title | [ran] |
| Minimised | Listed by title, not drawn | [ran] |
| Installed web app window | Pictured. Chrome calls it type "app". Its docs say apps are left out unless asked for; Chromium 151 listed them anyway, so the code asks | [ran] with an app-style window; a true install was refused in the test. Same type for both [source, also 158] |
| Two windows side by side | Both pictured | [expect] They are ordinary windows |
| Chrome's own split view (two tabs in one window) | **Only the half in use is pictured.** The other is a grey box, and its title is recorded | Position tested without a browser. 151 cannot create a split from code; 158 can [source] |
| Side panel | Grey box. Which side is a guess | Tested without a browser |
| Second display | One picture for each | [ran] with two pretend displays |
| Virtual desks | Chrome does not say which desk a window is on. The code asks each page whether it is hidden. ChromeOS should answer correctly [source] | **Not proven.** On the test computer even a minimised page said "visible" |
| Settings, Files, Camera, Gallery | Grey box with the name, if ChromeOS lists the window | Settings [ran]. Others [expect] |
| Something that is not a Chrome window | Not seen. If no Chrome window has focus while the laptop is in use, a note says so | [expect] |
| Floating video (picture in picture) | Not seen. The page it came from is | [expect] |
| Locked | No picture | Written, not run |

**Help sites.** The window becomes a grey "Not pictured" box, the same as a page still loading or a failed picture. A help site inside another page counts too **[ran]**. A help window that is covered or minimised is left out of the list. If the page changes mid-picture, the picture is thrown away.

**Leave the camera grey.** A child in pyjamas on a video app is not what you are looking for.

**Do not turn on "DisableScreenshots".** It blocks these pictures too **[docs]**.

## 4. Way 2: one screen share per session

**What the child does.** Press Start, pick the picture of the whole screen, press Share. The first is our button; the other two are Chrome's. A classroom product (Senso) describes the same steps on Chromebooks, and also returns to a locked page if the pupil presses Stop **[docs, D5]**.

**Can the picker be skipped?** No supported way found for an extension. One policy removes the need for a click *before* the picker, not the picker itself **[docs]**.

**Can whole-screen be required?** Yes, in two ways:
- The normal picker (`getDisplayMedia`) can prefer the whole screen but still offers tabs and windows. The code checks what was picked and drops anything else **[ran]**.
- The extension picker (`desktopCapture`, source "screen") offers screens only **[docs]**. The code is there but not run. Its share belongs to the page that asked, so closing that page ends it **[expect]**.

The first is better. A hidden extension page holds the share, so the start page can be closed **[ran]**. The child's click does reach that hidden page **[ran]**.

| Event | What happens | Evidence |
|---|---|---|
| Child refuses | Fun stays shut. Homework and help open | [ran] |
| Child presses Chrome's Stop | The share ends, fun shuts | Our reaction [ran] with a pretend event. The real button was not pressed |
| Extension worker stopped by Chrome | Share carries on | [ran], worker really restarted |
| Hidden page dies | Fun shuts at the next check, within a minute | [ran], check triggered by hand |
| Browser restarts or child signs out | Share gone, fun shut, child must click again | Browser restart [ran]. Sign-out [expect] |
| Extension updates | Share lost, click again | [expect] Delay updates to the next restart |
| Screen locks | **Unknown.** I found nothing in the capture code that stops a running share on lock, so it may show the lock screen. The code skips pictures while locked | [source], read at 158 and main |
| Laptop sleeps | **Unknown.** If the share ends, the child clicks again | Test |
| Second display plugged in | Not shared until the child shares it. The prototype holds only one share, and does not notice | Gap |

**Is "refuse means no fun" fair?** Yes, if it is explained and the refusal costs nothing else. A Stop button that works is honest. The cost is nagging: a young child will meet Chrome's picker every day, and will learn to press Share on demand. That is a poor habit to teach, and my main reason for putting this second.

**One gap to close before real use:** the rule stops new fun pages opening. A game already open when sharing stops needs the main extension's cover.

**Help sites.** The code looks before and after each still. If a help site may be showing, it keeps no picture for that minute **[ran]**. The share itself continues, so the laptop still shows "sharing" while the child is on Childline. Tell them it takes no picture there.

## 5. Way 3: Google's own remote tools

| Tool | Shows the screen? | Enrolled device? | Use here |
|---|---|---|---|
| Admin "take a screenshot" | Only in kiosk mode [docs] | Yes | No |
| Admin remote desktop, shared | Live view and control. A signed-in user is shown a request to accept [source; search]. The user must belong to the same organisation as the device [source]. Eight hours at most [source] | Yes | Helping, not oversight |
| Admin remote desktop, private | Only with nobody signed in [source] | Yes | No |
| Class tools (Google Classroom) | Teachers can view pupils' screens | Managed Chromebooks, Education Plus [search] | Not available to a family |
| Remote Support by code | Live, with the person at the laptop taking part. ChromeOS 97 or later is covered by its policy [docs] | None found. **Check** | Handy for "it's broken" |

Reports in the Admin console were not checked for screen content.

## 6. What is still missed, with Android and Linux off

| | 1. Rebuild | 2. Share | 3. Admin remote desktop |
|---|---|---|---|
| Websites, Docs, web apps | Seen | Seen | Seen live only |
| Other half of a Chrome split view | **Missed**, title kept | Seen | Seen live only |
| Settings, Files, Gallery | **Missed**, name kept | Seen | Seen live only |
| Launcher, menus, notifications, shelf | **Missed** | Seen | Seen live only |
| Floating video | **Missed** | Seen | Seen live only |
| Second display | Seen | Only if shared too | Not checked |
| Guest mode, another account, sign-in screen | Missed | Missed | Partly |
| Protected films (may show black) | Test | Test | Test |
| Anything shorter than a minute | Mostly missed | Mostly missed | Missed |
| Incognito | Turn it off by policy | Seen, but no page checks, so a help site there would be pictured. Turn it off | Seen live only |

"Seen" for ways 2 and 3 is **[expect]**: my share test used a pretend screen.

Policy can hide Camera, Gallery, Terminal and others one by one (`SystemFeaturesDisableList`) **[docs]**. Fewer apps means fewer grey boxes. I would hide Terminal, and leave Camera alone.

## 7. Test on one laptop, in this order

1. Open a Doc, a web app, Settings, Files and Camera. Does the rebuilt picture list all five, in the right places?
2. Put a window on a second desk. Is it left out?
3. Split one Chrome window in two. Is the box on the correct side?
4. Click between four overlapping windows. Is the order right?
5. Open the launcher. Does the note appear?
6. Play a film. Is the picture black?
7. Only if way 2 is wanted: press Start, count the clicks, then try Stop, lock, lid shut for ten minutes, and a second display.

## 8. What I ran

`prototypes/desktop-capture`: 6 layout tests pass, and `try.mjs` completed every scene. The shared screen was Chromium's own test pattern: running it for real would have captured the screen of the computer I was working on. So Chrome's real picker and Stop button were never used.

One finding to treat with care: Chromium 151 allowed a share request with no click **[ran]**, and source marks that click rule as experimental at 158 and main. General web guidance says a click is required. The design uses a click anyway.

## Sources

Read 22 December 2026. Source paths are under https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/ and "158" means tag 158.0.8127.138.

- D1. Tabs: https://developer.chrome.com/docs/extensions/reference/api/tabs
- D2. Desktop capture: https://developer.chrome.com/docs/extensions/reference/api/desktopCapture
- D3. Screen capture from an extension: https://developer.chrome.com/docs/extensions/how-to/web-platform/screen-capture
- D4. Device commands: https://developers.google.com/workspace/admin/directory/reference/rest/v1/customer.devices.chromeos/issueCommand (kiosk limit: see `docs/research/platform-apis.md`, 9.3)
- D5. Senso, share screen on Chromebooks: https://support.senso.cloud/support/solutions/articles/79000116225-lock-screen-share-on-chromebooks
- D6. Search extracts only: https://support.google.com/chrome/a/answer/9547497 (remote desktop), https://support.google.com/chrome/a/answer/16058433 and https://blog.google/outreach-initiatives/education/class-tools-chromebook/ (Class tools)
- S1. Picture limit: chrome/browser/extensions/api/tabs/tabs_api.cc. Window types: chrome/browser/extensions/browser_extension_window_controller.cc
- S2. Hidden pages: content/browser/web_contents/web_contents_view_aura.cc
- S3. Pickers: chrome/browser/media/webrtc/display_media_access_handler.cc, chrome/browser/extensions/api/desktop_capture/desktop_capture_base.cc
- S4. Running share: content/browser/media/capture/aura_window_video_capture_device.cc. Hidden page lifetime: extensions/browser/api/offscreen/lifetime_enforcer_factories.cc
- S5. Click rule: third_party/blink/renderer/platform/runtime_enabled_features.json5
- S6. Remote desktop: chrome/browser/ash/policy/remote_commands/crd/device_command_start_crd_session_job.cc and crd_remote_command_utils.cc
- P1. Policies, under components/policy/resources/templates/policy_definitions/: Miscellaneous/DisableScreenshots.yaml, Miscellaneous/ScreenCaptureWithoutGestureAllowedForOrigins.yaml, Miscellaneous/SystemFeaturesDisableList.yaml, RemoteAccess/RemoteAccessHostAllowRemoteSupportConnections.yaml
