# Check of the no-wipe findings

2026-12-22. Tried to refute NW1 to NW11 in no-wipe.md against primary sources. Research only: nothing downloaded beyond web pages and source files, nothing tested on a device, no setting changed.

## Corrected answer

**Yes to both parts.** Most testing needs neither a wipe nor a VM. A VM can cover much of what is left, on an x86 Linux machine.

1. **Mac, no account:** load the extension unpacked in a spare Chrome profile. Tests logic, timers, the child's page, server traffic and rule-based (declarativeNetRequest) blocking. It cannot test blocking webRequest, which Chrome allows only for policy-installed Manifest V3 extensions.
2. **Mac, managed test account:** separate Chrome profile. Tests user policy and force-install.
3. **A Chromebook in use, no powerwash:** add the managed account as its own person at the sign-in screen. The most valuable test, because it is the real system. If a child is the laptop's owner (first account added), expect a parent approval prompt. If a parent is owner, the code asks for none.
4. **VM, if an x86 Linux host with KVM is available:** Google's prebuilt ChromiumOS test VM with its local fake policy server. Documented for user AND device policies and a test enrolment, with no Chromebook wiped. The guides mention no licence or Admin console. Not Google-branded ChromeOS, so a pass is not a pass on a Chromebook. The guide needs x86 with KVM, so it does not suit an Apple silicon Mac.

Steps 2 and 3 need a managed account on a domain-verified Cloud Identity or Workspace domain.

5. **Alternative stand-in:** ChromeOS Flex on a spare old PC. Installing it replaces what is on that PC. Using the 30-day upgrade trial with Flex is my inference: neither page read says the trial covers Flex. If billing is added, the trial becomes a purchase. Buy nothing until steps 1 to 3 show enrolment is needed.

**Still needs a real Chromebook wiped:** real enrolment of a used one, changing its owner, ChromeOS developer mode, and proving what a child can do after a powerwash. Leaving enrolment is less clear: the Admin console offers "keep existing data and user profiles" when deprovisioning, but Google does not say the laptop then becomes an ordinary consumer device with a parent as owner. Allow for a wipe. Re-enrolling later does need one.

**Watch out for:**
- **Low disk space can delete a child's local files.** Below 768 MB free, if clearing caches is not enough, ChromeOS can delete whole local profiles of signed-out users who are not the owner. Check free space (keep well over 2 GB) and copy Downloads elsewhere before step 3.
- **The managed test account has no Family Link limits.** Do not give a child its password. (Google says this for school accounts added at the sign-in screen; inferred for other managed accounts.)
- **Self-hosted extensions on a Mac:** Google's policy text says a managed profile alone is not enough, the code suggests it is. Test it, or use the Chromebook, where that block does not exist.

## What changed

| ID | Verdict | Change |
|---|---|---|
| NW1 | Stands | The domain-verified note is documented for Chrome browser (step 2) and inferred for Chromebooks (step 3). Owner's "Limit who can sign-in" must be off or list the account |
| NW2 | Stands | ChromeOS returns false for the low-trust block, read in source |
| NW3 | Stands, confidence cut to medium | Source is a policy marked deprecated and removed in M122; its description of behaviour is still explicit |
| NW4 | **Corrected** | The code asks for parent approval to add a user only when the device OWNER is a child, not whenever a child is signed in |
| NW5 | Stands, sharpened | Once whole profiles start being deleted it continues until 2 GB is free. Nothing is deleted if the owner is unknown |
| NW6 | Stands | Default-on setting confirmed |
| NW7 | Stands, conflict real | Followed the whole code chain. The unit test for this exact block sets only platform trust, never profile trust, so it does not settle it |
| NW8 | **Corrected** | Missed that blocking webRequest needs policy install, and that a block-all extension policy also stops unpacked loading. Managed settings claim was too strong |
| NW9 | **Partly refuted** | Deprovisioning can keep data, though the end state is undocumented. Device policy can be tested in a VM without wiping a laptop |
| NW10 | **Corrected** | Flex on a spare PC is not the only £0 stand-in; the ChromiumOS VM needs no trial. Trial cover for Flex is inferred, and the trial turns into a purchase if billing is added. Flex does do forced re-enrolment, but with a login |
| NW11 | Stands, low | Saved copy: 10 listed, £84.99 to £189.99, 9 sold out. The one in stock was £149.99. Live page gave me a 403 |
| NW12 | **New** | The ChromiumOS policy VM, omitted from the original |

## Evidence for the changes

- **Deprovisioning** (saved copy of https://support.google.com/chrome/a/answer/3523633?hl=en): the choices are a factory reset, or "No, keep existing data and user profiles". The wipe instruction the original relied on sits under "Re-enroll a device".
- **webRequestBlocking:** extensions/common/api/_permission_features.json has location "policy" for manifest version 3.
- **Block-all policy:** developer_private_functions.cc, about line 908, returns "Extension installation is blocked by policy." when extensions are blocked by default.
- **Managed settings:** Google's storage page says managed storage is for policy-installed extensions. But managed_value_store_cache.cc registers any installed extension that declares a managed schema, with no install-type check in the part read. So an unpacked copy with the same ID may receive it. Unproven.
- **Disk cleanup:** disk_cleanup.h: cleanup starts below 1 GB, whole profiles are at risk below 768 MB, target is 2 GB. disk_cleanup.cc: skips the owner and mounted users, returns early if the owner is unknown.
- **NW7 chain:** extension_management.cc (blocks if trust is below TRUSTED) > management_util.cc (takes the higher of platform and profile) > browser_management_status_provider.cc (managed profile is CLOUD) > management_service.cc (CLOUD is TRUSTED).
- **Policy VM:** the prebuilt VM guide gives Linux, KVM and a 16 GB RAM example. The local policy guide calls a VM the simplest approach and describes enrolling with Ctrl+Alt+E. The fake_dmserver instructions take "user" and "device" policies from a JSON file, plus affiliation IDs. Real Google sign-in there needs API keys and the account added to a Google test group; the guide recommends a fake user instead.
- **Parent approval:** chrome/browser/ash/child_accounts/parent_access_code/parent_access_service.cc, IsApprovalRequired: kAddUser returns IsDeviceOwnedByChild(). Google's help page is looser: "After your child is signed in to their Chromebook, a parent's password is required to add new users" (saved copy).
- **Trial** (saved copy of https://support.google.com/chrome/a/answer/7613771?hl=en): upgrades are bought automatically at the end if billing information was added.

## What I could not do

- support.google.com returned a bot check (429) for every page. I did not try to get round it. Those pages were read as copies saved earlier the same day, not live.
- The shop page returned 403. Read from a saved copy.
- Source is the current main branch, not the version on a given laptop.
- No source says whether force-install works in the ChromiumOS VM; that is inference from its user-policy support.
- No source confirms a managed non-Education account being added to a child-owned Chromebook.

## Pages opened live

- https://www.chromium.org/chromium-os/developer-library/guides/containers/prebuilt-vm-guide/
- https://www.chromium.org/chromium-os/developer-library/guides/containers/cros-vm/
- https://www.chromium.org/chromium-os/developer-library/guides/enterprise/local-policy-testing/
- https://chromium.googlesource.com/chromium/src/+/HEAD/components/policy/tools/fake_dmserver/chromeos_instructions.md
- https://www.chromium.org/developers/how-tos/api-keys/
- https://www.chromium.org/chromium-os/developer-library/guides/device/developer-mode/
- https://chromeos.google/products/chromeos-flex/
- https://developer.chrome.com/docs/extensions/reference/api/enterprise/deviceAttributes
- https://developer.chrome.com/docs/extensions/reference/api/storage
- https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world
- Chromium and ChromiumOS source files named above, under https://chromium.googlesource.com/
