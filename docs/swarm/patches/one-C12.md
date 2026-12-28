# C12. The wire sample asked for at every release

**Built.** Patch: `one-C12.patch`, four files, no product code. Apply in `leftajar/` with `patch -p1`.

## What was wrong

- `release/src/cli.ts` asked for a new sample after every release, needed or not, and only after signing. It guarded nothing.
- No test noticed when a laptop call changed and the sample did not. **It had already happened.** The server sends `childId`, `serverTime` and `timeZone` when a laptop joins, and `timeZone` with each heartbeat. None was in `0.1.0.json`.

## The change

- **A test, `contract/test/wire.test.ts`.** Each sample now holds `shape`, a fingerprint of the laptop calls it was made for. The test works it out from today's calls and compares it with the newest sample. If they differ, it says what to do and gives the new value.
- **The reminder is gone** from the release command. A release runs the tests before it signs, so a changed call without a sample now stops it there.
- **`0.1.0.json`** has its fingerprint and the four missing fields. That is allowed: 0.1.0 has not been released (there is no `release/history.json`).
- `README.md` says a release needs no new file unless a call changed. A test named "in every version" only ever looked at the newest, so its name now says so.

**T22.1 closes the same item with words only** ("Only if contract/src has changed..."). This is the better cure, because nobody has to remember. **From T22.1, leave out two hunks:** the `contract/test/wire/` line in `README.md`, and in `release/src/cli.ts` the changed reminder. Keep its line about `npm run prove`: it goes after `say(...)`, so the `release` case needs its braces back.

## Proof

**Before** (new test, old sample):

```
× the newest sample was made for the calls as they are now
AssertionError: What a laptop sends or reads has changed since wire/0.1.0.json. If that version has been
released, copy the file to one for the next version. If not, change it. Bring its samples up to date, then
set its "shape" to "b3c24ffc3c059fa5": expected undefined to be 'b3c24ffc3c059fa5'
Tests  1 failed | 3 passed (4)
```

**After:** `Tests  4 passed (4)`. Contract and release together: 3 files, 66 passed. Type check of both: ok.

**Then the contract was changed ten ways, one at a time, and put back:**

| Change | The new test |
|---|---|
| New optional field in the heartbeat | Fails, as it should |
| New optional field in its reply | Fails, as it should |
| Whole-minute size limit made smaller | Fails, as it should |
| Small-picture limit made smaller | Fails, as it should |
| New gap reason | Fails, as it should |
| Unknown fields refused | Fails, as it should (an older test does too) |
| A rule added as code (`refine`) | Fails, as it should |
| Same fields, other order | Passes, as it should |
| A parent-only call changed | Passes, as it should |
| **What an existing `refine` says is changed** | **Passes. A known miss** |

The patch applies to a fresh clone and gives the same files as mine. No real release was run: it needs the signing key and ten minutes of browser. That `release()` runs the tests before signing is from reading `release.ts` and `workspace.ts`. The release command still starts and prints its usage.

## Risks

- **The known miss.** There are a handful of such rules: a gap must end after it starts, version numbers, a minute's pictures. Loosening or tightening one goes unseen by this test.
- **It can be cheated.** Pasting the new value without mending the samples passes. It is a prompt at the right moment, not a proof.
- **A Zod upgrade may change the value** with no change of ours. Then only the value needs changing.
- The test cannot tell whether a version has been released. The message leaves that to the reader.

## Clashes

Checked with `git apply --check` on top of this patch, against the ones saved at the time of checking that touch the same files.

- **T22.1** (`tune/22.md`, not applied yet) rewords two lines this patch removes, so whichever goes second is refused in `README.md` and `release/src/cli.ts`. Either way round, the result by hand is: this patch's README line, and `case 'release': say(release(...)); console.log(<T22.1's line about npm run prove>); return;` with no reminder. Not tried together.
- **C9** will not apply: same import lines and comment in `wire.test.ts`. By hand: keep both sets of imports, with `import * as z` (not `import type`), C9's `.filter` for `.json`, and both tests. Its `0.1.0.schemas.ts` already reads the four fields I added to the sample. Its comment says to add two files for each new version: make that "for a version that changes a call". Not tried together.
- **RT12** will not apply: `release/src/cli.ts`. By hand: `case 'release': return say(await release(home, workspace, person(), given[0] ?? 'patch'));`, and drop `existsSync` and `contract`.
- **C6, C8, C10, M1, RT9, S6, S22** still apply.
- **RT9, RT11, RT20, S2** edit `contract/src`, but by reading, none changes a laptop call's shape, so the value stays.
- **0.2 and 0.3** have their own samples and more laptop calls. Their calls can all be fingerprinted (I ran the same conversion over the 13 in `leftajar-next/trial`: none refused). After the merge the test should fail once and print the value for the newest sample. Older samples need no `shape`.
