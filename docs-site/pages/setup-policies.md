---
nav: 4. Policies
title: *Policies*
lede: What Google sends to the laptop. Leftajar itself, a block on every other extension, and the settings around them.
---
Do this in **Devices > Chrome**. If it is not in your menu, look for **Chrome browser**. Look first at **Account > Domains > Manage domains**: your domain must say **Verified**, or Google may send no policies.

**Choose `Leftajar` on the left before every change on this page.** The button may say **Override** in place of **Save**. That is right.

## Leftajar itself

1. Open **Apps & extensions > Users & browsers**.
2. Choose **+**, then **Add from Chrome Web Store**, and find your item by its ID. [The extension](setup-extension.html) says where the ID comes from.
3. Choose the new row, and set these in the panel on the right:
   - **Installation policy**: **Force install + pin**. The pin is the sign the child sees. Do not choose the one without a pin, or the one that lets users turn it off.
   - **Policy for extensions**: paste this, with your own address. Keep the `"Value"` part, because Chrome refuses the setting without it.
     ```json
     { "serverUrl": { "Value": "https://leftajar.example.com" } }
     ```
   - **Permissions and URL access**: block the permissions listed under [What the laptop should show](#what-the-laptop-should-show). Chrome gives an extension that you force any new permission without asking anybody. This makes it refuse a Leftajar that asks for one of those.
4. Save. Open another row, come back, and check that the address is still there.

@@shots adminExtension

## Every other extension

A game, a VPN or a web viewer can come as an extension, and an extension’s own pages are never pictured.

1. Open **Apps & extensions > User app settings**, then **Allow/block mode**.
2. For the Chrome Web Store choose **Block all apps, admin manages allowlist**.
3. On the same page, set **Isolated Web App installation** to **Block manual installation of Isolated Web Apps**.
4. If the school needs an extension, add that one by ID and allow it. Add nothing else.

From now on Leftajar runs only because it has a row of its own. After any change to that row, look at `chrome://extensions` on the laptop.

@@shots adminBlockAll

## The settings around it

Open **Settings > User & browser settings**. Find each row with the search box at the top. The names in `code` are Google’s own and do not change, so search for those if a row has moved.

**No real child without the adult-site filter, SafeSearch and the YouTube row.** Outside schools, Google turns on none of them.

### So that Leftajar cannot be got round

| Setting | Choose | Policy | Value |
|---|---|---|---|
| Incognito mode | Disallow incognito mode. Leave its list of addresses empty | `IncognitoModeAvailability` | `1` |
| Screenshot | Leave it on **Allow**. Turning screenshots off turns the pictures off | `DisableScreenshots` | `false`, or not set |
| Task manager | Block users from ending processes | `TaskManagerEndProcessEnabled` | `false` |
| Multiple sign-in access | Block multiple sign-in access | `ChromeOsMultiProfileUserBehavior` | `not-allowed` |
| Sign-in to secondary accounts | Block users from signing in to or out of secondary Google Accounts. Leave it open only for a child who needs another Google account here | `SecondaryGoogleAccountSigninAllowed` | `false` |
| Managed account as secondary account | Block addition of a managed account as secondary account (in-session) | Not shown on the laptop | |
| Extensions page developer mode | Do not allow | `ExtensionDeveloperModeSettings` | `1` |
| Developer tools | Never allow use of built-in developer tools | `DeveloperToolsAvailability` | `2` |
| User management of installed CA certificates | Disallow users from managing certificates | `CACertificateManagementAllowed` | `2` |
| URL blocking, **Blocked URLs** | Each on its own line, with no quotes or commas | `URLBlocklist` | `["file://*", "data://*", "javascript://*", "view-source:*", "chrome://set-time", "chrome://flags", "chrome://kill", "chrome://inspect", "chrome://chrome-urls", "chrome://serviceworker-internals", "chrome://net-export", "chrome-untrusted://terminal", "chrome-untrusted://crosh", "chrome-untrusted://file-manager/untrusted_resources/files_video_content.html"]` |

### So that there is only Chrome, and web apps

Leftajar can picture and limit what runs in Chrome. It cannot see any other app, so turn the others off.

**Set every row here, even if it looks right already.** Google’s defaults can differ on a laptop that is not enrolled, and yours is not. There, Google allows Linux until you block it.

| Setting | Choose | Policy | Value |
|---|---|---|---|
| Disabled system features | Camera, Scanning, Canvas, Crosh, Explore, Gallery, Terminal, Recorder, Key shortcuts, Gmail, Google Chat, Calculator and Text editor | `SystemFeaturesDisableList` | `["camera", "scanning", "canvas", "crosh", "explore", "gallery", "terminal", "recorder", "key_shortcuts", "gmail", "google_chat", "calculator", "text_editor"]`, in any order |
| Linux virtual machines | Block usage for virtual machines needed to support Linux apps for users | `CrostiniAllowed` | `false` |
| Command line access | Disable VM command line access | `VmManagementCliAllowed` | `false` |
| SSH in terminal system app | Disable SSH in terminal system app | `SystemTerminalSshAllowed` | `false` |
| Android apps on unaffiliated devices. This one is in **Apps & extensions > User app settings** | Do not allow users on unaffiliated devices to use Android apps | `UnaffiliatedDeviceArcAllowed` | `false` |

**These stay on, and are never pictured or limited:**

- **Files.** Google has no switch for it.
- **Settings.** The child needs it for Wi-Fi.
- **Print jobs.** It shows what is waiting to print.

**Web apps** are websites that open in a window of their own. Leave **Web app installation by users** on **Allow**. Leftajar pictures and limits them as it does tabs. On a Chromebook I have seen one pictured. **Unproven** there: a limit on one.

### So that no call is pictured

A call can start inside Gmail or Google Chat, where Leftajar may not notice it, and then it could be pictured. For now, add these to **Blocked URLs** too, each on its own line:

```
meet.google.com
mail.google.com
chat.google.com
```

Turning Gmail and Google Chat off in the table above removes only their apps. This shuts the websites. Ask the school first if lessons use Meet. While Google blocks it, allowing Meet in Leftajar does not open it.

### So that the web is safer

| Setting | Choose | Policy | Value |
|---|---|---|---|
| SafeSites URL filter | Filter sites for adult content. Google is sent each address, to check it | `SafeSitesFilterBehavior` | `1` |
| SafeSearch | Always use Safe Search | `ForceGoogleSafeSearch` | `true` |
| Restricted Mode for YouTube | Strict. Use Moderate (`1`) only if a school video is refused | `ForceYouTubeRestrict` | `2` |
| Generative AI policy defaults | Do not allow GenAI features. This does not block AI websites | `GenAiDefaultSettings` | `2` |
| Safe Browsing protection | Standard protection | `SafeBrowsingProtectionLevel` | `1` |
| Safe Browsing warnings | Do not allow user to bypass | `DisableSafeBrowsingProceedAnyway` | `true` |
| Download restrictions | Block malicious downloads | `DownloadRestrictions` | `4` |
| Notifications | Do not allow any site to show desktop notifications | `DefaultNotificationsSetting` | `2` |

### Films

These make Leftajar the player for every film, so that a film counts as fun and shuts at bedtime. Do them after Leftajar is on the laptop. `YOUR-ID` is your item’s ID, in small letters.

| Setting | Choose | Policy | Value |
|---|---|---|---|
| Default handlers for file extensions | Leftajar, for each kind of film | `DefaultHandlersForFileExtensions` | `[{"policy_id": "YOUR-ID", "file_extensions": ["mp4", "m4v", "mkv", "webm", "mov", "avi", "mpg", "mpeg", "ts", "wmv", "flv"]}]` |
| Network file shares, if your films are on one | The share’s address, as `\\server\folder`, and to add it by itself | `NetworkFileSharesPreconfiguredShares` | `[{"share_url": "\\\\server\\folder", "mode": "pre_mount"}]` |
| An icon for films. This one is in **Apps & extensions**: add it by URL, force it, and pin it | `chrome-extension://YOUR-ID/film.html`, in a window of its own | `WebAppInstallForceList` | `[{"url": "chrome-extension://YOUR-ID/film.html", "default_launch_container": "window"}]` |

- **The first time,** Chrome asks whether to open Leftajar. Tick the box to remember it, and it stops asking.
- **The space bar in Files** plays a film too, uncounted. The last of the [blocked addresses](#so-that-leftajar-cannot-be-got-round) shuts that, and Gallery is off already. Pictures and PDFs still preview.
- **A share is added when the child next signs in.** Give it to children read-only. They can open everything in it.
- **A film plays from the share** and is not copied, so it needs the home Wi-Fi. [Before a trip](use-trip.html#films) has the way to keep one.
- **The icon is a plain letter F.** Chrome does not take a better one from an extension. **Unproven:** adding it in the Admin console. I tried the policy on a test machine only.
- **Films in 4K** may be too much for a small laptop when they need VLC’s engine.

### So that the laptop is locked, and a PIN opens it

| Setting | Choose | Policy | Value |
|---|---|---|---|
| Idle settings: Lock screen on sleep or lid close | Lock | `ChromeOsLockOnIdleSuspend` | `true` |
| Quick unlock | PIN | `QuickUnlockModeAllowlist` | `["PIN"]` |
| Lock screen PIN | Do not allow users to set a weak PIN | `PinUnlockWeakPinsAllowed` | `false` |
| Account recovery | Activate. Do this before anybody makes a PIN | `RecoveryFactorBehavior` | `true` |

@@shots adminSetting

If the console shows **Initial sign-in** and **Enrollment permissions**, choose the answers that never enrol a device. This guide does not enrol the laptop, and enrolling one wipes it.

Leave these alone:

- **Google online login frequency** and **Google online unlock frequency**. A number of days there locks a child out on a trip with no internet.
- **Browser history** and **Clear browser history**, so that a child can delete a visit.
- **Block sensitive internal Chrome URLs**. It would hide `chrome://policy`, which you need.

## Help sites must always open

Put every help site in **URL blocking**, in the box for exceptions (`URLAllowlist`). That overrules both the blocked list and the adult-site filter. Leftajar cannot open what Google shuts. One name on each line:

@@helpsites

**After every change to these policies,** open `chrome://policy` on each laptop, choose **Reload policies**, then open childline.org.uk. If it does not open, undo the change.

@@shots adminUrls

## Two more places

- **Apps > Additional Google services** and **Security**: [Before a real child](child-before.html) has these.
- **Chrome Sync.** A visit to a help page can be copied to the child’s Google account. If the console offers it, leave browsing history and open tabs out of sync: `SyncTypesListDisabled` should then be `["typedUrls", "tabs"]`. Leave extensions in. **Unproven.**

## A printer

1. Open **Devices > Chrome > Printers** and choose `Leftajar`.
2. Choose **Add a printer**. Use **Driverless configuration** if the printer can do it, and give its name on your network and not its number, which can change.
3. Open its row, then **Permissions**, and turn on **Allow for users in this organization**. Without this no child sees it.

To offer ready-made choices, such as “A4 black, double-sided”, add the same printer again under that name and allow only those values. A child’s last choice overrules a default. The print window on a real Chromebook shows them. **Unproven:** paper coming out.

## What the laptop should show

[On the laptop](setup-laptop.html), you will look at `chrome://policy`. Leftajar’s own entry should hold these:

| Policy | Value |
|---|---|
| `ExtensionSettings`, under your item’s ID | `installation_mode` is `force_installed`, and `toolbar_pin` is `force_pinned` |
| `blocked_permissions` | `["browsingData", "clipboardRead", "contentSettings", "cookies", "debugger", "desktopCapture", "downloads", "history", "identity", "management", "nativeMessaging", "pageCapture", "privacy", "proxy", "sessions", "tabCapture", "userScripts", "webRequest"]` |
| `ExtensionInstallBlocklist` | `["*"]` |
| Leftajar’s own `serverUrl` | `https://leftajar.example.com` |

Do not add `declarativeNetRequest`, `scripting` or `tabs` to the blocked permissions. Leftajar needs them, and Chrome would refuse to install it.
