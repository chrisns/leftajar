# S14. Withdrawing a release was never tested

22 December 2026. **Status: built, test only.** Base: the frozen 0.1 tree. Patch: `one-S14.patch`, put in with `patch -p1`. The base did not have it, and no row in the tuning queue covers it. Everything below is PROVEN by running unless marked.

## What was wrong

`server/src/release.ts` says that taking `release.json` away withdraws the release. No test did that. The code could have gone on offering a withdrawn version and every test would still have passed. The product code is right today and has not been changed.

## What changed

One new test in `server/test/updates.test.ts`. It loads 0.1.0 then 0.2.0, moves only `release.json` away, and checks:

1. The heartbeat and the parent page's overview give no version. `update.xml` and both packages give 404, though the packages are still in the folder.
2. Each server reports it once, not on every request.
3. A damaged `release.json` afterwards does not bring the withdrawn version back.
4. The very same file moved back is offered again, with no restart.

## Proof

The code was broken four ways, one at a time, then put back (`release.ts` compared with the base: the same). Each break fails the new test.

| Break | Result |
|---|---|
| `release.ts`: a missing file keeps the last good release | `expected [ '0.2.0', '0.2.0' ] to deeply equal [ null, null ]`. 1 failed, 6 passed: the older tests miss it, which is the fault |
| `release.ts`: the withdrawn release is kept in memory | The same message, at the damaged file step. 1 failed, 6 passed |
| `release.ts`: the mark of the last file is not cleared | `expected [ null, null ] to deeply equal [ '0.2.0', '0.2.0' ]`, at the put-back step. 1 failed, 6 passed |
| `updates.ts`: the public server falls back to the last release it had | `expected [ 200, 200, 200 ] to deeply equal [ 404, 404, 404 ]`. Two older tests also fail |

Code as it is:

    updates.test.ts        Tests  7 passed (7)
    all of server/         Test Files  5 passed (5), Tests  41 passed (41)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The patch goes on to a fresh clone and gives the same file.

## Risks

- None to the product: test only. It adds about half a second.
- Withdrawing only stops the two servers offering the version (READ). That a laptop which already has it keeps it, and needs a higher version number to be cured, is a GUESS here: it was not tested on Chrome.
- How to withdraw is not in `INSTALL.md` or `deploy/README.md` (READ). The step there copies `release/staged` in, which never removes a file, so somebody must delete `release.json` from the right folder by hand. One line in `deploy/README.md` would do. Not added: it is outside this item.

## What it may clash with

- `one-C8.patch` adds a test at the same place. With C8 in first, this one still goes on: 8 tests passed in the file. The other order was not tried.
- Any item that changes the `node:fs` import line at the top of the test file.
- `server/test/helpers.ts`: the test uses `setUp` and `putRelease`. C8 edits `setUp`.
- `leftajar-next/trial` was not checked for the same gap.
