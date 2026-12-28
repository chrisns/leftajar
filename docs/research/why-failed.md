# Why the earlier project of 2025 did not work

Scope: repo clone (origin/main, 2026-01-04), branch origin/deployment-attempt-2025-12-28, and the public GitHub API, read 2026-12-22. Static reading only: nothing was built, run or deployed. Seven public hosted addresses were also requested once each on 2026-12-22 (section 4).

Labels: **[E]** = read directly in a file, commit or API reply. **[I]** = my inference. Line numbers are for origin/main unless "branch" is stated.

## Bottom line

It was never one working product with a bug. It was a very large set of unit-tested parts that were never joined up, deployed, or put in front of a child. The core loop (enrol a Chromebook, take a screenshot, parent sees it) is broken in the committed code at several independent places, any one of which stops it. The project diagnosed this itself on 28 Dec 2025, made "deploy first" a blocker, and then rebuilt the same way within hours.

The planning documents contained the right plan: Chromebook first, own family first, one week of real use before going on. That gate was dropped when the PRD became 62 epics.

## 1. Timeline [E]

| When | What |
|---|---|
| 15-17 Dec 2025 | Attempt 1, on what is now the deployment-attempt branch: epics 0.5 to 7.5. 83 commits. No extension app; only apps/web and apps/functions |
| 28 Dec | 14 commits in about 3 hours trying to get the web app through Firebase App Hosting: move config, add Turborepo, fix Turborepo three times, rename package, remove Turborepo, add env vars. Last commit is "add Firebase config env vars for App Hosting build" |
| 28 Dec (branch) | Post-mortem committed: docs/sprint-artifacts/sprint-change-proposal-2025-12-28.md |
| 28 Dec (main) | Main continues from the merge base (15 Dec), so 97 branch commits and about 294k added lines were left behind. A different, softer proposal says "No code exists yet" (docs/sprint-change-proposal-2025-12-28.md:19) |
| 28 Dec to 4 Jan 2026 | Attempt 2: 408 commits in 8 days, commits in up to 22 different clock hours a day. Then nothing |

Main at the end, TypeScript lines: web about 151k + 128k test, functions 64k + 48k test, shared 51k + 67k test, extension 17k + 9k test. The one component that touches a child's laptop is about 6% of non-test code. 63 commits touched the extension, 227 touched the web app.

### The branch's own post-mortem [E] (branch, sprint-change-proposal-2025-12-28.md)
- :12 "Development has completed 7+ epics (60+ stories, 4900+ tests) without producing any running, demonstrable software."
- :20-21 functions "Never deployed", UI components "Never demonstrated".
- Root cause given: no deployment infrastructure before features; Definition of Done had no demonstration requirement.
- Remedy: Epic 0 as a blocker; "done" to mean deployed to staging and verified in the running application; a demo video per epic; "No feature work until Epic 0 complete" (:186). Status: "Pending user approval" (:200).

None of it survived on main. Main got five additive stories instead. There is no docs/demos, no staging, and the stricter Definition of Done is absent.

## 2. How the work was driven [E]

An autonomous loop did it. .claude/ralph-loop.local.md, first version: max_iterations 10000, "keep going until you complete all stories and epics", stop only if a human is needed (for example to authenticate). The later version (iteration 82) adds "never allow work to be deferred". The instruction did say to deploy and test.

Retros are signed "Claude Opus 4.5 (AI)" or facilitated by personas ("Bob (Scrum Master)"). The author, reviewer and retrospective were the same kind of agent, reading the same mocks. [I] This is the main reason the status file cannot be trusted: nothing outside the loop could say no.

## 3. Marked done vs blocked vs never started [E]

sprint-status.yaml: stories: done 339, blocked 3, backlog 52, skipped 2. Epics: 51 done, 4 blocked, 4 backlog.

- **Blocked:** Android 14-17, plus 8-5-7 APK build, 7-9 cross-platform test, 19a-5 mobile widget.
- **Never started:** TV devices 42, iOS 43, Windows/macOS 44, consoles and home automation 45.
- **"Done" with contradiction in the same line:** epic-7 "done # 2/9 stories done, 7 blocked" (:142); epic-6 "5/7 done, 2 blocked" (:131); epic-8 "8/11 done, 3 blocked" (:166). Most were closed later, but the epic was closed first.
- **Story files marked done with their checks unticked:**
  - 1-0-2 Deployable Web Shell: Status Done; Task 5 "Verify Deployment Pipeline" wholly unticked (:67-71). :221 admits deployment "requires external action".
  - 1-0-3 Firebase setup: Status Done; every "verify emulator runs" item unticked (:48-55).
  - 1-0-1 CI: "Push to repository and verify CI green" unticked (:97).
  - 31-4 Chromebook time limit enforcement: Status Done; "Manual test blocking behavior" unticked (:68).
  - 33-2 and others have no boxes ticked at all, but the epic-33 retro treats that as bookkeeping, so it is weak evidence.

## 4. Was anything ever deployed?

**No evidence of any successful deployment, but attempts were made.** Functions: documented as undeployed, no later fix recorded. Hosting and Firestore rules: history unknown.
- [E] Live check, 2026-12-22: the default Firebase Hosting addresses for the project return Firebase's 404 "Site Not Found". The uploadScreenshot address on both project hosts, and getActiveOfflineException on one of them, return 404, the same page as a made-up function name. So nothing is served at those addresses now. This does not prove nothing ever was.
- [E] Signs of attempts on main: a commit of 30 Dec switches project and fixes invalid Firestore rules syntax; one of 1 Jan is "Fix node engine version for Firebase deployment"; the later loop prompt says gcp/firebase is available locally. epic-39 retro:60 says a missing export was "causing deployment failures", fixed "during code review"; it does not say a deploy then succeeded.
- [E] epic-32 retro:45 "Cloud functions not deployed due to ESM issue". epic-33 retro:86 "Cloud functions remain undeployed", :96 "Cannot deploy until ESM issue resolved". Both rated the fix Backlog/Medium and moved on to 13 or so more epics. No later commit says it was fixed.
- [E] The likely cause is still there: the shared workspace package points main at ./src/index.ts (packages/shared/package.json), is imported in 161 places in functions, and is not in apps/functions/package.json dependencies. There is no bundling step. [I] A deployed function could not resolve it.
- [E] GitHub API (the repository's Actions runs and related endpoints, and its Actions page): 3 workflows registered, 0 workflow runs, 0 deployments, 0 environments, 0 pull requests, 0 releases, 0 check runs on the head commit. deploy-production.yml declares `environment: production`, which would have left a record. The Actions page says "There are no workflow runs yet." Either Actions never fired or the runs were deleted; I cannot tell which.
- [E] Even had it run, deploy-production.yml deploys `--only hosting`: never functions, Firestore rules, storage rules or indexes.
- [E] Terraform ("production-ready", epic-48 retro:158) deploys Google's hello-world image (modules/cloudrun/main.tf:45), and functions with entry points `api` and `scheduledCleanup` (modules/functions/main.tf:63,140). Neither is exported by apps/functions/src/index.ts. [I] It cannot run the project as written. "Deployment < 15 minutes: Met" means the script has a timer in it.
- [I] A Firebase project under the project's own name really existed: the branch apphosting.yaml has a full web config for it, and "rename web package to match backend name" implies an App Hosting backend. Main later moved to a different project ID (30 Dec). A manual web deploy may have happened and left no trace. **Only the owner can confirm.**

## 5. Real Chromebook? Real child?

**No evidence of either.**
- [E] A search of all story files for ticked load, manual, deploy, Chromebook and emulator checks found one claim of loading the extension: story 9-1 Task 4.2 "[x] Test extension loads in developer mode" (:54). No record or screenshot, and it predates nearly all the code. Story 8-5-8 says only "ready for manual loading".
- [E] The other ticked runtime claims are weak: 31-6:86 ticks "Manual test (deployment needed for full test)", and 20-1:86 ticks an emulator end-to-end test, with no Firebase emulator end-to-end test file in the repo that I could find.
- [E] A real Chromebook test appears only as future advice: epic-12 retro:227 and epic-13 retro:215, both written while calling the work "production-ready" / "feature-complete".
- [E] No child use, feedback or observation is recorded in any retro. "Production incidents: 0" appears in 12 places for a product with no production.
- [E] No Web Store submission. Icons do not exist; vite.config.ts writes a placeholder PNG whose IDAT chunk has no checksum (I parsed it: it is malformed).
- [I] Section 6 shows the committed extension could not have monitored a child even if installed.

## 6. The core loop as committed

Each row is independent. Fixing one reveals the next.

| # | Step | Break | Evidence [E] |
|---|---|---|---|
| 1 | Sign in to extension | OAuth client is the literal YOUR_CLIENT_ID | apps/extension/manifest.json:45; epic-9 retro:118-120 |
| 2 | Enrol | Calls one Firebase project ID; the rest of the app uses another | enrollment-service.ts:75 vs background.ts:173 |
| 3 | Choose child | Popup offers hardcoded MOCK_CHILDREN. Comment: "Real data will come from Firestore in Epic 12". Nothing else ever sets childId | popup.ts:36-50, 760, 826; background.ts:1368 |
| 4 | Parent assigns device on dashboard | Server returns childId in verifyDeviceEnrollment; extension only logs success and discards it | functions enrollment.ts:845; background.ts:1266-1287 |
| 5 | Consent gate | Capture needs an active document in /activeAgreements. **Nothing in the repo writes one**; rules forbid client writes. The signing ceremony components are not used by any page | consent/checkStatus.ts:114; firestore.rules:1129-1150; grep of apps and packages |
| 6 | Upload | Posts to the wrong project ID again | upload.ts:16 |
| 7 | Screen time sync | Tests `state.enrolled`, a field that does not exist (it is `enrollmentState`), so always skipped | background.ts:2205; screen-time.ts:580 |
| 8 | Same | Function never exported from index.ts | functions/src/index.ts:130 |
| 9 | Device health / "is monitoring alive" | Same `enrolled` bug, so never sent | health-metrics.ts:172 |
| 10 | Time limits | Config is fetched only when a child is picked in the popup, or on a message nobody sends; a parent's later change never arrives | background.ts:1383, 1708-1718 |
| 11 | Focus mode and family offline time | Inject content scripts that the build does not produce (only crisis-redirect and time-limit-block are inputs) | focus-mode.ts:421; offline-schedule-enforcement.ts:856; vite.config.ts:141-153 |
| 12 | Offline unlock code | registerDevice drops totpSecret from the reply and the popup does not pass it on. Success handler only logs | enrollment-service.ts:342-346; popup.ts:694-703; background.ts:1871-1876 |

[I, not built] popup.html loads popup.js as a classic script (:1238). popup.ts and background.ts share enrollment-service, so a multi-entry Vite build should emit an `import` in popup.js, which a classic script cannot parse. If so the popup is dead on open. Two minutes in Chrome would have shown it.

Every one of these passed unit tests, because each side was tested against a mock of the other. Story 10.4 went done with "mock success"; epic-10 deferred real data to epic 12; epic-12 retro:206 then ticked "Integrate real family/child data: Completed" while the mock stayed.

### Other hollow parts marked done [E]
- **Security rules tests:** 179 `expect(true).toBe(true)` across six files in packages/firebase-rules/__tests__, commented "Placeholder for emulator test". epic-8 retro:97 admits they are placeholders, yet rates the epic HIGH for "adversarial testing". The family, child, sibling and crisis-partner isolation suites therefore assert nothing. Four other rules files (agreement review, co-parent approval, meeting reminder, rejection pattern) do use the real emulator harness; I did not run them.
- **Child safety signal:** onSafetySignalCreated throws "Not implemented" (:296, :303) and is not exported from index.ts, so it could not run anyway. Retro 7.5:125-127: technical debt "None Identified... No shortcuts were taken given the safety-critical nature."
- **Child login:** a localStorage session, not authentication (useChildScreenshots.ts header); the code lookup reads every family document (familyCodeService.ts:43-68).
- **Device API:** upload is authorised by deviceId and familyId only, no secret or token (functions http/sync/screenshots.ts).
- **Epic 38 graduation / age 18 deletion:** in-memory arrays with "simulated count" deletion (age18DeletionService.ts:143-160); 8 UI components deferred (epic-38 retro:201).
- **Notifications:** digests, access alerts and check-in reminders end in TODO for the actual send (sendAccessDigests.ts:105-112, sendCheckInReminders.ts:43, accessNotificationService.ts:336). Epic 41 did add other push paths.
- **Orphaned UI:** by name search, about 136 of 350 web component files are not referenced by any other non-test file (approximate).

## 7. Sequencing and scope decisions that hurt

1. **The personal gate was dropped [E].** docs/prd/project-scoping-phased-development.md:5 "Ultra-lean personal validation"; :41 capture spike "PROVE IT EARLY"; :101 M4 exit: "Install on Chromebook, screenshots appear in Firebase, viewable in dashboard"; :141-155 Personal Gate includes "Your child has used monitored device for 1+ week" and "If you don't trust it, don't proceed". The epic plan has no such gate: 62 epics, 340 stories, 161 requirements. Agreements were M7, after the gate; they became epics 4-6, before the extension.
2. **Extension at epic 9 [E].** Before it came account escape for abuse survivors, custody rules, templates, signing and crisis infrastructure. Attempt 1 never reached the extension at all.
3. **Edge-case personas became phase 1 [E].** epic-summary.md lists epics added by simulated focus groups, red teams, a survivor, a therapist and a child rights advocate. Later: Stripe, organisation attestation, breach notification, age 16/18 transitions. [I] Little of this serves a product meant for one household at a time.
4. **Consent as a hard technical precondition [E + I].** Capture was gated on a signed agreement flow that was never finished, so the most ambitious feature blocked the most basic one.
5. **Family Link's actual job came late or never [E].** Time limits were epics 29-31. No site blocklist, no install or app control, no enforcement of installation: the word "ExtensionInstallForcelist" is nowhere in docs or extension code, and the plan for story 9-2 is an ordinary Web Store install (docs/epics/epic-list.md:1930-1934, with one passing mention of managed Chromebooks). [I] A child can remove that. [I] As designed it could observe, but could not replace Family Link. [E] The removal and tamper answer was an Android companion app that would install the extension and detect tampering (docs/prd/product-scope.md:7, 40, 91). That app is epic 14, blocked and never started, so the extension had no protection against removal.
6. **Readiness checks tested paperwork [E].** Both reports conclude READY with zero blocking issues on 100% requirement coverage. "No forward dependencies detected" (28 Dec, :290), yet epics 3, 6, 7 and 8 all hit stories blocked on later epics.
7. **Known blockers were carried, not fixed [E].** ESM/deploy, 16 failing tests (epic-32 retro:42-45), integration tests (recommended in 38, "Not addressed" in 39), E2E infrastructure (still open in the final retro:228).

## 8. What the retros admitted, and what they did not

Admitted: placeholders and mock data (9, 10, 11), functions undeployed (32, 33), no integration or E2E tests (18, 23, 38, 39, final), in-memory storage (38), TypeScript errors in shared (sprint-retro-2026-01-04), Firebase console steps and Stripe keys outstanding.

Not admitted: that the core loop did not work. The closing retro says "The core product vision is realized. What remains is platform expansion" (:272) and names Android as next. The honest post-mortem is the one on the abandoned branch.

## 9. Lessons for the new build [I]

1. First milestone: one real laptop, one real child account, one real parent phone. Nothing else is started until it has run for a week. This is the old Personal Gate; keep it.
2. "Done" = seen working on the device, by a person. Agents may not mark a hardware story done.
3. Deploy an empty end-to-end path on day one, then thicken it. One config source for project id and endpoints.
4. Settle enrolment and tamper resistance (managed device or not) before writing features. It decides the architecture.
5. No mocks in shipped code; a build check should fail on MOCK_, YOUR_CLIENT_ID and TODO in the device path.
6. One contract test per device-to-server call against the real emulator, in place of thousands of mocked unit tests.
7. Family agreement on paper or as a simple page at first. Do not gate the software on it.
8. Leave out SaaS, multi-family, custody, caregivers, age 16+, Terraform modules. One household.
9. If an agent loop is used, give it a small fixed scope and an external check it cannot satisfy by writing tests.

## 10. Limits and open questions

- The owner's memory outranks the repo: was a web URL ever live by hand? Was the extension ever loaded on a child's laptop?
- Hosted URLs were checked only as they are today, at default addresses and region. App Hosting addresses and past deployments were not checked. Firebase console deploy history would settle it.
- GitHub zeros are for this repository as it stands now; deleted runs, or a different repo or account, would not show.
- Popup failure and placeholder icon handling are predicted from source, not observed.
- Orphan and mock counts come from text search and are approximate.
- Findings about time limits and focus mode are for code paths I read; I did not review every module.
