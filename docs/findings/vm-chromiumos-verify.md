# Verification of the ChromiumOS VM findings (vm-chromiumos.md)

Date: 2026-12-22. Desk research only. No image was downloaded, nothing was booted or installed, and no other machine or account was touched. Small range requests were used to read archive indexes. Chromium source is the current main branch, not the version inside an image or on a given laptop.

## Corrected answer

Yes, for a good part of it. A ChromiumOS VM can stand in for a Chromebook while we develop, and it can rehearse more than the first report said. It cannot prove the finished product on a real, Google-branded Chromebook. This was desk research: nothing was booted, no OS image was downloaded and no accounts were touched.

Best VM route: Google's public prebuilt amd64-generic-vm test image under QEMU, on an x86-64 Linux host with KVM. It is about 1.7 GB to download and 11.1 GB unpacked, with builds published today. Google's example gives the VM 16 GB RAM.

Main correction: Google has a guide for testing policies with a local fake server, and it calls the prebuilt VM the simplest approach. It covers user policies, device policies and a test enrolment. So controls such as guest mode off can be rehearsed in the VM without wiping a laptop. That is not the same as enrolling in a real domain, which I found no evidence for in a VM.

The catch is sign-in. The guide says to log in but not whether that works without Google API keys. Google's automated tests do it with a fake user and Google services disabled, so expect to write a small login script. A built-in test page, chrome://policy/test, might avoid even that for quick checks. All of this is untested.

A real Google sign-in in the VM needs your own API keys and adding the account to a Google test group. Use a throwaway account, never a child's.

On an Apple Silicon Mac: treat it as one short, optional experiment. An arm64 image exists, but I found no Google instructions for running it on a Mac. The amd64 image would need slow software emulation there, so rule it out.

Not worth pursuing: building from source (100 GB or more of disk for Chromium alone) and betty (Google staff only). linux-chromeos is useful mainly for checking how things look.

You may not need a VM just to avoid the wipe. The sibling reports find that a managed account added to an ordinary, unenrolled Chromebook still gets user policy, including a force-installed extension. Only real enrolment needs a wipe.

Suggested order: build the extension in a desktop browser; add a managed test account to a real Chromebook without wiping it; use the VM for automated tests and an enrolment rehearsal if a host is available; wipe a laptop only if real enrolment has to be proved.

Open question: is there an x86-64 Linux machine to use for this, and does it have KVM? If that machine is itself a VM, it needs nested virtualisation.

## Verdicts

| ID | Verdict | Confidence |
|---|---|---|
| VC1 | Stands | high |
| VC2 | Stands, source corrected | high |
| VC3 | Stands | high |
| VC4 | Stands, evidence reweighed | medium |
| VC5 | Stands | high |
| VC6 | Corrected (too broad) | medium |
| VC7 | Stands | high |
| VC8 | Corrected (stronger evidence, one wrong word) | high |
| VC9 | Mostly stands, sharpened | medium |
| VC10 | Stands | high |
| VC11 | Partly corrected | medium |
| VC12 | Stands | high |
| VC13 | Stands on sibling reports, one addition | medium |
| VC14 | New | low |

## Corrected findings

### VC1: Stands

Google documents running a prebuilt ChromiumOS test image in QEMU without a Chromium checkout. The worked example is Linux with KVM on an Intel or AMD processor, giving the VM 16 GB RAM and 4 CPUs. The page says the general steps apply to other operating systems but gives no recipe for them. If the Linux host is itself a VM (local or in a cloud), it would need nested virtualisation (inference from the /dev/kvm requirement).

Source: https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/

### VC2: Stands, source corrected

Public VM images are current: R162-16931.0.0, dated 2026-12-22, exists for amd64 and arm64. Test images are 1.74 GB (amd64) and 1.48 GB (arm64) compressed. Both unpack to 11,102,412,800 bytes, re-measured from the archive index. Real disk use may be lower if the file is stored sparsely. Release-branch builds (R160-16905.9.0) exist for both.

Source: https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?prefix=amd64-generic-vm-public/R162-16931.0.0/ ; https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?prefix=arm64-generic-vm-public/R162-16931.0.0/

### VC3: Stands

betty is not available to outsiders: the developer guide marks it Googlers only, the cros vm page recommends amd64-generic-vm for open source contributors, and no prefix starting with betty is listed in the public bucket.

Source: https://www.chromium.org/chromium-os/developer-library/guides/development/developer-guide/ ; https://www.chromium.org/chromium-os/developer-library/guides/containers/cros-vm/ ; https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?delimiter=/&prefix=betty

### VC4: Stands, evidence reweighed

No Google page read documents booting the arm64 image on an Apple Silicon Mac, and it is untested. For: QEMU lists Apple Hypervisor Framework support for Arm guests; the arm64 VM profile has a software TPM and enables virgl "in QEMU", with a software renderer as well. Against: the cros vm page says non-x86 boards are not supported, and the arm64 branch of that tool turns KVM off and passes -vga none. That is a limit of Google's tool, not proof that the image cannot show a screen under other QEMU settings.

Source: https://chromium.googlesource.com/chromiumos/chromite/+/HEAD/lib/vm.py ; https://chromium.googlesource.com/chromiumos/overlays/board-overlays/+/HEAD/overlay-arm64-generic/profiles/vm-optimized/make.defaults ; https://www.qemu.org/docs/master/system/introduction.html ; https://www.chromium.org/chromium-os/developer-library/guides/containers/cros-vm/

### VC5: Stands

Signing a real Google account in to a ChromiumOS build needs your own API key and OAuth client, plus adding the account to google-browser-signin-testaccounts@chromium.org. The group page says anyone on the web can join.

Source: https://www.chromium.org/developers/how-tos/api-keys/ ; https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/ ; https://groups.google.com/a/chromium.org/g/google-browser-signin-testaccounts/about

### VC6: Corrected (too broad)

Real Admin console policy, or enrolment in a real domain, is still not established for a ChromiumOS VM: no source read shows it, and Google's own enrolment test uses leased internal accounts and Google test servers. But the original missed that Google documents a TEST enrolment of a ChromiumOS test device, with device policies from the local fake server, and names the prebuilt VM as the simplest device to use. So device-level controls can be rehearsed in a VM, though not proved for a real Chromebook.

Source: https://www.chromium.org/chromium-os/developer-library/guides/enterprise/local-policy-testing/ ; https://chromium.googlesource.com/chromiumos/platform/tast-tests/+/HEAD/src/go.chromium.org/tast-tests/cros/remote/bundles/cros/policy/gaia_enrollment.go

### VC7: Stands

policy_testserver.py is not in Chromium today at any of the three paths checked (components/policy/tools, components/policy/test_support, chrome/browser/policy/test). fake_dmserver is the current server, and the documented orchestrator.py applies a plain policies.json, with user and device sections, on ChromeOS test devices.

Source: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/chromeos_instructions.md ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/policy/test/ ; https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/test_support/

### VC8: Corrected (stronger evidence, one wrong word)

Google says the fake policy tools are available on test images from build M144-16481.0.0, and points to the prebuilt VM image. The package list agrees, but the packages are not "unconditional": they are left out of builds flagged cros_embedded. The build manifests confirm that the revision read is the one used for today's R162 amd64 and arm64 images. Not confirmed by opening an image.

Source: https://www.chromium.org/chromium-os/developer-library/guides/enterprise/local-policy-testing/ ; https://chromium.googlesource.com/chromiumos/overlays/chromiumos-overlay/+/f46bd7d3d8a5828c075cc371f69d3cfce540693f/virtual/target-chromium-os-test/target-chromium-os-test-9999.ebuild

### VC9: Mostly stands, sharpened

Google's automated tests start Chrome with a fake login, a fake policy server and Google services disabled, so no API keys should be needed for that pattern. The documented VM recipe does not explain it: orchestrator.py restarts Chrome, and the guide tells you to log in without saying whether that works without keys. Stock autologin.py makes policy optional, and in the source the fake policy token is then not requested, so it probably logs in with no policy. The login library has an expect_policy_fetch option, so the missing piece is a small script. Untested.

Source: https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/policy/core/user_cloud_policy_manager_ash.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/orchestrator.py ; https://chromium.googlesource.com/catapult/+/HEAD/telemetry/telemetry/internal/backends/chrome/cros_browser_finder.py ; https://chromium.googlesource.com/chromiumos/third_party/autotest/+/HEAD/client/common_lib/cros/chrome.py ; https://chromium.googlesource.com/chromiumos/platform/tast-tests/+/HEAD/src/go.chromium.org/tast-tests/cros/local/chrome/internal/setup/restart.go

### VC10: Stands

The fake user must not use a known consumer domain. gmail.com is on the built-in list, and ChromeOS creates no user policy manager for such users unless the user is a child account. Google's sample policies.json uses a gmail.com placeholder; do not copy that part.

Source: https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/policy/core/user_cloud_policy_manager_factory_ash.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/components/signin/public/identity_manager/account_managed_status_finder.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/chromeos_instructions.md

### VC11: Partly corrected

linux-chromeos runs the ChromeOS interface in one window on a Linux desktop with most system services stubbed out. The prebuilt 327 MB zip published today holds no fake_dmserver. The code compiles the local policy file reader out for ChromeOS, although Google's policies.md still says that route works in development mode; I trust the code. "Interface checks only" was too strong: it signs in with a stub user by default, and the policy test page (VC14) may work there. It stays weak evidence for system behaviour.

Source: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/chromeos_build_instructions.md ; https://storage.googleapis.com/storage/v1/b/chromium-browser-snapshots/o?prefix=Linux_ChromiumOS_Full/1780086/ ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/policy/chrome_browser_policy_connector.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/docs/enterprise/policies.md

### VC12: Stands

Building from source is not sensible here. Chromium on Linux asks for an x86-64 machine with at least 8 GB RAM (more than 16 GB highly recommended) and at least 100 GB of free disk. ChromiumOS builds also need an x86_64 Linux system.

Source: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/linux/build_instructions.md ; https://www.chromium.org/chromium-os/developer-library/guides/development/developer-guide/

### VC13: Stands on sibling reports, one addition

A wipe may be avoidable without any VM: a managed account on an unenrolled Chromebook is reported to receive user policy, including a force-installed extension. Real enrolment needs a wipe. Guest mode, other accounts, powerwash and developer mode stay open without enrolment. Adding the account may need a parent's approval if a child is the laptop's owner. Google's support page returned a bot check (429), so I did not re-verify this.

Source: docs/findings/platform-enrolment-verify.md ; docs/findings/no-wipe-verify.md

### VC14: New

A possible shortcut the original missed: Chromium has a built-in page, chrome://policy/test, for trying policies by hand without a policy server. The source enables it in unbranded builds, which includes ChromiumOS, for profiles that are not already managed. With the documented fake login, that might avoid both the fake server and a custom script. It suits a quick look only: it is not a server-delivered policy, and Google's own tests for applying it across a restart are switched off for ChromeOS. Untested.

Source: https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/core/common/policy_utils.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ui/webui/policy/policy_ui.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/chromeos/ash/components/channel/channel_info.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/policy/profile_policy_connector.cc ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ui/webui/policy/policy_test_ui_browsertest.cc

## Changes to the "what could each environment prove" table

- "Guest mode off, wipe off, forced re-enrolment": change "Simulated at best" for the VM. Device policy and a test enrolment against the fake server are documented. Forced re-enrolment is not covered by the pages read, and orchestrator.py starts Chrome with the enrolment state checks turned off (`--enterprise-enable-state-determination=never`), so do not count on the VM for that one.
- "Real Admin console": still no for the VM.

## Details behind the changes

- **Test enrolment steps** (https://www.chromium.org/chromium-os/developer-library/guides/enterprise/local-policy-testing/): the TPM must be clear and the device must have no consumer owner. Press Ctrl+Alt+E at the sign-in screen and use credentials matching `policy_user`. Clearing the TPM wipes the test device, which here is only the VM.
- **Root filesystem verification must be switched off** in the VM first for these tools. Do not do this on a child's Chromebook.
- **Why stock autologin probably gets no policy:** its library adds `--allow-failed-policy-fetch-for-test` by default. The factory then treats policy as optional, the manager is not waiting for a policy fetch, and the fake token is requested only when it is waiting.
- **Policy test page:** ChromiumOS returns channel "unknown", which IsPolicyTestingEnabled accepts. UseLocalTestPolicyProvider returns early if the profile is managed. The after-restart tests carry a TODO saying they are not implemented for ChromeOS.
- **Mac disk:** the unpacked image alone is about 10.3 GiB, so check the free space first.
- **Cloud lead, not explored:** the amd64 build also publishes chromiumos_test_image_gce.tar.gz (2.1 GB). The name suggests Google Compute Engine. I read no instructions for it, and it could cost money.

## Not verified

- Whether any of this works when run. Every VM step is untested.
- Whether the guide's log-in or enrol step works without API keys.
- That the policy tools are really inside the image.
- VC13's Google support page: 429 bot check. I did not try to get round it.
- FydeOS (the original's S8) and the force-install policy text (S25) were not rechecked. No finding above rests on them.
