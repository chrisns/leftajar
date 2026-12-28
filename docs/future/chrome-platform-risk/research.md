# Chrome changes that could break Leftajar, 2026 to 2028, and how to hear early

Researched 22 December 2026. Nothing was run on a laptop, a VM or a browser for this.

**Labels**
- **PROVEN**: I read it in Chromium's source on 22 December 2026. It is not a test on a device. Where I say "158", I read version 158.0.8127.24 as well as the newest code, because 158 was the stable version that day.
- **DOCUMENTED**: Google or another owner says so on a page I opened.
- **GUESS**: my reasoning, a search extract, or another site's word.

Sources are numbered [n] and listed at the end with dates.

## The answer

1. **I found nothing dated 2026 to 2028 that breaks our three foundations** on a Chromebook with a managed account and no enrolment: picturing a tab, forcing in our extension from our own address, or giving it settings. This is absence of evidence, not a promise.
2. **The likeliest break is a new kind of laptop, not a Chrome update.** Googlebooks run a different, Android-based system. Do not buy one, or accept a move to it on a child's laptop, until our tests pass there.
3. **The second is Google's free account terms.** The free browser management product changes in early 2027. Google promises that user settings carry on for Workspace subscriptions. It does not name the free Cloud Identity edition that Leftajar relies on.
4. **Big removals come with years of notice. Small tightenings come with weeks, or none.** We cannot hold a Chromebook on an old version without enrolling it. So finding out quickly matters more than predicting.
5. **Do three small things:** a weekly script of ten exact checks, a VM check on each ChromeOS beta, and the laptop reporting its Chrome version. Cost: £0. Anything larger is not worth doing.

## What is true today

### Forcing in our extension from our own address

| Fact | Label | Source |
|---|---|---|
| Chrome's "low trust" block on extensions from outside its store applies only on Windows and Mac. On every other system the check returns "no". Same in 158 | PROVEN | [1] |
| `ExtensionSettings` (which our trial uses, with `override_update_url`) and `ExtensionInstallForcelist` are both current on ChromeOS. No retirement notice in either | PROVEN | [2] [3] |
| A file signed with an RSA or ECDSA key is accepted. Ours is RSA. No newer kind of signature can be used in the file yet. Same in 158 | PROVEN | [4] |
| Since 30 October 2026 Chrome also demands Google's own signature, but only when the update address is Google's store | PROVEN | [5] |
| Google moves its own extension and component updates to quantum-safe signatures from Chrome 155, gradually. The text is about talking to Google's update server | DOCUMENTED | [6] |
| That move does not touch our update file or our signature | GUESS | follows from [4] and [6] |
| Old-style extensions (Manifest V2) are gone | DOCUMENTED | [7] |
| No Manifest V4 plan or date exists in public | GUESS | I searched and found none |

**On Windows and Mac the direction is tighter.** Since October 2026, extensions forced in on lightly managed PCs may not change search or the New Tab page. Google added a policy to opt out on 2 October and removed it from the code on 4 December. PROVEN [8] [9]. We change neither page, and this does not reach ChromeOS. The lesson is not to lean on a new opt-out: that one lasted two months.

### Taking pictures

| Fact | Label | Source |
|---|---|---|
| `captureVisibleTab` is current, still two calls a second. No retirement notice found. Same in 158 | PROVEN | [10] |
| It obeys one shared "are screenshots restricted?" check: `DisableScreenshots` and Google's paid data-loss rules | PROVEN | [11] |
| A November 2026 change lets it picture stand-alone windows such as a page's own floating window | PROVEN | [12] |
| Which version turns that on, and whether ordinary floating video counts | GUESS: not known | needs test C below |
| A January 2026 change added time limits to the copying of a page's surface. `docs/topics/screens-capture.md` says Chrome sets no limit, which may now be out of date. I did not find the limit in force. Our own five-second limit is still right | PROVEN that it changed | [13] |
| The way to picture the whole desktop from a web app remains closed to us | DOCUMENTED | [14] and `docs/topics/screens-desktop-source.md` |

### Managed settings and the free account

| Fact | Label | Source |
|---|---|---|
| A free Cloud Identity account can set user policies, and they follow the person to any Chromebook. The domain must be verified | DOCUMENTED | [15] [16] |
| Chrome Enterprise Core closes to new customers in the first quarter of 2027. A free "Starter" edition replaces it, for up to 300 people or browsers. Smaller customers move by themselves and keep their settings | DOCUMENTED | [17] [18] |
| Google says ChromeOS is unaffected and that user policies included in Workspace subscriptions continue. **Cloud Identity Free is not named** | DOCUMENTED | [17] |
| We are therefore probably safe | GUESS | a family is far below 300 |
| From Chrome 160, a forced-in extension can read the policies in force and, after a click, refresh them. An administrator can block this | DOCUMENTED, untested | [19] |

### Reaching the home server

| Fact | Label | Source |
|---|---|---|
| Since Chrome 142, public websites must ask before reaching a home network address. Later versions widened this | DOCUMENTED | [6] [20] |
| Extension pages and workers count as part of the laptop itself, so they should not be asked. Same in 158 | PROVEN how they are classed | [21] |
| Opening a home address as an ordinary page is not asked about either. The switch exists and is off. Same in 158 | PROVEN | [22] |
| Firefox has the same switch, and browser makers have discussed turning it on | DOCUMENTED | [23] |

If that last switch goes on, a parent tapping a link in web mail might see a prompt. Pictures should carry on. **One rule for our code:** only the extension's worker may talk to home. A script inside a web page counts as that website and could be stopped.

## Evidence against "nothing will break"

1. **Google has restricted capture for managed users at four weeks' notice.** Chrome 155 stopped extensions using the debugger wherever screenshots were restricted by policy. It was announced on 8 September 2026, arrived on 6 October, and was withdrawn on 4 November. DOCUMENTED [24]. We do not use the debugger. The same thinking could reach `captureVisibleTab`, which is a GUESS.
2. **A change can land in the code quietly and vanish a week later.** On 7 April 2026 Chrome stopped following redirects when fetching extension files. It was undone on 14 April because Google's own downloads redirect. PROVEN [25] [26]. It may return. **Never serve our update file or extension through a redirect or a sign-in page.** `docs/future/tunnel-privacy/research.md` plans neither that I could find. Keep it so if a tunnel is built.
3. **A fallback is getting weaker.** Google proposes that newly installed extensions start with access to a site only when clicked. Forced-in ones are exempt. DOCUMENTED, no version set [27]. So "a parent installs it from the store by hand" is not an equal substitute.
4. **Two switches in the code would hurt us if turned on.** One delays extension workers when the browser starts, so the first picture would be late. It is in the newest code but not in 158. The other turns off extensions Google does not know, for people using Enhanced Safe Browsing. Both are off. PROVEN [28]. Do not turn on Enhanced Safe Browsing for a child without a test.
5. **The free account gap above is real.** I found no page where Google says our edition keeps user policies after the change.

## Googlebooks: the largest known change

| Fact | Label | Source |
|---|---|---|
| Extensions use the same platform there. The system reports itself as `android`, and ChromeOS-only features are missing | DOCUMENTED | [29] |
| A managed account on a personal Googlebook obeys the policies that force in and block extensions | DOCUMENTED | [30] |
| Googlebooks cannot be enrolled yet. Management is due from the second half of 2027. Many newer Chromebooks will be able to move across. The list is not published | DOCUMENTED | [31] |
| ChromeOS itself is updated to mid-2034 | DOCUMENTED | [31] |
| Our own update address, managed settings, pictures, and window positions work there | GUESS: I found no page that says | needs test E |

Chrome's policy files say which systems each policy covers. I checked the ones our trial's `INSTALL.md` sets. PROVEN that the files say this [2] [32]. That a Googlebook follows the Android column is a GUESS.

| Policy | ChromeOS | Android |
|---|---|---|
| `ExtensionSettings` | yes | from 146 |
| `IncognitoModeAvailability` | yes | from 30 |
| `DisableScreenshots` (we leave it off) | yes | from 143 |
| `ExtensionDeveloperModeSettings` | yes | from 146 |
| `TaskManagerEndProcessEnabled` | yes | **not listed** |
| `ChromeOsMultiProfileUserBehavior` | yes | **not listed** |
| `CrostiniAllowed` | yes | **not listed** |

So even if pictures work, three of the doors we shut may be open. Android apps are also a main part of that system, so a "Chrome windows" picture would probably miss more of the day. GUESS. Licences for enrolling one are covered in `docs/future/enrolment-option/research.md`.

## Dates

| When | What | What we do | Label |
|---|---|---|---|
| 5 January 2027 | Chrome 160 on computers. ChromeOS 160 has been in beta since 8 December | Try the new policy feature in the VM | DOCUMENTED [33] |
| 19 January 2027 | ChromeOS 162 beta | First routine VM check | DOCUMENTED [33] |
| 10 February 2027 | Let's Encrypt certificates drop to 64 days | See below | DOCUMENTED [34] |
| 16 February, 16 March 2027 | ChromeOS 164 and 166 betas | VM check | DOCUMENTED [33] |
| January to March 2027 | Chrome Enterprise Core closes to new customers | Set up and verify the free account **before** this. Check a policy still arrives afterwards | DOCUMENTED [17] |
| June 2027 | Many older Chromebooks reach their listed update end | Look up each laptop | DOCUMENTED [35] |
| Second half of 2027 | Googlebook management arrives | Read again. Do not move yet | DOCUMENTED [31] |
| 1 January 2028 | The 300 limit is enforced on Starter | Nothing: we are far below | DOCUMENTED [17] |
| 16 February 2028 | Let's Encrypt certificates drop to 45 days | See below | DOCUMENTED [34] |

**Pace.** Chrome on computers now has a new version every two weeks. DOCUMENTED [36]. ChromeOS stays at every four weeks and skips odd numbers. DOCUMENTED [6]. So a beta gives us about four weeks to mend something. That is a GUESS from the schedule.

**Certificates** are covered in `docs/topics/reliability.md`. Two additions. An expired one stops pictures *and* the update that might fix them. And `leftajar/deploy/family-ingress.yaml` sets no fixed life or renewal time, which is good: a fixed "renew at 30 days left" would age badly. That cert-manager then renews with a third of the life left is a GUESS from memory. Check its documentation.

**Old laptops.** Some models, starred on Google's list, get their last years of updates only if an administrator opts in. Opting in removes Android apps and their data. DOCUMENTED [35] [37]. That page does not say how an unenrolled family laptop opts in.

## Risks, in order

Every likelihood, and every "notice", is my judgement over two years: a GUESS.

| Risk | Likely? | Harm | Notice | What we would do |
|---|---|---|---|---|
| A replacement or upgraded laptop is a Googlebook | Medium | Everything untested | We choose | Refuse the move. Buy a ChromeOS model with a late update end date |
| A small Chrome change stops or blanks pictures | Medium | No pictures until mended | Weeks or none | Parent told the same day. Mend and release |
| Free account loses user policies | Low | No forced install, no settings | Probably months | Compare the paid edition's price then. Family Link meanwhile |
| Screenshots tied to a new policy or paid product | Low | No pictures | About four weeks | Check settings. Screen sharing as a reserve |
| Off-store block reaches ChromeOS | Low | New installs fail, perhaps old ones | Months | Private store listing |
| New signature kind required | Very low | Updates refused | A year or more | New signing step. The extension's identity comes from today's key, so keep it safe |
| Home network prompts reach extensions | Low | Nothing sent, pictures queue | Months | Managed setting to allow our address |
| Manifest V3 retired | Very low | Rewrite | Years | Wait |

## What could be done

### 1. A weekly check of ten exact things

A small scheduled job on the server fetches files and looks for exact text. It needs no key and sends nothing about us. **I read the source for checks 1 to 9 today, in 158 and the newest code. All held, except that 158 does not have the late-worker switch at all.** The job itself is not written.

Raw files come from `https://raw.githubusercontent.com/chromium/chromium/main/<path>`.

| # | File | Tell us if this stops being true |
|---|---|---|
| 1 | `chrome/browser/extensions/extension_management.cc` | `IsLowTrustEnforcementActive` is Windows and Mac only, else `return false` |
| 2 | `components/policy/resources/templates/policy_definitions/Extensions/ExtensionSettings.yaml` | lists `chrome_os:62-` with no end version, and is not marked deprecated |
| 3 | `components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml` | lists `chrome_os:11-`, same |
| 4 | `components/crx_file/crx_verifier.cc` | contains `RSA_PKCS1_SHA256` |
| 5 | `chrome/common/extensions/api/tabs.json` | contains `captureVisibleTab`, and the limit is 2 |
| 6 | `chrome/browser/extensions/api/tabs/tabs_api.cc` | still uses `IsScreenshotRestricted` |
| 7 | `chrome/browser/chrome_content_browser_client.cc` | `DetermineAddressSpaceFromURL` gives `kLoopback` for `kExtensionScheme` |
| 8 | `content/common/features.cc` | `kLocalNetworkAccessForNavigations` is off by default |
| 9 | `extensions/common/extension_features.cc` | `kDeferExtensionServiceWorkerStartup`, `kSafeBrowsingCrxAllowlistAutoDisable` and `kExtensionInstallSiteAccessOptions` are off by default |
| 10 | `https://chromestatus.com/api/v0/features?releaseNotesMilestone=<n>` for the next three versions | New entries naming extensions, screenshots, managed accounts, ChromeOS or local network. Drop the first line, `)]}'` |

**Rules**
- One message a week at most, to the parent who runs the server. Silence when nothing changed, and a line on the parent page saying when it last ran.
- "File not found" means "a person should look", not "broken". Google moves files often.
- Compare with last week's answer, so a known change is told once.
- Do not alert on every commit. The file behind `captureVisibleTab` had about 12 in six weeks, nearly all noise.
- Never let it change anything by itself.
- A switch can also be turned on by Google from afar, without the code changing. This check cannot see that. The VM and the laptop's own reports can.

**Once a month, by eye, ten minutes:** the extensions "what's new" page [38], the ChromeOS release notes [6], and the Starter page [17].

### 2. A VM check on each ChromeOS beta

See "Measure later". It catches what reading cannot.

### 3. The laptop tells us its Chrome version

Today the once-a-minute report has our version, the queue and "pictures failing", but not Chrome's version. So nobody could see that a Chrome update came just before a fault.

Precise change, for whoever owns the code:
- `contract/src/laptop.ts`, in `Heartbeat`: add `chrome: z.string().max(40).optional()`. It must be optional so older laptops still pass.
- `extension/src/send.ts`: fill it from the `Chrome/` part of `navigator.userAgent`. Chrome may shorten this to the main number, which is enough.
- `server/src/laptops.ts`: keep the present value, the one before, and when it changed.
- Parent page: "Pictures stopped on Tuesday. Chrome changed from 160 to 162 that morning." Say what happened, not that one caused the other.
- Notice for the child: add "which version of Chrome" to what is sent.

### 4. Later, if the VM proves it: a settings self-check

With `chrome.enterprise.policy` [19], our extension could notice that screenshots were turned off by mistake, and offer a "check settings now" button. Useful, not urgent. Send home only whether our own few settings are right, never the whole list.

### 5. If it breaks anyway

1. **Mend and release.** Laptops ask hourly, though one wasted check can delay the next by about 5 hours (`docs/vm-platform-tests.md`). That this covers most cases is a GUESS.
2. **Private store listing.** Google allows listings limited to an organisation's own people. DOCUMENTED [39]. It needs a developer registration and a review. That Google might refuse something that watches a screen is a GUESS, and whether Cloud Identity Free qualifies is not known. Do not prepare it now.
3. **Screen sharing**, with the child choosing to share. See `docs/topics/screens-desktop-fallbacks.md`.
4. **Family Link.** A family on it should keep it until 0.2 is proven, and a return to it should stay possible after.

## Costs

| Item | Money | Effort |
|---|---|---|
| Weekly check | £0 | About 100 lines, plus tests with saved copies of the files. GUESS |
| VM check | £0, uses the test VM | One short run every four weeks. GUESS |
| Chrome version in the report | £0 | Small, in the next ordinary release. GUESS |
| Private store listing, only if needed | $5, once per new developer account. DOCUMENTED [38] [41] | Review time unknown |
| Googlebook for testing | Price not researched | Not worth it now |

## Measure later, and exactly how

All in a test VM with a pretend child, never on a child's laptop. The times below are my proposed pass marks, not measurements.

**A. Each ChromeOS beta.** Use the newest beta image for the VM. If there is none, say so and use the newest there is.

| Step | Pass mark |
|---|---|
| 1. Sign in as the pretend child, open `chrome://policy`, reload | Our `ExtensionSettings` shows with no error |
| 2. Wait, without touching anything | Our extension is installed within 10 minutes, from our own address |
| 3. Open our extension's page | It has the server address without anyone typing it |
| 4. Open two windows side by side and wait 5 minutes | At least 4 pictures arrive, showing both, none blank |
| 5. Leave it 10 minutes with no key or mouse and nothing playing, then touch it | Reports kept coming each minute, the time shows as "not in use", and a picture arrives within 2 minutes of the touch. (We take none while nobody is there) |
| 6. Publish a higher test version on the test channel and let the laptop ask by itself. Our settings shut off the button on the extensions page | It is running within 6 hours, and the old queue still arrives. Usually minutes, but one wasted check blocks asking for about 5 hours (`docs/vm-platform-tests.md`, test 3) |
| 7. Restart, sign in | First picture within 2 minutes |
| 8. Look for any new prompt or warning | None |

Record the full ChromeOS version and each result. One failure: repeat once. If it passes the second time, record it as unreliable, not as a pass.

**B. Once, on 160:** add the `enterprise.policy` permission to a test build. Check it reads `DisableScreenshots`. Then load the same build on 158: it must still load, and must not be turned off to ask for approval.

**C. Once, on 162 or later:** play a video in a floating window and see whether it appears in the list of windows and in a picture.

**D. After the Starter change:** alter one harmless setting for the pretend child. It must reach the VM within a day.

**E. Before any Googlebook:** borrow or try one with a pretend child and run all of A, plus the three policies marked "not listed".

## Dead ends and not worth doing

- **Holding ChromeOS on an old version.** The policy for it applies to enrolled devices only. PROVEN in the policy file [40].
- **Reading every Chrome commit, or asking AI to.** Too much noise for a family.
- **The debugger, or desktop capture through a special web app.** One was restricted this autumn, the other is closed to us.
- **Buying Chrome Enterprise Premium.** Nothing here needs it, and its data-loss rules share the check that stops our pictures. PROVEN [11].
- **A second signing method "for the future".** Chrome has nowhere to put a quantum-safe one.
- **A spare Chromebook on beta.** The VM comes first. Think again only if a fault appears on real laptops that the VM missed.
- **Google's Chrome Enterprise release notes web page as a feed.** It is built by script. The ChromeStatus address in check 10 gives the same kind of entries as data.

## Not confirmed

- Anything about our extension on a Googlebook.
- Whether Cloud Identity Free keeps user policies after the change. Asking Google would settle it. That is for a parent to do.
- Which version turns on pictures of floating windows.
- The time limit now used when copying a page's surface.
- Whether a ChromiumOS beta image for our VM appears for each release.
- The models of a family's laptops, and so their update end dates.

## Links

All opened 22 December 2026. The date is the page's or the change's own, where it gives one. "Live" means as it stood that day.

1. Low-trust check, live: https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/extension_management.cc
2. `ExtensionSettings`, live: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionSettings.yaml
3. `ExtensionInstallForcelist`, live: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
4. Signature check, live: https://github.com/chromium/chromium/blob/main/components/crx_file/crx_verifier.cc
5. Store signature by update address, 30 October 2026: https://github.com/chromium/chromium/commit/21bd4ff16786
6. Chrome Enterprise and ChromeOS release notes, live: https://support.google.com/chrome/a/answer/10314655?hl=en
7. Manifest V2 timeline, 9 September 2026: https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline
8. Search and New Tab opt-out added, 2 October 2026: https://github.com/chromium/chromium/commit/15c0c39491e5
9. Same opt-out removed, 4 December 2026: https://github.com/chromium/chromium/commit/7b4119ed7fe4
10. Tabs feature definition, live: https://github.com/chromium/chromium/blob/main/chrome/common/extensions/api/tabs.json
11. One screenshot check, 7 July 2026: https://github.com/chromium/chromium/commit/b4f89038dec6
12. Pictures of stand-alone windows, 17 November 2026: https://github.com/chromium/chromium/commit/17a9345f6f31
13. Time limits on copying a surface, 14 January 2026: https://github.com/chromium/chromium/commit/166974c83781
14. Capture all screens, live: https://chromestatus.com/feature/6284029979525120
15. User policies and editions, live: https://support.google.com/chrome/a/answer/2657289?hl=en
16. Cloud Identity editions, live: https://docs.cloud.google.com/identity/docs/editions
17. Chrome Enterprise Starter, live: https://support.google.com/chrome/a/answer/18978602?hl=en
18. Announcement of the same, 7 December 2026: https://www.androidenterprise.community/product-updates/evolving-our-browser-strategy-upcoming-changes-to-chrome-enterprise-core-3182
19. `chrome.enterprise.policy`, 9 December 2026: https://chromestatus.com/feature/5203082219749376
20. Local network access, updated 29 September 2025: https://developer.chrome.com/blog/local-network-access
21. How Chrome classes extension addresses, live: https://github.com/chromium/chromium/blob/main/chrome/browser/chrome_content_browser_client.cc
22. Local network switches, live: https://github.com/chromium/chromium/blob/main/content/common/features.cc
23. Asking before opening home pages, opened 30 September 2025: https://github.com/WICG/local-network-access/issues/48
24. Debugger restriction and withdrawal, updated 6 November 2026: https://developer.chrome.com/blog/debugger-enterprise-policy-restrictions
25. Redirects refused, 7 April 2026: https://github.com/chromium/chromium/commit/04fad698246e
26. Undone, 14 April 2026: https://github.com/chromium/chromium/commit/cd7e0b71e0f3
27. Site access "on click" by default, 26 November 2026: https://chromestatus.com/feature/5107498989256704
28. Extension switches, live: https://github.com/chromium/chromium/blob/main/extensions/common/extension_features.cc
29. Extensions on Googlebook, 5 October 2026: https://developer.chrome.com/docs/extensions/how-to/googlebook
30. Extension policies by system, live: https://support.google.com/chrome/a/answer/6177447?hl=en
31. Googlebook for organisations, 23 September 2026: https://support.google.com/chrome/a/answer/16634428?hl=en
32. The other policy files, live: https://github.com/chromium/chromium/tree/main/components/policy/resources/templates/policy_definitions
33. Release calendar, live: https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=160&n=8
34. Let's Encrypt, 2 December 2025: https://letsencrypt.org/2025/12/02/from-90-to-45
35. Update end dates, live: https://support.google.com/chrome/a/answer/6220366?hl=en
36. Two-week releases, 3 March 2026: https://developer.chrome.com/blog/chrome-two-week-release
37. Extended updates, live: https://support.google.com/chrome/a/answer/14328032
38. What's new in extensions, live: https://developer.chrome.com/docs/extensions/whats-new
39. Private store listings, live: https://developer.chrome.com/docs/webstore/cws-enterprise
40. Version holding, live: https://github.com/chromium/chromium/blob/main/components/policy/resources/templates/policy_definitions/DeviceUpdate/DeviceTargetVersionPrefix.yaml
41. Store registration, live: https://developer.chrome.com/docs/webstore/register
