# Platform APIs: what an MV3 extension can and cannot do on ChromeOS

Research date 2026-12-22. ChromeOS is mostly serving Chrome 158 as stable today (307 device models in https://chromiumdash.appspot.com/cros/fetch_serving_builds?deviceCategory=ChromeOS); Windows stable is moving from 159 to 160.

## How this was checked

- Every URL below was opened and read. Dates are the "Last updated" stamp where the page shows one. Google Help pages show no date.
- Chromium links are pinned to commit 3b93884b574a (main, 2026-12-22, M162). The policy YAML files there are the source of the public policy list. "Same at 158" means I also read the file at tag 158.0.8127.138.
- Nothing was run on a real Chromebook. No Admin console tenant was available. Items marked **TEST** need a device or tenant before anyone relies on them.
- Labels: [D] documented, [S] read in source, [I] my inference.

## The short version

1. The dividing line is not the extension API. It is **how the extension is installed**. A policy force-installed extension on a managed account gets blocking webRequest, managed config, enterprise APIs, no uninstall, and no DevTools on itself by default. A parent-approved extension on a Family Link account gets none of those.
2. Near-live view is realistically **JPEG stills of the active tab at up to 2 per second**. Silent full-screen video is not available to an extension on ChromeOS.
3. No extension can lock the screen, sign a child out of a normal session, or see Android apps, Linux, ChromeOS system apps, guest sessions or other accounts.
4. **Device enrolment closes most of those gaps**, and needs an upgrade licence per device: guest off, sign-in allowlist, a weekly device curfew, reboot, disable, forced re-enrolment. Managed user accounts alone (Cloud Identity or Workspace) cover browser policy but leave the "just use Guest" hole open.
5. The daily-quota screen time that Family Link does is not exposed in the Admin console help. That has to be built.

## 1. Extension capability table

| Need | Not force-installed | Force-installed by policy | Hard limits |
|---|---|---|---|
| Still image of active tab | Yes, with <all_urls> | Yes | 2 calls/s; active tab of a window only; not chrome:// pages |
| Silent tab video (tabCapture) | Only after a click on the extension in that tab | Same | Policy install gives no exemption |
| Whole-screen capture | Picker every time | Picker every time | No policy found that suppresses the picker for an extension |
| CDP screencast (chrome.debugger) | Yes, with warning bar and Cancel | Yes, no bar [S] | **TEST**; see 2.4 |
| List, close, open, focus tabs | Yes | Yes | Own profile only |
| Block sites (DNR) | Yes | Yes | 30,000 dynamic safe rules |
| Blocking webRequest | No | Yes | Force-installed only |
| Idle and lock detection | Yes | Yes | 15 s minimum; input-based |
| Lock or sign out | No | No (managed guest session exit only) | |
| Notifications | Yes | Yes | |
| storage.managed | No values | Yes | Read-only |
| enterprise.deviceAttributes | No | Yes, empty unless user is affiliated | ChromeOS only |
| Incognito | Off until user enables | Off until user enables | Turn incognito off by policy |

## 2. Near-live screen view

### 2.1 tabs.captureVisibleTab

- [D] MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND is 2. Captures the active tab in the given window. Needs <all_urls> or activeTab. Restricted pages (chrome:, other extensions, data:) need activeTab, so background capture of them fails. https://developer.chrome.com/docs/extensions/reference/api/tabs (2026-11-09). The quota is one bucket for the extension, not one per window [S]: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/extensions/api/tabs/tabs_api.cc#L2816-L2829
- No prompt is described on that page.
- The DisableScreenshots policy blocks screenshots by "keyboard shortcuts or extension APIs": https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/DisableScreenshots.yaml **Do not turn on the "Screenshot" restriction for the children: it would blind the parent view.**
- Both earlier codebases use this call: OSM php/ExtensionSource/background.js:558 and :567; the earlier project's apps/extension/src/capture.ts:105.

### 2.2 tabCapture

- [D] "It can only be called after the user invokes an extension". The only documented bypass is the --allowlisted-extension-id command-line flag. https://developer.chrome.com/docs/extensions/reference/api/tabCapture (2026-12-18)
- [S] The check has no policy-install branch: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/extensions/api/tab_capture/tab_capture_api.cc#L256-L264 (same at 158)
- [I] A flag is practical on a Windows, Mac or Linux launch shortcut. It is not on a normal-mode Chromebook.

### 2.3 desktopCapture and getDisplayMedia

- [D] chooseDesktopMedia "Shows desktop media picker UI": https://developer.chrome.com/docs/extensions/reference/api/desktopCapture (2026-10-29). getDisplayMedia "triggers the dialog box": https://developer.chrome.com/docs/extensions/how-to/web-platform/screen-capture (2023-04-14)
- [D] The capture policies control whether a site may prompt, not whether it may skip the prompt: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/ScreenCapture/ScreenCaptureAllowed.yaml and https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/ScreenCapture/ScreenCaptureAllowedByOrigins.yaml
- [D] ScreenCaptureWithoutGestureAllowedForOrigins removes the click requirement only: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/ScreenCaptureWithoutGestureAllowedForOrigins.yaml
- [D] The one prompt-free route is getAllScreensMedia, which is for **Isolated Web Apps**, not extensions, ChromeOS 130+: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/ScreenCapture/MultiScreenCaptureAllowedForUrls.yaml It is the only sanctioned path I found to unprompted whole-screen capture. It means building and policy-installing a separate Isolated Web App. **TEST** before considering it.

### 2.4 chrome.debugger (possible, not recommended first)

- [D] The Page domain is available through chrome.debugger, and a warning bar with Cancel is shown: https://developer.chrome.com/docs/extensions/reference/api/debugger (2026-12-08)
- [S] The bar is suppressed for policy-installed extensions: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/extensions/api/debugger/debugger_api.cc#L735-L748 (same at 158). The docs page does not mention this exemption.
- [I] So a force-installed extension could stream one tab with Page.startScreencast without a prompt. **TEST.** It fails if DevTools are disallowed, because that policy also covers chrome.debugger: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/DeveloperToolsAvailability.yaml It also grants full page control, a poor trade for a child's laptop.

### 2.5 Offscreen documents

- [D] One per extension, only chrome.runtime available inside, and no lifetime limit except for AUDIO_PLAYBACK (30 s without sound): https://developer.chrome.com/docs/extensions/reference/api/offscreen (2026-11-10). Useful for WebRTC, canvas resizing and diffing. It gives no extra capture permission.

**Design consequence.** Build "live view" as on-demand stills: a slow heartbeat normally, 1 frame every 1 to 2 seconds while a parent is watching. Tell the parent what cannot be seen.

## 3. Tabs and blocking

- DNR limits [D]: 30,000 dynamic rules, of which at most 5,000 "unsafe"; 5,000 session; 1,000 regex; 30,000 guaranteed static. Block, allow, allowAllRequests and upgradeScheme are safe; redirect is not. https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest (2026-10-29); constants https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/common/api/declarative_net_request.webidl#L888-L933 ; safe test https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/browser/api/declarative_net_request/utils.cc#L918-L926
- A redirect to a friendly "ask a parent" page is an unsafe rule, so that style is capped at 5,000 dynamic rules. Fine for a family.
- DNR "only applies to requests that reach the network stack" [D], so [I] it does not close a page already open and does not see in-page navigation. Pair every rule change with a sweep of tabs.query, and use webNavigation.onHistoryStateUpdated for single-page sites such as YouTube: https://developer.chrome.com/docs/extensions/reference/api/webNavigation (2026-10-29)
- webRequestBlocking in MV3 is for policy-installed extensions only [D]: https://developer.chrome.com/docs/extensions/reference/api/webRequest (2026-12-01). [S] "Policy" means force-installed locations: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/common/api/_permission_features.json#L872-L881 and https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/common/manifest.h#L79-L84 OSM depends on it (background.js:713).
- **Recommendation:** use DNR as the base. Rules persist across browser sessions and are enforced by the browser while the worker is asleep or the server is down.
- Policy URLBlocklist (1,000 entries) is a stronger floor under the extension: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/URLBlocklist.yaml Android apps "can't be forced" to honour it.

## 4. Time tracking and staying alive

| Mechanism | Current fact | Source |
|---|---|---|
| Service worker idle | Stops after 30 s idle; one task max 5 min; events and API calls reset it | https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle (2023-05-02) |
| Alarms | Minimum **1 second** since Chrome 153; was 30 s. May be delayed. Missed alarms fire once on wake | https://developer.chrome.com/docs/extensions/reference/api/alarms (2026-12-04); source at tags 152.0.7977.85 (30 s) and 153.0.8010.55 (1 s), extensions/browser/api/alarms/alarms_api_constants.h |
| WebSocket | Since 116, traffic resets the idle timer; docs send a keepalive every 20 s | https://developer.chrome.com/docs/extensions/how-to/web-platform/websockets (2023-07-04) |
| Web push | Since 121, extensions may use silent push | https://developer.chrome.com/docs/extensions/how-to/integrate/web-push (2024-02-05); https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/push_messaging/push_messaging_notification_manager.cc#L305-L323 |
| Idle | 15 s minimum; "idle" means no input; "locked" is reported | https://developer.chrome.com/docs/extensions/reference/api/idle (2026-12-01); https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/common/api/idle.json |

The lifecycle page still says 30 s for alarms. It is out of date.

Consequences:
- [I] idle is input-based, so a child watching a film looks idle. Count time as "focused window, visible tab, and (active or tab.audible)", with "locked" always stopping the clock.
- Store elapsed time as persisted intervals. Never keep a counter in memory. Alarms do not wake a sleeping laptop, so a gap much longer than the tick is sleep, not use.
- Use a WebSocket while a session is active or a parent is watching, silent push for commands otherwise, and a one-minute alarm as the safety net.
- Total time per child across devices on the server, but enforce locally from the last known allowance so that it works offline.

## 5. Lock, sign-out and messages

- [S] chrome.enterprise.login only exits a **managed guest session**: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/common/extensions/api/enterprise_login.webidl I found no public API that locks or signs out a normal session.
- [S] The locked-fullscreen window state is limited to a hardcoded list of extensions: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/common/extensions/api/_permission_features.json#L551-L561
- "Time is up" can only be soft from an extension: block all web requests except an allowlist, close or cover tabs, notify. The child still has the desktop, and Android and Linux unless policy removes them.
- notifications supports requireInteraction [D]: https://developer.chrome.com/docs/extensions/reference/api/notifications (2026-12-04). For must-read messages, open an extension page in a focused window.

## 6. Managed config, enterprise APIs, incognito

- storage.managed is read-only, set by policy [D]: https://developer.chrome.com/docs/extensions/reference/api/storage (2026-12-01). Use it for the enrolment secret and server URL, so there is no pairing screen for the child to skip.
- enterprise.deviceAttributes: policy-installed only, and its getters return an empty string if the user is not affiliated [D]: https://developer.chrome.com/docs/extensions/reference/api/enterprise/deviceAttributes (2026-12-21). Affiliated means the same organisation manages both the user and the device (https://support.google.com/chrome/a/answer/2657289?hl=en). It gives the directory device ID, which joins extension data to Admin SDK records.
- Incognito [D]: force-install "doesn't apply to Incognito mode": https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml [S] Only component and login-screen extensions are always on there: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/browser/extension_util.cc#L203-L222 Set IncognitoModeAvailability to 1: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/IncognitoModeAvailability.yaml A Family Link account already has incognito off: https://support.google.com/families/answer/7087030?hl=en

### Force-installed against parent-approved

- [D] Force-installed: silent, permissions granted, users "can't uninstall or turn off": https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml By default DevTools do not work on it: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/DeveloperToolsAvailability.yaml Also block "End process": https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/TaskManagerEndProcessEnabled.yaml
- [S] Family Link: an extension the parent has not approved must stay disabled, and policy-installed ones are left alone: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/supervised_user/supervised_user_extensions_manager.cc#L204-L305 The class overrides only "may load" and "must remain disabled" (https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/supervised_user/supervised_user_extensions_manager.h#L67-L72), and the default lets the user change settings (https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/extensions/browser/management_policy.cc#L80-L84). [I] So a child could probably switch off or remove a parent-approved monitor. **TEST.**

## 7. YouTube history

- [D] The YouTube Data API does not give watch history; the lists are "not accessible using the API": https://developers.google.com/youtube/data/revision_history (page 2026-12-21, entry just above October 2020)
- [D] A content script can run on youtube.com, since https hosts are matchable: https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns
- [I] Best design: record the video ID, title, channel and watched seconds as they happen. Reading youtube.com/feed/history from the page may also show views from other devices on the same account, but depends on Google's page markup. **TEST**, low confidence.
- The YouTube Android app is invisible to this, and Restricted Mode policy "has no effect" on it: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceYouTubeRestrict.yaml Do not allow the Android app.
- Chrome 150+ adds RestrictYouTubeCookiesDeletion, but users can still clear all cookies: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/ContentSettings/RestrictYouTubeCookiesDeletion.yaml

## 8. Outside an extension's reach

| Surface | Reach | What fills the gap |
|---|---|---|
| Ordinary PWA (https) | [I] Probably in reach: it is web content in the same profile. **TEST** | WebAppInstallByUserEnabled=false (145+): https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/WebAppInstallByUserEnabled.yaml |
| Isolated Web Apps, chrome:// apps (Settings, Files) | No. Match patterns allow only http, https, file | SystemFeaturesDisableList: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/SystemFeaturesDisableList.yaml |
| Android apps | No | Managed users have ARC off by default (https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Arc/ArcEnabled.yaml); approve apps one by one if needed |
| Linux | No | Off by default on managed devices: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Crostini/VirtualMachinesAllowed.yaml . CrostiniAllowed=false covers the account: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Crostini/CrostiniAllowed.yaml |
| Guest session | No. "your organization's policies are not applied" | Device policy: Disable guest mode, https://support.google.com/chrome/a/answer/1375678?hl=en |
| Another Google account | No | Device policy: sign-in restriction (same page). SecondaryGoogleAccountSigninAllowed=false inside the session: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountSigninAllowed.yaml |
| Sign-in and lock screen | No | Device policy only |
| Powerwash or developer mode | Removes everything | Forced re-enrolment is on by default for enrolled devices and turns developer mode off (https://support.google.com/chrome/a/answer/1375678?hl=en). ChromeOS Flex is weaker: it needs a user login to re-enrol |
| Offline | [I] Extension and DNR rules still run | Cache allowance locally; upload later. No live view |

## 9. Admin policies and APIs

### 9.1 What needs a device licence

User policies: available with Workspace **and Cloud Identity**, and apply on any device where the managed account signs in, Chromebooks included. The domain must be verified. They do not apply to a personal account or a guest. (https://support.google.com/chrome/a/answer/2657289?hl=en)

Device policies: "you need to enroll ChromeOS devices", with ChromeOS Enterprise, Education or Kiosk & Signage Upgrade. Kiosk & Signage devices do not allow user sign-in, so that licence is no use here. The device must be enrolled before anyone signs in, otherwise wiped first. (https://support.google.com/chrome/a/answer/1360534?hl=en)

| Capability | User policy (no device licence) | Device enrolment |
|---|---|---|
| Force-install extension, managed config | Yes | |
| URL block and allow lists (1,000 each) | Yes | |
| SafeSearch, YouTube Restricted Mode, SafeSites adult filter | Yes | |
| Incognito off, DevTools, task manager, secondary accounts | Yes | |
| Android on or off, Linux off | Yes | |
| Session length limit | Yes | |
| Guest off, sign-in allowlist | | Yes |
| Device restriction schedule (curfew) | | Yes, ChromeOS 132+ |
| Device off hours | | Yes |
| Reboot, wipe users, powerwash, volume, remote desktop | | Yes |
| Disable device | | Yes |
| Active-time ranges, recent users, telemetry | | Yes |
| Forced re-enrolment after wipe | | Yes |

The table follows the user/device split in the policy files (device_only: true) and the two help pages. I did not price licences or confirm which SKU includes telemetry. SafeSearch: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/ForceGoogleSafeSearch.yaml ; SafeSites: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/SafeSitesFilterBehavior.yaml

### 9.2 Time controls that already exist

- **DeviceRestrictionSchedule** (ChromeOS 132+): weekly intervals when "any ongoing sessions are closed and users cannot sign in". https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/DeviceRestrictionSchedule.yaml [I] This is a true bedtime and so covers Android and Linux. It is per device, not per child. The policy text says to lock the timezone and block crosh and chrome://set-time.
- **SessionLengthLimit**: signs the user out after 1 to 1,440 minutes, with a countdown in the tray (https://support.google.com/chrome/a/answer/2657289?hl=en, "Maximum user session length"; https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/SessionLengthLimit.yaml). [I] It limits one session, so signing in again starts it afresh. Not a daily quota.
- **DeviceOffHours is a trap.** It releases device policies during the interval (guest and sign-in limits stop applying). It does not turn the device off. https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Miscellaneous/DeviceOffHours.yaml
- **UsageTimeLimit** (lock windows, daily quotas, LOCK and UNLOCK overrides) and PerAppTimeLimits are in the policy list under parental supervision: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/ParentalSupervision/UsageTimeLimit.yaml PerAppTimeLimits is "only used for child users": https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/ParentalSupervision/PerAppTimeLimits.yaml I searched the Admin console user policy page for UsageTimeLimit, "screen time", "time limit", "bedtime" and "parent access", and the device page for UsageTimeLimit and Family Link, and found none of them. Assume a managed account cannot have them. **TEST:** list the Policy API schemas in a real tenant.

### 9.3 Remote commands (Admin SDK Directory API)

- issueCommand (https://developers.google.com/workspace/admin/directory/reference/rest/v1/customer.devices.chromeos/issueCommand, 2026-03-10) and the command types (https://developers.google.com/workspace/admin/directory/reference/rest/v1/customer.devices.chromeos.commands, 2025-09-25):
  - REBOOT works on regular devices from ChromeOS 113, delay 0 to 300 s.
  - TAKE_A_SCREENSHOT is "Only available if the device is in Kiosk Mode". Source agrees and also refuses after recent user input: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/chrome/browser/ash/policy/uploading/status_uploader.cc#L154-L178
  - DEVICE_START_CRD_SESSION starts Chrome Remote Desktop, shared or private. It is a real live view, but interactive support, not a dashboard. I did not confirm what the child sees. **TEST.**
  - There is **no LOCK command**.
- Closest thing to a remote lock: batchChangeStatus with DISABLE, "no one can use it" (https://developers.google.com/workspace/admin/directory/reference/rest/v1/customer.devices.chromeos/batchChangeStatus, 2026-03-10). It blocks everybody, may change licence use, and is meant for lost devices. Keep it as a last resort, not the daily control.

### 9.4 Chrome Policy API and Management API

- Policy API can write policies per organisational unit or group: https://developers.google.com/chrome/policy/guides/overview (2026-12-14). Internal use only unless Google approves a partner application. Good for one family, a blocker for a product.
- Settings "typically take effect in minutes, but can take up to 24 hours" (https://support.google.com/chrome/a/answer/2657289?hl=en). **Never use policy for the "pause now" button.** Use the extension channel for speed and policy for the floor.
- Directory device record: activeTimeRanges (time per day), recentUsers, lastSync, osVersion, lastKnownNetwork, bootMode (https://developers.google.com/workspace/admin/directory/reference/rest/v1/chromeosdevices, 2025-11-07). It gives a tamper check: device active while the extension was silent.
- Telemetry API: appReport per user and per device, and app installed, uninstalled and launched events (https://developers.google.com/chrome/management/reference/rest/v1/customers.telemetry.users and https://developers.google.com/chrome/management/reference/rest/v1/customers.telemetry.events, both 2026-05-21). App usage reporting is for affiliated users and "has no effect on Android logs" (https://support.google.com/chrome/a/answer/2657289?hl=en, "App usage reporting"). Device status uploads are at most every 60 minutes (https://support.google.com/chrome/a/answer/1375678?hl=en). Suitable for a daily report only.
- ReportDeviceActivityTimes is on by default, ReportDeviceAppInfo is off by default: https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/UserAndDeviceReporting/ReportDeviceActivityTimes.yaml and https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/UserAndDeviceReporting/ReportDeviceAppInfo.yaml

## 10. What this means for the build

Three possible footings:

| | A. Family Link account + parent-approved extension | B. Managed accounts, no enrolment | C. Managed accounts + enrolled Chromebooks |
|---|---|---|---|
| Child can remove extension | Probably | No | No |
| Guest or other account bypass | Not checked here | **Open** | Closed |
| Hard bedtime | Family Link | No | Yes |
| Android and Linux | Family Link | Off by user policy | Off |
| Replaces Family Link | No | Partly | Yes |
| Licence | None | Cloud Identity or Workspace | Plus an upgrade per device |

I recommend **C** if the laptops are Chromebooks and the account question in section 11 clears. A is useful only as a pilot. A and C cannot simply be stacked: user policies do not reach accounts outside the organisation. A Family Link account can still sign in to an enrolled device if DeviceFamilyLinkAccountsAllowed is set (https://github.com/chromium/chromium/blob/3b93884b574aefad8db957378bd158d51f25cada/components/policy/resources/templates/policy_definitions/Signin/DeviceFamilyLinkAccountsAllowed.yaml), and would get the device curfew but not a force-installed extension from user policy [I].

Layering for C:
1. Device policy: guest off, sign-in list, curfew, forced re-enrolment.
2. User policy: force-install, incognito off, SafeSearch, YouTube, Android and Linux off, broad URL blocklist.
3. Extension: per-child quotas, pause now, tab view, stills, YouTube log, messages.
4. Server: a "device active, extension silent" alert, using activeTimeRanges and lastSync.

If the laptops are Windows or Mac, most of sections 8 and 9 does not apply. ChromeOS device enrolment does not exist there, and other browsers are a hole. **Confirm the hardware first.**

## 11. Not confirmed

- Everything marked TEST.
- Licence price, and whether a family can buy a licence in the UK.
- Whether primary-age children may hold managed accounts under Google's terms. This could rule out B and C and must be checked first.
- Whether CRD shared sessions need the child to accept.
