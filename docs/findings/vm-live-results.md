# ChromeOS VM: live results, 2026-12-22

Rig: Google's prebuilt ChromiumOS test image R160-16905.9.0 (Chrome 160), QEMU/KVM in a Docker container on an x86-64 Linux host, no published ports. Fake managed user, Google's fake_dmserver as the policy source. This is NOT a Google-branded Chromebook, and no real Google account, Admin console or Family Link was involved. The device was not enrolled.

| Question | Observed |
|---|---|
| Does a self-hosted extension (own CRX, own update.xml, no Web Store) force-install by USER policy on an unenrolled device? | Yes, 5 of 5 clean logins with probe 0.0.2 |
| Can the user turn it off or remove it? | No. chrome://extensions toggle is greyed out; management.setEnabled and uninstall both return "cannot be modified by user" |
| Blocking webRequest in Manifest V3? | Works: request never reached the server |
| declarativeNetRequest dynamic block? | Works: request never reached the server |
| captureVisibleTab with no prompt or click? | Works |
| Policy server and extension server both dead, same profile, log in again? | Extension still enabled from cached policy |

Unexplained: the first run (probe 0.0.1) ended DISABLED with reason blockedByPolicy. 0.0.1 also called management.uninstallSelf and setEnabled(self,false); removing those calls was the only code change and it has not recurred. Cause likely but not proven.

Not tested: real accounts, homework sites, sleep and lid, Android apps, powerwash, enrolment, guest mode, managed storage, live updates.
