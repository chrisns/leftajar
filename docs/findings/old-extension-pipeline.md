# The earlier project's extension pipeline: why it did not work

Date: 2026-12-22. All paths are relative to a clone of the earlier project's repository (HEAD 9d1e613).

**Method and limits.** Static reading only. Nothing was built, run or type-checked (no node_modules, and installs were off limits). Four GET requests to the old live addresses all returned 404 on 2026-12-22, which shows today's state and not what was live a year ago. Runtime behaviour is reasoned from code unless a document is cited.

## Verdict

As committed, a parent could not get from install to seeing a screenshot. There are several independent stops, not one. Fixing the `YOUR_CLIENT_ID` placeholder alone would have changed nothing visible. The pieces were mostly reasonable; nobody joined them up. The retros recommend a real-Chromebook test twice (epic-12-retro:227, epic-13-retro:215) and I found no record of one.

## Hop by hop

| Hop | Do both sides agree? | Result |
|---|---|---|
| Build, load popup | Popup script tag is classic, the bundle is probably a module | Popup probably dead (not built, medium) |
| Onboarding | Inline script against `script-src 'self'` | Button does nothing |
| QR to enrolment request | Payload, token and collection agree. Host does not | Wrong Firebase project |
| Parent approval | Function wants `parents`/`createdBy`, web writes `guardians`/`guardianUids` | Always permission-denied |
| Status poll, registerDevice | Shapes agree, but it lives only in the popup | Closing the popup strands it |
| TOTP secret | Server sends it once, client drops it | Offline unlock impossible |
| Google sign-in | Placeholder client ID | Fails |
| Child assignment | Popup uses mock children, the server's real childId is ignored | Later calls rejected |
| Consent gate | Reads `activeAgreements`, which nothing writes | Capture never starts |
| Capture, queue | Internally consistent | Wrong-window risk |
| Upload | Payload matches the schema. Host does not | Wrong project; 4xx deletes the image |
| Storage, metadata, trigger, flags | Paths agree | Sound on paper |
| Classification | Queue is only a constant; a direct fallback exists | Unproven |
| Parent viewing | Membership field, path and file extension all wrong | No images |
| Parent sets limits | Paths agree, Firestore rules deny | Cannot save |
| Device picks up limits | Fetched at child connection, no periodic refresh | Stale even if saved |

## Breaks, in the order a real family would meet them

### 1. Backend not deployed, and two project hosts
- `docs/sprint-artifacts/epic-33-retro-2026-01-01.md:86`: "Cloud functions remain undeployed." Same in `epic-32-retro-2025-12-31.md:45,55`. I found no later note saying it was fixed (last commit 2026-01-04), and the package cause below is still present at HEAD.
- Checked 2026-12-22: the server functions and the web page I tried did not answer at any address the code names. They may have been live once and removed since.
- CI deploys hosting only: `.github/workflows/deploy-production.yml:49`. Functions, rules and indexes are not deployed by CI.
- The stated cause is module resolution in the shared package, whose main/exports point at TypeScript source.
- Enrolment and upload call one fixed server address (`apps/extension/src/enrollment-service.ts:75`, `upload.ts:16`). The other extension modules use a different project. An environment override exists (`enrollment-service.ts:72`), but `vite.config.ts` defines no value for it.
- The Terraform module deploys entry points `api` and `scheduledCleanup`, which `apps/functions/src/index.ts` does not export.

### 2. Popup probably dead on load (medium confidence)
- `apps/extension/popup.html:1238` loads `popup.js` without `type="module"`.
- `src/popup.ts:18-23` and `src/background.ts:34` both import `enrollment-service`. `vite.config.ts` has several inputs and no single-bundle option, so Rollup should emit a shared chunk and `popup.js` should contain a static import. That is a SyntaxError in a classic script.
- The service worker is fine on this point: `manifest.json` gives it `"type": "module"`. The built content scripts and the unlock page share no imports with other entries, so they should be fine too.
- `onboarding.html:210` is an inline script, which the extension's CSP blocks (Chrome docs: https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy, updated 2024-02-13).
- Real icons are missing. The generated placeholder PNG has a bad IDAT checksum and does not decompress in Python. Whether Chrome minds is unverified.

### 3. Parent approval always denied
- `apps/functions/src/callable/enrollment.ts:381,467,684,881` check `familyData.parents` or `createdBy`.
- `apps/web/src/services/familyService.ts:117,125` writes only `guardians` and `guardianUids`. No writer of the other two was found.
- The unit tests mock the fields that do not exist: `enrollment.test.ts:101-102,214-215`.
- The same disease is widespread: `memberIds` (`apps/functions/src/http/screenshots/view.ts:138-140`), `parentIds` (`sendParentFlagNotification.ts:81-83`). No writer of either was found. Some notifiers fall back to `guardians`; this one does not.

### 4. Enrolment lives in the popup
- Polling and `registerDevice` run only in `popup.ts:682-698`. The pending branch at `popup.ts:911` redisplays without resuming. Clicking away closes the popup and strands the device.

### 5. Sign-in placeholder and mock children
- `apps/extension/manifest.json:45` client_id is `YOUR_CLIENT_ID.apps.googleusercontent.com`; `auth.ts:38` depends on it, and child selection needs sign-in (`popup.ts:922`).
- Children are hard-coded at `popup.ts:47-49` (three invented names, IDs child-1 to child-3), the only source of `CHILD_CONNECTED` (`popup.ts:827`).
- The server's real childId from `verifyDeviceEnrollment` (`background.ts:1266`) is ignored. A mock ID gets "Device is not assigned to this child" (`checkStatus.ts:98-109`) or 404 on upload (`http/sync/screenshots.ts:244`).
- The epic 12 retro marks this integration complete. It is not.

### 6. Consent gate cannot open
- Capture needs an `activeAgreements` document (`apps/functions/src/http/consent/checkStatus.ts:112-117`). A search of apps and packages finds no code that creates one, and rules deny client creation (`packages/firebase-rules/firestore.rules:1129`).
- The web activation hook writes a different path, `families/{f}/agreements` (`useAgreementActivation.ts:100`), and no component imports it.

### 7. Parent limits cannot be saved or delivered
- The web reads and writes `families/{f}/children/{c}/timeLimits/config` (`useChildTimeLimits.ts:264-285`). The rules have no `children` match inside `families/{familyId}`, and the default is deny (`firestore.rules:1776`). The same gap covers `settings/offlineSchedule`, `focusMode`, `focusModeConfig`, `families/{f}/agreements` and `children/{c}/screenTime` (`useChildScreenTime.ts:121`), so the parent cannot read usage either.
- The device fetches limits at child connection (`background.ts:1383`). The refresh messages (`SYNC_TIME_LIMITS` 1708, `SYNC_OFFLINE_SCHEDULE` 1920, `SYNC_FOCUS_MODE` 1953) have no sender in the extension. So `syncOfflineSchedule`, called only at `background.ts:1929` under one of those messages, never fetches the bedtime schedule. Separately, `syncFocusModeConfig` (`focus-mode.ts:471`) has no caller.
- Focus state sync omits `deviceId` (`focus-mode.ts:303-315`), so the server refuses it.
- `focus-mode.ts:421` and `offline-schedule-enforcement.ts:856` inject `focus-mode-block.js` and `family-offline-block.js`. Neither is a build input, so bedtime and focus blocking would fail inside a caught error.
- Enforcement generally is a page overlay injected by the extension, not a browser or OS policy.

### 8. Parent cannot see images
- `viewScreenshot` returns 403 (`memberIds`), and the web never calls it.
- The parent dashboard has only the flag queue. Its modal guesses `screenshots/{childId}/{screenshotId}.webp` (`FlagDetailModal.tsx:586`). Uploads are `screenshots/{childId}/{date}/{timestamp}.jpg` (`apps/functions/src/http/sync/screenshots.ts:109-112`).
- The only gallery is on the child dashboard, and child login has no Firebase session (`useChildScreenshots.ts:14-26` says so), so rules deny it.
- Direct `getDownloadURL` also skips the watermark and audit trail.

## Faults behind the fatal ones

- **Any signed-in user can read any child's screenshots, or write to their folder.** `packages/firebase-rules/storage.rules` checks only that somebody is signed in, plus size and type. The most serious privacy fault, if deployed.
- **No device credential.** Upload sends only Content-Type (`upload.ts:155-157`). familyId plus deviceId in the body is the whole proof of identity.
- **Client errors delete evidence.** Anything under 500 is not retried (`upload.ts:167-168`), then removed (`background.ts:682,698`). That includes 429, 401 and a 400 for a page with an empty title (`screenshots.ts:63`).
- **`state.enrolled` is never set.** The field is `enrollmentState`. Health (`health-metrics.ts:172`), screen time (`screen-time.ts:580`) and its alarm (`background.ts:2205`) wait for it for ever. `syncScreenTime` is also not exported by the functions index (`index.ts:130`).
- **Latent usage reset.** Today's usage is summed from the upload queue (`time-limit-warnings.ts:322-345`), and a successful sync empties it (`screen-time.ts:638`). It never bit only because sync never runs. Fix sync alone and the usage count returns to zero after each one.
- **Service worker lifecycle.** `isDeviceIdle` is a global (`background.ts:195`), and the health alarm listener is added inside a setup function (`health-metrics.ts:244`) that is called only at install or startup. Chrome normally stops a worker after 30 idle seconds and globals are lost (https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle, updated 2023-05-02).
- **`onSuspend` as tamper detection.** `background.ts:2698` sends `status: 'unenrolled'`. Either it fires on ordinary unloads and reports false removals, or the async send does not finish. Neither is a tamper signal.
- **Wrong window.** Capture takes the first normal window (`capture.ts:78`), while the crisis-site check uses the current one (`background.ts:873`). It can vet one tab and photograph another.
- **TOTP secret dropped.** Server sends it once (`enrollment.ts:615,636`; not again, 570). `registerDevice` does not return it (`enrollment-service.ts:342-346`). `EMERGENCY_UNLOCK_SUCCESS` lifts no block (`background.ts:1871`), and nothing links to the unlock page.
- **Classifier.** `packages/shared/src/contracts/index.ts:3747-3751` pins queue `screenshot-classification` and model `gemini-1.5-flash`. No Terraform for the queue was found. Whether the model is still served was not checked (page blocked).

## Defaults to decide again for primary-school children

- Random "privacy gaps" in monitoring are on by default (`background.ts:276,855-858`), and the design hides them from the parent.
- Optional decoy images fill the timeline for protected sites (`background.ts:882-885`; off by default).
- Self-harm flags are withheld from parents as `sensitive_hold` (`classifyScreenshot.ts:200-217`). For young children that is a decision to make deliberately, not inherit.
- The bundled crisis list is US-centric: it has samaritans.org but no Childline (`crisis-allowlist.ts:76-136`). It also exempts link shorteners from capture.

## What was sound

- One-time, 15-minute QR token, then parent approval, then transactional idempotent registration.
- Per-device documents that can be revoked.
- Server config cached on the device so enforcement works offline.
- Alarm-based scheduling with idle pause.
- Encrypted IndexedDB queue, 500-item cap, backoff. The key derives from deviceId, so treat it as modest protection.
- Image upload then metadata write, with rollback. Retention of 7, 30 or 90 days with a cleanup job.
- Warnings at 15, 5 and 1 minutes, grace periods, education exemptions, "ask for more time".
- Never-capture list checked before capture, with bundled defaults.
- Standard TOTP for offline unlock, with lockout. Good idea, never connected.
- The child is meant to see what the parent sees. Views are meant to be audited. Firestore denies by default.

## Lessons for the new build

1. Ship one thin slice on a real child laptop first: enrol, set a limit, see it bite, see it on the parent's phone. No second feature until that works.
2. One backend host, one config value, deployed by CI, with a health check the extension calls at start-up.
3. One membership field and one shared type, used by rules, server and web. Test against the emulator with documents the real web code wrote.
4. Enrolment and state belong in the worker and storage. The popup only displays.
5. Give each device its own revocable credential at enrolment.
6. Refresh policy on a timer and on start, and show the parent the version the device last applied.
7. Keep the usage counter separate from the upload queue.
8. Treat silence as the tamper signal: the server notices a missed heartbeat.
9. Never delete data on a 4xx without recording it.
10. No mock data in a shipping path.

## Not verified

- Actual Rollup output, and whether Chrome rejects the placeholder icon.
- Whether either Firebase project was ever live. It returns 404 now.
- Camera permission from inside an extension popup (`qr-scanner.ts:93`).
- Whether `gemini-1.5-flash` is still served.
- Force-install and ChromeOS policy options, which belong to other research.
