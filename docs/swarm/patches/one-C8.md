# C8: "keep the last good release" is untrue after a restart

22 December 2026. Base: the base. Patch: `one-C8.patch`, applied inside `leftajar/` with `patch -p1`.
Everything here is PROVEN by running it, unless marked.

## What was wrong

`deploy/README.md` said both servers "keep the last good release" if a new one is damaged. They hold it in memory only. After a restart with a damaged copy in place they offer nothing, though the older package is still in the folder. The base still had the old sentence. TUNE-QUEUE.md has no row for this.

## What changed

- `deploy/README.md`: they keep offering it **until they restart**, then offer none. Laptops keep the version they have. If the log says one was refused, copy it again.
- `server/test/updates.test.ts`: one new test. Both servers offer 0.1.0, a damaged 0.1.1 arrives, both restart, a good copy arrives.
- `server/test/helpers.ts`: `setUp` may be given a release folder, so a test can restart over the same one.

No product code changed. Falling back to an older file is not worth building: it needs a second record of what is good, and copying the file again mends it.

## Proof

The product was already doing this, so the new test passes on the base's code. It pins today's answer. There was no failing test to write first.

What it found: before the restart, version 0.1.0 and 200 for both `update.xml` and the package. After it, no version and 404 for both, with one message from each server. After a good copy, 0.1.1 with no restart.

To show that it bites, `release.ts` was changed for a moment to fall back to 0.1.0:

```
× after a restart a damaged release leaves none to offer, though an older package is still there, until a good copy lands
AssertionError: expected [ '0.1.0', 200, 200 ] to deeply equal [ null, 404, 404 ]
Tests  1 failed | 6 skipped (7)
```

`release.ts` was then put back, and is the same as the base byte for byte. After:

```
npx vitest run server --maxWorkers=1     5 files passed, 41 tests passed
node scripts/typecheck.mjs server        tsconfig.json: ok   tsconfig.tools.json: ok
```

The patch goes on to a fresh clone and gives the same files. The other packages' tests were not run: nothing of theirs changed.

## Risks

- None to the running system. The sentence itself has no automatic check, only the behaviour it describes.
- "Laptops keep the version they have" was read, not run: a refused release is offered to nobody, and Chrome does not remove an extension because its update address gives 404 (GUESS, not tested on a laptop).
- A laptop joining for the first time in that state would have nothing to install (GUESS, same reason).
- If somebody later builds the fall-back, this test must change with it. That is its purpose.

## What it may clash with

- C3, S2 and C6 touch the same files. On dry runs over their clones as they stood, this patch goes on to each without a refusal. They may have changed since.
- C3 also edits the comment in `release.ts` that says "the last good one stays". This patch leaves that file alone. The comment is true while the server runs.
- `leftajar-next/trial` has the same sentence, and a dry run there goes on too. It was not changed.
