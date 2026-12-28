# The earlier project: original vision and requirements, sorted for one household

Repo HEAD 9d1e613 (4 Jan 2026). Paths are relative to the clone's `docs/` unless stated. Tags: **read** = in the text cited; **judgement** = my sorting or inference.

## Bottom line

1. The philosophy is good and mostly free to keep. It fits on one page: be open with the child, warn before stopping, never block homework, let them ask, treat bypass as a conversation, delete quickly, loosen with age.
2. The scope was enormous. For a product meant for one household at a time, roughly a third of the planned stories (138 of 396, counted by whole epic) sit in epics aimed at other kinds of family or a public product, and another 88 are for later or other devices.
3. The requirements have a hole where Family Link is strongest. The brainstorm wanted a block/warn/log/allow range plus emergency lockout; it never became a requirement. No functional requirement lets a parent allow or block a website, set a per-child bedtime, lock a laptop now, or approve an app or extension. Copying the old PRD would not replace Family Link.
4. Consent was a hard gate: no signature, no working device; lapsed renewal, no limits. That conflicts with the present aim of better control. Keep the conversation, drop the gate.
5. The PRD had the right first step and a stop gate (a check that the product works for your own family). The epic plan did not carry it over.

## How big it was

| Item | Size | Source |
|---|---|---|
| Functional requirements | 160 (header says 160, epic summary says 161; FR111 does not exist) | prd/functional-requirements.md:5, epics/epic-summary.md:12 |
| Non-functional requirements | 91 claimed (86 plain list lines matched) | architecture/project-context-analysis.md:9 |
| Epics | 62 claimed; 59 live (25 and 26 moved, 47 reserved) | epics/epic-summary.md:12, epics/epic-list.md:4199,4204,6971 |
| Stories in the epic list | 396 | count of "### Story" headings |
| Milestones | 18, across 4 gates | prd/project-scoping-phased-development.md:17 |
| Platforms | 7 | architecture/project-context-analysis.md:25 |
| PRD + epics + architecture + UX | about 104,000 words | wc, archive excluded |
| All markdown in docs | about 586,000 words, of which about 420,000 are sprint artefacts | wc, archive excluded |
| Implementation | 410 commits; implementation work dated 28 Dec 2025 to 4 Jan 2026 (8 days) | git log |

For scale: 104,000 words is a full-length book of specification for something whose first useful version is "limit the laptop and show me what they did".

## What the documents stress most

Quoted because each one recurs across the brainstorm, PRD and UX. Authorship caveat: the documents were produced with AI-led workflows, so repetition shows emphasis, not proof of conviction. The brainstorm does record "rejecting 'gamification' and 'reward' language in favor of 'safety' and 'consent' framing" (analysis/brainstorming-session-2025-12-08.md:372), which is the best direct evidence. The later UX documents then added flames, badges, quests and skill trees anyway.

- "It's a **safety tool, not a policing tool**." (analysis/brainstorming-session-2025-12-08.md:43)
- "freedom and safety without sitting next to them the entire time" (same line)
- "When safety and consent conflict, safety wins - but the child is always informed." (prd/executive-summary.md:25)
- "Bypass visibility > bypass prevention" and "Technical arms race is unwinnable" (prd/adversarial-user-considerations.md:6,9)
- "Never lock out homework" (prd/journey-failure-modes-recovery.md:28)
- "The app's job is to make itself unnecessary" (ux-design-specification/executive-summary.md:85)
- "Call it 'agreement' not 'consent.' Acknowledge parent authority while valuing child voice." (same file:86)
- Brainstorm elimination list: "Complex dashboards (start simple)" and "Daily check-ins (notify only when attention needed)" (analysis/brainstorming-session-2025-12-08.md:160-161). The project then built the opposite.

## The sort

Counts are my classification (**judgement**). Stories are counted by whole epic, so a few kept requirements live inside (c) epics (FR2 in epic 3, FR132 and FR159 in epic 8). Bucket (a) is split because "this household" and "this laptop, first" are different things.

| Bucket | FRs | Epics | Stories |
|---|---|---|---|
| (a1) Core: children, laptops, first | 31 | 12 | 85 |
| (a2) Same household, later or other devices | 23 | 14 | 88 |
| (b) Good principle, cheap in reduced form | 39 | 13 | 85 |
| (c) Only for a multi-family product, or other kinds of family | 67 | 20 | 138 |
| Total | 160 | 59 | 396 |

Even (a1) is oversized: 85 stories for it is a product team's breakdown. Several collapse to a config value in a private build.

### (a) Core to children in one household

| Idea | Verdict for v1 | Source |
|---|---|---|
| A profile per child, each tied to a device | Keep; config, not a sign-up flow | FR3, FR7 |
| Both parents can log in with equal power | Keep; two allowed Google accounts, no invitation system | FR2 |
| Daily limits, per category if practical | Keep | FR56, Epic 30 |
| Child sees time left; warnings before the end | Keep | FR57, FR58, Epic 31 |
| Ask for more time, one-tap answer | Keep. Only a story, never an FR | epics/epic-list.md:4902 (Story 31.6) |
| Parent override | Keep | epics/epic-list.md:4920 (Story 31.7) |
| Web activity by child | Keep; "URLs alongside screenshots" was MVP scope but has no FR | prd/product-scope.md:20 |
| Screenshots | Optional, decide on purpose (see below) | FR27 to FR31 |
| Alert when supervision stops; last-seen time | Keep; essential for trust | FR15, FR16, FR45, FR51 |
| Rules keep working offline | Keep | FR87, FR89 |
| Child cannot change settings | Keep | FR132 |
| AI labelling and flags | Later. Prove plain history is not enough first | FR35 to FR42 |
| Android, Fire TV, consoles, iOS, home automation | Later. Cross-device total is a sound long-term aim, not a laptop v1 need | FR81 to FR86, FR117 to FR119 |
| Family offline time, parents included | Later, or do it socially | FR59, FR60 |

FRs in (a1): FR1, FR2, FR3, FR7, FR11, FR13, FR14, FR15, FR16, FR27, FR28, FR29, FR30, FR31, FR45, FR48, FR49, FR50, FR51, FR54, FR55, FR56, FR57, FR58, FR79, FR87, FR88, FR89, FR91, FR132, FR143.
FRs in (a2): FR35, FR36, FR37, FR38, FR41, FR42, FR43, FR46, FR59, FR60, FR65, FR81, FR82, FR83, FR84, FR85, FR86, FR90, FR117, FR118, FR119, FR142, FR150.

### (b) Good principles, and the cheap version of each

| Principle | Original build | Cheap version |
|---|---|---|
| Child is told, always; visible indicator (FR133, FR17) | Dashboards, audit views | One page on the laptop: what is recorded, who sees it, time left |
| Same data both ways (FR33, FR52) | Child gallery, audit log, watermarking | The child may look at their own history on request or on that page |
| Family agreement (FR18, FR22, FR121) | Builder, signing ceremony, versions, renewals, mediation: epics 4, 5, 6, 34, 35 are 33 stories | One printed page, talked through together and put on the fridge. The rules file implements it |
| Parents promise things too | "Won't check screenshots unless flagged"; "Will discuss before changing rules" (archive/ux-design-specification.md:387-388) | Two lines on the same page |
| Never block homework (FR129) | Education category engine | A school allowlist that works at all times and in every failure |
| No automatic punishment for bypass (FR130) | Trust-score impact | Tell the parent; do nothing else |
| Private help sites (FR61 to FR64) | Allowlist service, fuzzy matching, decoy images: epics 7 and 11 | A short static list excluded from history and capture, which the child is shown |
| Short retention, no bulk export (FR29, FR137) | Seven days, watermarks | Auto-delete at 7 days |
| Graduation (FR9, FR68 to FR72) | Trust score, reverse mode, ceremony: epics 36, 37, 38, 52 are 27 stories | A calendar reminder to review and loosen at each birthday. No score |
| Never covert, never log keystrokes, never compare siblings (ux-design-specification/7-ux-consistency-patterns.md:788-792) | "Anti-surveillance commitments" | Three hard limits, which also bound what we borrow from open-screen-monitor |
| Plain, non-accusing wording (FR155) | 967-line pattern document | A writing rule |
| Siblings do not see each other's detail (FR159) | Security-rule suite | Per-child page |

FRs in (b): FR6, FR9, FR10, FR17, FR18, FR22, FR23, FR24, FR32, FR33, FR34, FR40, FR44, FR52, FR53, FR61, FR62, FR63, FR64, FR67, FR68, FR69, FR70, FR71, FR72, FR104, FR105, FR106, FR121, FR126, FR127, FR128, FR129, FR130, FR133, FR137, FR155, FR159, FR161.

### (c) Only needed for a multi-family product, or for a different family

- **Abuse, escape and custody:** epics 0.5, 3A, 7.5, 40. Support-agent escape dashboard, 72-hour stealth, audit sealing, cooling periods. Serious and right for a public product; it needs a support organisation that a household does not have. Epic 0.5 opens the plan, ahead of parent login (epics/epic-list.md:8).
- **Consent machinery:** epic 6, FR19 to FR21, FR25, FR26, FR147, FR148.
- **SaaS and legal:** epics 50 and 51, billing, trials, terms, GDPR request flows, breach notices, abuse reporting (FR97 to FR100, FR153 to FR158).
- **Self-hosting as a product:** epics 48 and 49. One household needs one deployment, not a one-click installer for strangers.
- **Caregiver system:** epics 19D and 39, PINs bound to devices. A grandparent can ring a parent.
- **Adoption aids:** demo mode (8.5), family health check-ins (27.5), voice escalation (34.5).
- **Needs a family may not have:** working-teen mode (33), AI descriptions for blind parents (28). Longer warnings are cheap to keep.
- **AI tuning loop** (24), **trust score** (36), jurisdiction defaults, cross-family isolation tests (most of 8).

FRs in (c): FR4, FR5, FR8, FR12, FR19, FR20, FR21, FR25, FR26, FR39, FR47, FR66, FR73, FR74, FR75, FR76, FR77, FR78, FR80, FR92, FR93, FR94, FR95, FR96, FR97, FR98, FR99, FR100, FR101, FR102, FR103, FR107, FR108, FR109, FR110, FR112, FR113, FR114, FR115, FR116, FR120, FR122, FR123, FR124, FR125, FR131, FR134, FR135, FR136, FR138, FR139, FR140, FR141, FR144, FR145, FR146, FR147, FR148, FR149, FR151, FR152, FR153, FR154, FR156, FR157, FR158, FR160.

## Gaps and contradictions that matter to the new build

### 1. Family Link basics were in the idea but fell out of the requirements
The brainstorm had a "Block → Warn → Log → Allow spectrum + Emergency Lockout", a restrictive default and blocking that varied by age (analysis/brainstorming-session-2025-12-08.md:127,148,166,203,320). The PRD already leaned the other way, "allow and flag rather than block and miss" (prd/product-scope.md:46), and the architecture mentions AI-generated patterns for on-device real-time blocking (architecture/project-context-analysis.md:119). None of it became a functional requirement.

The FR document says: "If a capability is missing, it will NOT exist in the final product." (prd/functional-requirements.md:3). Searching it for website, URL, filter, bedtime, lock, install and approve finds nothing giving a parent site rules, child bedtime, instant lock or app approval. In the epics and UX, partial traces only:
- A "bedtime" preset exists inside whole-family offline time (epics/epic-list.md:4960), a "bedtime cutoff" question in the wizard (:851), and Fire TV bedtime (:6349).
- Block lists exist only in focus mode, which the child switches on (FR110; epics/epic-list.md:5087).
- "Content filtering" is listed as a Chromebook function, but only in the archived UX file (archive/ux-design-specification.md:247,299).

Replacing Family Link was not the stated goal. Family Link is mostly named as a competitor (prd/executive-summary.md:80, which says it "only sees Android"; the project's own research lists Chromebook too, at analysis/research/research_20251208_parental_control_market_landscape.md:149).

### 2. Consent cannot be both a veto and a safety control
- Hard gate: "Consent is non-negotiable... the device becomes inoperable" (prd/executive-summary.md:46; FR26).
- Withdrawal instead stops monitoring after a 24-hour cooling period (epics/epic-list.md, Story 6.6, from :1142).
- Lapse: after 14 days "time limits no longer enforced" (epics/epic-list.md, Story 35.5, from :5351).
- Softer again: "Agreement proceeds as provisional" (ux-design-specification/core-user-experience.md:193).

The best line in the whole set resolves it: "**Safety Rules:** Parent authority, child input welcomed but not required" versus negotiable "**Lifestyle Rules**" (ux-design-specification/executive-summary.md:196-197). Use that.

### 3. The distress policy needs an active parental decision
The old design never tells parents about crisis activity: "system NEVER auto-notifies parents" (ux-design-specification/executive-summary.md:104). Epic 21 goes further and suppresses alerts on AI-detected self-harm indicators, with the parent seeing the flag "only after 48-hour delay (if at all)" (epics/epic-list.md, Story 21.2, from :3776). A private helpline list is one thing; software that detects distress in a primary-age child and withholds it from loving parents is another. That trade was made for unknown, possibly abusive, families. The parents should decide it here, and tell the children whatever they decide.

### 4. Screenshots were the centre, enforcement came late
- Capture is epic 10, limits are epics 29 to 31. Limit enforcement was first committed on 1 Jan 2026 (e60cd83), day five of eight.
- The docs disagree on whether trust reduces screenshots (ux-design-specification/executive-summary.md:128) or never does (core-user-experience.md:231).
- The UX work's own insight: "Parents conflate seeing with safety" (executive-summary.md:207).

### 5. Removal of the extension was not designed out
Installation is a parent visiting the Web Store in the child's profile (epics/epic-list.md:1921 onwards, Story 9.2). I found no force-install or policy plan in the docs; managed devices appear only as "policies permitting" (:1934). The PRD's answer was an Android app that detects tampering (prd/product-scope.md:7), and the Android epics (14 to 17) are blocked with stories still in backlog (sprint-artifacts/sprint-status.yaml:249-287). So the philosophy "visibility over prevention" was carrying weight that the platform should carry. The new build should settle device management first.

### 6. The privacy promise was changed underneath the pitch
The PRD sells "Local-first architecture with E2EE" (prd/executive-summary.md:48). The plan defers E2EE to M18 and relies on Firebase rules (prd/project-scoping-phased-development.md:12,65), with cloud Gemini as primary at first (architecture/project-context-analysis.md:118-119). If screenshots return, say honestly where the pictures go.

### 7. The personal gate got lost
PRD milestones M1 to M6 were Chromebook, storage, alerts, dashboard, AI, then stop until "Your child has used monitored device for 1+ week" and "If you don't trust it, don't proceed." (prd/project-scoping-phased-development.md:141-155). Agreements came after, at M7. The epic list reversed that: escape, custody, templates, signing and demo mode come before the extension (epics/epic-list.md:8 to 1896). In sprint artefacts I found no sign the gate was assessed; its only mentions are the PRD, its index and archive, and test-design-system.md:326. Whether any child ever used it is **unknown**.

### 8. Integration was the first priority, then optional
The brainstorm ranked open APIs and home automation first (analysis/brainstorming-session-2025-12-08.md:261,271-282). The PRD made home automation an optional extra on which "Zero core functionality depends" (prd/multi-platform-consumer-app-technical-requirements.md:187-189). The PRD was right for v1. A simple outbound event or webhook is the cheap way to keep the door open.

### 9. Age fit
The product targets ages 3 to 18 (prd/domain-specific-requirements.md:20) and UX users 6 to 17 (ux-design-specification/executive-summary.md:20). Much of the difficult design (reverse mode, work mode, power inversion, child-first flag windows) is for teenagers. The child-facing glossary written to be "explainable to a 6-year-old" is the part to reuse (ux-design-specification/7-ux-consistency-patterns.md:935-965).

## Archive check

Mostly duplicates, so skipped, **with one exception**. PRD, epics and architecture shards match apart from front matter and trivial formatting (the live architecture is newer). The UX archive holds a section missing from the shards: two sections were both called "Core User Experience", and only the second survived. The lost one is archive/ux-design-specification.md:240-442. It has the clearest statement of the product ("The Agreement is the Product", :251), the simplest child screen (:363-395) and the "parent promises" idea. Worth ten minutes.

## Suggested principles for the new build (judgement)

1. Parents decide safety rules. Children are told, heard, and can ask.
2. Nothing hidden from the child about what is recorded.
3. Warn first, then stop. School sites always work.
4. Enforcement belongs to the device's management layer; our code explains, records and asks.
5. Tell parents when supervision stops. No automatic punishment.
6. Collect the least that answers the question; delete after a week.
7. Review and loosen every birthday.
8. No feature for anyone who does not live in the house.
9. Nothing new until every child has used the last thing for a week.

## Limits of this review

The FR and epic sorting is one reader's judgement; edge cases could move by a few either way. UX sections 3, 4, 6 and 8 were skimmed by heading. I did not run the code or verify platform claims in the old docs, which are a year old.
