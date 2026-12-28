# S19. The update.xml test ignored minimum Chrome, hash and size

22 December 2026. **Status: built, test only.** Base: the frozen 0.1 tree. Patch: `one-S19.patch`, put in with `patch -p1`. The base did not have it, and no row in the tuning queue covers it. Everything below is PROVEN by running unless marked.

## What was wrong

`server/src/updates.ts` puts `prodversionmin`, `hash_sha256` and `size` in update.xml. No server test looked at any of them. The product code is right today and is not changed.

Why it matters: Chrome applies an update only if it is at or above `prodversionmin` (DOCUMENTED: [Chrome, host on Linux](https://developer.chrome.com/docs/extensions/how-to/distribute/host-on-linux), read 22 December 2026, no date on the page). Too high a number would stop every laptop updating. That page does not mention the hash or size, so what Chrome does with a wrong one is a GUESS. No Chrome was used here.

## What changed

Three checks in the first test of `server/test/updates.test.ts`. The hash is worked out in the test from the package bytes, and the size is their length.

One difference from the queue: it says expect 120, which is the test helper's usual value. The test releases with 131.0.6778 instead, because a server with 120 typed in would pass otherwise.

## Proof

`updates.ts` was broken seven ways, one at a time, then put back (the same as the base).

| Break | Old test | New test |
|---|---|---|
| Minimum is always 999 | 6 passed | 1 failed: `to contain ' prodversionmin=\'131.0.6778\' '` |
| Minimum is always 120 | 6 passed | 1 failed: the same message |
| No minimum | 6 passed | 1 failed: the same message |
| Wrong hash | 6 passed | 1 failed: `to contain ' hash_sha256=\'c11168ef3df6...` |
| No hash | 6 passed | 1 failed: `to contain ' hash_sha256=\'3e6bfefd3ce7...` |
| Size one too big | 6 passed | 1 failed: `to contain ' size=\'58\' '` |
| No size | 6 passed | 1 failed: the same message |

The import line was moved after this table was made. The 999 break was run again on the final file and still fails the test.

Code as it is, final file:

    all of server/         Test Files  5 passed (5), Tests  40 passed (40)
    server/tsconfig.json: ok
    server/tsconfig.tools.json: ok

The patch goes on to a fresh clone and gives the same file.

## Risks

- None to the product: test only.
- It checks that the server passes on what `release.json` says. It does not check that `release.json` says the right minimum: the release package takes that from the extension's manifest (READ).

## What it may clash with

- **`one-S14.patch`: put S14 in first.** Both touch the imports. C8, then S14, then S19 goes on cleanly and all 8 tests in the file pass. With S19 first, S14's import line is refused and `renameSync` must be added by hand.
- `one-C3`, `one-S2` and `one-S13` each go on before this one with no trouble (patch only, tests not run together).
