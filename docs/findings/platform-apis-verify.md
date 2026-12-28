# Verification of platform-apis findings

Checked 2026-12-22 against primary sources (Chromium 3b93884b, Chrome docs, Google help). No device or tenant tests. Later support.google.com fetches hit a bot check, which I did not try to pass; the consumer owner-settings help pages were therefore not read directly.

## PA-1: partly

Force-install half holds: the webRequest page (2026-12-01) says policy-installed extensions keep webRequestBlocking; ExtensionInstallForcelist says silent install and no uninstall or turn off, 'best efforts'. The Family Link removal half stays inferred: SupervisedUserExtensionsManager overrides only UserMayLoad and MustRemainDisabled, the defaults permit user changes, and OnExtensionUninstalled handles removal of approved extensions. Not device-tested. The framing also hides that force-install needs no enrolment or device licence.

**Corrected claim:** Force-install by user policy gives silent install, no user removal and blocking webRequest, and works for a managed account (Cloud Identity counts) on an unenrolled Chromebook. On a Family Link account none of these apply; source suggests, but does not prove, that the child can disable or remove an approved extension.

## PA-2: confirmed

Tabs page (2026-11-09) states the all_urls/activeTab need and the restricted pages; tabs_api.cc uses a singleton bucket with a 2 per second limit; DisableScreenshots covers extension APIs. Line references in both old codebases are right. Small point: calls made with a user gesture skip the quota. With several windows the 2 per second is shared.

**Corrected claim:** tabs.captureVisibleTab has no documented prompt and is limited to 2 calls per second shared across all windows of the extension (user-gesture calls are exempt). It captures the active tab of one window, fails on chrome:// pages without activeTab, and is blocked by DisableScreenshots.

## PA-3: confirmed

tab_capture_api.cc checks only the per-tab grant or the command-line allowlisted ID, with no policy branch. I listed the whole ScreenCapture policy folder: the other entries only allow prompting by origin. MultiScreenCaptureAllowedForUrls is for isolated web apps, chrome_os:130-. It proves absence from policy, not that an IWA works on these laptops.

**Corrected claim:** No policy found lets an extension skip the picker, and tabCapture needs the extension to be invoked even when force-installed. getAllScreensMedia is prompt-free only for policy-listed Isolated Web Apps on ChromeOS 130+. Untested on a device.

## PA-4: confirmed

debugger_api.cc suppresses the bar when Manifest::IsPolicyLocation is true, at main and at 158.0.8127.138. The docs page describes the warning bar without the exemption. DevTools value 2 covers chrome.debugger. Extra blocker found: DisableScreenshots can block debugger attach in Chrome 155 to 158. Screencast itself remains untested.

**Corrected claim:** Chromium source suppresses the debugger warning bar for policy-installed extensions, so tab streaming is possible in principle. Disallowing DevTools breaks it, and DisableScreenshots can too. Page.startScreencast is untested on ChromeOS.

## PA-5: partly

All limits are right. But the same docs page warns that DNR may miss responses served by a page's service worker onfetch handler, and does not affect CacheStorage responses. So a blocked site or PWA with a service worker may still load from cache, even as a new page. 'Ample' is true of rule count, not of enforcement. URLBlocklist also says it does not stop History API URL changes.

**Corrected claim:** DNR limits are ample (30,000 dynamic, 5,000 unsafe, 5,000 session), but DNR alone is not a complete block: it does not close open pages, see in-page navigation, or reliably stop content served by a site's service worker. Pair it with the URLBlocklist user policy and a tab check that closes or covers disallowed URLs on every navigation.

## PA-6: confirmed

Alarm constants are 30 s at 152.0.7977.85 and 1 s at 153.0.8010.55; alarms page (2026-12-04) says once every second and that alarms do not wake the device. WebSocket (116, 20 s keepalive) and silent push (121) pages say what is claimed. If an old laptop is stuck below Chrome 153 the 30 s minimum applies.

**Corrected claim:** As claimed. The 1 s alarm minimum needs Chrome 153+; older or end-of-update devices keep 30 s. Alarms may be delayed arbitrarily and missed ones fire on wake.

## PA-7: confirmed

idle page and idle.json define idle as no user input, minimum 15 s. ChromeOS source (ui/base/idle/idle_chromeos.cc) uses UserActivityDetector last_activity_time, which supports the video inference. One nuance: idle.json says 'locked' also fires when the screensaver activates.

**Corrected claim:** chrome.idle is input-based with a 15 s minimum, so passive video reads as idle. 'locked' means screen locked or screensaver active.

## PA-8: confirmed

enterprise_login.webidl exposes only exitCurrentManagedGuestSession. lockWindowFullscreenPrivate has a hardcoded allowlist. I listed chrome/common/extensions/api and found no other public lock or login API. However the so_what is too strong: a hard stop does not need device policy. SessionLengthLimit is a user policy (no device_only flag) that signs the user out.

**Corrected claim:** No public extension API locks or signs out a normal session. A hard stop must come from outside the extension, but the SessionLengthLimit user policy can force sign-out without device enrolment (per session, so not a daily quota, and subject to policy delay).

## PA-9: confirmed

Both YAML files and the Admin help page say this. Both are device_only: true; restriction schedule is chrome_os:132-. A laptop past its update date below 132 would not have it.

**Corrected claim:** As claimed: DeviceRestrictionSchedule needs an enrolled device on ChromeOS 132+, applies to the whole device, and uses the device time zone. DeviceOffHours releases limits instead.

## PA-10: confirmed

Stronger than claimed. user_session_initializer.cc L185 starts ScreenTimeController and ChildUserService only when the user type is kChild, so even if the policy could be pushed to a managed account nothing would enforce it. PerAppTimeLimits is 'only used for child users' and supports only Android apps. Admin help search found no equivalent.

**Corrected claim:** ChromeOS starts its screen-time engine only for child (Family Link) users, so a managed account cannot get native daily limits even if the policy value were delivered. Leaving Family Link loses them. PerAppTimeLimits covers Android apps only.

## PA-11: refuted

Guest off and sign-in restriction do NOT need enrolment or a licence. Google's Family Link help (support.google.com/families/answer/7680868) tells parents who own the Chromebook to 'disable guest mode and control who can sign in'. Chromium owner_settings_service_ash.cc L231 and L462-470 shows the owner of a non-enterprise device can write AllowGuest, AllowNewUser and the user list. The parts about user policies, curfew, reboot, disable, re-enrolment and Kiosk licences are right. So the so_what ('without enrolment a child can bypass everything through Guest') is wrong.

**Corrected claim:** User policies apply to managed accounts on any device. On an unenrolled Chromebook, the owner account (first account added, so a parent) can turn guest mode off and limit sign-in to listed users, free. Only a scheduled curfew, remote reboot or disable, and forced re-enrolment need an enrolled, licensed device. The remaining unenrolled hole is a powerwash or developer mode, after which the child could set the laptop up afresh; that needs detection (missing heartbeat) or enrolment.

## PA-12: confirmed

Full CommandType enum read (2025-09-25): no lock. REBOOT 113+ on regular devices, TAKE_A_SCREENSHOT kiosk only; status_uploader.cc agrees. DISABLE says 'no one can use it'. The 24 hours figure is the worst case; the help page says settings typically take effect in minutes. DEVICE_START_CRD_SESSION exists as a live-view route. All need enrolment.

**Corrected claim:** As claimed, for enrolled devices only. Policy changes typically land in minutes but may take up to 24 hours, so they are not safe for instant actions.

## PA-13: partly

Android default-off for managed users and the YouTube app exemption are confirmed. 'Linux is off by default' applies to managed DEVICES only. VirtualMachinesAllowed says 'Unmanaged devices can run virtual machines', and the CrostiniAllowed user policy defaults to true. In the no-licence design Linux is therefore available unless turned off. Also VirtualMachinesAllowed is device-only.

**Corrected claim:** Android is off by default for managed users. Linux is off by default only on enrolled devices; on an unenrolled Chromebook set the CrostiniAllowed user policy to false for each child. The YouTube Android app ignores ForceYouTubeRestrict.

## PA-14: confirmed

The revision history says watch history and watch later lists 'are, indeed, not accessible using the API'. Forcelist YAML says it does not apply to Incognito; extension_util.cc agrees. The content-script logger is untested. IncognitoModeAvailability is a user policy, so no licence is needed.

**Corrected claim:** As claimed. Incognito can be disabled by user policy without enrolment. Do not also set IncognitoModeUrlAllowlist, which can re-enable it.

## Missed

- The licence-free middle option is the biggest miss, and it needs no licence fee: parent as Chromebook owner (guest off, sign-in limited to listed users) + children on managed accounts (Cloud Identity is listed as supported for user policies, and the same help page names a Free edition) + force-installed extension by user policy. The report dismissed this as option B with guest bypass 'Open', which is wrong. It needs a verified domain. Test on one laptop: owner-restricted sign-in with a managed account, user policy applied, and what happens after powerwash. Sources: support.google.com/families/answer/7680868, support.google.com/chrome/a/answer/2657289, owner_settings_service_ash.cc.
- Setup order matters in that option: the first account added to an unenrolled Chromebook becomes the owner (user_session_manager.cc L800-803 allows ownership only when there are no existing users). If a child's account was first, the laptop probably needs a wipe so that a parent can be added first.
- The under-age question left open has partial evidence. Google's Additional Product Terms, section 8 (workspace.google.com/terms/additional_services/), require the customer to get parental consent before UK users under 16 use Additional Products. That contemplates minors on managed accounts rather than banning them. Google's age page also says its minimum ages may not apply to Workspace accounts. I found no explicit statement for primary-age children on non-Education editions, so read the full Cloud Identity terms before committing.
- Admin controls by age (under-18 designation) are only for Workspace for Education (support.google.com/a/answer/10651918). A Cloud Identity or Business account probably loses Google's child protections, so SafeSearch, YouTube Restricted Mode and additional services must be set deliberately.
- SecondaryGoogleAccountSigninAllowed is unset by default, so a managed child can sign in to another Google account inside the browser, including YouTube. Set it to false. But this may also block using a separate school Google account in the same session, so test it against homework.
- The device's Auto Update date is a hard gate: restriction schedule needs ChromeOS 132, getAllScreensMedia 130, 1 s alarms 153. Google promises 10 years of updates from platform release (support.google.com/chrome/a/answer/6220366). Check each laptop's model and version first.
- A free 30-day ChromeOS Enterprise Upgrade trial exists for standalone devices, limited to 50 devices, and annual upgrades can be bought directly in the Admin console (support.google.com/chrome/a/answer/7613771). The enrolled design can be tested before paying. Note that enrolment needs a wipe.
- The report never says how the extension would be hosted. The forcelist policy accepts a self-hosted update URL; the Windows and Mac restrictions on non-store extensions do not list ChromeOS. So a private build may avoid the Web Store altogether, but the update path should be decided early.
