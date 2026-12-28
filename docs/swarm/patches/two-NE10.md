# NE10: rules one version refused are tried again by the next version

The base did not have it. **Built and tested in the stand-in Chrome. Not run on a Chromebook.**

## What was wrong

When a laptop cannot read or accept a set of rules, it remembers their number (`refusedVersion`), so it does not fetch them every minute. That memory is saved and outlives an update. A version that could read them never asked, and the old rules stayed until a parent saved again.

## What changed

- **`enforce/state.ts`:** one more saved value, `refusedBy`: which version of the extension refused them.
- **`enforce/link.ts`:** the refusal counts only while the extension is still that version. After an update the rules are fetched once. If they are refused again, that is remembered for the new version.
- **Stand-in Chrome:** it now knows its own version number.

A laptop with a refusal saved by today's code has no `refusedBy`, so it tries once more after it takes this change. That is what we want.

## Proof

New test in `extension/test/enforce/home.test.ts`: refuse version 7; restart as the same version (no new fetch); restart as a newer version that still cannot read them (one fetch, old rules kept); restart as one that can (fetched, used, and home is told there is no refusal now).

Before (test only, old code):

    x rules this version could not read are fetched once more by the next version, and not again until there is another
      AssertionError: expected [ 1, 1 ] to deeply equal [ 2, 1 ]
    Tests  1 failed | 8 passed (9)

It fails at the first newer version: still one fetch.

After, all of `extension/test`:

    Test Files  11 passed (11)
    Tests  146 passed (146)
    extension/tsconfig.json ok
    extension/tsconfig.tools.json ok

The type check was `tsc --noEmit` on both of the package's settings files. The browser scripts were not run.

## Risks

- One extra small fetch after each update, only while rules stand refused.
- Until the first good fetch after the update, the parent's page still says the laptop refused the rules. It clears at the check-in after.

## May clash with

- NC1 adds a test at the same place in `home.test.ts`. NE7 and NE8 also change `fake-chrome.ts`, and NE6 changes `state.ts`. This patch applied cleanly after each of those four, one at a time. All together was not tried, and tests were not run on the combinations.
- RT3 also changes `state.ts`, in another part. Not tried.

The patch was applied to a fresh clone of the base and gave the same files as `factory/two/NE10`.
