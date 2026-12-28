# T6.3. What it costs, and the Docs test

Patch: `one-T6_3.patch`. It changes `INSTALL.md` and adds `release/test/install-cost.test.ts`. No program code changes. The base had none of it.

## What was wrong

`INSTALL.md` never said what Leftajar costs. It also let a parent move a real child's homework to a free account that may not be able to hold a document.

## What changed

| Where | Change |
|---|---|
| New "What it costs", before "Before you start" | About 50p a year, and the four things that would cost real money |
| Step 3, new "Try Google Docs" | Upload, make, reopen, share and comment as the pretend child. Again a week later. No laptop needed |
| Before "For a real child" | No real child's documents move until both tries have worked |
| "Unproven" list | Docs on a free account |

**Enrolment** is £40 a laptop a year at Google's list price. It is a licence, not a wipe. We do not enrol, so it is not paid. The guide now says so.

## Where this differs from `tune/6.md` 4A

1. **The address paragraph is left out.** `one-RT15.patch` rewrites the same line, and better. **Without RT15, the guide still says wrongly that the first release fixes the address for good.**
2. **"0 bytes" alone is not a failure.** An empty Drive can say "0 bytes used" (GUESS). What people reported was "0 bytes of shared 0 bytes" [1]. So the test is whether an upload and a document work.
3. **A free way out if it fails.** The parent owns the document and shares it. Google says only files you own count towards your storage [2], but that page is about personal accounts. A user on the forum suggested the same way round in August 2022 (REPORTED [1]). That it works here is a GUESS, so the guide says to try it before paying.
4. **Enrolment is listed,** so a reader knows what it would cost. About £1.40, not "£1.50", to match `6.md` section 2.

## Evidence

All opened 22 December 2026. No date in a row means the page showed me none.

| Claim | Mark | Source |
|---|---|---|
| A free account has no storage of its own, and may use the pool of paid licences | DOCUMENTED | https://docs.cloud.google.com/identity/docs/editions |
| Workspace is £5.90 or £11.80 a person a month, before tax. With 20% VAT: £84.96 and £169.92 a year | DOCUMENTED, then a sum | https://workspace.google.com/intl/en_uk/pricing |
| £40 a laptop a year. The page does not mention VAT | DOCUMENTED | https://chromeos.google/intl/en_uk/products/device-management/ |
| [1] Free accounts that could not create or edit, and one that could, 2022 to 2024 | REPORTED by users | https://discuss.google.dev/t/in-a-google-cloud-identity-account-free-edition-unable-to-activate-storage-for-google-drive/91145 |
| [2] Only files you own count | DOCUMENTED, for personal accounts | https://support.google.com/drive/answer/6374270?hl=en |
| Electricity and the £113 certificate | `6.md`'s sums. Watts are a GUESS. Not checked again | `tune/6.md` sections 2 and 3 |
| **Apps > Google Workspace > Drive and Docs** turns Drive on for a unit, and can take up to 24 hours | DOCUMENTED, updated 17 December 2026 | https://knowledge.workspace.google.com/admin/users/access/turn-google-drive-and-docs-on-or-off-for-users?hl=en |

## Proof

Before, with the new test and the old guide:

```
× a parent reads what costs money before they start
× Google Docs is tried on the pretend child, and no real documents move until it works
AssertionError: paid Google licence: expected '' to contain 'paid Google licence'
AssertionError: expected '3. Make the pretend child ...' to contain 'drive.google.com'
Tests  2 failed (2)
```

After: `Tests  2 passed (2)`. Type check: all 11 parts `ok`.

All release tests with the final words (one worker):

```
Test Files  2 passed (2)
     Tests  46 passed (46)
```

Broken on purpose, in a copy:

```
guard at the real child removed: AssertionError: said again where a real child starts: expected -1 to be greater than 0
second try removed:              AssertionError: expected '3. Make the pretend child ...' to contain 'a week later'
```

The patch goes on to a fresh clone and gives the same files.

**The real proof is still to come:** a parent must do the Docs test (M6.3). These tests only show that the words are in the guide.

## Risks

- The prices will age. They are dated in the guide.
- If a family pays for a dearer plan than Standard, an extra licence may cost more than £170.
- The Docs test needs the pretend child to exist, so it cannot be done today.

## Clashes

Tried with the `INSTALL.md` part of each of the 23 other saved patches that change it, one at a time, in both orders. **One refusal: RT15 will not go on after this one.** Put RT15 first, as the tuning queue says. RT15, then this, then RT22 goes on cleanly. All of them together was not tried.

- T18.2 comes after this one. It was not built yet, so not tried.
- T6.2 and T6.4 cover moving the address. Neither touches these files.
- `leftajar-next/trial/INSTALL.md` needs the same words. Not tried there.
