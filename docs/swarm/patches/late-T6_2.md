# T6.2: the release tool says how to move the address on purpose

**Already done. Do not apply this patch to `leftajar/`.** The joined 0.1 took the same change from `one-TU7.patch` on 23 December, after this base was copied. `late-T6_2.patch` is now that same change and test, for the old base (`factory/late/base`, `patch -p1`) only.

## What the check found
- PROVEN: `leftajar/release/src/records.ts` already holds the new message, word for word. Its `release.test.ts` has "the address can be moved, in both files, and the next release has a higher number".
- The first version of this patch had a weaker second test, which passed without the fix. Applied after `one-TU7`, it would have failed to apply or left two tests for one thing. It is replaced by the joined test.

## Change
- `release/src/records.ts`: one message. The guard is the same.
- `release/test/release.test.ts`: one test. A move in one file is refused, says how, and changes nothing. A move in both restages the same packages, and the next release is 0.1.1.

## Proof, on a fresh clone
| | Result |
|---|---|
| Patched, all of `release/` | 8 files, 108 tests pass |
| `npm run typecheck -- release` | ok |
| Old message put back | 1 of 76 fails: the new test |
| Guard refuses every address | 29 of 76 fail |
| Guard removed | 2 of 76 fail: the new test and "the server address moved" |
| Changed files against `leftajar/` | `records.ts` and `release.test.ts` are identical |

## Limits
- The message does not say that Google's policy and the server must change too. INSTALL.md does.
- T6.4 is still open: step 2 of the written "Change the address" steps changes only `settings.json`, so the tool refuses it after the first release. It now says what to do.
