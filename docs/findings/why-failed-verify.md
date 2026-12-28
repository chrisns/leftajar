# Verification of why-failed

Date: 2026-12-22. Static reading of the clone plus live checks. Nothing was built or run.

Tally: 6 confirmed, 8 partly, 0 refuted. The headline (never joined up, no proof of deployment or real use) stands.

## F1: partly

Mostly right. PRD project-scoping:141-155 has the Personal Gate and epic-list.md has none. Two corrections. (1) The gate's entry criteria also require AI classification and parent alerts (:149-150), so 'restore it' literally would pull the AI pipeline and FCM into milestone 1. (2) It was not simply dropped: docs/epics/epic-summary.md has Sprint 0 checks and Show+Tell milestones (e.g. Phase 2: 'Parent sees child's screenshot in dashboard'). None requires a real child or a week of use, and test-design-system.md:326 still names a Personal Gate (M6) without the week.

Corrected claim: The PRD's one-week real-child Personal Gate was replaced in the epic plan by weaker demo milestones. Reinstate the 'real child, 1+ week, stop if you don't trust it' criterion as milestone 1, but not the original gate's AI classification and alert criteria.

## F2: confirmed

manifest.json:44-45 placeholder client_id; MOCK_CHILDREN is the only source for the picker (popup.ts:46, 760, 811, 919); background.ts:1257-1287 only logs the server's 'valid' and never stores childId. Nuance: QR enrolment itself does not need sign-in (popup.ts updateUI checks enrolment first); sign-in blocks the step after it.

Corrected claim: As stated; sign-in blocked child selection and monitoring, not QR enrolment itself.

## F3: partly

Core holds: every activeAgreements reference in apps/ and packages/ is a read, a withdrawal update of an existing document, a rule or a type. No non-test file imports the signing ceremonies. Screenshot capture is consent-gated (background.ts:2269-2279). But consent does not gate all time-limit enforcement: the tab-load path (background.ts:2346-2370) injects the block with no consent check, and family offline time says 'consent not required' (:2247). Usage tracking (screen-time.ts) has no consent or monitoring check either, so that path could reach a block. Time limits failed for other reasons: mock child ID, config fetched once, and Firestore rules that deny the parent's save (see missed).

Corrected claim: Screenshot capture and the one-minute time-limit alarm were gated on an activeAgreements record nothing creates, so capture could never start. Tab-load time limits and family offline time were not consent-gated; they failed for other reasons.

## F4: confirmed

All four checked: one Firebase project ID in enrollment-service.ts:75 and upload.ts:16 against a different one elsewhere and in .firebaserc; index.ts exports only uploadScreenshot and syncDeviceHealth from ./http/sync, although syncScreenTime exists in http/sync/index.ts:8; nothing sets state.enrolled; the server returns totpSecret (enrollment.ts:636), registerDevice drops it, and popup.ts:696-701 does not forward it.

Corrected claim: As stated.

## F5: confirmed

focus-mode.ts:421 and offline-schedule-enforcement.ts:856 inject files absent from vite.config.ts inputs (the sources exist, so it is a build-list omission). syncTimeLimitConfig has exactly two callers (background.ts:1383, 1718) and no sender of SYNC_TIME_LIMITS exists. Read from source, not built.

Corrected claim: As stated.

## F6: confirmed

The claim as worded holds, with a caveat. Quotes and the source state are accurate, and I repeated the 404s. But the 404s prove little: undeployed, deleted and never-existing functions all look alike, so this shows 'not deployed now', not 'never deployed'. The last documentary statement is the epic-33 retro (1 Jan 2026), after an earlier commit that day, 'Fix node engine version for Firebase deployment', so that attempt did not clear the block. I counted 162 non-test import lines, against 161. The root cause is an inference: raw TS workspace package, undeclared dependency, plain tsc to CommonJS.

Corrected claim: Functions were recorded as undeployable on 31 Dec 2025 and 1 Jan 2026, no later fix or deploy is recorded, and none answers today. The packaging in source would still be expected to fail. Whether a function was ever deployed is unknown without console history.

## F7: confirmed

Re-checked: no site at either web address; Actions API total_count 0 with three active workflows registered 29 Dec 2025; deployments empty; 14 commits on the attempt branch. Four other guessed addresses also gave nothing (guesses, so weak). Correction: the 30 Dec commit is a project-config and rules-syntax commit, not a deploy attempt as such. Medium confidence is right.

Corrected claim: As stated, except that the 30 Dec commit shows project configuration and rules fixes, not itself a deploy attempt.

## F8: confirmed

No contrary record. Story 8-5-8 makes 'loads without errors' an acceptance criterion and is Done, but its task list has no load step. No screenshots or recordings of the extension are committed. Story 31-6:86 ticks 'Manual test (deployment needed for full test)', which is self-qualifying. Absence of evidence only; the owner must confirm.

Corrected claim: As stated. There are two weak ticked claims, not one: 9-1:54 and 31-6:86 ('Manual test (deployment needed for full test)').

## F9: partly

Correct that there was no prevention design (no forcelist or managed policy anywhere). Omitted: epic-list.md:1934 and story 9-2:26 mention managed Chromebooks and Google Admin, but only as 'policies permitting'. Detection was also built: story 19-5 sends 'unenrolled' on onSuspend or permission removal (background.ts:2700-2735), which cannot run on uninstall. The stronger point is that the PRD premise is doubtful: I know of no way for an ordinary Android app on ChromeOS to install or guard a Chrome extension (platform knowledge, not checked against a source here).

Corrected claim: Removal was never prevented. The plan rested on an unstarted Android app, plus best-effort detection in the extension that does not fire on uninstall. Forced install by policy was never considered as the mechanism.

## F10: partly

Counts are exact (339 of 396 stories, 51 of 59 epics) and the 1-0-2, 1-0-3 and retro:272 evidence is right. The epic-7 example misleads as a description of HEAD: line 142 is a stale comment. At HEAD 8 of its 9 stories read done and one blocked (sprint-status.yaml:143-151). It was true when written: the commit that closed the epic left 7 blocked.

Corrected claim: Status cannot be trusted: stories were closed with verification unticked, and epic 7 was closed on 29 Dec 2025 with 7 of 9 stories blocked (8 of 9 are marked done at HEAD; the comment is stale).

## F11: partly

Diagnosis, rule and 97 abandoned commits are confirmed (from the merge base). 'Without it' is too strong: the restart's own approved proposal added Sprint 0 stories 1.0.1-1.0.3 (web shell deployed, emulator running) and epic-summary.md says 'Before feature development begins, these must pass'. The gate existed and was bypassed by marking those stories Done with checks unticked. That is stronger support for a mechanical gate.

Corrected claim: The restart carried a version of the deploy-first gate (Sprint 0) and then breached it by marking the stories Done unverified. So the lesson is that the gate was self-certified, not that it was absent.

## F12: partly

Prompts, dates and 408 commits verified. But 'nothing outside it could say no' is overstated: both prompts tell the loop to output STOP when it needs a human to authenticate or set up cloud or Firebase, so a hand-off existed and there is no record it led to a working deploy. max_iterations is 10000 in the first version of the prompt but 0 in the later one. Whether it ran unattended is not in the repo; every commit is under the owner's name.

Corrected claim: An agent loop wrote, reviewed and closed the work with orders to finish every epic. It had a STOP hand-off for authentication and deployment, but no human acceptance step. Unattended running and causation are inferences.

## F13: partly

179 placeholders, four emulator-based files and ID-only uploads are confirmed. But familyCodeService's scan of all families is not a working leak: firestore.rules:57 allows a family read only to its guardians, so the unfiltered getDocs would be denied and child login by code would simply fail. Upload IDs are Firestore IDs, so hard to guess, and an inactive device is refused, but they are identifiers readable elsewhere. Worse than claimed: getTimeLimitConfig checks no device at all, only childId and familyId in the body.

Corrected claim: Main isolation tests are placeholders and device calls carry no secret (getTimeLimitConfig does not even check the device). The family-code scan is a design that the rules would reject, so child login was broken rather than leaking all families.

## F14: partly

Line counts reproduce (151.0k, 63.5k, 51.3k, 16.6k; 5.9%), and the time-limit epics are 29-31. The Terraform example is out of context: main.tf:44 says 'Initial placeholder image - replaced by CI/CD pipeline', and :164-210 defines that pipeline behind an enable_ci_cd flag. It would still fail, because it builds apps/web/Dockerfile, which does not exist.

Corrected claim: As stated, but the Terraform point should be: the hello image is a declared placeholder, and the pipeline meant to replace it builds a Dockerfile that is not in the repo.

## Missed

- Parents could not save time limits at all. apps/web/src/hooks/useChildTimeLimits.ts:264-288 writes families/{familyId}/children/{childId}/timeLimits/config from the browser, but firestore.rules has no match for that path and ends in deny-all (:1776). There is no timeLimits or focusMode string anywhere in the rules, so client focus-mode writes fail the same way. This breaks the most Family Link-like feature independently of the extension. Test each parent save against the real rules.
- The same save would fail even with permissive rules: for a normal limit it sets 'unlimited: undefined' inside dailyTotal, and no ignoreUndefinedProperties setting exists in apps/web, so Firestore setDoc rejects it. Mocked tests hide this. Read from source, not run.
- Underweighted rather than missed: the report body (line 94) and an open question say the popup may be dead on open, but it is not a finding. It should be, because the popup was the only enrolment route and so comes before F2-F4. popup.html:1238 loads popup.js as a classic script, while popup.ts and background.ts share enrollment-service, so the bundler should put an import statement in popup.js, which is a syntax error there. Likely from source, not built.
- The name and domain need care. The old extension grants itself a wildcard permission on a web domain (manifest.json), and old docs plan hosting there. Unless the project controls that domain, do not reuse the name, the domain or that permission.
- Privacy features work against the need to see what a child does. The old design silently skips capture in random privacy gaps, deliberately without logging, and has an opt-in mode (off by default) that substitutes decoy images on protected sites (background.ts:852-886). A new build should record every gap honestly, for example 'not captured: private site', otherwise a parent cannot tell a gap from tampering or failure.
- CI was registered on 29 Dec 2025 but shows zero runs today. If that was also true at the time (runs could have been deleted), nothing in the repo records anyone noticing. The new build should treat 'CI has not run' as a failure.
