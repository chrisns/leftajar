# NE26: "nor another extension as us" never sent as another extension

Tests only. The product code is not changed. Patch: `two-NE26.patch` (`extension/test/enforce/fake-chrome.ts`, `extension/test/enforce/shutting.test.ts`).

Checked by a second agent, 23 December 2026. The fix stands. Changed in the check: one word of a comment in the test ("name" is now "id"), and these notes.

## What was wrong
The fake's `send()` always said the sender was our own extension, so the second half of the test title was never tried. The id check in `extension/src/enforce/worker.ts` could be deleted and the test still passed.

## The fix
`send()` takes an optional sender id (default: ours, so the existing callers are unchanged). The test adds two messages from `another` that are right in every other way (our own page asking to view; a web page tab saying "here"), and one control: the same "here" from us is heard.

## How much it matters
Little. Chrome gives messages from other extensions to `onMessageExternal`, not `onMessage` (DOCUMENTED: https://developer.chrome.com/docs/extensions/develop/concepts/messaging, read 23 December 2026, no date seen on the page), and our code never listens there (PROVEN: searched `extension`). So the id check is a second lock. This test keeps the lock in place; it does not show what real Chrome does. The first message, with our own page's address and another id, should not happen in real Chrome (GUESS). It is there so that only the id check can stop it.

## Before and after (real output, fresh clone of the base, 23 December 2026, PROVEN)
Code broken on purpose: `sender.id !== chrome.runtime.id ||` taken out of `enforce/worker.ts`.

Old test, broken code:

    Tests  1 passed | 13 skipped (14)

New test, broken code (fails at the first new line):

    × a web page cannot speak as our own page, nor another extension as us
    AssertionError: expected { Object (ok, value) } to be 'ignored'
    Tests  1 failed | 13 passed (14)

First new line removed, so the second is shown to bite on its own:

    AssertionError: expected { ok: true, value: { …(6) } } to be 'ignored'
    Tests  1 failed | 13 skipped (14)

Code whole, all of `test/enforce`:

    Test Files  6 passed (6)
         Tests  78 passed (78)

`npm run typecheck`: every settings file ok. two-NE3 and then this patch, `shutting.test.ts` only: 24 passed. Tests outside `test/enforce` were not run: nothing outside it imports this fake.

## Not covered
`extension/src/worker.ts` has the same id check on its `join` listener. It is outside this item, and no test was looked for or written.

## Clashes
**Apply two-NE3 before this patch.** The other way round, two-NE3 does not apply: it adds tests straight after the last line this patch adds to.

Two other layouts were tried to remove that need, and dropped:
- The new lines higher up in the same test: two-NE3 still does not apply second.
- A separate test above this one: that is free of two-NE3, but clashes with two-NE25 in both orders.

`git apply` was tried in both orders with every other `two-*` patch that touches these two test files. NE7, NE8, NE10, NE11, NE14, NE16, NE22, NE25, NR4, NR10, RT2, RT13, RT20, T13_2, T16_1, T16_2, T17_3 and TU3 pass both ways. two-NE12 and two-RT23 did not apply to the base by themselves at the last check, so those pairs are unknown. Other patches are still changing, so check again at the join. Apart from two-NE3, these are apply checks, not test runs.
