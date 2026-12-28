# The earlier project's extension: what it enforced, how it breaks, what to keep

Date: 2026-12-22. Source read: a clone of the earlier project's repository, HEAD 9d1e613. Extension history runs 2025-12-29 to 2026-01-04.
Method: static reading of the source and server handlers, plus public Chrome docs. The extension was not run, and there was no Chromebook. One small bundling check was done (section 2, item 1).

Paths: EXT = apps/extension, SRC = apps/extension/src, FN = apps/functions/src. Labels: **[read]** = plainly in the code. **[inferred]** = follows from code plus browser behaviour, not observed running.

## 1. Bottom line

As committed, it enforced nothing end to end. The enforcement functions exist and have unit tests, but the wiring between child, server, rules, content scripts and install is broken in several independent places. Any one of them is enough to stop it. The team's own notes agree: Epic 33 retro says "Cloud functions remain undeployed" (docs/sprint-artifacts/epic-33-retro-2026-01-01.md:86), and Story 31.4 has "Manual test blocking behavior" unticked while marked Done. "Manual end-to-end enrollment test on real Chromebook" appears only as future work (epic-12-retro:227; also epic-13-retro:215).

So the lesson is not mainly "MV3 cannot do this". It is:
1. No managed install, so nothing was a boundary.
2. No vertical slice was ever run on a device. 780 passing extension tests (epic-46-retrospective.md:55) covered modules, not the joins.
3. Even with the joins fixed, a DOM overlay and unreliable time counting would lose to a curious child.

## 2. Independent breaks in the chain

1. **The popup probably never ran. [inferred, strong]** popup.html:1238 loads popup.js with a plain script tag, no type="module". background.ts:34 and popup.ts:18-23 both import enrollment-service.ts, and vite.config.ts builds both as entries of one ES build. Rollup splits code shared by multiple entry points into chunks (Rollup tutorial, Code Splitting), so popup.js begins with an import statement, a syntax error in a classic script. I reproduced the split with Bun on copies of the popup sources and a stub background: popup.js line 1 was an import from the shared chunk. Not reproduced with the project's own Vite build (no node_modules). If right, there was no enrolment, sign-in or child selection UI from Story 12.6 onward.
2. **Children are mock data. [read]** popup.ts:46-50 hard-codes three MOCK_CHILDREN (child-1..3) and connectToChild uses only those (808-833). Server rules are keyed by real child ID, and checkConsentStatus returns "not assigned to this child" when the IDs differ (FN/http/consent/checkStatus.ts:97-108). Consent could never be granted, so monitoring could never turn on. The dashboard's real assignment is returned by verifyDeviceEnrollment (FN/callable/enrollment.ts:845) but background.ts:1266-1287 ignores it.
3. **OAuth client ID is a placeholder. [read]** EXT/manifest.json, oauth2.client_id = YOUR_CLIENT_ID.
4. **Two backend projects. [read]** enrollment-service.ts:75 and upload.ts:16 use one Firebase project ID; everything else uses its "-example" variant (time-limit-warnings.ts:1026, consent-gate.ts:64). A device enrolled in one would be unknown to the other.
5. **Blocking scripts missing from the build. [read]** vite.config.ts lists only crisis-redirect and time-limit-block. focus-mode-block.js (used at focus-mode.ts:421), family-offline-block.js (offline-schedule-enforcement.ts:856) and safety-signal are never emitted. Injection throws, is caught, and is logged as "could not inject".
6. **Rules are pulled once or never. [read]** syncTimeLimitConfig is called on CHILD_CONNECTED (background.ts:1383) and on message SYNC_TIME_LIMITS, which nothing sends. SYNC_OFFLINE_SCHEDULE and SYNC_FOCUS_MODE likewise have no sender. syncFocusModeConfig and syncActiveException have no caller. The bedtime schedule therefore never arrives, and a parent's later change to a limit never reaches the laptop. The weekday/weekend limit is also chosen at sync time (time-limit-warnings.ts:761-769), so it freezes on the day of setup.
7. **Wrong state field. [read]** screen-time.ts:580, health-metrics.ts:172 and background.ts:2205 test state.enrolled. The real field is enrollmentState (background.ts:254) and nothing ever sets enrolled. Screen time and health/heartbeat never sync.
8. **Focus sync gets 401. [read]** focus-mode.ts:308-315 sends no token and no deviceId; the server requires one (FN/http/focus/index.ts:60-87).
9. **Work mode is dead code. [read]** No file outside its own imports work-mode.ts; background.ts never calls shouldPauseScreenshots or shouldSuspendTimeLimits.

## 3. Mechanism by mechanism

| Mechanism | What it does if wired | How a bright child gets past it |
|---|---|---|
| Daily limit | Full-page DOM overlay, injected each minute and after page load completes | Everything in section 4 |
| Bedtime / family offline | Overlay on tabs open at the moment the window starts | Reload, or open a new tab |
| Focus mode | Overlay on about 35 listed domains; default is allow | Any unlisted site. Child also ends it from own dashboard |
| Work mode | Nothing | n/a |
| Consent gate | No signed agreement = capture, warnings and the per-minute limit pass are off. Bedtime and the page-load limit check still run | Not signing stops oversight and blocking of already-open tabs, not everything |
| Withdrawal | Child requests in the popup, monitoring ends after 24 h | Click, wait a day |
| Emergency code | Page validates a TOTP code, then changes nothing | n/a, it also never works |
| Crisis allowlist | Skips capture and offline block on listed sites | Listed URL shorteners are skipped too |
| VPN detection | Informational only; cannot work where it runs | Any VPN; never noticed |
| Tamper alert | Best-effort message on suspend | Remove the extension |

### Time limits
- **Counting is wrong both ways.**
  - Time is written only on tab switch, URL change, idle change, or the 15-minute sync (screen-time.ts:344-426, 573-576), and that sync is unreachable. The per-minute check does not flush (time-limit-warnings.ts:322-344). A child who sits in one web game accrues zero until they navigate. **[read]**
  - Any session under 30 seconds is thrown away and the clock restarted (359-367). Switching tab every 25 seconds costs nothing. **[read]**
  - No window-focus listener exists, so alt-tab between windows keeps charging the old site. **[read]**
  - sessionStartedAt lives in local storage and is kept at start-up (672-683). Shut the lid or quit, reopen next day, and the gap can be counted as use. **[read/inferred]**
  - Idle means no input, so passive video past the threshold is likely not counted. **[inferred; test on device]**
  - **If sync had worked, it would have broken the limit:** success empties the same queue the limit is computed from (637-638; time-limit-warnings.ts:323). Used time would return to near zero every 15 minutes. **[read]** Keep a separate daily ledger from the upload outbox.
- Day boundary uses the UTC date (time-limit-warnings.ts:241-243) while usage entries use local date (screen-time.ts:264-272), so in British Summer Time they disagree from midnight to 01:00.
- Category guess treats any hostname containing "school" or "edu" as education (screen-time.ts:248). With the education exemption on, that time is free. .ac.uk and .sch.uk are not recognised as exempt domains (time-limit-warnings.ts:260-263).
- At the limit, shouldBlockTab does not consult the crisis allowlist (966-993), so helpline sites are covered too. That contradicts the project's own rule. **[read]**
- Extra-time approval: the overlay hides on "approved" (time-limit-block.ts, pollForResponse), but local remaining time is not changed and config is not re-synced. The next minute's check re-blocks unless the separate override endpoint says otherwise. **[inferred]**

### Bedtime schedule
- enforceOfflineOnAllTabs runs once when the window starts, then only for homework/work exceptions (offline-schedule-enforcement.ts:821-828). tabs.onUpdated has no offline check (background.ts:2334-2404). **[read]**
- The window has a timezone field that is ignored: getCurrentMinutes uses device local time (353-356). Changing the Chromebook time zone moves bedtime. **[read]**
- Overnight windows choose weekday or weekend by the current day (369-395), so Friday 21:00 to 07:00 becomes Saturday's window at midnight. Rules must belong to the day they start.
- Homework exception checks url.includes(eduDomain) (307), so any game URL with ?x=khanacademy.org passes. Focus uses hostname.includes (focus-mode.ts:243), so wikipedia.org.example.com passes. Compare host suffixes on a dot boundary.

### Consent, withdrawal
- Agreement absent, or the child refuses: the alarm path needs monitoringEnabled and consentStatus granted (background.ts:2218). There is no parent-only setting. Refusal was "by design" (docs/prd/product-scope.md:71). The PRD then says the device is "inoperable without consent" (adversarial-user-considerations.md:19), but the code leaves the laptop working with capture, warnings and the per-minute limit pass off. Bedtime skips consent on purpose (background.ts:2247-2248) and the page-load limit check has no consent test (2343-2369), so refusal is a partial, inconsistent off switch.
- Withdrawal is child-started, needs only the IDs, has a 24 h timer, and parents "cannot cancel on child's behalf" (withdrawal.ts:9-13; FN/http/consent/initiateWithdrawal.ts).
- The popup also has an unguarded "change child" button. It clears child, consent, limits and overlays at once (popup.ts:861-873, 1101; background.ts:1396-1445). **One click, no PIN.**
- For primary-age children this is the wrong authority model. Keep the transparency, drop the veto.

### Emergency unlock
- EMERGENCY_UNLOCK_SUCCESS only logs: "Future: Could trigger temporary unlock state changes" (background.ts:1871-1876). **[read]**
- The secret never arrives: the server returns totpSecret (enrollment.ts:636), registerDevice drops it (enrollment-service.ts:342-346) and the popup does not forward it (popup.ts:697-702). So every code fails. **[read]**
- Nothing in the popup, overlay or background opens emergency-unlock.html, so a child could not reach it. **[read]**
- The secret is XORed with the deviceId, stored beside it (background.ts:133-142, 1795). Anyone who can read storage can mint codes. Lockout counters are in the same store.
- The idea is good: offline parent code, tiered lockout (3/6/10 tries = 5 min/30 min/24 h), audited.

### Crisis allowlist
- Good: the check comes before capture, fails closed (skip capture), ships bundled, and sync failure keeps the cache (crisis-allowlist.ts:443-495, 606-704).
- **UK gap:** the only UK-origin entry is samaritans.org. Neither the extension list nor the server list (packages/shared/src/constants/crisis-urls.ts) has childline.org.uk, NSPCC, Shout, Papyrus or Kooth. the earlier project was US-centric; the new list must be UK-first.
- bit.ly, t.co, tinyurl and similar are listed (123-135). Fine for "do not capture", wrong for "always allow". Use two lists.
- Crisis search prompt: background sends a message to the tab in webNavigation.onBeforeNavigate (2439-2478). That reaches the outgoing page or nothing, since the results page has not loaded. The prompt would usually be missed. **[inferred]**

### VPN detection
- It runs in the service worker and returns "none" when RTCPeerConnection is undefined (vpn-detection.ts:122-130). The WebRTC spec declares that interface [Exposed=Window] (https://github.com/w3c/webrtc-pc, webrtc.html), so it is undefined there: detection always reports no VPN, with "medium" confidence. **[read + spec]**
- Do not detect. Block VPN apps/extensions and lock proxy/DNS by policy.

### Offline
- Good: cached config and consent persist, so rules carry on when Wi-Fi is off (background.ts:406-410). The override lookup falls back to a 5-minute cache.
- Bad: the override lookup is a network call with a 5 s timeout made before every block, on every page load (time-limit-warnings.ts:1101-1145; background.ts:2347). Loss of network delays the overlay by up to 5 s per page.
- IndexedDB outbox, FIFO, back-off: sensible shape. Its AES-GCM key is derived from the deviceId with a fixed salt (queue-encryption.ts:13-66), and the deviceId is stored on the same machine, so treat it as obfuscation, not protection. Uses getBattery, which may not exist in a worker; it defaults to 100%.

## 4. Generic bypasses (apply even with wiring fixed)

1. **Remove or disable the extension** at chrome://extensions. Nothing stops this. Also remove host access, or load it but never enrol.
2. **Another door:** guest mode, a second account, Incognito (extensions need opt-in there), Android apps, Linux apps. A tab overlay sees none.
3. **Pages an extension cannot script:** chrome:// pages, the Web Store, other extensions' pages. The overlay code skips or silently fails (1231-1235).
4. **Delete the overlay node** in DevTools. isBlockingVisible stays true so showBlockingOverlay returns early (time-limit-block.ts:277-288); it probably does not come back until reload (depends on what re-injection does). **[inferred]** No MutationObserver, no closed shadow root.
5. **The page lives on underneath.** Video sound, downloads and keyboard focus are not stopped. Injection waits for status "complete" (background.ts:2336), so slow pages are usable meanwhile.
6. **Edit storage from DevTools** on the popup or worker: chrome.storage.local.clear(), or the SET_STATE message, which accepts any state (1341-1345).
7. **Forge server calls.** Limit, consent, health, screen-time and withdrawal endpoints accept bare family/device/child IDs with no credential (FN/http/timeLimits/getConfig.ts:77-103; sync/health.ts:76-111; consent/*.ts).

## 5. Staying installed: there was no plan

- The PRD wanted a sideload path "independent of any store", with an Android app to manage the extension and detect tampering (docs/prd/product-scope.md:7, 38-40, 91). No Android app exists; apps/ holds only extension, functions and web. A search of docs for force-install, ExtensionInstallForcelist, managed_schema or Admin console found no install design. Manual instructions are "Load unpacked" in developer mode (stories/8-5-8, Verification Steps).
- Philosophy: "Bypass visibility > bypass prevention" (docs/prd/adversarial-user-considerations.md:6). But visibility did not work either:
  - runtime.onSuspend is the tamper hook (background.ts:2698). Chrome documents it as sent to the *event page* before unload, with async work not guaranteed (https://developer.chrome.com/docs/extensions/reference/api/runtime, updated 2024-02-06). It is not an uninstall or disable signal. If it did fire in a worker, it would fire on routine idle shutdown.
  - The server ignores metrics.status: 'unenrolled'; it maps only networkStatus and refreshes lastSeen (health.ts:119-148). A tamper report would make the device look alive.
  - permissions.onRemoved looks for tabs/activeTab (2712-2722), which are required permissions. The realistic loss, host access, arrives as origins and is ignored.
  - The stale-device job compares lastSeen with a number (FN/scheduled/checkDeviceSyncStatus.ts:114-120), but lastSeen is written as a Firestore Timestamp (enrollment.ts:591; health.ts:124). Range filters do not match across types, so it likely finds none. **[inferred]**
  - setUninstallURL is never used.
- What works: ExtensionInstallForcelist installs silently and users cannot uninstall or turn it off (Chromium policy source, https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml; https://support.google.com/chrome/a/answer/6306504). It needs a managed Google account, or an enrolled browser/device. It **does not apply to Incognito**, so disable Incognito too. DevTools is blocked for policy-installed extensions by default (same tree, Miscellaneous/DeveloperToolsAvailability.yaml, value 0), but page DevTools still removes an overlay: set value 2.
- Tension to resolve elsewhere: a Family Link child account is a consumer account. Family Link's own help page offers only an on/off for adding extensions (https://support.google.com/families/answer/7087030), no force-install. Whether each child needs a managed account is the first decision for the new build.

## 6. MV3 pitfalls

**Avoided**
- chrome.alarms for all recurring work, not setInterval.
- Main listeners registered at top level; state in chrome.storage.
- Async message replies return true. Queue moved from storage.local to IndexedDB.
- onAlarm re-reads consent before each capture.

**Hit**
- *Listener registered inside a function.* setupHealthSyncAlarm adds its onAlarm listener (health-metrics.ts:233-248) and is called only from onInstalled/onStartup. After the first worker shutdown (30 s idle) the alarm wakes a worker with no handler. onNetworkStatusChange has the same fault (1136, 1214). Chrome says handlers must be at global scope (https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/events, updated 2023-05-02).
- *Globals lost at shutdown.* cachedDomainSet rebuilds from bundled defaults, not the synced copy (crisis-allowlist.ts:449-453; initializeAllowlist runs only on install/start-up). So the server-pushed crisis list vanishes about 30 s later. isDeviceIdle resets to false (195), so capture resumes on an idle machine; use chrome.idle.queryState. The upload rate limiter resets too.
- *Alarm re-created at each worker start.* initAuditSync runs at top level (2519-2523, 2639). Same-name create cancels and replaces, so a 5-minute alarm is pushed back at every wake. Check alarms.get first.
- *Read-modify-write races.* Dozens of handlers read the whole state object, await the network, then write it all back (for example 384-451, 1364-1372). Concurrent events lose updates. Use one key per concern and a serial queue.
- *Optional notifications permission requested from an alarm.* permissions.request needs a user gesture (https://developer.chrome.com/docs/extensions/reference/api/permissions, updated 2026-12-01), so from offline-schedule-enforcement.ts:592-603 it fails. Warnings would never show. Make it a required permission.
- *Window-only APIs in the worker* (RTCPeerConnection).
- *Popup owns a long job.* Approval polling runs in the popup (676-740) and starts only after a scan. Close the popup and enrolment hangs in "pending".
- *Swallowed errors.* Enforcement failures are commented "non-critical" and hidden (2370-2372, 2400-2402), which is how a missing script file went unnoticed.
- *Never used declarativeNetRequest.* Everything is after-load overlay. Dynamic DNR rules persist across sessions and need no live worker (https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest, updated 2026-10-29).

Note: old comments say one minute is the alarm floor. The current page (updated 2026-12-04) states a much lower limit. Verify on the target ChromeOS version; one minute is ample.

## 7. Worth re-implementing (ideas only)

1. Staged warnings at 15/5/1 minutes, once each per day, with a badge countdown, and a one-time grace period per day (time-limit-warnings.ts:390-438, 639-656). Best fit for young children.
2. Calm block page: "Screen time is up, take a break", activity ideas, "Ask for more time" with a reason picker and a daily cap. Make it a real extension page reached by redirect.
3. Parent override and offline TOTP code with tiered lockout and audit. Wire it to a real, expiring grant.
4. Two rule types kept apart: usage budget and clock window. Exceptions: pause, skip tonight, homework-only.
5. Crisis exemption checked first, bundled, fail-safe, never logged. UK list; also exempt from limits and bedtime.
6. Child can see what is recorded and what the rules are.
7. Capped offline outbox with back-off. If it is encrypted, use a non-extractable random key, not one derived from the device ID.
8. Education exemption by parent-edited domains, with time still shown but not counted.

Leave behind: consent as an on switch, 24 h child withdrawal, random secret privacy gaps, VPN heuristics, fuzzy domain matching, decoy captures, parent compliance tracking, work mode.

## 8. Suggested shape for the new build

1. **Policy is the wall, the extension is the brain.** Managed account; force-install; disable Incognito, guest, extra accounts and page DevTools; block chrome://extensions by URL policy if wanted. Confirm each on the actual device first.
2. **DNR for blocks**, redirecting main_frame to a local block page; overlay only for already-open tabs, or simply reload/redirect them.
3. **Tick ledger:** each minute add elapsed active time, capped at about one tick, to a per-day record that sync never clears. Mirror it on the server so clearing data does not refund time.
4. **Pull rules every minute or so plus push**, version them, show the parent "laptop is on rules v12, seen 2 min ago".
5. **Heartbeat judged by the server.** Silence while the device should be in use is the alert. Do not ask the extension to report its own death.
6. **Per-device secret** on every call.
7. **First milestone is one slice on a real Chromebook:** parent sets bedtime, new tab is blocked within a minute, survives restart, Wi-Fi off and worker shutdown. Nothing else is built until it passes. Run a smoke test on the built bundle that asserts every injected file exists.

## 9. Not confirmed

- The popup failure was not reproduced with the original Vite build.
- crisis-redirect.ts ends with an export (line 394). A Bun build keeps it, which would be a syntax error in a classic content script. Vite may strip it in app builds, so this is unproven: check the dist output if anyone ever builds it.
- No runtime test of any bypass. Idle behaviour during video on ChromeOS, and onSuspend in workers, need a device test.
- Whether any functions were deployed after the 2026-01-01 retro was not checked.
- Policy options differ between a Chromebook and other laptops.
