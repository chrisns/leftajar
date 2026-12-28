# Verification: old-extension-pipeline

Date: 2026-12-22. Repo HEAD 9d1e613 (2026-01-04). Method: opened every cited line, repeated the searches, repeated the live GETs, read the two Chrome docs pages. Static only: nothing built or run. Paths relative to the earlier project's clone.

## Verdicts

- F1 confirmed. Six live addresses gave 404 today. CI deploys hosting only. No later note says functions went live, although the 2026-01-04 end-of-phase retro calls the phase complete. enrollment-service.ts:71-75 does have environment overrides; upload.ts:16 does not.
- F2 confirmed as reasoned (not built, keep medium). Tag, imports and Vite config are as claimed, so a shared chunk is the expected Rollup output (reasoned, not built). Omitted: story 9-1:54 ticks "Test extension loads in developer mode". That predates the fault: background.ts first imported enrollment-service in 9f0e29f (2025-12-29 14:29). So the popup may have worked and then been broken by that commit. The emergency-unlock page is a separate entry with an unshared import and should be fine.
- F3 confirmed. Update bodies in acceptInvitation.ts:130, grantLegalParentAccess.ts:247 and familyService.ts:180 also write none of these. No writer of parents, createdBy (on families), memberIds or parentIds found. Nuance: several notifiers fall back to guardians; sendParentFlagNotification does not.
- F4 confirmed. startEnrollmentPolling has one caller, straight after submit (popup.ts:590); popup init (popup.ts:1080-1125) does not resume it. "Strands" means until Cancel is pressed; a new QR is then needed. The background's stored expiresAt is not acted on.
- F5 confirmed. Mock ID gives hasConsent:false with HTTP 200 at the consent check, and 404 Child not found at upload.
- F6 confirmed. Consent errors also preserve current state (null), so a dead endpoint blocks capture as well.
- F7 confirmed, and understated: bedtime is never fetched at all (only caller is the unsent SYNC_OFFLINE_SCHEDULE message), and focus sync omits deviceId so the server returns 401. The minute-by-minute limit check is also behind the consent gate (background.ts:2218), so F6 blocks it too.
- F8 confirmed. A wider search of apps/web/src for storagePath and the screenshots collection found only the child-dashboard hook. I tried to rescue it through a parent opening the child dashboard in their own browser (rules allow guardians to read metadata, and that page uses the right storagePath). It fails: child login lists the whole families collection (familyCodeService.ts:69), which the guardian-only rule cannot authorise.
- F9 partly. Rules and missing credential are as claimed. Overstated in two ways: a reader needs the childId and an object path (I did not test listing), and an upload also needs a childId in that family and an active device. Direct writes go to storage only, not Firestore metadata.
- F10 confirmed, with one addition: 5xx and network failures are also dropped after the retry limit (background.ts:640-650), and the server returns 507 for quota.
- F11 confirmed for the dead sync and latent reset. Two further counter bugs were missed, see below.
- F12 partly. Lifecycle facts are right. But most listeners ARE top level; the exceptions are the health alarm and network listeners. More important: the farewell cannot work even if delivered. It sends metrics.status 'unenrolled', and syncDeviceHealth sets device status from networkStatus only (health.ts:142-147), so the device is never marked unenrolled. Chrome's runtime docs (updated 2024-02-06) say async work in onSuspend is not guaranteed to complete.
- F13 confirmed, and understated: the 48-hour release job processSensitiveHoldFlags is exported by scheduled/index.ts:9 but not by the root index.ts, so held self-harm flags would never be released. samaritans.org is on the list, so it is not wholly without UK services.
- F14 partly. The queue encryption (queue-encryption.ts, fixed salt, deviceId as key material) and 500 cap are as described. The QR token is marked used on approval (enrollment.ts:427), not on scan, so several requests can be raised from one code within its 15 minutes. Reasonable judgement, not proven. Offline unlock is an idea only: the secret never arrives and success lifts nothing. Child-sees-what-parent-sees never worked. Offline cached policy works only for daily limits, once fetched.

## Missed

1. Usage counts only finished sessions. getTodayUsageMinutes reads the queue; flushCurrentSession runs on tab change, URL change, idle, or the dead sync. A child who stays on one page is not counted, so the limit and warnings do not fire. Real in the code, but masked today because the check sits behind the consent gate (F6).
2. The queue is capped at 500 entries with oldest dropped (screen-time.ts:340) and sync never drains it. Heavy tab switching pushes out earlier usage and gives time back. Real in the code, but masked today because the check sits behind the consent gate (F6).
3. Idle handling: after the idle threshold (5 minutes configured) with no input tracking stops, and Chrome defines idle by user input (https://developer.chrome.com/docs/extensions/reference/api/idle, updated 2026-12-01). Watching a long video could therefore be free time. Reasoned, needs a device test.
4. Held self-harm flags never released (see F13).
5. Latent: if health sync were fixed, it sets device status to 'syncing' or 'offline', and upload accepts only 'active' (screenshots.ts:201), returning 401, which deletes the screenshot.
6. Child login downloads every family and matches on the last six characters of the family ID, in the browser.
7. Wrong-window capture (capture.ts:78 against background.ts:873) is in the report but not in the findings; it can photograph a protected page.
8. The whole enforcement layer is an in-page overlay from an ordinary extension. No force-install or removal protection exists in the code. Whether a supervised child can remove it was not checked (low confidence; for the policy research). This matters more to the new architecture than any single join.

9. A second parent is broken: acceptInvitation.ts:130-133 adds only to guardians, on the family and on each child, never guardianUids. The database rules test guardianUids, so an invited co-parent would be refused reads.

## Raw checks

```
exit 1
apps/functions/src/triggers/onFlagCorrected.ts:117:    const guardianUids: string[] = familyData?.guardianUids || []
apps/functions/src/lib/notifications/sendStatusNotification.ts:68:  const guardianUids: string[] = family.data()?.guardianUids || []
apps/functions/src/callable/logGuardianRemovalAttempt.ts:98:    const guardianUids: string[] = familyData?.guardianUids || []
apps/functions/src/callable/revokeCaregiverAccess.ts:82:  const guardianUids: string[] = familyData?.guardianUids ?? []
apps/functions/src/callable/grantCaregiverExtension.ts:72:  const guardianUids: string[] = familyData?.guardianUids ?? []
apps/functions/src/callable/selfRemoveFromFamily.ts:92:    const guardianUids: string[] = familyData?.guardianUids || []
apps/functions/src/callable/selfRemoveFromFamily.ts:143:          guardianUids: FieldValue.arrayRemove(userUid),
apps/functions/src/callable/selfRemoveFromFamily.ts:174:              guardianUids: FieldValue.arrayRemove(userUid),
apps/functions/src/callable/admin/grantLegalParentAccess.ts:248:          guardianUids: FieldValue.arrayUnion(petitionerUid),
apps/functions/src/callable/admin/severParentAccess.ts:154:      guardianUids: FieldValue.arrayRemove(parentUid),
apps/functions/src/services/health/healthCheckInService.ts:245:    const guardianUids: string[] = familyData?.guardianUids || []
apps/functions/src/services/notifications/accessNotificationService.ts:206:  const guardianUids: string[] = familyData?.guardianUids || []
apps/web/src/services/familyService.ts:125:    guardianUids: [guardian.uid],
apps/web/src/services/agreementProposalService.ts:141:  const guardianUids: string[] = familyData.guardianUids || []
apps/web/src/services/childService.ts:195:      guardianUids: [guardian.uid],
```


```
apps/extension/src/time-limit-warnings.ts:322:export async function getTodayUsageMinutes(exemption?: EducationExemption): Promise<number> {
apps/extension/src/time-limit-warnings.ts:386:  const usedMinutes = await getTodayUsageMinutes(config.educationExemption)
apps/extension/src/time-limit-warnings.ts:853:  const usedMinutes = await getTodayUsageMinutes(educationExemption)
apps/extension/src/screen-time.ts:348:export async function flushCurrentSession(): Promise<void> {
apps/extension/src/screen-time.ts:398:  await flushCurrentSession()
apps/extension/src/screen-time.ts:424:  await flushCurrentSession()
apps/extension/src/screen-time.ts:531:    await flushCurrentSession()
apps/extension/src/screen-time.ts:576:    await flushCurrentSession()
    return null
  }

  const db = getFirestoreDb()

  // Query families to find one matching this code
  // For MVP, we search by checking if familyId ends with this code
  // In production, we'd store the code explicitly on the family document
  const familiesRef = collection(db, 'families')
  const familiesSnapshot = await getDocs(familiesRef)

  // Find matching family using for...of for proper type narrowing
  let familyId: string | null = null
  let familyName: string | null = null

  for (const doc of familiesSnapshot.docs) {
chrome.idle.onStateChanged.addListener(async (newState) => {
  const previousState = isDeviceIdle

  // Update idle state based on chrome.idle state
  // "active" = user is active, "idle" = user is idle, "locked" = screen is locked
  isDeviceIdle = newState !== 'active'

  if (previousState !== isDeviceIdle) {
    if (isDeviceIdle) {
      console.log(`[Extension] Device became ${newState} - capture paused`)

      // Log idle pause event (Story 10.6)
      const queueSize = await getQueueSize()
      await logCaptureEvent('idle_pause', true, { queueSize })
    } else {
      console.log('[Extension] Device became active - capture resumed')

      // Log idle resume event (Story 10.6)
      const queueSize = await getQueueSize()
      await logCaptureEvent('idle_resume', true, { queueSize })
    }
  }

  // Story 29.2: Update screen time tracking on idle state change
  try {
    await handleIdleStateChanged(newState)
  } catch {
    // Screen time tracking failures are non-critical
  }
})

// Tab navigation listener (Story 11.3: Protected Site Visual Indicator)
// Updates badge when user navigates to/from protected sites
// NOTE: This does NOT log anything - privacy requirement (AC6)
667:export async function initScreenTimeTracking(): Promise<void> {
668-  // Set up sync alarm
669-  setupScreenTimeSyncAlarm()
670-
671-  // Initialize state if needed
672-  const state = await getScreenTimeState()
673-  if (!state.sessionStartedAt) {
674-    // Fresh start - begin tracking current tab
675-    try {
676-      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true })
677-      if (activeTab?.id) {
678-        await startTrackingTab(activeTab)
679-      }
680-    } catch {
681-      // No active tab
        <input
  <input type="text"
  <a href="/docs/extensions/reference/api/input/ime"
      >input.ime
      Returns &quot;locked&quot; if the system is locked, &quot;idle&quot; if the user has not generated any input for a specified number of seconds, or &quot;active&quot; otherwise.
    The system is considered idle if detectionIntervalInSeconds seconds have elapsed since the last user input detected.
      Fired when the system changes to an active, idle or locked state. The event fires with &quot;locked&quot; if the screen is locked or the screensaver activates, &quot;idle&quot; if the system is unlocked and the user has not generated any input for a specified number of seconds, and &quot;active&quot; when the user generates input on an idle system.
    Last updated 2026-12-01 UTC.
      [[["Easy to understand","easyToUnderstand","thumb-up"],["Solved my problem","solvedMyProblem","thumb-up"],["Other","otherUp","thumb-up"]],[["Missing the information I need","missingTheInformationINeed","thumb-down"],["Too complicated / too many steps","tooComplicatedTooManySteps","thumb-down"],["Out of date","outOfDate","thumb-down"],["Samples / code issue","samplesCodeIssue","thumb-down"],["Other","otherDown","thumb-down"]],["Last updated 2026-12-01 UTC."],[],[]]
```
