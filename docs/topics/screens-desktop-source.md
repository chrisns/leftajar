# Whole-screen capture by a home-made Isolated Web App: what the source says

Date: 2026-12-22. Chromium main at commit `68768ec22f6e` (version 162.0.8233), with the key files also compared on the Chrome 160 and 161 branches. This is a source and documentation reading. Nothing here was run on a Chromebook or in the VM.

## Answer

**No, not today.** Being a managed user on an unenrolled Chromebook is not the obstacle. The obstacle is a list held by Google: since Chrome 143, a policy can install an Isolated Web App (IWA) only if Google has put that app's ID on its own allowlist. Ours is not on it. Getting on it needs a Google partner contact and membership of an early adopter programme. Enrolling the laptop, or buying a device licence, does not remove this check.

If Google did list our app, I found nothing else in the source that would stop it on an unenrolled laptop. The API, silent capture, start at login and prevent-close all work from user policy. That part is a reading, not a test.

**Recommendation:** do not plan Leftajar around this route. Ship active-tab capture first. Asking Google is free, but treat a yes as unlikely.

## The gates, in order

| # | Gate | Unenrolled managed user? | Our own app? | Evidence |
|---|---|---|---|---|
| 1 | IWAs switched on | Pass. On by default on ChromeOS. Excludes guest and incognito | Pass | [chrome_content_browser_client_isolated_web_apps_part.cc:163](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/chrome_content_browser_client_isolated_web_apps_part.cc#163), [content_features.cc:618](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/content/public/common/content_features.cc#618) |
| 2 | Install policy applies to the profile | Pass. `per_profile: true`; I found no enrolment or affiliation test in the installer | Pass | [IsolatedWebAppInstallForceList.yaml:24](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/policy/resources/templates/policy_definitions/Miscellaneous/IsolatedWebAppInstallForceList.yaml#24), [isolated_web_app_policy_manager.cc:235](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/policy/isolated_web_app_policy_manager.cc#235) |
| 3 | **App ID on Google's managed allowlist** | Same for everyone | **FAIL** | [isolated_web_app_installer.cc:173](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/policy/isolated_web_app_installer.cc#173), [isolated_web_app_trust_checker.cc:86](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/isolated_web_app_trust_checker.cc#86), [iwa_key_distribution_info_provider.cc:132](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/webapps/isolated_web_apps/key_distribution/iwa_key_distribution_info_provider.cc#132) |
| 4 | Capture policy names the app | Pass. `per_profile: true`, ChromeOS 130+. Read once at login, so a change needs sign out and in | Pass | [MultiScreenCaptureAllowedForUrls.yaml](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/policy/resources/templates/policy_definitions/ScreenCapture/MultiScreenCaptureAllowedForUrls.yaml), [multi_capture_data_service.cc:138](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/media/webrtc/multi_capture/multi_capture_data_service.cc#138) |
| 5 | App manifest asks for `all-screens-capture` | Pass | Pass, we write it | [media_devices.cc:725](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/third_party/blink/renderer/modules/mediastream/media_devices.cc#725) |
| 6 | Isolated context, active unlocked session, active user | Pass while in use | Pass | [media_stream_dispatcher_host.cc:457](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/content/browser/renderer_host/media/media_stream_dispatcher_host.cc#457), [chrome_content_browser_client.cc:3010](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/chrome_content_browser_client.cc#3010), [capture_policy_utils.cc:326](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/media/webrtc/capture_policy_utils.cc#326) |

## "Managed Guest Session only" is out of date

The policy text still says it ([IsolatedWebAppInstallForceList.yaml:5](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/policy/resources/templates/policy_definitions/Miscellaneous/IsolatedWebAppInstallForceList.yaml#5)). Three things contradict it:

- The installer's own statistics have a "managed user session" case beside guest and kiosk: [isolated_web_app_installer.cc:120](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/policy/isolated_web_app_installer.cc#120).
- Google's allowlist page says the policy covers "managed user and managed guest sessions": https://developer.chrome.com/docs/iwa/allowlist
- The announcement lists Managed User Sessions, Managed Guest Sessions and Kiosk: https://groups.google.com/a/chromium.org/g/blink-dev/c/iTCPaBw6HxU

A search extract of Google's admin help also gives "Users & browsers: ChromeOS version 128 and later" (https://support.google.com/chrome/a/answer/9367354). That page returned a CAPTCHA, so I did not read it directly.

One caution: Google's introduction page still describes IWAs as being for enterprise-administered ChromeOS devices and selected partners (https://developer.chrome.com/docs/iwa/introduction). I found no code enforcing "device" for user policy, but Google may not support it.

## The Google allowlist

**How it works.** The list arrives as a Chrome component, with a copy built into the browser. It holds a managed list, a user-install list and a blocklist. If the ID is missing, the installer stops with "Not in the managed allowlist". It does not retry on a timer; it tries again when the list changes ([isolated_web_app_policy_manager.cc:562](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/policy/isolated_web_app_policy_manager.cc#562)). The built-in copy is dated 2026.12.17 and has 45 managed entries, including Google test apps: [key_distribution.textproto:87](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/key_distribution/preload/key_distribution.textproto#87).

**How to get on it** (https://developer.chrome.com/docs/iwa/allowlist):

1. Ask through "your known Google partner contact". No public form is given. The page says that without a contact you are probably not in the early programme.
2. The contact sends a form. Google says it answers within two business weeks.
3. The need must not be achievable with ordinary web features **or browser extensions**.
4. You must be in the IWA early adopter programme and accept the acceptable use policy.
5. Once listed, all versions of the app are approved.

**How ours would look.** The earlier research found no way for an extension to capture the whole screen without a prompt, so point 3 is arguable. Points 1 and 4 fail today, as far as I know. The developer policy permits screen recording when users clearly know beforehand, and forbids it without "explicit, upfront knowledge and consent" (https://developer.chrome.com/docs/iwa/developer-policy). Telling the children meets the first half. Whether Google accepts a parent's decision as a child's consent is unknown.

## Other doors, and why each is closed

| Route | Result |
|---|---|
| Install the IWA by hand (unmanaged install is on by default) | Closed twice. It needs Google's separate user-install list ([isolated_web_app_trust_checker.cc:108](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/isolated_web_app_trust_checker.cc#108)), and the source says all-screens capture should "never be available" to such apps ([iwa_permissions_policy_cache.cc:236](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/iwa_permissions_policy_cache.cc#236)) |
| Managed guest session or kiosk | Same allowlist. Also needs enrolment, and is the wrong shape for a child's own account |
| Enrol the laptop | Does not help. Gate 3 has no exception for enrolment |
| Developer mode for IWAs (a Chrome flag) | Documented by Google for testing only. See below |
| A ChromeOS version before 143 | Not acceptable: it means running without security updates |
| The internal switch that skips the allowlist ([iwa_key_distribution_info_provider.cc:590](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/webapps/isolated_web_apps/key_distribution/iwa_key_distribution_info_provider.cc#590)), or Google's test apps on the list | Not a route. Using either would be bypassing Google's protection |

### Developer mode: possible for a test, not for the children

Google documents `chrome://flags#enable-isolated-web-app-dev-mode` plus `chrome://web-app-internals` for trying an unlisted app. From the source, a dev-mode app keeps its requested permissions ([iwa_permissions_policy_cache.cc:494](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/iwa_permissions_policy_cache.cc#494)) and is still subject to the capture policy, so it should be able to call `getAllScreensMedia`.

It is unsuitable for daily use. It is not installed by policy, so the prevent-close setting is ignored ([web_app_registrar.cc:1052](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/web_app_registrar.cc#1052)). It depends on a flag and on developer tools being allowed ([isolated_web_app_features.cc:22](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/isolated_web_app_features.cc#22)). It also opens the account to other unverified apps.

## Branded Chrome and Chromium

I found **no branding difference** in this check. Both compile the same rule and the same built-in list, and ChromeOS always registers the list component ([iwa_key_distribution_component_installer.cc](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/component_updater/iwa_key_distribution_component_installer.cc), [registration.cc:196](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/component_updater/registration.cc#196)). So our ChromiumOS 160 test image should refuse our app just as a real Chromebook does. The trust check is identical on the 160, 161 and main versions I compared. Whether the test image can download list updates is not known, nor did I confirm its built-in copy.

Someone who compiles their own ChromiumOS could change the rule. That is not a consumer Chromebook and is not proposed.

## If Google ever said yes: how it would behave

### What is captured
Every connected display, one video stream per display, taken from the ChromeOS desktop itself. That should include Android apps, the Files app and the shelf. The mouse pointer is marked "never" ([chrome_screen_enumerator.cc:52](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/media/webrtc/chrome_screen_enumerator.cc#52)). There is no picker and no click. The API gives live video; our app would take one frame a minute from it. How protected video appears was not checked.

### What the child sees
- After login: a pinned, silent notification, "Your administrator can record your screen with [app]. You will be notified when the recording starts." It has a Details button ([multi_capture_usage_indicator_service.cc:187](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/media/webrtc/multi_capture/multi_capture_usage_indicator_service.cc#187), [generated_resources.grd:11967](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/app/generated_resources.grd#11967)).
- While capturing: a pinned notification, "Your administrator is recording your screen with [app]" ([generated_resources.grd:11989](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/app/generated_resources.grd#11989)).
- Only Google can grant an app permission to drop the second one ([key_distribution.proto](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/webapps/isolated_web_apps/key_distribution/proto/key_distribution.proto)). We would not want it dropped: it suits the "no secret surveillance" rule.
- Stopping and restarting capture every minute would add and remove that notice each time. Holding one stream open is calmer, but probably uses more battery. Not measured.

### Start at login, and no closing
`WebAppSettings` works per profile. `run_on_os_login: run_windowed` starts the app, and `prevent_close_after_run_on_os_login: true` blocks closing it ([WebAppSettings.yaml](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/components/policy/resources/templates/policy_definitions/Miscellaneous/WebAppSettings.yaml)). Prevent-close explicitly accepts a policy-installed IWA ([web_app_policy_manager.cc:835](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/policy/web_app_policy_manager.cc#835), [web_app_registrar.cc:1045](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/web_app_registrar.cc#1045)).

Two limits:
- Start at login waits for a network connection ([web_app_run_on_os_login_manager.cc:108](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/web_app_run_on_os_login_manager.cc#108)). An offline login has no capture until it connects.
- It is a real window. Whether it can be minimised, and whether a minimised app keeps capturing once a minute, was not tested.

### Lock and sleep
- **Lock: capture stops.** The code ends every stream when the session is not active, and has a test for it ([multi_capture_session_controller.cc:64](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/media/webrtc/multi_capture/multi_capture_session_controller.cc#64), [multi_capture_session_controller_browsertest.cc:65](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/media/webrtc/multi_capture/multi_capture_session_controller_browsertest.cc#65)).
- **After unlock: I found nothing that restarts it.** Our app would have to notice the stream ended and ask again. That call needs no click.
- **Switching user** also stops it.
- **Sleep without lock:** I found no specific handling in the files read. Assume a gap, and test it.

### Signing and updates
- We sign the bundle with our own Ed25519 or ECDSA P-256 key. The app's ID comes from that key (https://developer.chrome.com/docs/iwa/introduction).
- We could host the update manifest and bundle on our own server, over HTTPS ([update_manifest.cc:140](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/update_manifest/update_manifest.cc#140)).
- ChromeOS checks for updates every 5 hours ([isolated_web_app_update_manager.h:56](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/update/isolated_web_app_update_manager.h#56)). An update is applied only once all the app's windows are closed ([README.md](https://chromium.googlesource.com/chromium/src/+/68768ec22f6e069cf7601a8a2712fc8106b3c073/chrome/browser/web_applications/isolated_web_apps/update/README.md)), so an unclosable app would probably update around sign-out or restart.
- Updates check the allowlist too. Removal from the list stops updates.
- Losing the key means asking Google for a rotation, and only listed apps can have one (https://developer.chrome.com/docs/iwa/key-rotation).

## What would change this answer

1. Google opens or drops the allowlist. It describes IWAs as being in "an early product state", so recheck the allowlist page every few months.
2. Google accepts an application from us.
3. ChromeOS offers another documented, prompt-free whole-screen route. This report covers the IWA route only.

## Tests worth doing

| Test | Expected | Worth it? |
|---|---|---|
| In a test VM, force-install a small signed IWA by user policy | Refused with "Not in the managed allowlist" in the `chrome://web-app-internals` log | Yes, small. It confirms the main finding |
| In the VM only, use documented IWA developer mode with the capture policy | Capture works with both notices, and stops on lock | Only if applying to Google |

## Confidence

- **High:** the allowlist exists, applies to managed users, and blocks our app. Source, Google's documentation and the announcement agree.
- **High:** lock stops capture, and the notices exist.
- **Medium:** an unenrolled user would pass every other gate. I found no check in the code read, but this was not run, and the Admin console may add its own limits.
- **Not tested:** everything on a device, including sleep, minimised windows, battery and protected video.
