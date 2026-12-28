# S13. The half-copied release test never finished the copy

22 December 2026. **Built.** Tests only. Patch: `one-S13.patch` (`patch -p1` from the root of the base). The base did not have it, and no row in the tuning queue closes it.

## What was wrong

The server skips a `release.json` it has already loaded. If it also skipped one it had *refused*, a release looked at half way through its copy would never be offered: `release.json` does not change again when the package lands. The old test checked that the bad release was refused, but never finished the copy, so it could not see this. The product code is right today and is not changed.

## The change

One new test in `server/test/updates.test.ts`, after the damaged release test:

1. 0.1.0 is loaded by both servers.
2. 0.2.0 arrives without its `.crx`. Both servers look, refuse it and keep 0.1.0.
3. Only the missing `.crx` is written.
4. The heartbeat and `update.xml` both say 0.2.0, the package comes back byte for byte, and nothing more is logged.

## Proof

PROVEN. The code was broken as described: in `server/src/release.ts`, `seen = mark` was moved to before the `try`. The six old tests still passed, which is the gap. The new one failed:

```
× a release refused half way through its copy is offered once the package lands, with release.json not touched again
AssertionError: expected '0.1.0' to be '0.2.0'
  105|   expect(await newest()).toBe('0.2.0');
Tests  1 failed | 6 passed (7)
```

The run stops at the heartbeat, so the `update.xml` line was not seen to fail by itself. Both servers share the broken function.

With the code put back (`cmp` says it is the same as the base), every server test, then the type check of all packages:

```
Test Files  5 passed (5)
     Tests  41 passed (41)
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
```

The patch applies to a fresh clone of the base and gives the same files as the working clone.

## Risks

None to the product. The test leaves the package out completely. A package cut short is refused at a different line (its sha256), but goes through the same `catch`, so it is not tested twice.

## May clash with

- **C8, S14** add tests at the same place in `updates.test.ts`. **S2** changes an earlier test there. This patch applied by `patch -p1` after each one alone. With C8 or S2 the file's tests then passed (8 and 7). With S14 only the applying was checked. All of them together was not tried. If one is refused, keep every test.
- **C3** changes the code under test (`server/src/release.ts`): it limits how long a look may take. This patch went on after it and the file's 8 tests passed.
- These were stacked with `patch -p1`, one at a time. `git apply` is stricter about nearby lines and was not tried on the pairs.
- C8 does not close this item: its "good copy lands" step writes `release.json` again.
