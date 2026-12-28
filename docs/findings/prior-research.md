# Prior research review: docs/analysis/research (the earlier project, 8 December 2025)

Reviewed 22 December 2026. All six files read (8,908 lines). File references are to
docs/analysis/research/ in a clone of the earlier project's repository, using these short names:

- COMP = the comprehensive research report, 2025-12-08
- AI = research_20251208_ai_content_classification_child_safety.md
- REG = research_20251208_child_digital_safety_regulations.md
- OSS = research_20251208_open_source_parental_control.md
- MKT = research_20251208_parental_control_market_landscape.md
- PRIV = research_20251208_privacy_preserving_child_monitoring.md

## Bottom line

1. The research answered "is there a market for an open source, multi-platform product?" It did not answer "what can we actually enforce on a Chromebook?" Only nine lines out of 8,908 mention Chromebooks, and none attaches a platform constraint.
2. Its one Chromebook decision is a table cell: "Chrome Extension (primary use case)" (COMP:432). An ordinary extension on a Family Link account can be removed by the child without permission. OSS:434 and OSS:456 do say extensions are easily removed, but nobody connected that to the Chromebook choice.
3. It rejected device management outright (OSS:849, 886, 1551) on evidence that is entirely about Apple devices. On ChromeOS, management is the mechanism that makes an extension non-removable. This is the most expensive mistake in the set.
4. OSM is not covered: no mention of open-screen-monitor, unixabg or OSM anywhere in docs/ (case-insensitive search, zero hits).
5. What is worth keeping: the evidence that rules plus conversation beat covert monitoring, the visible indicator, child and parent seeing the same data, day-type schedules, grace warnings, time aggregated across devices, and short retention.

## The five re-checks

### 1. "Chromebook = Chrome extension" (COMP:432, 697): incomplete, and unsafe as written

- Google: "To remove a Chrome app or extension on a Chromebook, a parent doesn't need to give permission." Re-adding does need approval. https://support.google.com/chromebook/answer/9900680?hl=en (undated, fetched 2026-12-22)
- Google: the ExtensionInstallForcelist policy installs silently and users "can't uninstall or turn off" the extension. The policy text warns it does not apply to Incognito, and that developer tools can be used to alter an extension unless they are disabled. https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- Google: in Manifest V3 webRequestBlocking is "only available to policy installed extensions". Others must use declarativeNetRequest. https://developer.chrome.com/docs/extensions/reference/api/webRequest
- Google: user policies apply when someone signs in with a managed Google Account on any device, Chromebooks included. They do not apply to a personal Gmail account or a guest session. Available with Workspace and Cloud Identity, and needs a verified domain. https://support.google.com/chrome/a/answer/2657289?hl=en
- Google: devices must be enrolled before anyone signs in, otherwise wiped first. https://support.google.com/chrome/a/answer/1360534?hl=en
- Price: ChromeOS Enterprise Upgrade (standalone) 40 GBP per device per year MSRP. https://chromeos.google/products/device-management/ (fetched 2026-12-22)

Three tiers follow. The labels and the conclusions in the last column are mine.

| Tier | Child account | Extension removable by child? | Blocks guest and other accounts? |
|---|---|---|---|
| A. Family Link plus ordinary extension | Personal, supervised | Yes | Guest off is set by hand on the owner account; adding users needs the parent password |
| B. Managed account, device not enrolled | Managed (Cloud Identity or Workspace) | No, if force-installed | Not by user policy. A parent-owned device can turn guest off and restrict sign-in by hand, as in A, but this is untested with a managed child account |
| C. Managed account, enrolled device | Managed | No, if force-installed | Yes, by device policy |

If the hand-set owner controls hold in tier B, the 40 GBP licence may be unnecessary. That is the key thing to test.

Not established: whether a Family Link supervised account can exist on, or alongside, a managed account or an enrolled device. Google's help only covers school accounts as a secondary account. Assume B and C mean giving up Family Link for that laptop until tested.

### 2. "Children can disable Family Link at 13" (MKT:162, 384): out of date

- Google now says those over 13 and under 18 "need parental approval to stop supervision". https://families.google/familylink/faq/ and https://support.google.com/families/answer/9055704?hl=en (both undated)
- Secondary search summaries date the change to January 2026. I did not open a dated primary announcement.
- Effect: there is no 13th-birthday deadline forcing the replacement. For a primary-age child it is not urgent. A family already on Family Link can keep it as a safety net while the new build proves itself.
- MKT:161 "basic web filtering (Chrome only)" also undersells it. The current product has three modes (allow all, try to block explicit, approved sites only), with child requests for blocked sites. https://support.google.com/families/answer/7680868?hl=en That is the parity bar.

### 3. Is a Chromebook-first bet still safe? The research did not ask

It lists "platform restrictions" generically (COMP:683) and never questions ChromeOS itself. In 2026 this moved. From Google's page last updated 23 September 2026, https://support.google.com/chrome/a/answer/16634428?hl=en :

- ChromeOS devices get updates "through mid-2034".
- Googlebooks, the Android-based successor line, launched for consumers in 2026 and do "not yet support domain enrollment or centralized fleet management". Management starts rolling out in the second half of 2027.
- Until then, managed Workspace accounts can sign in on them, and cloud browser management is available opt-in.

Effect: a Chromebook is still a sound target. Check each laptop's own update date (Settings, About ChromeOS, Additional details). Do not buy a Googlebook for a child expecting tier C. Keep server, rules and data model independent of ChromeOS.

### 4. "Restrictive monitoring backfires; our philosophy is research-validated" (PRIV:15, 238-241, 1012; COMP:467-486): overstated, and mostly about older children

- The backfire claim traces to PMC12227363. It surveyed 227 parents of grade 6 to 8 pupils (roughly 10 to 13), cross-sectionally, with problematic use reported by the parent. The authors say causality cannot be drawn, and that parents may restrict more because they already see problems. Active monitoring showed no significant benefit either. The strongest protective correlate was family closeness. https://pmc.ncbi.nlm.nih.gov/articles/PMC12227363/
- The "76% one star" figure (PRIV:15, 244) is 76% of 736 Google Play reviews of 37 apps, from people who chose to post, in 2018. It is not "76% of children" as COMP:22 and COMP:468 put it. Only 17% of reviews gave an age, and 44% of those were 12 or under, so about 55 reviews are known to be from pre-teens. The authors acknowledge possible negative bias. https://www.pamspam.com/wp-content/uploads/CHI2018_Ghosh_Teen_Reviews.pdf (Limitations section)
- COMP:745 then turns 76% into an "industry 24%" child satisfaction score. That is invented.
- The "Simpson's paradox" study is about adolescents (PRIV:1351). PRIV:234 also reports that higher secrecy predicted lower invasion within families, which does not support the "negative feedback loop" drawn from it on the next line.
- The best source is one the files cite but barely use: a review of 40 studies finding mixed outcomes (beneficial, adverse, limiting, or none), and "little support" for controls as a stand-alone strategy. Parents valued them inside wider mediation. https://researchonline.lse.ac.uk/id/eprint/120219/

Fair reading for primary-age children: limits and oversight are reasonable and not shown to be harmful. Openness and conversation matter more than the tool. The files' own age guidance agrees: ages 6 to 10 need "more guidance and protective measures" (PRIV:271-275).

### 5. "On-device classification is feasible, 95%+" (AI:12, 1036): not shown for this hardware

- The evidence offered is the size of a runtime (300KB, AI:514), speed on a Coral Edge TPU accelerator (AI:1039), and the self-reported accuracy of a full-size ViT (AI:77-79). None is a small model on a Chromebook, and none is on screenshots. The 300KB is the TensorFlow Lite binary, not a model; AI:12 and AI:1036 misread it.
- The files list battery, memory and low-end performance as unknown (AI:1258-1261), then recommend on-device by default anyway.
- Chrome's built-in model: needs Chromebook Plus, and "ChromeOS on non-Chromebook Plus devices are not yet supported". Also 22 GB free storage, and more than 4 GB VRAM or 16 GB RAM with 4 cores. Can be used from extensions. https://developer.chrome.com/docs/ai/get-started (last updated 2026-12-02)
- Toolchain has moved: Google's current runtime is LiteRT, with a browser package @litertjs/core (https://developers.google.com/edge/litert). pytorch.org/mobile now redirects to ExecuTorch.
- What happened in practice: the earlier project's architecture went to cloud Gemini first (docs/architecture/project-context-analysis.md:119, 767) despite the research and the PRD text saying on-device.

Effect: ship with domain lists, categories and allow-lists. Treat image classification as a later experiment, measured on the real laptops, preferably on the parent's own server.

## What is still useful

### Platform limits
- Network-only control fails off the home network, and through VPN and Chrome Secure DNS (OSS:712, 1121, 1347-1355). Correct as a rule of thumb. On a managed Chromebook these are policy settings rather than an arms race (inference, not checked).
- Screen time split across devices is a genuine gap. LittleBrother aggregates play time across hosts (OSS:305, 1430-1438). A 2026 review reports Family Link limits are per device, and that app limits do not cover websites in Chrome: https://www.starryhope.com/chromebooks/family-link-chromebook-parental-controls-2026/ (16 June 2026, secondary).

### Prior projects and their lessons

| Project | Lesson worth keeping | Reference |
|---|---|---|
| LittleBrother (Linux) | Central rules and history, cross-device totals, one-off exceptions, spoken warning before logout | OSS:291-311 |
| Allow2 | "Day types" (school day, holiday, sick day) instead of weekday-only rules | OSS:478, 1249-1251 |
| eBlocker | Allow-list mode for young children | OSS:566 |
| LeechBlock | Its own author says not to use it for parental control; removable extension | OSS:423, 434 |
| KidSafe | One maintainer, Firebase backend, abandoned 2019 | OSS:241-274 |
| e2guardian, Pi-hole, OpenAppFilter | Home-network supplement only | OSS:51-57, 104-112, 188-193 |
| Truple | Flag risky screenshots, blur or redact, discard the rest | PRIV:394-399 |

"Single-maintainer projects die" (OSS:1321) is aimed at a public product. For a home build it translates to: keep it small enough that one parent can maintain it.

### Security of the category
- The 135 vulnerabilities are real but not "FTC research" (PRIV:84, COMP:356). It is an academic paper (Ali et al., Concordia University, ACSAC 2020) that the FTC hosts. It covers network devices, Windows apps, Android and 10 Chrome extensions, and reports that half of the extensions send behavioural data such as browsing. https://www.ftc.gov/system/files/documents/public_events/1582978/betrayed_by_the_guardian_-_security_and_privacy_risk_of_parental_control_solutions.pdf
- The 67% and 75% figures are from Feal et al. (PETS 2020), 46 Android apps: nearly 75% contain data-driven third-party libraries; 67% share private data without user consent. PRIV:86 swaps them ("trackers and analytics present in 67%"). https://software.imdea.org/~alessandra.gorla/papers/Feal-ParentalControlApps-PETS20.pdf
- Lesson: the parent server holds the children's browsing and images, so its login, transport and API authorisation are the first security work, ahead of end-to-end encryption.

### Monitoring and trust: design rules to carry over
- Tell the child, and show an obvious sign when monitoring is active. The ICO code asks for this at ages 6-9 too, with audio or video explanation. https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/11-parental-controls/
- Same view for parent and child (PRIV:783, 872-876); requests for more time with a reason (COMP:586-604).
- Prefer "ask a parent" over silent blocking when unsure (AI:1106).
- Review the settings as they grow (PRIV:1097-1109).

### Regulation
- 2,014 lines, nearly all irrelevant to one household. The ICO states that processing for a "purely personal or household activity" is outside the UK GDPR. https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/exemptions/a-guide-to-the-data-protection-exemptions/ REG never mentions this. If the project is offered to other families, it needs revisiting. Not legal advice.
- REG:1811-1825 estimates 150,000 to 270,000 USD for year-one compliance, unsourced. Ignore for a home build.

## Contradictions inside the research

- Screenshots: "Never implemented: continuous screenshots" (COMP:549-550, PRIV:907-908) and "defer screenshot features" (COMP:706-709). The PRD made screenshots at configurable intervals an MVP core feature (docs/prd/product-scope.md:16). OSM is also built around periodic capture. The new build should decide this openly.
- Retention: 30 days for statistics and nothing granular (PRIV:917-918), against 12 months of usage logs (REG:1100, 1715).
- AI: "do not compete on AI content analysis" (OSS:1513-1516), against AI as the headline innovation (COMP:206-216).
- Privacy noise: adding 5 to 10 minutes of random error to usage times (PRIV:856) would break time limits. In a household where the parent sees every child's record, it protects nobody.

## Dated, wrong or unsourced claims

| Claim | Where | Status |
|---|---|---|
| eBlocker ~2.4k stars | COMP:341 | Wrong. 2.4k belongs to OpenAppFilter (OSS:157). KidSafe and LittleBrother counts also differ between files (COMP:342-343 vs OSS:242, 284) |
| Management is "NOT recommended" | OSS:849, 886 | Based on Apple material only (OSS:837-847). Does not transfer to ChromeOS |
| Family Link offers "end-to-end encryption for family data sync" | PRIV:96-99 | No source given for Google; only Apple is evidenced |
| "GDPR requires an obvious signal when monitored" | PRIV:51, COMP:484 | It is the ICO children's code, standard 11, not GDPR text |
| Children disable Family Link at 13 | MKT:162 | Superseded |
| TensorFlow Lite vs PyTorch Mobile | AI:509-544 | Superseded |
| "20-40% of teens circumvent" | MKT:591 | No citation at the claim |
| "95% of parents can't or won't" | OSS:679, 1340 | No citation |
| "480+ sources", "Perplexity deep research mode" | COMP:829-830 | Component reports log mostly searches: 18 searches (AI:1352), 17 (REG:2013), 14 plus 1 page fetch (PRIV:1443), 25+ plus 1 (MKT:1108-1109). Most sources were probably cited from snippets |
| Market size, pricing, go-to-market, certification | MKT, COMP | Not relevant to a home build |

## A failure the research should have prevented

Story 19.5 AC6 required the extension to send "a final status update before losing ability to communicate" when removed. The code does this from chrome.runtime.onSuspend (apps/extension/src/background.ts:2695-2708), whose own comment says it fires when the service worker is terminated. Idle termination is routine in Manifest V3, so this probably signals "stopped" in normal use and is no reliable signal of removal (inference from the code; not run). A server-side "not heard from this laptop while it should be in use" check is the workable form, backed by an extension the child cannot remove.

## Recommendations for the new build

1. Decide the account and enrolment tier first (A, B or C). It determines enforcement, blocking API and cost.
2. Spend an afternoon on a spike: verified domain, one managed test account, one force-installed private extension, on one real laptop, with developer tools, Incognito and guest turned off.
3. Keep Family Link, if used, running until the replacement has matched it: site modes, requests, bedtime, daily limit, remote lock.
4. Version one: allow and block lists, day-type schedules, combined time across devices, ask-for-more, browsing history, visible indicator, heartbeat. No AI, no end-to-end encryption, no federated learning, no compliance programme.
5. Decide on screenshots explicitly, with short retention and a visible sign.

## Not verified

- Whether a child's laptops are Chromebooks, their models and update dates.
- Family Link alongside managed accounts or enrolled devices.
- Whether Google's terms allow a primary-age child to hold a non-Education Cloud Identity or Workspace account. This gates tiers B and C.
- How a private extension reaches a supervised account in tier A (Chrome Web Store only, or otherwise).
- Whether a household can buy a single upgrade licence under Google's terms, and whether free Cloud Identity covers everything needed in tier B.
- GitHub star counts and activity were not refreshed.
- The full text of the 40-study review: abstract page only.
- Laptop vendors' own parental tools and commercial products on ChromeOS.
