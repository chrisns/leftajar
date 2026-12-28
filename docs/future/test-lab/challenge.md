# Challenge: the ChromeOS test lab

Checked 22 December 2026 against `research.md` in this folder. Nothing was booted, built or changed. I opened its main sources again and read our own VM records and scripts.

**PROVEN**: I saw it today in a live listing, a downloaded record or our own files. **DOCUMENTED**: source code or a vendor page says so. **GUESS**: judgement, or not yet tried. Chromium source is today's code unless a version is given. Links are at the end.

## Verdict

The base is sound: Google does publish a matching VM image, and it is free. I checked 26 versions and all 26 matched. But three main points need changing.

1. **ChromeOS 160 may arrive about 5 or 6 January, not two weeks later.** The two-week figure came from missing the first November posts.
2. **The VM can probably be told to use Google's real remote switches.** The report says flatly that it cannot.
3. **Its alarm would stay quiet for the faults that matter most.** If Google blocks our kind of install, the test extension beside ours fails too, and the job calls that "the lab failed".

**Do instead:** do not build the weekly job yet. Save the rig, cleaned. Run it by hand on 158 and on 160, before 5 January if you can. Make it one command, started by a person for each even-numbered beta. Put it on a timer only when it has caught planted faults and has not cried wolf.

This changes `chrome-platform-risk/challenge.md`, which says to build the weekly job. Where the two disagree, use this one: same test, no timer yet.

## Wrong

### 1. "158 followed about two weeks after computers"

It counted from the first December post. The first posts I found are earlier:

| Version | Stable for computers (calendar) | First ChromeOS stable post found | Gap |
|---|---|---|---|
| 154 | 22 September | 9 October. On 24 September the stable post was still 152 | 3 to 17 days |
| 156 | 20 October | 20 October | Same day |
| 158 | 17 November | **18 November**, 16868.24.0 | 1 day |

PROVEN [1] [2]. A post means the rollout has started, not that every laptop has it.

154 probably began before its post: Google's list also shows an older 154 build, 16805.31.0 [9]. 160 is due for computers on 5 January, so laptops could see it from **about 5 to 22 January**. GUESS from three releases. Plan for the early end.

This also shrinks the warning. The report says beta gives "about four weeks' notice". The ChromeOS betas for 156 and 158 were due on 6 October and 3 November, so it was **about two weeks** each time [1] [2]. 160 has four, because of Christmas. 162 is due in beta on 19 January and for computers on 2 February. Up to a week lost to a weekly timer is a large part of that. Lately only even versions have reached ChromeOS stable, so skipping 161 is right.

### 2. "Google's remote switches: No" for the VM

True only by default. The function the report cites has a second half: an unbranded build **does** fetch the list if started with `--variations-server-url`. DOCUMENTED at 158.0.8127.138 and today [3]. That switch also turns the developers' test list off [4]. Another, `--fake-variations-channel=stable`, makes it pick what stable laptops get [5].

I fetched Google's live list for ChromeOS stable with one plain, anonymous request: 269 KB unpacked, signed, 674 entries for ChromeOS. PROVEN [6]. It shows real experiments near our code. One puts stable laptops on version 159 or later into groups that handle extension web requests differently.

That the VM would accept and apply the list is a GUESS. One short run settles it. Three traps:
- A new list applies from the **next** start of Chrome. A fresh disk must start Chrome twice.
- Groups are drawn by chance. A fresh disk can land in another group, so "repeat once" may hide a real fault. Save "Command-line Variations" from `chrome://version`: `--variations-state-file` can replay it. DOCUMENTED [5].
- Entries limited to certain models or to managed users may still differ. GUESS.

This narrows the blind spot. It does not close it: we still cannot see which group a child's laptop is in.

### 3. The control extension hides the worst faults

The control installs by the same policy and takes a picture the same way. So if Google blocks off-store installs, changes the policy or breaks the picture call, **both fail**. The job then says "the lab failed". It sends a message only for "Leftajar failed" twice, or no **finished** run in 14 days. A run that ends "the lab failed" may well count as finished, so nobody is told. The report's "look by hand" helps only if somebody is looking.

**Better control: the last good ChromeOS image.** No second extension to write. After a failure, run the same package on the last image that passed.

| New image | Last good image | Meaning |
|---|---|---|
| Fail | Pass | **ChromeOS changed.** Tell the parent |
| Fail | Fail | Our package or the lab. Try the last good package on the last good image: a pass means our package, a fail means the lab |
| Pass | Not run | Fine |

One trap: the sign-in helper lives inside the image, so a change there looks the same. Use what the lab's servers saw to split the first row:

| What stopped on the new image | Call it |
|---|---|
| No sign-in, or our settings were never fetched | The lab |
| Settings fetched, but no request for our package, or no picture | ChromeOS changed |

If a fault cannot be placed, the small control extension can still be run by hand. It costs an extra run only when something fails. Old images are kept, as the report found. **Any run without a pass must be told to somebody**, whatever the cause.

### 4. The lid test (L5) may leave the VM asleep

Its steps set one wake alarm, shut the fake lid and wait. ChromeOS's power service, waking with the lid still shut, waits 25 seconds for a second screen and then acts on the shut lid again. DOCUMENTED [7]. That means a second sleep, with no alarm set.

The fake lid also lasts only 300 seconds unless told otherwise. DOCUMENTED [8]. Opening it late could fail.

### 5. The "save the rig" list would copy a key and still not run

- A test value for `LEFTAJAR_PICTURE_KEY` is written out in a script that is on the copy list but not on the "clean first" list. Even a lab key must not go into history.
- The list leaves out files the rig used: `q`, `vssh`, `tunnel.sh`, `askpass.sh`, `push.sh`, `vm/cdp.py`, `vm/pol.json`. PROVEN.
- `vssh` and `askpass.sh` hold the test image's public password. Several scripts have paths and a machine name written in.
- In the rig, the family and update servers ran **apart from the VM**, through a tunnel (`ship-vm-run.md`). "One small scheduled job" needs them beside the VM. The report does not say so.

### 6. "Developer tools stay off, using the product's own policy for it"

I found no such policy in the frozen `INSTALL.md`. It sets `ExtensionDeveloperModeSettings`, which is about home-made extensions. PROVEN. Other notes propose `DeveloperToolsAvailability` set to `2`, and `vm-platform-tests.md` has tried it: with it on, watching pages from outside goes blank or hangs. Use that value in the lab, and judge from the server.

`login.py` already has a `nodev` option that drops `--force-devtools-available`. But every sign-in still opens a debugging port, because Google's helper uses it. PROVEN in our script. So "off" can only mean "nothing attached after sign-in".

## Missed

### 7. No VM run has used the version the laptops probably have

The VM records name only Chrome 160. PROVEN. Stable is 158 for 307 of Google's 454 rows. PROVEN [9]. The report's L1 does ask for a 158 boot, but as a test of the scripts. It matters more than that: it is the first run of Leftajar on today's stable ChromeOS, and should come before a real child.

`TEST-PLAN.md` row V98 (join on 158, hold 20 pictures, move to 160) says "if there is no 158 image". **There is one.** What still needs working out is the move itself: the rig's disk is a thin layer over one fixed image, so its base cannot simply be swapped. Copying the signed-in user's data to a 160 disk is untried. GUESS

### 8. The VM is a little kinder than a laptop

The report guesses that the image uses the developers' test list. The evidence is now stronger. The build record for the 158 image shows no Google branding and nothing turning the list off, in the build arguments I could read. PROVEN [10] for the record. Such a build uses the list by default. DOCUMENTED at 158 [4].

One example matters. `ExtensionServiceWorkerVoter` raises the priority of **every** extension's worker. It is:
- on in the test list, at 158 and 160. DOCUMENTED [11]
- off by default in the code at 160, where a comment says it made performance figures worse. DOCUMENTED [12]
- not named in the current list for stable laptops. PROVEN [6]

So our worker probably gets a better share of the processor in the VM than on a child's laptop. GUESS. This does not undo the VM results. It does mean they do **not** prove picture timing on a slow laptop.

### 9. "Look for any new prompt" cannot be done with this sign-in

Google's helper starts Chrome with `--deny-permission-prompts` by default. It also lets video play with no click and skips default apps. DOCUMENTED [13]. A new permission prompt could be refused without being seen. Check that by eye on the real Chromebook.

### 10. The unattended run has no step for joining

Neither the nine steps nor check A joins the pretend child with a code. Without that there are no pictures. By hand, one try failed because the typing landed in the wrong box (`ship-vm-run.md`). It needs a safe scripted way, in the lab only.

### 11. "Nothing new, stop" will not save much

ChromeOS stable had **five** posted builds from 18 November to 18 December. PROVEN [2]. So most weeks would be a full run, mostly for small fixes. In our records one VM run briefly overloaded its host (`screens-vm-run.md`). Run on a new **main** version, not on every build.

Also, 64 of the 454 rows say "no update" today. PROVEN [9]. The report noticed this but gives the job no rule for it. The job should say "this laptop is not being sent stable today" and test the version the laptop has.

### 12. Protected video is probably outside the lab

The image was built without protected video, and the arguments I could read do not add the extra video formats, nor is the build option for them set. PROVEN [10]. So H.264 video probably will not play there. GUESS. Check video on a real Chromebook.

### 13. A cheaper early warning was not considered

Google's own Chrome beta for **Linux**, in a small container on a server. No ChromeOS image and no fake sign-in helper. It is branded, so it fetches real switches by itself. DOCUMENTED [3]. The block on off-store installs is compiled for Windows and Mac only. DOCUMENTED [14]. Computers usually get a beta about a week before ChromeOS. PROVEN [1].

It could check install by policy, settings, the worker, the picture call and updates. It would say nothing about ChromeOS windows, the lid, sign-in or other apps. That our package runs there unchanged is a GUESS. **Try it for one evening only if the ChromeOS rig proves hard to keep alive.** Do not run both.

## The smaller plan

| Do | When | Why |
|---|---|---|
| Write down each laptop's model and Chrome version | First, a parent | Decides which row to watch |
| Save the rig, cleaned as below | Now | A restart could remove it |
| Check A on 158, then V98 to 160 | After 0.1's fixes, before 5 January if possible | 160 may land that week |
| Hand checks on a real Chromebook | When 160 arrives, one laptop first | The only real proof |
| The same command, by hand, on 162 beta | From 19 January | About two weeks' warning |
| The same on 164 beta | From 16 February | Then decide on a timer |
| Timer | Only if L3, L7 and L8 pass and the runs needed no mending | A flaky alarm gets ignored |

A cheap middle step: a tiny daily look at Google's list that says only "160 is now going to your laptop". No VM. It is useful even if the lab is dropped.

"Pictures stopped" on the parent page still comes first. The report is right about that.

## Exact changes for whoever owns the files

**In `research.md`:**

1. Answer 3: replace "The VM does not listen for that. DOCUMENTED [3]." with "By default the VM does not listen. Starting it with `--variations-server-url` should make it listen: not yet tried."
2. Dates, January row: replace "158 followed about two weeks after computers, going by its first December post [5]. GUESS" with "156 reached ChromeOS the same day as computers, 158 a day later, 154 within 17 days. Expect 160 from about 5 to 22 January. GUESS".
3. "Evidence against", third point: change "about four weeks' notice on beta" to "about two weeks' notice on beta".
4. The weekly job, step 6: make the last good image the main control, using both tables in part 3 above. Keep the control extension only for finding a fault by hand. In L3, run the shipped package on the last good image instead of the control. L8 stays: no settings fetched must be reported as the lab.
5. The weekly job, step 8: replace the last sentence with "A message for any run that did not pass, or none in 14 days."
6. Exact changes, item 1: clean every script that writes out a key or password before it is copied. Add the seven missing files in part 5 to the copy list.
7. Exact changes, item 4, new text for the risk report: "This check cannot see that. The VM can only if it is started with `--variations-server-url`, which is not yet tried. The laptop's own reports are the alarm."

**In `TEST-PLAN.md`, V98:** replace "If there is no 158 image, use 160 to 162 when it comes" with "Images: R158-16868.42.0, then R160-16905.17.0. Both exist."

## Measure later, and exactly how

In a lab VM, pretend child, one at a time.

| # | Question | How | Pass |
|---|---|---|---|
| C1 | Does the VM take the real switches? | On 158 give `login.py` two more flags: `flag=--variations-server-url=https://clientservices.googleapis.com/chrome-variations/seed` and `flag=--fake-variations-channel=stable`. Sign in, wait 5 minutes, sign in again on the **same** profile with `keep` and the same flags. Save `chrome://version/?show-variations-cmd` | It differs from a plain run, and `ExtensionServiceWorkerVoter` is not in it. If it is empty, the list was refused: read Chrome's log |
| C2 | Do the switches change our result? | Replaces L4. 20 minutes each: plain, `--disable-field-trial-config`, and C1's | At least 19 of 20 pictures each time |
| C3 | Does the lid test end awake? | Replaces L5. One script inside the VM: set a wake alarm for 4 minutes, shut the lid with `--code=lid --value=1 --create_dev --dev_lifetime=1200`, loop until the wall clock has jumped, then at once send `--code=lid --value=0` | `powerd`'s log shows shut, sleep, wake, open, and **no** second sleep in the next 2 minutes |
| C4 | Does the new control work? | Plant a fault on the "new" run only: set `DisableScreenshots` to true there. Leave the last good run alone | Reported as "ChromeOS changed", and a message is made |
| C5 | Can it join by itself? | 10 fresh disks, join with a code, no person | 10 of 10 |

## What I could not fault

- **The images.** All 26 recent versions I tried from Google's list had an image with the same Chrome number: stable, beta, dev, test builds, and 152, 154 and 156. PROVEN [9] [15]. Stronger than the report claims.
- The stable image was uploaded on 17 December, a day before the post. PROVEN [2] [15].
- Beta dates for 162, 164 and 166. PROVEN [1].
- The lid tool is in the power service's build file, and lid handling is on by default. DOCUMENTED [7] [8]. So the tool is quite likely to be in our image. `which` settles it.
- The Debian versions of QEMU, and the 29 November report of the sleep setting working with Fedora. PROVEN [16] [17]. One short try, as it says.
- The Flex beta file: 1.35 GB, 16 December. PROVEN, headers only, on the report's link 18.
- The idle setting is not marked device-only, so one user can have it. DOCUMENTED [18].
- Buy nothing. Never put a child's laptop on beta. No developer mode. No robot for the lid.

## Not checked

- How to carry a signed-in 158 profile to a 160 disk (V98).
- Prices, the magnet page, the USB keyboard project, the debug cable, and the Flex help pages.
- QEMU's own source for the sleep setting. The November report also says it needs 9.1.
- All of the image's build arguments: my search stopped at the first quoted value.
- 154's exact first day.
- Anything at all by running it.

## Links

All opened 22 December 2026. "Live" means as it stood that day.

1. Release calendar, live: https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=158&n=9 and https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=150&n=9
2. ChromeOS posts, live: https://chromereleases.googleblog.com/feeds/posts/default/-/ChromeOS?max-results=40&alt=json . 158, 18 November 2026: https://chromereleases.googleblog.com/2026/11/stable-channel-update-for-chromeos_01891834105.html . 156, 20 October 2026: https://chromereleases.googleblog.com/2026/10/stable-channel-update-for-chromeos_01150416531.html . 154, 9 October 2026: https://chromereleases.googleblog.com/2026/10/stable-channel-update-for-chromeos.html
3. `IsFetchingEnabled`, at 158: https://chromium.googlesource.com/chromium/src/+/refs/tags/158.0.8127.138/components/variations/service/variations_service.cc
4. `ShouldUseFieldTrialTestingConfig`, live, also read at 158: https://chromium.googlesource.com/chromium/src/+/HEAD/components/variations/service/variations_field_trial_creator_base.cc
5. The switches, live: https://chromium.googlesource.com/chromium/src/+/HEAD/components/variations/variations_switches.cc
6. The list for ChromeOS stable, live: https://clientservices.googleapis.com/chrome-variations/seed?osname=chromeos&channel=stable&milestone=158 . The entry in part 2 is `NavigationResponseHeaderOptimization`
7. `HandleResume` and the 25 seconds, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/powerd/policy/state_controller.cc . Lid default, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/default_prefs/use_lid
8. Lid tool and its build entry, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/tools/inject_powerd_input_event.cc and https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/BUILD.gn
9. Google's list by model, live: https://chromiumdash.appspot.com/cros/download_serving_builds_csv?deviceCategory=ChromeOS
10. Build record of the 158 image, 17 December 2026: https://storage.googleapis.com/chromiumos-image-archive/amd64-generic-vm-public/R158-16868.42.0/environment_chromeos-base_chromeos-chrome.tar.xz (`GN_ARGS`)
11. Test list at 158 and 160: https://chromium.googlesource.com/chromium/src/+/refs/tags/158.0.8127.138/testing/variations/fieldtrial_testing_config.json and https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.41/testing/variations/fieldtrial_testing_config.json
12. Worker priority, at 160: https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.41/components/performance_manager/features.cc . The comment: https://chromium.googlesource.com/chromium/src/+/refs/tags/160.0.8195.41/chrome/common/chrome_features.cc
13. The helper's start settings, live: https://chromium.googlesource.com/catapult/+/HEAD/telemetry/telemetry/internal/backends/chrome/chrome_startup_args.py and https://chromium.googlesource.com/catapult/+/HEAD/telemetry/telemetry/internal/browser/browser_options.py
14. Off-store block, live: https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/extensions/extension_management.cc
15. Images, live. Example: https://storage.googleapis.com/chromiumos-image-archive/amd64-generic-vm-public/R156-16836.33.0/metadata.json
16. Debian's QEMU versions, live: https://sources.debian.org/api/src/qemu/
17. Sleep setting working, 29 November 2026: https://github.com/ameleo/qemu-dbus-webrtc/pull/67
18. Idle setting, live: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/resources/templates/policy_definitions/PowerManagement/PowerManagementIdleSettings.yaml
19. Our own records: `docs/ship-vm-run.md`, `docs/screens-vm-run.md`, `docs/vm-platform-tests.md`, `docs/swarm/TEST-PLAN.md`, the frozen `leftajar/INSTALL.md`, and the VM test scripts
