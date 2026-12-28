# RT11. A malicious web page: what 0.1 needed

22 December 2026. Source: `redteam/11.md`, its judged section. Patch: `one-RT11.patch`, from the frozen base. Apply in the package root with `patch -p1`. No item in FIX-QUEUE.md or the tuning queue covers any of this. The base had none of it.

## What was wrong, and what changed

| From `11.md` | Where | Now |
|---|---|---|
| Fix 1: an address over 2,000 characters, cut just after `/.` or `/..`, was refused by our own check when sending. **Every window in every such minute was lost,** with no alarm | `contract/src/address.ts` | The cut address is read once more, so it is always one we accept |
| Fix 2, the 0.1 half: any one bad address cost the whole minute | `extension/src/minute.ts` | That window alone becomes "Not pictured", a note is left that does not name the page, and the ordinary alarm works |
| Fix 9: Safe Browsing on, no way past the red page, harmful downloads stopped | `INSTALL.md` step 4 | Three rows |
| Location, camera and microphone are a parent's choice | `INSTALL.md` step 4 | Two lines, marked not needed for the trial |
| Words for the children and the parents (steps 3, 7 and 8) | `INSTALL.md`, new part after step 9 | Added |

## Left out, on purpose

- **Fix 10, one look at a time for a page that keeps changing its address.** The judge says measure first (test 13). `tune/2.md` also says to leave `showTab` alone. Nobody has run test 13, a load test. **It still needs an owner.** It is the only 0.1 item left from `11.md`.
- Fixes 3, 5, 6, 7 and the `link.ts` half of Fix 2 are for 0.2. Fixes 4 and 8 were dropped by the judge. The words about "Closed" and "Look at the page" are for 0.2.
- `LocalNetworkAccessBlockedForUrls`: `11.md` says test it first, as it may stop Leftajar itself.

## Proof

Run with one worker. Nothing was run in a browser.

**Before, new tests on the base code:**

```
× a very long address is cut to one that can be sent
    AssertionError: /.: expected false to be true
× sends every window when one of them has a very long address
    AssertionError: expected [ 'failed 1', 'failed 1', …(2) ] to deeply equal []
× loses one window and not the minute when an address cannot be used, and says so without naming it
    AssertionError: expected [] to deeply equal [ Array(3) ]
× Chrome's own guard against bad pages is on, and a child cannot turn it off or click past it
    SafeBrowsingProtectionLevel: expected [] to have a length of 1 but got +0
```

With Fix 1 in and the `minute.ts` change out, the third still failed, so it tests that change by itself.

**After:**

```
contract, extension and the new INSTALL.md test:  9 files, 97 tests passed
server:                                           5 files, 40 tests passed
typecheck contract, extension, release:           ok, all six
```

20,000 made-up long addresses, with dots, percent signs, slashes and emoji near the cut. The old code gave 691 that we would then refuse. The new code gave 0, and none over 2,000 characters.

The patch applies to a fresh clone and gives the same files.

**The three policy values** match Google's own files: DOCUMENTED, opened 22 December 2026, undated, read through a summarising tool. All under https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/ : `SafeBrowsing/SafeBrowsingProtectionLevel.yaml`, `SafeBrowsing/DisableSafeBrowsingProceedAnyway.yaml`, `Miscellaneous/DownloadRestrictions.yaml`. Their names in the console are a GUESS, and INSTALL.md says so.

## Risks

- For a cut just after `/..`, the parent sees the address of the folder above, not of the page. Very rare.
- No page is known that reaches the new check in `minute.ts`, so its test uses a stand-in address.
- The settings have not been tried on a Chromebook or in the test machine. `11.md` tests 1 and 12 are still to do: five minutes at a long address, and homework downloads with the settings on.

## Clashes

- **Code: none** with the patchesthere at the time (C1, C2, C4 to C8, M2, RT5, RT8, RT10 and the S ones). Each was tried alone, with this one after it.
- **INSTALL.md: one or two pieces are refused** after RT1, RT2, RT3, RT4, RT6 or RT7. Most add rows to the same table in step 4. Keep both sets of rows. The part for parents may overlap with words in those patches: say each thing once.
- **0.2:** Fix 1 and the `minute.ts` check must go into `leftajar-next/trial` too.
