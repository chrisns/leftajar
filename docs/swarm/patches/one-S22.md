# S22. The release channel with no folder is dead and logs a false alarm

**Status:** built. The base did not have it. No row in the tuning queue closes the same item, so the cure is the one in FIX-QUEUE.md.

## Before this is used

**Check a household file first.** If any child has `"updates": null`, the family server will now refuse to start and say "Household: updates must be a folder such as child-1". No household file in the repository has null.

## What was wrong

`release/` writes only to named folders (trial, child-1, child-2). Both servers also knew a channel with no folder, which nothing could fill:

- A stranger asking for `/update/update.xml` made the public server log "Releases for every laptop: there is no release.json, so laptops are offered no version". False: the named folders were fine.
- A child with `updates: null` was accepted, and their laptops would never be told of a new version.

## The change

- `server/src/updates.ts`, `release.ts`, `household.ts`, `family.ts`: the null channel is gone. An address with no folder is 404 and logs nothing. `updates` must be a folder.
- `contract/src/version.ts`: `updatePaths.manifest` removed. Nothing used it, and nothing sent between laptop and server changes.
- `deploy/cloudflared-config.yaml`: the tunnel now insists on a folder, so a stray request should stop there.
- `server/README.md`: the address is `/update/<folder>/update.xml`.
- Tests that used the null channel now use `trial`. `setUp()` also gives `trial`, and `putRelease` makes its folder.

**One extra, found on the way.** Two first requests at once for the same folder each began their own watch, so one fault was logged twice. The null channel had hidden this from the tests. One line in `updates.ts` cures it, with its own test.

## Proof

PROVEN by running. Before, on the base code:

    x a release belongs to a folder: with none named there is nothing to fetch, nothing in the log and no such child
    expected [ 404, ...(1) ] to deeply equal [ 404, [] ]
    +     "Releases for every laptop: there is no release.json, so laptops are offered no version",
    x the tunnel lets through a folder of releases and nothing else
    expected '/update/update.xml' not to match /^\/update\/([a-z0-9-]{1,20}\/)?.../
    Tests  2 failed | 6 passed (8)

With everything changed except `household.ts`, null was still accepted:

    AssertionError: null: expected [Function] to throw an error
    Tests  1 failed | 7 passed (8)

The extra, before its one line:

    x two requests at once for a folder not asked for before make one line in the log
    expected [ ...(2) ] to deeply equal [ Array(1) ]
    Tests  1 failed | 8 passed (9)

After, all of `server/test`, `contract/test` and `release/test`:

    Test Files  8 passed (8)
    Tests  108 passed (108)

The type check says ok for all six packages. `parent/test/with-server.ts` (real server, real browser) says "All passed"; it ran before the one-line extra, which it does not use. The patch applies to a fresh clone with `patch -p1`, and the result is the same as the tested copy.

**Not run:** `proof/scripts/prove.ts` (ten minutes, type check only; it already uses `trial`). The tunnel rule was tested as a JavaScript pattern, not in cloudflared.

## Risks

- A household file with null, above.
- A laptop whose policy names `/update/update.xml` would get no updates. It got none before either, because no release goes there. INSTALL.md uses named folders only.
- A POST to an address with no folder is now 404, not 405.

## Clashes with other saved patches

Checked against the patches saved at the time. **Four apply cleanly on top of this one but then fail their tests,** because they use the channel with no folder. All four were tried together on top of this patch: 4 failed. With the changes below: 13 passed (13) in `updates.test.ts` and `http.test.ts`.

| Patch | Change needed in the test it adds |
| --- | --- |
| S13, S14 | `trial` in place of `releaseDir`; `'/update/trial/` in place of `'/update/` |
| S14, also | "Releases for trial" in place of "Releases for every laptop" |
| C8 | `putRelease(first.trial, ...)`; `'/update/trial/`. Leave `releaseDir: first.releaseDir` as it is |
| RT8 | `/update/trial/update.xml` in `http.test.ts` |

**Two do not apply on top of this one,** each with one hunk refused in `updates.test.ts`:

- **S19:** put its lines in by hand, with `trial` in place of `releaseDir`.
- **C3:** only its first hunk clashes: the import lines, and the pretend disk just below them. Keep both sets. Its `release.ts` change applies.

S2, S6, S7, S12 and RT9 touch the same files and apply cleanly on top, each by itself. Their tests were not run with this patch.
