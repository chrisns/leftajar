# NC8. After a clock jump, a claim's finish and words are lost

**Built.** Two files: `server/src/control/claims.ts` and `server/test/control/minutes.test.ts`. The base did not have it. PROVEN by the runs below.

## What was wrong

A laptop with a fast clock says a claim runs to 18:00 when it is 17:00. The server keeps it, cut to 17:10. The clock is put right and the claim is finished at 17:03. As 17:03 is before 17:10, the server took this for an old copy, skipped it and said all was well. The laptop then never sent it again. The parent saw a claim with no finish and no words.

## The change

- A finished copy now replaces an unfinished one, even if it ends sooner.
- In that case only, the start and time of pressing come from the finished copy too. The button stays as first pressed.
- An unfinished copy still never undoes a finish. A finished copy that ends sooner still never replaces a finish.

The queue's fix alone was not enough. If the clock was fast by a few minutes, the stored start (17:05) can be later than the true end (17:03). The claim would then be stored as ending before it began, which the contract forbids, and the new test fails with a server error.

## Proof

Before (new test, old code):

```
-     "finishedAt": "2026-12-08T17:03:00.000Z",
+     "finishedAt": null,
-     "from": "2026-12-08T16:57:00.000Z",
+     "from": "2026-12-08T17:05:00.000Z",
-     "words": "volcano poster",
+     "words": null,
      Tests  1 failed | 8 passed (9)
```

After:

```
server/test/control/minutes.test.ts   Tests  9 passed (9)
server/test (all)                     Test Files  13 passed (13)   Tests  99 passed (99)
typecheck                             every package ok
```

The new code broken on purpose, then put back:

| Broken | Result |
|---|---|
| Keep the stored start (the queue's fix alone) | `ApiError: Something went wrong`, 1 failed |
| Let an unfinished copy undo a finish | 2 failed |
| Let any copy that ends sooner win | 2 failed |

`extension/test/enforce/mended.test.ts`, which also sends claims to this server: 33 passed (33).

After these runs only the comment above `saveClaims` was reworded. That wording alone has not been re-run.

The patch was applied to a fresh clone of the base with `patch -p1`; both files matched this clone.

## Risks and what is left

- Still open: if the claim was already **finished** by the fast clock, the corrected finish is skipped as before. The words are kept if they were sent with that finish, but the end stays up to 10 minutes late. Two finishes cannot be told apart safely without a version number. Not worth adding for this.
- A claim still running after the clock is put right shows the old end until it is finished or grows past it. If it grows past it first, its finish and words are kept, but it keeps the fast clock's start and press time.
- No minutes change. Counted time is separate.

## May clash with

- **NC7** will not apply cleanly beside this one: merge by hand. It changes the next lines in `claims.ts` and adds tests at the same place in `minutes.test.ts`. In `claims.ts` keep both: NC7's `checked(kept)` in the `run` call, and this item's `kept` line and `from_at = excluded.from_at`.
- Any patch that adds a test next to "a claim grows" in `minutes.test.ts`: keep both tests.

Apply from the top of the tree: `patch -p1 < two-NC8.patch`.
