# ChromeOS Flex in a VM

Research only, 2026-12-22. No OS image was downloaded, installed or booted. "Inference" marks my reasoning, not a source.

## Short answer

1. **You may not need a VM or a wipe.** The free route (managed child account, extension force-installed by user policy) can be tested on the real Chromebook by adding an account. Only *device enrolment* forces a wipe. Source: sibling report `platform-enrolment.md`, sections 2 and 3.
2. **Flex in a VM can work on an x86 Linux host with KVM.** It is unsupported and reports are mixed. If it boots, it should do for a scratch test of sign-in, policy and the extension. I found no report of anyone proving managed sign-in, force-install or enrolment there.
3. **Not sensibly on an Apple Silicon Mac.** There is no ARM Flex image in Google's Flex index, x86 must be fully emulated, and the files are large. I found no first-hand success report.
4. **A Flex VM cannot settle the questions that matter most about a real Chromebook:** Family Link, Play apps, verified boot, developer mode, automatic re-enrolment, lid, sleep and battery.
5. **Better VM for policy work:** Google's prebuilt ChromiumOS test VM, which has a documented local policy server. It also wants x86 Linux with KVM. An ARM build exists and is the most interesting Mac experiment, but it is undocumented.

## What I could not read

Google's help sites (support.google.com, and knowledge.workspace.google.com, which redirects there) answered every request with a bot check. I did not try to get round it. So **Google's own statement on VMs was not read first-hand**, nor were its Flex differences, TPM, FAQ or enrolment pages. Where I rely on one, it is through a sibling report that did read it, or marked "search summary only".

## Google's position

- Not supported in a VM, according to several third parties: quickemu closed its Flex request on 2026-12-16 for this reason (https://github.com/quickemu-project/quickemu/issues/1075); also https://www.musabase.com/2025/03/chrome-os-flex-no-nonsense-qemu.html and https://proxmox-scripts.com/posts/chromeos-flex-vm/ . Medium confidence: consistent, but second-hand.
- Google's source is friendlier than that. The public Flex board file ("reven") builds in the `virgl`, `vmware` and `llvmpipe` graphics drivers under the comment "virtual machines, software rendering, etc". https://chromium.googlesource.com/chromiumos/overlays/board-overlays/+/HEAD/overlay-reven/profiles/base/make.defaults
- The Flex bootloader project has QEMU tests, with TPM 1 and TPM 2 options (read on a GitHub fork). https://github.com/supechicken/crdyboot

So developers do run it in VMs, but that is not a promise to users.

## Community reports

| Host | Result | Date | Source |
|---|---|---|---|
| QEMU/KVM, Linux | Step-by-step guide, installs and boots with `virtio-vga-gl` and GL display. Shows no sign-in or policy test | March 2025 URL, later edits | musabase, above |
| QEMU/KVM in Docker | Maintained project; installs, then boots to the Flex login screen. Without a GPU: 3 to 15 fps. Sees the pointer as a touchscreen. Has a Kubernetes file | Commits to 2026-11-10 | https://github.com/forkymcforkface/chromeos |
| QEMU, Windows | "slow and buggy" | Edited June 2026 | https://gist.github.com/tejasraman/beb15feae2bbfef950d4709df2bddd66 |
| virt-manager | Works, but crashes and boot-loops a few times first; author passed through a real GPU | Undated on the page I read | https://www.tumblr.com/lucss21a/780896400053501952/sidetrack-chromeos-flex-on-a-virtual |
| Proxmox 8.3.3 | "works pretty decent", VirGL display | Feb 2025 | https://forum.proxmox.com/threads/chromeos-guest.158324/ |
| Proxmox 8.4.1 | Startup crashes, mostly up within 5 tries; VirGL fixed the display. Same user had no crashes on Proxmox 7 | Oct 2025 | https://forum.proxmox.com/threads/virtio-gpu-broken-after-upgrade-pve7-4-to-pve8.145756/ |
| Proxmox helper script | Failed for a tester, author called it broken, closed as not planned | Aug to Oct 2026 | https://github.com/community-scripts/DevScripts/issues/2242 |
| Proxmox tutorial | Goes through install and Google account sign-in | Old (CloudReady 2.0 screens) | https://i12bretro.github.io/tutorials/0718.html |
| VMware Workstation | Forum thread: Flex attempts failed; only the old CloudReady image worked | 2022 to Jan 2025 | https://community.broadcom.com/vmware-cloud-foundation/discussion/installation-of-chrome-os-flex-in-workstation-pro-16 |
| VMware Workstation 17 | A reseller's guide says it installs and signs in. Conflicts with the row above | Undated | https://promevo.com/blog/chrome-os-and-virtual-machines-vdi |
| VirtualBox | No first-hand success found, only generic how-to sites in search results (not opened) | | Low confidence |
| UTM on Apple Silicon | One forum "you may be able to". No report of anyone doing it | Nov 2025 | https://community.broadcom.com/vmware-cloud-foundation/question/four-vmware-fusion-questions |

## GPU and TPM

- **GPU:** in practice a GL-accelerated virtio display is wanted (`virtio-vga-gl` in QEMU, "VirGL" in Proxmox). Software rendering works but is slow. High confidence, several sources agree.
- **Settings that recur:** UEFI without Microsoft keys, SATA disk, USB tablet pointer, 4 GB RAM or more, target disk of at least 16 GB (allow 20 or more). Network guidance differs: the script author chose e1000 out of caution, the older tutorial used virtio.
- **TPM:** probably not required to boot or sign in. The Flex board file sets `tpm_dynamic` and `tpm_insecure_fallback` ("software fallback for TPM related features"). None of the working QEMU command lines above adds a TPM. Inference for sign-in.
- **TPM and enrolment:** Chrome's enrolment screen tries to take TPM ownership first on builds that pick the TPM at run time. https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/login/enrollment/enrollment_screen.cc One converted Chromebox failed enrolment on an "installation-time attributes lock" error, cured by new firmware. https://github.com/MrChromebox/scripts/issues/263 If enrolling a VM, plan for a clean emulated TPM 2.0 (swtpm). Untested.

## What should work in a Flex VM

| Function | Verdict | Confidence |
|---|---|---|
| Boot, install, guest mode | Yes on x86 with KVM, sometimes after crashes | High that it can, medium that yours will |
| Consumer Google sign-in | Yes in one old tutorial and one reseller guide | Medium |
| Managed account, user policy | Should: genuine Google-branded Chrome, and user policy follows the account | Inference |
| Force-installed extension | Should, same reason | Inference |
| Enterprise enrolment | Possible, no report found either way | Low |
| Forced re-enrolment | Code enables it on official Flex by default (https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/policy/enrollment/auto_enrollment_type_checker.cc), but it always asks for a username and password (`platform-enrolment.md`, section 3) | Medium |

Two cautions:

- **A VM does not dodge the licence.** Enrolling it should need an upgrade or the 30-day trial, the same as a laptop, plus Admin console changes that a parent would have to approve. The trial becomes a purchase if billing is added.
- **Chrome can tell it is in a VM** (it reads `inside_vm`: https://chromium.googlesource.com/chromium/src/+/HEAD/chromeos/ash/components/system/statistics_provider_impl.cc). I do not know what that changes.

Flex also makes its device ID from things like the serial number or MAC address (https://chromium.googlesource.com/chromiumos/platform2/+/HEAD/flex_id/README.md), so cloned VMs may look like one device. Inference.

## Apple Silicon Macs

- **No ARM Flex.** Google's Flex image index lists one image, for "reven" (https://dl.google.com/dl/edgedl/chromeos/recovery/cloudready_recovery.json), and that board is compiled for x86-64.
- **No hardware acceleration.** UTM only virtualises when guest and host architecture match. For x86 on ARM it defaults to one core, and "QEMU does not guarantee the correctness of the emulation" with more. https://docs.getutm.app/settings-qemu/system/
- **Speed.** Google's developer guide calls non-KVM VMs "unbearably slow". https://www.chromium.org/chromium-os/developer-library/guides/development/developer-guide/ That is about ChromiumOS VMs in general, not a Flex test on a Mac.
- **Graphics.** UTM offers VirGL for Linux guests but calls GPU acceleration experimental. https://docs.getutm.app/settings-qemu/devices/display/ Nobody I found has shown it with Flex.
- **Disk.** Zip 1.36 GB plus image 9.52 GB is 10.9 GB before the target disk, which is at least 16 GB nominal and grows as used.

Verdict: might boot, not worth the time. Medium confidence.

## ARM images that do exist

1. **ChromiumOS `arm64-generic-vm-public`.** Google's public build archive holds current ones: R161-16914.0.0, 7 December 2026, test image 1.46 GB compressed. Listing: https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?prefix=arm64-generic-vm-public/R161-16914.0.0/
   - For: matches an Apple Silicon processor, so it could avoid x86 emulation. Its feature list includes a TPM simulator.
   - Against: Google's VM tool says non-x86 boards are "currently not supported" (https://www.chromium.org/chromium-os/developer-library/guides/containers/cros-vm/). In 2021 a user could not boot community-built images on ARM because the EFI partition was empty, though a Chromium OS developer said some colleagues had got ARM going (https://groups.google.com/a/chromium.org/g/chromium-os-discuss/c/eys9ATHiZKc). The board file lists only a software graphics driver. No Mac success report found.
2. **openFyde and FydeOS for VMware Fusion on Apple Silicon.** openFyde r144, 1.06 GB, March 2026: https://github.com/openFyde/overlay-arm64-openfyde_vmware/releases . FydeOS 23.1 arm64 preview, October 2026: https://fydeos.io/download/vm/arm64/
   - These are the ARM images most clearly meant for Apple Silicon Macs. But they are a third-party fork, not Google's ChromeOS. An October 2026 reviewer's live session locked up at sign-in with Google, Fyde and local accounts, though the installed system ran (https://distrowatch.com/weekly.php?issue=20261019, on a PC). Managed policy there is unverified. Do not put a child's real account in it.

## The better policy VM: ChromiumOS test image

- Google documents a prebuilt x86 VM for policy testing: https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/ . Linux, QEMU and KVM; the example uses 16 GB RAM; 2.2 GB compressed for the documented version.
- On it, `fake_dmserver` serves **user and device policies** from a JSON file and supports a test enrolment, with no mention of a Google Admin console or licence. https://www.chromium.org/chromium-os/developer-library/guides/enterprise/local-policy-testing/
- That should make it good for: does our extension force-install, resist removal, and behave with incognito off, guest off and URL blocks. Inference, not tried.
- Limits: it is unbranded ChromiumOS. Signing in with a real Google account needs API keys and the account added to a Google test group (https://www.chromium.org/developers/how-tos/api-keys/). The forced re-enrolment check treats unbranded builds as not official. A pass here is not a pass on a Chromebook.

## What differs from a real Chromebook

| Area | Flex VM | Real Chromebook | Basis |
|---|---|---|---|
| Family Link | Nothing found on whether it works. Assume unproven | Supported | Search only |
| Play and Android apps | None | Most models | https://proxmox-scripts.com/posts/chromeos-flex-vm/ (Flex side) |
| Verified boot | No Google security chip; UEFI Secure Boot at best | Rooted in hardware | Search summary only |
| Developer mode | Not the Chromebook kind. The Docker project switches to an unverified boot entry | Key presses at boot, wipes device | Docker project; `platform-enrolment.md` |
| Re-enrolment after wipe | Always needs a login | Automatic by default | `platform-enrolment.md` |
| Linux environment | Needs nested virtualisation, may fail | Not checked here | musabase; Proxmox users |
| Sleep, lid, battery, camera, touch | Not representative. One user's display never came back from sleep | Real | https://forum.proxmox.com/threads/display-output-is-not-active-chrome-os-flex.105923/ |

Consequence: time counting across lid-close and sleep, use away from home, and every "child tries to escape" test must end on a real Chromebook.

## Suggested order

1. **Extension logic:** in-process tests, then ordinary Chrome on a desktop computer. No VM.
2. **Free route on the real Chromebook, no wipe:** add a managed test account as an extra user, check `chrome://policy`, then the extension. Creating that account and setting policy are for a parent to approve. Snag: guest-off and sign-in limits need a parent to be the device owner. If a child was the first account added, changing the owner probably means a wipe.
3. **Optional, if an x86 server is available:** the ChromiumOS test VM with `fake_dmserver` for device policies. Then Flex under QEMU with VirGL for a branded check. Time-box Flex.
4. **Optional Mac experiment:** the ARM ChromiumOS image. Time-box it, expect failure.
5. **Only if the free route proves too leaky:** wipe and enrol a Chromebook. No VM replaces this.

## Open questions

- Does the host have an x86 CPU with KVM, a usable GPU at `/dev/dri`, and about 40 GB free? Not checked.
- Does a Flex VM enrol, with or without swtpm?
- Does a Family Link account sign in on Flex?
- Google's exact wording on VMs. A person could look in the Flex help centre in a browser.
