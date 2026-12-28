# C6: an edited household, key, address or tunnel file now takes effect

**Built, then checked and cut down.** Patch: `one-C6.patch`. Apply in `leftajar/` with `patch -p1`.

**Skip this patch if T24.2 goes in first.** T24.2 (`TUNE-QUEUE.md`) deletes `leftajar/deploy`. If this is already in, delete `server/test/deploy.test.ts` with the folder: without `deploy/` its 5 tests fail (PROVEN).

## What was wrong

`disableNameSuffixHash: true` in `deploy/kustomization.yaml` kept the same Secret and ConfigMap names after an edit, so no pod template changed and nothing restarted.

## The change

- `deploy/kustomization.yaml`: that setting is gone. Each made name ends in a hash of its contents.
- `deploy/README.md`: edit, apply again, where to look if `family` does not come back, and that old copies stay.
- New `server/test/deploy.test.ts`: 5 tests, one for each file. Skipped on a machine without `kubectl`.

## What the check corrected

- **A dangerous instruction.** The first README said to delete any secret starting `family` that is not in the new list. A secret called exactly `family` may be the one that holds the picture key. The README now says never to delete that one.
- **`INSTALL.md` is no longer touched.** The first version said to apply the household from `deploy/` and that the server restarts by itself. Neither is true of every set-up.
- **The notes said no row in `TUNE-QUEUE.md` covers this.** T24.2 does.
- **The test copied any filled-in `family.env`** and the other three into the temporary folder before writing over them. It now leaves them out.
- The test is 43 lines, not 75, and now also checks that the address reaches the Ingress and Certificate.

## Proof (rendered files only, nothing applied)

| Run | Result |
|---|---|
| New test, old file | 5 failed of 5: `expected [] to deeply equal [ 'family' ]` and the like |
| Patch on a fresh clone | Same files as mine. 5 passed. Server type check ok |
| Hash turned off for the `family` secret only | Just `household.json` and `family.env` fail, as they should |

All seven references to the four made names are rewritten, and `family-https` keeps its name (read in the rendered file). The rest of the server tests were not run again: no program code changed.

DOCUMENTED, not run: that a changed template starts new pods.

## Risks

- Old Secrets stay until deleted by hand.
- `family` stops before its new pod starts, so a broken `household.json` takes it down at once, not at the next restart. Laptops queue.
- Applying `deploy/` over a server set up some other way would still be a mistake, as before (`redteam/15.md`).

## Clashes

Tried on top of this patch: C5, C7, C8, C11, T18.2 and TU8 all still apply. So does the `deploy/README.md` part of the 0.2 patch RT4. RT8 (one and two) tells the parent to restart by hand as `deploy/README.md` says.

Both clones deleted.
