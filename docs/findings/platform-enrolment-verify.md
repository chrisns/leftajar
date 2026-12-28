# Verification of platform-enrolment findings (2026-12-22)

Method: every cited page fetched directly with curl (all HTTP 200) and read as full text, not through a summariser. Chromium files from main (HEAD 881650ee1453 about the time of reading; differs from the first agent's 6256487b). Nothing tested on a device.

## Verdicts
- PE1 confirmed. Google 9900680 quote is exact. Vendor table says the child can disable or remove the extension under Family Link.
- PE2 confirmed for policy. 2657289 lists "Chromebook or other ChromeOS devices" and Cloud Identity under "any device". The domain must be verified. Gap: Cloud Identity Free has NO Drive storage of its own (https://docs.cloud.google.com/identity/docs/editions).
- PE3 confirmed. Exact owner-account wording present in 183084. Once a child is signed in, a parent password is needed to add users (families/7680868).
- PE4 confirmed. Full page read: devices that do not support automatic re-enrolment show a manual re-enrol prompt, so they are not freed. Low-confidence caveat: a published tool for unenrolment exists. Its own undated page says it is patched from v112 and lists workarounds.
- PE5 confirmed. Correction: the agreement defines Fees as Prices "plus any applicable Taxes", so budget for VAT on top. US price not confirmed: the US URL served GBP.
- PE6 confirmed as worded ("probably"). Still needs the trial.
- PE7 confirmed (page dated 2026-09-23). New: many Chromebooks will be offered migration to Googlebook OS, under a new licence structure.
- PE8 partly. Core holds. The vendor guide is ambiguous, not clearly conflicting: it puts Workspace force-install inside Family Link setup text, but its FAQ says "On personal Chromebooks without it, pair with Family Link". Omitted: Family Link DOES cover a Workspace for Education account added as a secondary account (9900467; documented for Education only).
- PE9 confirmed. Design caveat: the schedule closes sessions, so an extension cannot grant extra time inside it; that needs a policy change (dynamic_refresh is true, propagation untested). Clock-tamper policies are also needed (SystemTimezone, Crosh off, chrome://set-time blocked).
- PE10 confirmed. Multi-profile default for managed users is primary-only; Linux is blocked by default on managed devices, allowed on unmanaged ones.
- PE11 confirmed. The Education page does not name families; it excludes "organizations that are not schools".
- PE12 confirmed. Full service terms searched for age wording: only 8.7 (Voice) and 12.6 (generative AI). Main Cloud terms, Chrome Online Agreement: no age wording. Additional Product terms section 8: parental consent. A reading, not legal advice.
- PE13 confirmed. IsLowTrustEnforcementActive() returns false off Windows/Mac.
- PE14 confirmed; moot where the laptops are Chromebooks.

## Missed, with sources
- Drive: https://docs.cloud.google.com/identity/docs/editions , Cloud Identity Free storage per user is "None, but users can use Google Workspace* pooled storage".
- Mixed licences in an existing Workspace tenant: https://docs.cloud.google.com/identity/docs/how-to/turn-off-automatic-google-workspace-licensing-during-setup and how-licensing-works-for-cloud-identity.
- SessionLengthLimit: Chromium Miscellaneous/SessionLengthLimit.yaml (no device_only flag); Admin help 2657289 "Maximum user session length". Signs out; nothing says sign-in is then blocked, so not a daily allowance.
- UsageTimeLimit has native daily quotas and overrides, but its controller starts only for UserType::kChild: chrome/browser/ash/login/session/user_session_initializer.cc:180-188. One call site, medium confidence.
- Linux: 2657289, blocked by default on managed devices, allowed by default on unmanaged.
- SafeSearch and adult-site filter default OFF outside K-12: 2657289.
- Chromebooks may be offered Googlebook OS migration under a new licence: https://support.google.com/chrome/a/answer/16634428
- Remote disable of an enrolled device (needs forced re-enrolment on): https://support.google.com/chrome/a/answer/3523633
- Chrome Online Agreement: Google provisions Cloud Identity if the customer has none, so upgrade plus Cloud Identity is a contemplated pairing.
