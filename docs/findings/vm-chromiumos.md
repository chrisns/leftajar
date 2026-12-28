# ChromiumOS VMs and linux-chromeos: can they stand in for wiping a Chromebook?

Date: 2026-12-22. Desk research only. Nothing was booted, no image was downloaded, and no account or machine was touched. "Untested" below means exactly that. Every URL listed was opened and returned 200 unless stated.

## Answer

**Yes, for much of the policy and extension work, but only as a developer's test rig. It cannot prove the final product.**

1. **Best fit: Google's public prebuilt ChromiumOS VM image, on an x86-64 Linux host with KVM.** No build and no API keys are needed for a fake user plus a fake policy server. Any spare x86-64 machine with KVM would suit.
2. **On an Apple Silicon Mac it is an experiment.** Public arm64 VM images exist, but no Google page read here documents booting one on macOS. The images are large.
3. **Do not build ChromiumOS or Chromium from source.** Both need an x86-64 Linux machine. Chromium alone asks for at least 100 GB of disk [S11]; ChromiumOS adds up to 8 GB for every image built [S4].
4. **A VM may not be needed just to avoid the wipe.** The sibling report platform-enrolment.md finds that a managed Google account on an ordinary, *unenrolled* Chromebook receives user policy, including a force-installed extension. That needs no wipe. Only device enrolment does.

Suggested order: develop the extension in a desktop browser; use the VM for policy automation if a suitable host is available; then add a managed test account to a real Chromebook without wiping it; wipe a laptop only when device-level controls have to be proved.

## The options

| Route | Host | Size | Policy without Google | Verdict |
|---|---|---|---|---|
| Prebuilt amd64-generic-vm image in QEMU | x86-64 Linux with KVM; Google's example gives the VM 16 GB RAM and 4 CPUs | 1.7 GB download, 11.1 GB unpacked | Yes, tools expected in the image | **Best VM route** |
| Prebuilt arm64-generic-vm image in QEMU on a Mac | Apple Silicon; no documented recipe found | 1.5 GB download, 11.1 GB unpacked | Same tools expected | One bounded try, at most |
| linux-chromeos (ChromeOS UI in a Linux window) | x86-64 Linux desktop | Prebuilt zip 327 MB, 990 MB unpacked | Not ready-made: no fake_dmserver in the zip | UI checks only |
| Build Chromium or ChromiumOS | x86-64 Linux; for Chromium, over 16 GB RAM advised and 100 GB+ disk | Very large | Yes | No |
| betty image | Google staff | n/a | Yes | Not available to us |

## 1. Prebuilt VM images

- Google has a guide for running a prebuilt VM **without a Chromium checkout**. It uses QEMU and KVM on Linux, and points at a public storage bucket. [S1]
- The bucket is current. Listing it today showed R162-16931.0.0 for both amd64-generic-vm-public and arm64-generic-vm-public, dated 2026-12-22. Release-branch builds are there too, such as R160-16905.9.0. [S2] Prefer a release branch to the daily tip.
- The unpacked figure (11,102,412,800 bytes for the test image) was read from the archive's index with a small range request. Much of it may be empty space, so real disk use could be lower. Unknown until tried.
- The smaller "base" image unpacks to about 2 GB. It is not the documented choice: the guide uses the test image and relies on its root SSH access and test scripts.
- The `cros vm` page recommends amd64-generic-vm for open source contributors. It describes betty as recommended for Googlers, with API keys built in, and the developer guide marks betty "Googlers only". [S3] [S4] No betty prefix appeared in the public bucket.
- `cros vm` itself is documented as needing a Linux Chromium checkout. The QEMU command in [S1] avoids that.

### On an Apple Silicon Mac

- The amd64 image would have to be emulated in software on Apple Silicon. Google's own tool warns that without KVM the VM "will be slow or won't work in the worst case". [S5] Rule it out.
- The arm64 image matches an Apple Silicon processor, and QEMU lists Apple's Hypervisor Framework as an accelerator for Arm guests on macOS. [S6]
- Encouraging: the arm64 "vm-optimized" profile assumes ACPI firmware, and includes a software TPM and a virtual GPU driver. [S7] The build's own flag list includes the software TPM. [S2]
- Discouraging: the `cros vm` page says non-x86 boards are "currently not supported". [S3] The tool does contain an arm64 branch, but it forces acceleration off and passes `-vga none`. [S5] A working screen on macOS would need our own QEMU settings. **Untested.**
- Disk: keeping the archive and the unpacked image could take 12.6 GB. Unpack as a stream, without saving the archive, or make sure there is room.
- FydeOS (a third-party ChromiumOS derivative) documents an arm64 package for VMware Fusion on Apple Silicon. [S8] That suggests the idea is workable, but it is a different product. I would not use it as evidence about Chromebooks.

## 2. Sign-in, keys and policy

| What you want | Private keys needed? | Status |
|---|---|---|
| Fake user, no policy | No. The guide's `autologin.py` does it | Documented [S1] |
| Fake user, **fake** policy server | No, going by Google's own test code | Supported by source; joining the tools up is undocumented and untested |
| Real Google account in the VM | Yes: your own API key and OAuth client, **plus** the account must join a Google group | Documented [S1] [S9] |
| Real account with policy from the real Admin console | As above | **Not established.** No source read shows it working on ChromiumOS |
| Real enrolment of the VM in a real domain | Unknown | **Not established.** Do not plan on it |

Details on real sign-in:

- Google says sign-in to Chromium builds is restricted, and the test account must be added to google-browser-signin-testaccounts@chromium.org. [S9] The group's page says anyone on the web can join. [S10]
- Getting keys means joining chromium-dev, creating a Google Cloud project and accepting API terms. [S9] Those are actions for a parent to take in person.
- **Use a throwaway test account, never a child's.** The group exempts its members from a sign-in restriction Google applies for security and privacy.
- The linux-chromeos page still says simply to sign in with "a real Gmail account". [S11] The API keys page is more specific, so expect to need keys there too.

## 3. Fake policy servers

- **`policy_testserver.py` is no longer** in Chromium's policy test folder (404 today). The server there now is a C++ program, **`fake_dmserver`**, which reads policies from a JSON file. [S12]
- There is a documented tool for ChromeOS test devices. You write a plain `policies.json`, run `orchestrator.py`, and it starts the server, points Chrome at it and restarts the UI. [S13]
- **It should already be in the public test image.** The package list for test images includes both `policy-test-tool` and `chrome-binary-tests` with no condition attached, at the source revision used for today's R162 arm64 build. [S14] The Chrome package lists `fake_dmserver` among its test files. [S15] Not confirmed inside an image.
- **No keys are needed because** Chrome skips the token request and uses `fake_policy_token` when started with `--disable-gaia-services`, provided the sign-in is waiting for policy. [S16] Google's automated tests start Chrome with that flag plus `--profile-requires-policy=true` and `--device-management-url`. [S26] That is the pattern to copy.
- The tool also passes `--disable-policy-key-verification`, which works only on ChromeOS test images and crashes elsewhere. [S17] [S18] So this exact setup will not carry over to a Chromebook in normal mode.

### Three traps found in the source

1. **The fake user must not be a Gmail address.** ChromeOS creates no user policy for a known consumer domain unless the user is a child account. [S19] Google's sample file uses a gmail.com placeholder, which seems to conflict. Google's own automated tests use `tast-user@managedchrome.com`. [S20] Any non-consumer domain should do, but the fake user and `policy_user` must match.
2. **Stock `autologin.py` will probably log in with no policy at all.** Its library adds `--allow-failed-policy-fetch-for-test` unless `expect_policy_fetch` is set, and it is off by default. It also treats any username you supply as a real Google login; its built-in fake user is `test@test.test`. [S21]
3. **`orchestrator.py` does not set up a fake login.** It leaves you at the sign-in screen and does not pass `--disable-gaia-services`. [S17] Without keys, that screen is a dead end.

So expect to write a small login script that chooses the fake user, turns on `expect_policy_fetch` and runs alongside the policy tool. That join is our own inference, not a documented recipe.

### Desktop version

`fake_dmserver` also supports ordinary Chromium on Linux, macOS and Windows, with a web dashboard and managed extension settings. [S22] The instructions build it from source and I found no prebuilt desktop copy. For this project that rules it out.

## 4. linux-chromeos

- This is the real ChromeOS login screen, shelf and window manager in one window on a Linux desktop. Most system services are stubbed out. [S11]
- You do not have to build it: a public build was published today (revision 1780086). [S23]
- It cannot read local policy files the way desktop Linux Chrome does. That code is switched off for ChromeOS builds. [S24] The zip holds no `fake_dmserver` either.
- So it can show how our block page or time warning looks under the ChromeOS interface. It is weak evidence for policy, lock, sleep or tamper resistance.

## 5. What each environment could prove

| Question | VM + fake server | Unenrolled Chromebook, managed account (no wipe) | Enrolled Chromebook (wipe) |
|---|---|---|---|
| Extension force-installs and cannot be removed | Likely, untested | Yes | Yes |
| Server address delivered by managed settings | Likely, untested | Yes | Yes |
| Blocking, page logging, time counting, ask for more | Likely, untested | Yes | Yes |
| Behaviour after restart or server outage | Partly | Yes | Yes |
| Real Google sign-in and Drive | No, not without keys | Yes | Yes |
| The real Admin console and Cloud Identity Free setup | No | Yes | Yes |
| Lid, battery, Wi-Fi changes, leaving the house | No | Yes | Yes |
| Guest mode off, wipe off, forced re-enrolment | Simulated at best | No | Yes |
| Android apps | Do not rely on it | Yes | Yes |

"Yes" means the question can be tested there, not that it has passed. The two Chromebook columns rest on platform-enrolment.md, its verification file and platform-apis.md in this folder. Known gaps of the no-wipe column, from the same reports: guest mode, other accounts, powerwash and developer mode stay open to the child. Adding a user where a child is already signed in needs a parent's password.

Self-hosted extensions: the force-install policy accepts an update address outside the Web Store, and its text limits that only on Windows and macOS. [S25] That helps both the VM and a Chromebook.

## 6. Is it sensible for a parent?

**As a one-off proof, yes. As the main plan, no.**

For: free, disposable, scriptable, no risk to a child's laptop, and it exercises ChromeOS's own policy code.

Against: root shells, QEMU flags and undocumented joins between tools. The riskiest questions (real accounts, real console, real child, real laptop) stay unanswered. The earlier project failed by proving little on a real laptop, and a VM could repeat that.

### If tried: one small test, then stop

Needs approval first: the host, and a download of about 1.5 to 1.7 GB from Google's public bucket.

Pass only if all five hold:

1. The image boots to a visible ChromeOS login screen.
2. Our small script logs in a fake user whose address matches `policy_user`, with no Google account.
3. `chrome://policy` shows a harmless test policy from `fake_dmserver`.
4. A small self-hosted extension force-installs, cannot be removed, and reads its managed settings.
5. After a VM restart and a rerun of the policy tool, steps 2 to 4 work again.

On a Mac, set a short, fixed limit. If step 1 fails within it, abandon that route. Do not turn it into a project.

## Open questions

- Is there an x86-64 host with KVM to use? This decides whether the good route exists.
- Does the arm64 image boot with a screen under QEMU on macOS?
- Does the policy tool work in the public image exactly as documented?
- Would Google's real policy server serve a ChromiumOS VM? Probably not worth finding out: a real Chromebook answers the useful question more directly.

## Sources

- [S1] Prebuilt VM guide: https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/
- [S2] Public bucket, listed through its API: https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?delimiter=/&prefix=arm64-generic-vm-public/R162- (same with amd64); flags: https://storage.googleapis.com/chromiumos-image-archive/arm64-generic-vm-public/R162-16931.0.0/tast_use_flags.txt
- [S3] cros vm: https://www.chromium.org/chromium-os/developer-library/guides/containers/cros-vm/
- [S4] Developer guide: https://www.chromium.org/chromium-os/developer-library/guides/development/developer-guide/
- [S5] cros vm source: https://chromium.googlesource.com/chromiumos/chromite/+/HEAD/lib/vm.py
- [S6] QEMU accelerators: https://www.qemu.org/docs/master/system/introduction.html
- [S7] arm64 VM profile: https://chromium.googlesource.com/chromiumos/overlays/board-overlays/+/HEAD/overlay-arm64-generic/profiles/vm-optimized/make.defaults
- [S8] FydeOS on VMware: https://fydeos.io/help/knowledge-base/installation-guides/fydeos-for-vmware/fydeos-for-vmware/
- [S9] API keys: https://www.chromium.org/developers/how-tos/api-keys/
- [S10] Test accounts group: https://groups.google.com/a/chromium.org/g/google-browser-signin-testaccounts/about
- [S11] linux-chromeos: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/chromeos_build_instructions.md ; build needs: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/linux/build_instructions.md
- [S12] fake_dmserver: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/test_support/fake_dmserver.h
- [S13] ChromeOS policy testing: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/chromeos_instructions.md
- [S14] Test image packages at the R162 build's revision: https://chromium.googlesource.com/chromiumos/overlays/chromiumos-overlay/+/f46bd7d3d8a5828c075cc371f69d3cfce540693f/virtual/target-chromium-os-test/target-chromium-os-test-9999.ebuild
- [S15] Chrome package at the same revision: https://chromium.googlesource.com/chromiumos/overlays/chromiumos-overlay/+/f46bd7d3d8a5828c075cc371f69d3cfce540693f/chromeos-base/chromeos-chrome/chromeos-chrome-162.0.8232.0_pre1779322_rc-r1.ebuild
- [S16] Token bypass: https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/policy/core/user_cloud_policy_manager_ash.cc (FetchPolicyOAuthToken)
- [S17] Orchestrator: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/orchestrator.py
- [S18] Policy switches: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/core/common/policy_switches.cc
- [S19] Who gets user policy: https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/policy/core/user_cloud_policy_manager_factory_ash.cc
- [S20] Google's policy test fixture: https://chromium.googlesource.com/chromiumos/platform/tast-tests/+/HEAD/src/go.chromium.org/tast-tests/cros/local/policyutil/fixtures/chrome.go
- [S21] Login library: https://chromium.googlesource.com/catapult/+/HEAD/telemetry/telemetry/internal/backends/chrome/cros_browser_finder.py ; its defaults: https://chromium.googlesource.com/catapult/+/HEAD/telemetry/telemetry/internal/browser/browser_options.py ; autologin: https://chromium.googlesource.com/chromiumos/third_party/autotest/+/HEAD/client/bin/autologin.py
- [S22] Desktop policy testing: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/desktop_instructions.md
- [S23] Prebuilt linux-chromeos: https://storage.googleapis.com/storage/v1/b/chromium-browser-snapshots/o?prefix=Linux_ChromiumOS_Full/1780086/
- [S24] Local policy loader: https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/policy/chrome_browser_policy_connector.cc
- [S25] Force-install policy: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/resources/templates/policy_definitions/Extensions/ExtensionInstallForcelist.yaml
- [S26] Chrome start-up flags in Google's tests: https://chromium.googlesource.com/chromiumos/platform/tast-tests/+/HEAD/src/go.chromium.org/tast-tests/cros/local/chrome/internal/setup/restart.go
