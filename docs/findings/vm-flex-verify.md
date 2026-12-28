# Verification of vm-flex.md (2026-12-22)

Method: opened the cited pages with curl and read Google source files at HEAD. No image downloaded, nothing booted. Google Help returned a bot check (HTTP 429) and was not worked around; where noted, copies saved earlier today were read instead. An XDA guide titled as running openFyde ARM64 on VMware Fusion (Apple Silicon) was also behind a bot check, so it is not used as evidence.

## Corrected answer

Yes, partly, but most of the testing needs neither a VM nor a wipe. Nothing was booted or tested; this is research only.

1. NO WIPE, NO VM (do this first): a managed account gets its user policies on any device it signs in to. Test it in a Chrome profile on a desktop computer, then as an extra person on the real Chromebook. Only device enrolment, the policies that depend on it, and changing the Chromebook's owner need a wipe. Turning off guest mode and limiting sign-in need the owner account. Once a child is signed in to their Chromebook, adding a person needs a parent's password. If a child is the owner, making a parent the owner means a reset. Still needed: a managed account on a verified domain.

2. CHROMEOS FLEX IN A VM: works on some x86 Linux machines with KVM, but third parties consistently say Google does not support it. One Proxmox user has run Flex VMs for "Chromebook testing" for years, still with startup crashes on 8.4.1 (October 2025). Two guides include Google sign-in. Managed policy and force-install should work, but that is inference. I found no report either way on enrolment in a VM. Chrome's code does block enrolment from the live "try it first" mode, so Flex must be installed to the virtual disk first, and enrolment should still need a licence or the 30-day trial.

3. APPLE SILICON MAC: not worth it for Flex. It is x86 only, so it would be fully emulated and very slow. Disk space needed is large. The only route I found that a vendor documents for Apple Silicon is FydeOS, a third-party ChromeOS relative with an ARM version for VMware Fusion. Google sign-in and managed policy there are unproven, so use it only for a rough look, never with a child's real account. Google also publishes ARM ChromiumOS test images, but I found no report of one running on a Mac.

4. LOCAL POLICY VM: Google documents a ready-made ChromiumOS VM and a local policy server for user and device policies. It needs x86 Linux with KVM. It is not fully offline as documented: you still log in, and a real Google account needs API keys plus an allowlisted test account. The documented fake-user login avoids that, but I found nothing saying it receives these policies.

5. STILL NEEDS A REAL CHROMEBOOK: Play apps, verified boot, developer mode escapes, automatic re-enrolment, and sleep, lid and battery behaviour. Family Link on Flex is unknown.

GAPS: Google's live help pages returned a bot check, which I did not work around. Some were read from copies saved earlier today, but every saved copy of the Flex help pages I checked was also a bot check, so Google's own wording on VMs remains unread. Any use of an x86 server or a cloud VM would need approval.

## Findings

### VF1: Corrected (medium)

Corrected and strengthened. User policies apply when a managed account signs in on any device, including a Chromebook, if the domain is verified. So user policy and force-install can be tested without a wipe, on a desktop computer first and then on the Chromebook. Enrolment needs a wipe once anyone has signed in. Guest-off and sign-in limits need the owner account. Changing the owner is a documented reason to reset, not just an inference. The full combination on a child-owned Chromebook is untested.

Source: https://support.google.com/chrome/a/answer/2657289 ; https://support.google.com/chrome/a/answer/1360534 ; https://support.google.com/chromebook/answer/1059252 ; https://support.google.com/chromebook/answer/183084 ; https://support.google.com/families/answer/7680868 (all read as copies saved today, not live); findings/no-wipe.md

### VF2: Confirmed (medium)

Confirmed as worded: several third parties say Google does not support Flex in a VM. No first-hand Google statement was read. A search summary of Google's Flex differences page mentioned only Windows VMs under Parallels, which is a different matter.

Source: https://github.com/quickemu-project/quickemu/issues/1075 ; https://www.musabase.com/2025/03/chrome-os-flex-no-nonsense-qemu.html ; https://proxmox-scripts.com/posts/chromeos-flex-vm/

### VF3: Confirmed, context added (high)

Confirmed, with context. Flex boots and installs under QEMU/KVM on x86. The Proxmox user with crashes calls it "workable now", usually starting in fewer than 5 tries, and had no such crashes on Proxmox 6 or 7. The same user reported plain QEMU on Kali and Windows 11 running without crashes, so the fault may be specific to Proxmox 8. The 2026 helper script was acknowledged broken and closed as not planned.

Source: https://forum.proxmox.com/threads/virtio-gpu-broken-after-upgrade-pve7-4-to-pve8.145756/ ; https://github.com/forkymcforkface/chromeos ; https://github.com/community-scripts/DevScripts/issues/2242

### VF4: Confirmed (medium)

Confirmed. The Flex board file includes virgl, vmware and llvmpipe graphics, run-time TPM selection and a software fallback for TPM features. That a TPM is not needed for sign-in is still inference. For enrolment, Chrome first tries to take TPM ownership on such builds, so an emulated TPM 2.0 is a sensible precaution, untested.

Source: https://chromium.googlesource.com/chromiumos/overlays/board-overlays/+/HEAD/overlay-reven/profiles/base/make.defaults ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/login/enrollment/enrollment_screen.cc

### VF5: Confirmed, addition (medium)

Confirmed, with an addition. Two guides include a Google sign-in step; neither shows managed policy, force-install or enrolment. No report was found either way on enrolment in a Flex VM. New: Chrome's code refuses enrolment in the live trial mode, so a VM must have Flex installed to its disk first.

Source: https://i12bretro.github.io/tutorials/0718.html ; https://promevo.com/blog/chrome-os-and-virtual-machines-vdi ; https://chromium.googlesource.com/chromium/src/+/HEAD/chrome/browser/ash/login/enrollment/enrollment_screen.cc

### VF6: Holds, disk reason corrected (medium)

Conclusion holds, disk reason was overstated. Google's Flex index lists one image, for the x86-64 "reven" board, and UTM cannot virtualise x86 on Apple Silicon. Google calls non-KVM ChromiumOS VMs "unbearably slow". The zip (1.36 GB) can be deleted after unpacking to 9.52 GB, and a virtual disk normally grows only as used (my inference), so disk space is a constraint, not a proven blocker. No success report found.

Source: https://dl.google.com/dl/edgedl/chromeos/recovery/cloudready_recovery.json ; https://docs.getutm.app/settings-qemu/system/ ; https://www.chromium.org/chromium-os/developer-library/guides/development/developer-guide/

### VF7: Partly corrected (high)

Partly corrected. The R161 ARM64 test image exists (7 December 2026, 1.46 GB compressed). Google's guide says its VM tool does not support non-x86 boards, but the tool's current source has an ARM64 path using qemu-system-aarch64, with KVM switched off and a warning that it will be slow or may not work. So it is partly built, not absent. No Mac success report found.

Source: https://storage.googleapis.com/storage/v1/b/chromiumos-image-archive/o?prefix=arm64-generic-vm-public/R161-16914.0.0/ ; https://www.chromium.org/chromium-os/developer-library/guides/containers/cros-vm/ ; https://chromium.googlesource.com/chromiumos/chromite/+/HEAD/lib/vm.py

### VF8: Confirmed, stronger (high)

Confirmed and strengthened. FydeOS's own guide says it installs on Apple Silicon Macs through VMware Fusion from v23; the download is a preview (23.1, 30 October 2026). openFyde r144 is an ARM64 VMware image of 1.06 GB. Both are third-party. Google sign-in and managed policy on them are unverified. The original report's claim of a sign-in lock-up came from a DistroWatch page that refused my request (403), so it was not rechecked.

Source: https://fydeos.io/help/knowledge-base/installation-guides/fydeos-for-vmware/fydeos-for-vmware/ ; https://fydeos.io/download/vm/arm64/ ; https://github.com/openFyde/overlay-arm64-openfyde_vmware/releases

### VF9: Confirmed, limit added (high)

Confirmed, with an important limit. The prebuilt x86 VM and fake_dmserver cover user and device policies, but the documented flow has you log in with a user matching the policy file, and device policies need a test enrolment with a clear TPM. Real Google sign-in needs API keys and an allowlisted test account. A fake-user autologin is documented, but nothing found says it receives fake_dmserver policies. Force-install there is untested.

Source: https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/ ; https://www.chromium.org/chromium-os/developer-library/guides/enterprise/local-policy-testing/ ; https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/chromeos_instructions.md ; https://www.chromium.org/developers/how-tos/api-keys/

### VF10: Mostly confirmed (high)

Mostly confirmed from better sources. Google says Flex has no developer mode, and that since version 131 it supports forced re-enrolment but always asks for a username and password. So a Flex VM could test prompted re-enrolment, not the automatic kind. One Proxmox user's display never returned from sleep until the VM rebooted. Google's Flex product page confirms Flex lacks the security chip and hardware behind verified boot, and managed Google Play and Android apps. Family Link on Flex is not established either way.

Source: https://support.google.com/chrome/a/answer/1375678 and https://support.google.com/chrome/a/answer/6352858 (copies saved today) ; https://chromeos.google/products/chromeos-flex/ ; https://forum.proxmox.com/threads/display-output-is-not-active-chrome-os-flex.105923/

## Not settled

- Whether a Flex VM can enrol, with or without an emulated TPM.
- Whether fake-user autologin receives fake_dmserver policies.
- Whether a Family Link account works on Flex.
- Google's own wording on VMs. A person could open these in a browser: https://knowledge.workspace.google.com/kb/chrome-os-using-virtual-machine-or-os-flex-000006385 , https://support.google.com/chromeosflex/thread/297304614 and https://support.google.com/chromeosflex/answer/11542901 . All three returned bot checks here.
