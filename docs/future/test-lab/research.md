# An automated ChromeOS test lab: what can run by itself, and what cannot

Researched 22 December 2026. Nothing was booted, installed, bought or signed in to. Public listings and pages were read, and one download address was asked for its headers only.

**PROVEN**: seen in a live listing or file today, or in our own VM records. **DOCUMENTED**: a vendor page, source code or named project says so. **GUESS**: my judgement, or not yet tried. Links are numbered at the end.

This builds on `docs/research/vm-*.md`, `docs/vm-platform-tests.md`, `docs/ship-vm-run.md`, `docs/topics/test-strategy.md` and `docs/future/chrome-platform-risk/research.md` (called "the risk report" here). It does not repeat them.

## Answer

1. **Yes to a weekly VM check, and it can match the laptops more closely than we thought.** Google publishes a ChromiumOS VM image with the same version numbers as the ChromeOS now being sent to Chromebooks. Both today's stable and today's beta have one. PROVEN [1] [2]
2. **It can run with nobody there,** from finding a new version to a verdict. The main steps have worked by hand in our VM. Joining them into one job has not been done. GUESS
3. **It has a blind spot.** Google can switch Chrome features on from afar. The VM does not listen for that. DOCUMENTED [3]. It probably runs a developers' set of switches instead. GUESS from [4]. This corrects the risk report, which says the VM can see such switches.
4. **Real hardware cannot be fully unattended without losing what makes it real.** A normal spare Chromebook can be driven by a fake keyboard, but its updates, sign-in and lid each need a trick. In developer mode everything opens up, and it is no longer the laptop a child uses.
5. **Do not buy anything yet.** Build the weekly VM job. Do lid, sleep and real account checks by hand on a real Chromebook. Think about a spare laptop only when the VM passes something that then fails on a child's laptop.
6. **Do one thing soon: move the VM scripts into the repository.** The latest copy is outside it, where a restart or clean-up can remove it.

## What is new since the earlier reports

### The VM image follows the real release, number for number

| Channel, from Google's own list on 22 December | Sent to Chromebooks | VM image with that number | Chrome inside it |
|---|---|---|---|
| Stable | 16868.42.0, Chrome 158.0.8127.138 | R158-16868.42.0, uploaded 17 December | 158.0.8127.138, the same |
| Beta | 16905.17.0, Chrome 160.0.8195.41 | R160-16905.17.0, uploaded 14 December | 160.0.8195.41, the same |
| Dev | 16921.7.0, Chrome 161.0.8219.10 | R161-16921.7.0 | 161.0.8219.10, the same |

PROVEN [1] [2]. Five older releases I tried also matched. This answers the risk report's open question: yes, there is an image for the stable and beta being sent today. That every future release will have one is a GUESS.

- **The stable image was there a day before the release was announced** (17 and 18 December). PROVEN [1] [5]
- **Images are kept.** One from October 2024 is still there, so we can go back and find which version broke something. PROVEN [1]
- **Newest is not the same as "on the laptops".** The newest R160 image today is 16905.25.0, but beta is still 16905.17.0. Test the number Google is sending, not the newest file. PROVEN
- **Models differ.** Google's list shows some models with no stable update today, and a few held on an older one. PROVEN [2]. So the job must read the row for the laptops in use.
- The same numbers do not mean the same system. The image has no Google branding, is built for a generic PC, and its build flags name a 5.15 kernel. PROVEN [6]

### The feature switch gap

- Only Google-branded Chrome downloads Google's list of remote switches. DOCUMENTED in source [3]
- Developer builds of Chromium use a built-in test list by default: for each trial, the setting Google thinks most likely to launch. DOCUMENTED [4]. That our image is built that way is a GUESS. Test L4 settles it.
- So the VM may have a feature on that the laptops have off, or the other way round. A pass is still useful. A failure may be a sign of what is coming, not of what is broken today.
- **Cheap improvement:** run the short check twice, once as it is and once with `--disable-field-trial-config`. Save the "Variations" part of `chrome://version` each time. The switch is DOCUMENTED [4]. That our login script passes it through is a GUESS.
- Our laptops telling us their Chrome version (already proposed in the risk report) remains the best alarm for this gap.

### The lid can be simulated

- ChromeOS's power service takes the lid from any input device that says it is a lid switch, and lid handling is on by default. DOCUMENTED [7]
- Google has a small tool for it, `inject_powerd_input_event --code=lid --value=1 --create_dev`. DOCUMENTED [8]. I could not confirm it is inside our image. If it is not, our own scripts already make fake input devices the same way, so a fake lid is a short addition. GUESS
- Chrome treats the VM's screen as a built-in one unless told otherwise. DOCUMENTED [9]. So closing the fake lid should sleep it. GUESS
- This tests our gap and restart logic. It says nothing about a real hinge, battery or Wi-Fi.

### The frozen screen after sleep has a possible cure

The last VM run froze after waking, then restarted. The report did not find the cause.

- QEMU has a known fault with much the same symptom: a Linux guest's screen is lost after sleep. DOCUMENTED [10]
- Our rig is built on Debian 12, whose QEMU is 7.2. The setting that helps, `x-pcie-pm-no-soft-reset`, is absent from 9.0 and present in 9.1. PROVEN from source [11]. It also needs the screen device behind a PCIe port, which our rig's machine type does not have. DOCUMENTED [12]
- One developer reports it working with Fedora on QEMU 11.1. DOCUMENTED [12]. The matching repair in Linux itself is newer than our image's kernel, so the setting may not be enough. Nor does this explain the restart. GUESS
- **Give it one short try.** If it fails, record "sleep is for real laptops" and stop.
- A proper lid and battery device for QEMU was proposed again in May 2026. It is not in QEMU's code today. DOCUMENTED [13] [14]. Do not wait for it.

## What can be unattended

"Alone" means no person. "Parent" means someone must act. A cell with no label is a GUESS.

| Step | ChromiumOS VM | Flex beta in a VM | Spare Chromebook, normal | Spare Chromebook, developer mode with test image |
|---|---|---|---|---|
| Notice a new version | Alone. PROVEN, the data exists | Alone | Alone | Alone |
| Put it on | Alone: new disk from an image. GUESS as a job, PROVEN by hand | Updates itself, needs a restart. GUESS | Downloads by itself, needs a restart. DOCUMENTED [15] | Alone, by script. GUESS |
| Sign in | Alone, pretend child. PROVEN | Parent first time, then typed by script. GUESS | Same. GUESS | Alone, pretend child. GUESS |
| Real Google account and policy | No, not without keys and a test group | Likely. GUESS | **Yes, the real thing** | Same limits as the VM |
| Google's remote switches | No. DOCUMENTED | Yes. GUESS | **Yes** | No |
| Install, settings, pictures, update | Alone. PROVEN by hand | Alone. GUESS | Alone, judged by the server. GUESS | Alone. GUESS |
| Sleep and lid | Fake lid: GUESS. Waking screen: failed once | Not worth trying | Magnet or a hand | Real sleep by command. DOCUMENTED [16] |
| Slow processor, stutter, battery | No | No | **Yes** | Yes, roughly |
| Android apps | No | No | Yes, if turned on | No. GUESS |
| Reset, developer mode, owner | No | No | Parent | No |
| **Proves a child's laptop works?** | No | Closer | **Closest** | No |

No column does everything. The VM is the cheapest place to find a break early. The real laptop is the only place to call something finished.

## The weekly job to build

One small scheduled job on a machine that can run the VM. No outside service, no new account.

1. **Look.** Once a week, read Google's list [2] for the laptops' model. Take the stable and beta numbers. If neither changed and Leftajar has not changed, write "nothing new" and stop.
2. **Fetch.** Get that exact image, about 1.7 to 2.2 GB. PROVEN sizes. Check its `metadata.json` names the same Chrome version. If there is no image, say so. Never quietly use another.
3. **Fresh disk.** A thin copy over the read-only image, as the rig does now.
4. **Run check A** from the risk report, with the shipped package and a copy of its settings. Add a clock set back, a restart, and the fake lid once it is proven.
5. **Ask the server, not the screen.** The verdict comes from the minutes and pictures the test server holds. Screenshots of this VM can be late or stale (`screens-vm-run.md`, `ship-vm-run.md`), so they are for a person to look at, not for a script to judge.
6. **Three verdicts, never two:**
   - **Pass.**
   - **Leftajar failed.** The control passed.
   - **The lab failed.** The control failed too, or the VM did not start.

   The control is a tiny extension that installs by the same policy, sends "alive" each minute and takes one picture. Without it, a change in Google's login helper looks like a broken product. Our login uses Google's internal test tools, which can change in any release. **If the control's picture fails, look by hand:** that may be a real ChromeOS change, not a lab fault.
7. **Repeat a failure once.** If it then passes, call it unreliable, not a pass.
8. **Say when it last ran.** One quiet line on the parent page. A message only for "Leftajar failed" twice, or no finished run in 14 days.
9. **Tidy.** Keep the two newest images, and small text results for a year. Unpacked images are up to 11.1 GB each.

**Rules**
- It must never touch a live family server, real pictures or a real child's settings.
- It uses its own address and its own throwaway signing key. Never copy the real signing key into it. So the package differs from a released one in its key and its extension id: say so in the result.
- **One VM at a time,** with a hard stop after two hours.
- **Developer tools stay off,** using the product's own policy for it. An attached tool keeps our worker awake and can hide a real fault. The saved `login.py` opens them and `watch.py` needs them, so both must change: `watch.py` is for finding a fault, never for the verdict.
- It may report. It may not change policy, publish a version or mend code.
- An AI agent is worth starting only after "Leftajar failed" twice, to read the logs. Do not pay one to watch passes.

**Choose stable and beta only.** Dev changes once or twice a week and may have bugs. DOCUMENTED [17]. It would mostly teach us to ignore the alarm. GUESS

**How long is a run?** Not measured. The longest known part is 20 minutes of pictures.

**Why a fresh disk each time:** ChromeOS keeps installed packages by version number, so an old disk can quietly run an old build. **Why one update try for each sign-in:** a check that finds nothing blocks the next for about 5 hours in that session. Both PROVEN in `vm-platform-tests.md`, test 3. So put the new version live before sending the hint.

**The update step needs its own limit.** The risk report allows 6 hours for a laptop. The lab always sends a hint, and hints have taken under 3 minutes (`ship-vm-run.md`). So allow 15 minutes. If the server never saw a request for the new file, repeat once from a fresh disk. If it saw the request and the version did not change, call it "Leftajar failed".

## The next step up: Flex beta in a VM

This is the only free way I found to get Google's real Chrome, its remote switches and a real managed account without a Chromebook.

- The beta file for today's version exists: 1.35 GB, dated 16 December. PROVEN, headers only [18]
- Our server's results are enough to judge it, so no root access is needed. Keys and clicks can come from QEMU, as our rig already does. GUESS for Flex
- Google only promises Flex on certified models, and says updates can take one to two weeks to reach everyone. DOCUMENTED [19] [20]. A VM is not a certified model. GUESS
- A maintained community container does this in Docker and says it works without a graphics chip, slowly. DOCUMENTED [21]. Read it for ideas. Do not run it as it stands: it is somebody else's program, and its web viewer is open by default.
- **Needs the parent:** creating the pretend child account, the first sign-in, and probably repeat sign-ins now and then. No agent should hold that password or fight Google's checks on sign-in.

**When:** after the weekly VM job has run for a month, and only if a remote switch or real policy question is worth an evening. Stop after one evening if it does not start cleanly.

## A spare real Chromebook

### What works, and the traps

- **Driving it.** A small USB device can act as keyboard and mouse, and a USB video dongle can watch the screen. One open project does both for about $15 of parts, with a programming interface. DOCUMENTED [22]. I found nobody reporting it on a Chromebook, so that part is a GUESS.
- **The video dongle spoils two tests.** It counts as a second screen. While an outside screen is in use, ChromeOS ignores a closed lid. DOCUMENTED [23]. It should also make our picture job see two screens. GUESS. So unplug it, or leave it out: the server already knows if pictures arrive.
- **The lid.** A magnet near the right spot can make a Chromebook think it is shut. DOCUMENTED by a hobby site [24], and Google's code reads a simple lid switch [25]. A motor to move a magnet is possible and silly. A person can shut a lid in one second.
- **Updates wait for a restart.** DOCUMENTED [15]. After it, the password must be typed. GUESS. Google's automatic restart setting is only for enrolled devices, and only at the sign-in screen or in kiosk use. DOCUMENTED [26]
- **Beta is easy to join and costly to leave.** Going to beta needs the owner's account. Coming back to stable wipes everything for everyone on the laptop. DOCUMENTED [17]. **Never put a child's laptop on beta.**

### Developer mode is the wrong kind of real

- Google publishes current test images for several ordinary models, including common school models. PROVEN [1] [2]. That one would start on a shop-bought laptop is a GUESS.
- It would give real sleep, a real slow processor and full scripting. It would lose Google's branding, easy real sign-in and remote switches.
- Turning developer mode on wipes the laptop. DOCUMENTED [27]. The debug cable route also needs developer mode first. DOCUMENTED [28]. The shop page Google links for that cable is gone (404 today), and Google's own page says it has been hard to get since 2021 [29].
- **Verdict: no.** It answers questions about ChromeOS, not about a family's laptop.

### If one is ever bought

- **Buy when** the VM passes something that then fails on a child's laptop, twice; or before 0.2 goes live, if no laptop can be spared for the checklist. This agrees with the risk report, with a clearer trigger.
- **Pick** the same model as a child's laptop, or a slower one, still getting stable updates in Google's list [2] and with an update end date of 2029 or later [30].
- **Better still, wait.** When a child's laptop is replaced, the old one becomes the test laptop for £0.
- **Set-up:** the parent is the owner, one pretend child, normal mode, stable. Leave Chrome open and plugged in.
- **It will not run itself.** Left alone it goes to sleep. A user policy, `PowerManagementIdleSettings`, can stop that. DOCUMENTED [34]. Whether it works on a laptop that is not enrolled is a GUESS. The setting must go on the pretend child only.
- After each ChromeOS update a person restarts it and signs in.
- We take no picture while nobody is there. So without a key-presser it proves only that the laptop still reports and updates. With hands on it for five minutes a week it proves pictures too. GUESS that this is most of the value.

## The hand checks that remain

After each ChromeOS main release reaches the laptops, about every four weeks, a parent does this on a real Chromebook. A few minutes of hands, spread over half an hour.

| Do | Pass |
|---|---|
| Open `chrome://policy`, press reload | Our settings show, no errors |
| Use it for 5 minutes with two windows open | At least 4 pictures, none blank |
| Shut the lid for 10 minutes, open it, sign in | The gap says "Not in use". A picture within 2 minutes |
| Restart, sign in | A picture within 2 minutes |
| Open an Android game, if used | The minute is marked as another app in front |

Do not skip these because the VM is green.

## Costs

| Choice | Money | Other cost |
|---|---|---|
| Weekly VM job | £0 | About 4 GB of downloads in a week when both change. Allow 40 GB on the machine that runs it. GUESS |
| Flex beta VM | £0 | One evening and a parent's sign-in. Another 25 GB or so. GUESS |
| An old laptop, if a family has one, as tester | £0 to buy | Its battery and a shelf |
| Refurbished Chromebook | Roughly £85 to £190 at one UK shop today, not matched to model or update date [31] | As above |
| Leaving a laptop on all year | About £15 to £30, at 5 to 10 watts and 33p a unit. GUESS: price from secondary sites | |
| Keyboard and video dongles | About $15. DOCUMENTED [22] | Making it reliable, which is the real cost |

## Dates

| When | What |
|---|---|
| Now | Save the scripts. See below |
| After 0.1 passes its fixes | First full runs by hand: 16868.42.0 (stable today), then 16905.17.0 (beta today). ChromeOS 160 is the first big change the laptops will meet, so do not wait for 162 |
| January 2027, day not published | ChromeOS 160 reaches laptops. Chrome 160 for computers is due 5 January; the calendar gives no ChromeOS stable date [35]. 158 followed about two weeks after computers, going by its first December post [5]. GUESS |
| 19 January 2027 | Earliest ChromeOS 162 beta: first real test of the weekly job. DOCUMENTED [35] |
| 16 February and 16 March 2027 | 164 and 166 betas. DOCUMENTED [35]. Then decide whether the job earns its keep |
| Mid-2034 | ChromeOS updates end (`aluminium-os/research.md`). I found no separate date for Flex |

**Stop rule:** if by the end of March the lab has failed more often than it has told us anything, cut it to one hand-started run for each beta.

## Exact changes for whoever owns the files

1. **Save the rig.** The latest scripts are outside the repository. Copy `vm.sh`, `q.py`, `servers.sh`, `ctl.mjs`, `vm/dm.py`, `vm/login.py`, `vm/inp.py`, `vm/pages.py` and `vm/watch.py` to a new top-level `lab/` folder, with the `Dockerfile` one level up. **Clean them first:** take out any password, passphrase or key. Do not copy key files, secrets, staged releases or logs. Two older rigs are already in `docs/screens-shots/rig` and `docs/desktop-shots/rig`. Keep them until the new one runs.
2. **Take out fixed values:** the extension's id in `watch.py`, addresses, and the container name.
3. **Pin the base.** Record the image name, its size and a checksum beside every result.
4. **Correct the risk report.** In "Rules" under its weekly check, change "This check cannot see that. The VM and the laptop's own reports can." to "This check cannot see that, and nor can the VM, because only Google-branded Chrome listens. The laptop's own reports are the alarm."
5. **Add to its check A:** "Use the version Google is sending to our model, not the newest image" and "Run steps 1 to 4 with and without `--disable-field-trial-config`".

## Measure later, and exactly how

All in the lab VM with a pretend child. One at a time.

| # | Question | How | Pass |
|---|---|---|---|
| L1 | Does today's stable image run our existing scripts? | Boot R158-16868.42.0 on a fresh disk, run login, wait 20 minutes with a key pressed every 40 seconds | 19 of 20 minutes pictured, no edits to the scripts |
| L2 | How long is a full run? | Time each step of check A | Under 2 hours |
| L3 | How reliable is the lab itself? | Run the control extension alone 10 times, each from a fresh disk | 10 of 10. If under 9, mend the lab before trusting it |
| L4 | Do feature switches change anything? | `chrome://version` and check A steps 1 to 4, with and without the switch | Both pass. Keep both lists |
| L5 | Does the fake lid work? | `which inject_powerd_input_event`. Set a wake alarm for 4 minutes, then run it with `--code=lid --value=1 --create_dev` | The power log shows the lid closed, then sleep |
| L6 | Does the screen survive sleep? | On a copy of the rig, not the one L1 proved. QEMU 9.1 or later: Debian 13 has 10.0, and so does Debian 12's backports list [11]. Then `-machine q35`, `-vga none`, a `pcie-root-port`, then `virtio-vga` on that port with `x-pcie-pm-no-soft-reset=on`. Sleep 4 minutes, three times | The clock on screen moves and pictures restart within 2 minutes, all three times |
| L7 | Does the lab catch a real fault? | Plant one: a build that never takes pictures, then one with a wrong update address | Both reported as "Leftajar failed", control passing |
| L8 | Does it catch its own fault? | Stop the policy server before sign-in | Reported as "the lab failed" |
| L9 | Is the host machine all right? | Watch processor and disk during L2 | It is not overloaded |

L3, L7 and L8 come before any alerts. A lab nobody has seen fail is not evidence.

**Trap for the sleep tests:** a comment in ChromeOS's source says sleeping when idle is turned off by itself on a developer system. DOCUMENTED [23]. Our test image is one. So a VM that never sleeps when left alone is normal. It is not a pass for "stays awake".

## Dead ends

- **Rented real Chromebooks.** I found none offered by the big browser testing firms, in one search. They would need our account and could not sensibly hold our policy. GUESS
- **GitHub's build machines.** They can run fast VMs. DOCUMENTED [32]. But when this was written the project had no remote and nothing was uploaded. No.
- **Google Cloud.** A file named for it exists beside the others. PROVEN [1]. It would cost money and move the test off a machine you own. No.
- **Google's own test suite, Tast.** It checks ChromeOS. We need to check Leftajar. Learn from it, do not adopt it. GUESS
- **Kiosk or automatic sign-in to skip the password.** It needs enrolment, and is not how a child uses it. GUESS
- **An emulator for Googlebook.** Google points to a desktop emulator in a preview of Android Studio. DOCUMENTED [33]. Decide to support Googlebooks first. See `docs/future/aluminium-os/research.md`.
- **Testing every dev or daily build.** Noise, for one family. GUESS
- **A robot for the lid, or a rack of laptops.** No.

## Evidence against doing even the weekly job

- The risk report found no dated change that breaks us. A year of green runs is likely. GUESS
- The lab can fail for its own reasons more often than ours. That is how a check gets ignored.
- We cannot hold a Chromebook on an old version. The gain is about four weeks' notice on beta, and only if somebody then mends it.
- A parent page saying "no pictures since Tuesday" catches faults of every cause, including the ones a lab cannot see.

So the "pictures stopped" alarm comes first, then the hand checks, then this. It earns its place because the VM exists and running it costs almost nothing. If it needs regular care, stop it.

## Not settled

- The laptop models in use. This decides which row of Google's list to watch. **A parent can read it in a minute** under Settings, About ChromeOS.
- Whether Flex starts, updates and takes a managed account in a VM here.
- Whether test images start on a shop-bought Chromebook.
- Whether the restart after sleep had the same cause as the frozen screen.
- How often Google will make the pretend child sign in again online.

## Links

All opened 22 December 2026. "Live" means as it stood that day.

1. Public image store, live. Example: https://storage.googleapis.com/chromiumos-image-archive/amd64-generic-vm-public/R158-16868.42.0/metadata.json and its listing https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?prefix=amd64-generic-vm-public/R158-16868.42.0/ . Newest build on a branch: https://storage.googleapis.com/chromiumos-image-archive/amd64-generic-vm-public/LATEST-release-R160-16905.B
2. What Google is sending to each model, list dated 22 December 2026: https://chromiumdash.appspot.com/cros/fetch_serving_builds?deviceCategory=ChromeOS , shorter table: https://chromiumdash.appspot.com/cros/download_serving_builds_csv?deviceCategory=ChromeOS
3. `IsFetchingEnabled`, live: https://chromium.googlesource.com/chromium/src/+/HEAD/components/variations/service/variations_service.cc
4. Built-in test switches, live: https://chromium.googlesource.com/chromium/src/+/HEAD/testing/variations/README.md
5. Chrome Releases, December 2026: https://chromereleases.googleblog.com/2026/12/ , read through its feed: https://chromereleases.googleblog.com/feeds/posts/default
6. The image's build flags, 22 December 2026: https://storage.googleapis.com/chromiumos-image-archive/amd64-generic-vm-public/R160-16905.25.0/tast_use_flags.txt
7. Lid input, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/powerd/system/input_watcher.cc , default: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/default_prefs/use_lid
8. Lid tool, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/tools/inject_powerd_input_event.cc
9. VM screen counted as built in, live: https://chromium.googlesource.com/chromium/src/+/HEAD/ui/ozone/platform/drm/common/drm_util.cc
10. QEMU faults 1860 and 2520, live: https://gitlab.com/qemu-project/qemu/-/issues/1860 , https://gitlab.com/qemu-project/qemu/-/issues/2520
11. QEMU 9.0 and 9.1 source: https://gitlab.com/qemu-project/qemu/-/blob/v9.0.0/hw/virtio/virtio-pci.c , https://gitlab.com/qemu-project/qemu/-/blob/v9.1.0/hw/virtio/virtio-pci.c . Debian's versions, live: https://sources.debian.org/api/src/qemu/ . Linux's repair, live: https://github.com/torvalds/linux/blob/master/drivers/gpu/drm/virtio/virtgpu_drv.c
12. Report of the setting working, 29 November 2026: https://github.com/ameleo/qemu-dbus-webrtc/pull/67
13. Lid, battery and mains devices for QEMU, version 4, 26 May 2026: https://ratatoskr.run/qemu-devel/2026/05/17029181/t
14. QEMU's present list of such devices, live: https://gitlab.com/qemu-project/qemu/-/tree/master/hw/acpi
15. Updating a Chromebook, no date: https://support.google.com/chromebook/answer/177889?hl=en
16. Sleep testing on a test image, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/docs/suspend_stress_test.md
17. Channels, no date: https://support.google.com/chromebook/answer/1086915?hl=en
18. Flex beta file, headers only, last changed 16 December 2026: https://dl.google.com/dl/edgedl/chromeos/recovery/chromeos_16905.17.0_reven_recovery_beta-channel_RevenMPKeys-v11.bin.zip
19. Flex installation, no date: https://support.google.com/chromeosflex/answer/11552529?hl=en
20. Flex updates, no date: https://support.google.com/chromeosflex/answer/12024394?hl=en
21. Flex in a container, last change 10 November 2026: https://github.com/forkymcforkface/chromeos
22. Keyboard, mouse and screen by USB, live: https://github.com/sunasaji/serial-hid-kvm
23. Lid ignored with an outside screen, and idle sleep on developer systems, live: https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/power_manager/powerd/policy/state_controller.cc
24. Magnet and lid, hobby site, date not checked: https://www.starryhope.com/chromebooks/chromebook-magnet-trick/
25. Lid switch in the laptop's controller, live: https://chromium.googlesource.com/chromiumos/platform/ec/+/HEAD/common/lid_switch.c
26. Restart after update, live: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/resources/templates/policy_definitions/DeviceUpdate/RebootAfterUpdate.yaml
27. Developer mode, no date: https://www.chromium.org/chromium-os/developer-library/guides/device/developer-mode/
28. Debugging without opening the case, live: https://chromium.googlesource.com/chromiumos/platform/ec/+/cr50_stab/docs/case_closed_debugging_gsc.md
29. Debug cable, live: https://chromium.googlesource.com/chromiumos/third_party/hdctools/+/HEAD/docs/ccd.md
30. Update end dates, live: https://support.google.com/chrome/a/answer/6220366?hl=en
31. Refurbished prices, one shop, live: https://studentcomputers.co.uk/collections/refurbished-chromebooks
32. Fast VMs on GitHub's machines, 2 April 2024: https://github.blog/changelog/2024-04-02-github-actions-hardware-accelerated-android-virtualization-now-available/
33. Googlebook for developers, no date: https://developer.android.com/googlebook
34. Idle settings policy, live: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/resources/templates/policy_definitions/PowerManagement/PowerManagementIdleSettings.yaml
35. Release calendar, live: https://chromiumdash.appspot.com/fetch_milestone_schedule?mstone=158&n=9
