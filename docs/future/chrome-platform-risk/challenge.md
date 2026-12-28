# Challenge: Chrome changes that could break Leftajar

22 December 2026. This challenges `research.md` in this folder. Reading only: nothing was run on a laptop, a VM or a browser.

**Labels**
- **PROVEN**: read in Chromium's source, or in our own frozen code, today. It is not a test on a device.
- **DOCUMENTED**: Google or another owner says so on a page I opened.
- **GUESS**: my reasoning.

"Today's code" means Chromium's main branch on 22 December. "158" means 158.0.8127.138. "160" means 160.0.8195.41, the beta now being sent to laptops. Links are at the end.

## Verdict

**The headline stands.** I tried to break it and could not. I found nothing dated 2026 to 2028 that stops pictures, our own update address or our settings on a Chromebook.

**The early-warning plan is the weak part.** It has three holes, it would have missed most of the changes it lists itself, and one of its tests cannot be run as written.

**Do instead:**
1. Do not build the ten-check script. Build the weekly VM job already designed in `docs/future/test-lab/research.md`, which tests behaviour.
2. Test ChromeOS 160 **now**, not from 162. It is the next version Chromebooks get.
3. Have laptops report the Chrome version **and** the kind of system.
4. Read three pages once a month.
5. Lock Safe Browsing at the standard level. This closes a live way, missed by the report, for Google to switch us off.

## Wrong

### 1. "The VM can see switches Google turns on from afar." It cannot

PROVEN [1]. Only Google-branded Chrome fetches that list by itself. Our VM runs an unbranded test image. `test-lab/research.md` found the same.

Only the laptops can show such a change: pictures failing, together with the reported version. If the version did **not** change, a remote switch is one possible cause.

### 2. The late-worker switch would not hurt us

The research says it would delay the first picture. The code leaves out extensions installed by policy, and ours is one. PROVEN [2]. Drop it from check 9.

### 3. Test D cannot be done in the VM

It asks for a changed setting to reach the VM "within a day". The VM's policies come from Google's **test** policy server, with a made-up user. No Admin console setting can reach it (`docs/vm-platform-tests.md`). Do test D on a real Chromebook with the pretend child's real account.

For the same reason, test A steps 1 to 3 prove Chrome's side only. They say nothing about Google's console or the free account.

### 4. The free account risk is ranked too high

It is listed as the second main risk. The research's own sources are kinder than it says:

- Google's edition table ticks "User policies and reporting" for Cloud Identity **Free**. DOCUMENTED [3].
- Google's policy page lists Cloud Identity among the products that include policies set for users. It treats enrolled browsers, the Chrome Enterprise Core part, separately. DOCUMENTED [4].
- The page about the change says ordinary user policies with Workspace carry on, whatever happens to the new licence. Even over the 300 limit, basic ones still arrive. DOCUMENTED [5].

**Still true:** that page never names Cloud Identity Free. So keep one real check after the change, and one question to Google. Red team 22 already has the question.

**Drop the deadline** "set up and verified before the first quarter of 2027". New customers get the free Starter edition too. DOCUMENTED [5]. We also do not use browser enrolment.

### 5. The settings self-check rests on something I could not find

Google's entry says `chrome.enterprise.policy` arrives in 160, switched on. DOCUMENTED [6]. But:

- there is no file for it in today's two folders of extension features, nor in 160's Chrome folder;
- the permission lists I read, two today and one at 160, do not have it;
- the documentation page I expected is missing (404).

PROVEN that it is absent from those places [7]. It may live elsewhere, or be late. **Do not plan test B or section 4 around it** until a documentation page exists.

### 6. "Laptops are on 158 now" is a GUESS

The same report says the models are not known. Google's list shows 158 as stable for 307 entries, with others on older versions. DOCUMENTED [8]. Look at each laptop: Settings, About ChromeOS.

## Out of date, or already answered

| Research says | Now |
|---|---|
| Chrome may have put a time limit on taking a picture | It has not. The picture call passes "no timeout" in 158 and today. PROVEN [9]. `screens-capture.md` is still right, and so is our own five seconds |
| Which version pictures floating windows is not known | 160 has that code. PROVEN [10], and in `docs/swarm/redteam/21.md`. Whether it covers ordinary floating video still needs test C, which can run on 160 |
| Whether a VM image exists for each beta is not known | It does for today's stable and beta (`test-lab/research.md`) |
| How a family laptop opts in to longer updates is not said | It is on Google's home-user page: Settings, About ChromeOS. It cannot be undone, and it removes Android apps and their data. DOCUMENTED [11]. Ask first if a child uses Android apps |
| That cert-manager renews with a third of the life left is a GUESS | DOCUMENTED [12]: by default it renews two thirds of the way through |

## Would the ten checks have caught anything?

I tried them against changes that the report and red team 21 already name.

| Change | Caught by the ten checks? |
|---|---|
| Debugger blocked where screenshots are restricted | **Probably**, check 10. It is listed under 155. I saw today's list, not September's, so the timing is a GUESS |
| Search and New Tab block on Windows and Mac | **Yes**, check 10. It does not affect us |
| Refusing redirects for extension files | **No.** That file is not watched |
| Pictures of floating windows | **No.** Checks 5 and 6 would both still pass |
| Site access "on click" for new extensions | **Only its switch**, check 9, because we already knew the name. Check 10 misses it |
| Eight changes this year to how scripts run inside pages, which decides if we may picture a page | **No** |

**Why check 10 misses things.** It asks for features by release-note version. I fetched every list from 153 to 164. The "on click" entry is in **none** of them, though its own record says first notice at 160. DOCUMENTED [13]. The report found it another way.

A second entry is missing in the same way, **and the report does not mention it**: a redesigned extensions menu where people turn site access on or off for each site. It was added on 3 December, first notice 160. Extensions installed by an administrator are exempt. DOCUMENTED [14]. So no harm to us, but it shows the hole.

**What the source checks are good for.** They can see a change weeks before a beta does. But they only watch words somebody already thought of. That is not worth about 100 lines, saved copies and tests for a family. If somebody builds it anyway, keep checks 1, 2 and 10, and in check 10 also fetch `features?q=extension&num=100` and compare the entry numbers with last week's.

**The monthly page is too quiet.** Google's "What's new in extensions" has had nothing since 25 August. DOCUMENTED [15]. The debugger, New Tab and "on click" changes are not on it.

## Missed

### 1. Google can already switch off an extension from outside its store

The report warns about a switch that is **off**. It misses a route that is **on**, for anybody using Enhanced Safe Browsing:

- Chrome collects details of the files of extensions that are not from the store, for its reports to Google.
- Google can answer "malware". Chrome then blocks that extension.
- I saw no exemption for extensions installed by policy. PROVEN [16].
- Each picture call is also noted for that report, with the page's address. PROVEN [16]. We never picture help sites, so those are not noted this way.

How likely a wrong "malware" answer is: low, a GUESS. But a program that watches a screen is the sort of thing such a system looks for.

**A child can turn that level on themselves.** The policy file says so when nothing is set. PROVEN [17]. The frozen INSTALL.md does not set it.

**Do:** set `SafeBrowsingProtectionLevel` to `1`. Ordinary protection stays on, the child cannot change it, and this route is closed. `docs/swarm/redteam/11.md` asks for the same setting for another reason. This is a second reason to do it before a real child. The ordinary Safe Browsing list can still block an extension, and that is a fair price for its protection.

### 2. The version report cannot see a move to a Googlebook

The report fills the new field from the browser's name string. Google says that string is **identical** on a Googlebook and a Chromebook. DOCUMENTED [18]. So the largest risk it names would not show in its own alarm.

**Change:** also send `os` from `chrome.runtime.getPlatformInfo()`. It says `cros` on a Chromebook and `android` on a Googlebook. DOCUMENTED [18]. `send.ts` already makes the call and throws the answer away. Precisely:

- `contract/src/laptop.ts`, `Heartbeat`: `os: z.string().max(20).optional().catch(undefined),`
- `extension/src/send.ts`: fill it from that call, and leave it out if the call fails.
- Parent page, when it is there and not `cros`: "This laptop has changed system. Pictures and time may be wrong."
- The child's notice: add "what kind of system the laptop has".

`docs/future/aluminium-os/research.md` asks for this too. For the version field, use the wording in red team 21, which cannot make a report fail.

### 3. Two Google pages about managed accounts on a Googlebook

They are linked at the foot of a page the report used.

- Google tells the user that some apps, extensions and settings **will not be available** there. DOCUMENTED [19]. It does not say which.
- An administrator can stop managed accounts signing in to Googlebooks. It is **allowed by default** for ordinary editions. The page is unclear about whether every edition can change it, and does not name the free one. DOCUMENTED [19].

"Refuse the move" can therefore be more than a promise. If the setting is there, turn it **off** for the children's unit: Devices, Mobile and endpoints, Settings, Universal, Data access. **The catch:** if a laptop did move, the child could not sign in to it. That is safer than being unseen, but tell each parent.

### 4. 160 comes first, and the plan skips it

The report gives 160 only two small errands, the policy feature and the floating window. Its first routine check is 162, on 19 January. But 160 should reach laptops in January. The date is not published. About two weeks after computers get it on 5 January is a GUESS.

It is also the first jump for a laptop with data waiting. Red team 21 has the best test: join on 158, hold 20 pictures, then move to 160.

### 5. The private store listing may mean starting again

It is offered as the answer if off-store installs are ever blocked. The store may give the extension a new identity. GUESS: a search extract about another project says so, and I found no Google page either way. INSTALL.md says what a new identity costs: every laptop joins again, and waiting pictures are lost.

**Do:** nothing now. If it is ever needed, first find out whether our present key can be kept, and send home every waiting picture before switching.

### 6. One rule already holds

"Only the extension's own code may talk to home." PROVEN [20]: in 0.1 and the 0.2 trial the only network call in the extension's code is `ourFetch` in `small.ts`. I found no page script making its own. Keep it as a rule for reviewers. No work needed.

## The smaller plan

| Do | When | Effort |
|---|---|---|
| Set `SafeBrowsingProtectionLevel` to `1` on `Trial`, and add it to INSTALL.md | Before a real child | Minutes, a parent |
| Write down each laptop's model, Chrome version and update end date | Soon | Minutes, a parent |
| Run check A in the VM on 160 | After 0.1's fixes, before about 19 January | One run |
| Send Chrome version and `os` | Any release before a real child | Small |
| Restart one laptop first after an update, and look at its pictures (red team 21) | Every four weeks | Minutes |
| Weekly VM job (`test-lab/research.md`) | After 0.1 | As costed there |
| Read three pages: ChromeOS release notes [21], the ChromeStatus search for "extension" [13], the Starter page [5] | Monthly. Drop the last one after April 2027 | Ten minutes |
| Ten-check script | **Do not build** | None |

All £0. The paid way out, if Google ever ends the free edition, is already priced in `docs/topics/migration.md`: £5.90 a child each month, before tax. Whether it promises Chrome policies is not clear (red team 22).

## Measure later, and exactly how

Pretend child only.

1. **Does the policy feature exist?** In the VM on 160, force in a small test extension that asks for `enterprise.policy`. In its worker, print `typeof chrome.enterprise?.policy` and look on `chrome://extensions` for a warning about an unknown permission. "undefined" means drop the idea until Google documents it.
2. **Safe Browsing lock.** On a real Chromebook, open `chrome://settings/security`. Pass: standard protection is chosen, cannot be changed, and shows the managed sign. `chrome://policy` shows `1` and OK.
3. **Real settings still arrive.** On the same Chromebook, once now and once in April 2027: change one harmless setting for the pretend child, press **Reload policies**, note the minutes until it shows. Pass: within 24 hours, which is Google's own limit.
4. **Both new fields.** On a real Chromebook the parent page shows the main number from `chrome://version`, and `os` is `cros`. Then send a report with no `os`, and one with an `os` 500 letters long. Pass: both are accepted and pictures go on.
5. **Remote switches.** Save the "Variations" part of `chrome://version` from the VM and from a real Chromebook on the same version. Expect them to differ. Keep both beside the results, so nobody treats a VM pass as proof for the laptop.

## What I checked and could not fault

- The off-store block is compiled for Windows and Mac only. PROVEN [22].
- Both install policies are current for ChromeOS, with no end version. PROVEN [22].
- RSA signatures are still accepted. PROVEN [22].
- The picture call is current, at two a second, behind one screenshot check. PROVEN [9] [22].
- Extension pages count as the laptop itself for home network rules, and the switch for opening home pages is off. PROVEN [22].
- The Android column for the seven policies, "not listed" included. PROVEN [17].
- The debugger dates, Let's Encrypt dates, release calendar, and the redirect change and its undoing. DOCUMENTED, on the report's own links 24 to 26, 33 and 34.

## Not checked, or not settled

- I did not re-read every source at older versions. I read today's code, plus 158 for the picture call and feature switches, and 160 for floating windows and feature switches.
- Whether Google's "malware" answer could reach a **managed** account differently. I saw no difference in the code I read.
- Whether Google names Cloud Identity Free anywhere when it describes the change.
- When 160 reaches any one laptop.
- The Firefox claim. I opened the issue, not the discussion under it.

## Links

All opened 22 December 2026. "Live" means as it stood that day, with no date of its own.

1. Fetching remote switches, live: https://github.com/chromium/chromium/blob/main/components/variations/service/variations_service.cc (`IsFetchingEnabled`)
2. Late worker start, live: https://github.com/chromium/chromium/blob/main/extensions/browser/service_worker/service_worker_task_queue.cc (`ShouldDeferStartupForExtension`)
3. Cloud Identity editions, live: https://docs.cloud.google.com/identity/docs/editions
4. Policies for users or browsers, live: https://support.google.com/chrome/a/answer/2657289?hl=en
5. Chrome Enterprise Starter, live: https://support.google.com/chrome/a/answer/18978602?hl=en
6. `chrome.enterprise.policy`, 9 December 2026: https://chromestatus.com/feature/5203082219749376
7. Feature folders, live: https://chromium.googlesource.com/chromium/src/+/main/chrome/common/extensions/api/ and https://chromium.googlesource.com/chromium/src/+/main/extensions/common/api/ , and the first at tag 160.0.8195.41. Missing page: https://developer.chrome.com/docs/extensions/reference/api/enterprise/policy
8. Versions being sent to Chromebooks, 22 December 2026: https://chromiumdash.appspot.com/cros/fetch_serving_builds?deviceCategory=ChromeOS
9. The picture call, live and at 158: https://github.com/chromium/chromium/blob/main/extensions/browser/api/web_contents_capture_client.cc
10. Floating windows, at 160: https://github.com/chromium/chromium/blob/160.0.8195.41/chrome/browser/extensions/api/tabs/tabs_api.cc . The change, 17 November 2026: https://github.com/chromium/chromium/commit/17a9345f6f31
11. Longer updates for home users, live: https://support.google.com/chromebook/answer/14514725?hl=en
12. cert-manager renewal, live: https://cert-manager.io/docs/usage/certificate/
13. "On click" record, 26 November 2026: https://chromestatus.com/feature/5107498989256704 . Lists compared: https://chromestatus.com/api/v0/features?releaseNotesMilestone=160 (and 153 to 164). Search: https://chromestatus.com/api/v0/features?q=extension&num=100
14. Extensions menu and site access, 3 December 2026: https://chromestatus.com/feature/5168812180766720
15. What's new in extensions, last entry 25 August 2026: https://developer.chrome.com/docs/extensions/whats-new
16. Reports and "malware" answers, live: https://github.com/chromium/chromium/blob/main/chrome/browser/safe_browsing/extension_telemetry/extension_telemetry_service.cc , https://github.com/chromium/chromium/blob/main/chrome/browser/extensions/extension_telemetry_service_verdict_handler.cc , https://github.com/chromium/chromium/blob/main/extensions/browser/extension_registrar.cc (`OnBlocklistStateAdded`) and https://github.com/chromium/chromium/blob/main/chrome/browser/safe_browsing/extension_telemetry/tabs_api_signal_processor.cc
17. Policy files, live: https://chromium.googlesource.com/chromium/src/+/main/components/policy/resources/templates/policy_definitions/ (`SafeBrowsing/SafeBrowsingProtectionLevel.yaml` and the seven the report names)
18. Extensions on Googlebook, live: https://developer.chrome.com/docs/extensions/how-to/googlebook
19. Managed accounts on personal Googlebooks, live: https://support.google.com/chrome/a/answer/18359124?hl=en . Its sister page on Chrome policies: https://support.google.com/chrome/a/answer/18359708?hl=en
20. Our frozen code: `leftajar/extension/src/small.ts` and `leftajar-next/trial/extension/src/small.ts`. The only other `fetch`, in `shrink.ts`, reads a picture already in memory
21. ChromeOS release notes, live: https://support.google.com/chrome/a/answer/10314655?hl=en . The newest entry today is 156, so they run late
22. The report's own sources 1, 2, 3, 4, 10, 21 and 22, opened again
