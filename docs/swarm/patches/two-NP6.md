# NP6: a half-done pair of site saves lost the limits waiting for tomorrow

Patch: two-NP6.patch, against factory/two/base. The base did not have it. Checked and trimmed by a second agent on 23 December; both clones deleted.

## What was wrong
While limits wait for tomorrow, a site added from today was two saveRules calls (parent/src/saving.ts): today's rules, then tomorrow's again. The newest version wins, so if the second failed, today's copy was newest and tomorrow's limits never started. Nobody was told.

## The change
- contract: saveRules takes an optional `tomorrow` set, only with `from: 'today'`. The body limit for it goes from 2 MB to 4 MB (two lists).
- server/src/control/rules.ts: both are written in one transaction, or neither. A retry after a lost reply returns the same result. A page left open past 04:00 gets 'conflict', so it cannot bring yesterday's limits back.
- parent/src/saving.ts: one call.
- Tests and the pretend household follow.

## What the check changed (tests only; the source stood up)
- The disk-fault test no longer needs a new vitest import. That was the only clash with NC5, which now applies.
- The pretend server keeps its old lines and adds one for `tomorrow`.
- New: each of the two saves is noted against the rules it replaces. New: a repeat with a different `tomorrow` is a conflict (nothing tested that half before).

## Before (new tests, base source)
```
rules.test.ts + judge.test.ts: Tests 5 failed | 18 passed (23)
mended-browser W: FAIL "Sam's limits for tomorrow are gone"
control-browser "put a site": FAIL "one save for each child, never two" 3 !== 2
```

## After
Fresh clone of the base plus this patch:
```
rules.test.ts + judge.test.ts: Tests 23 passed (23)
npm run typecheck (all packages): all ok
mended-browser W: ok
control-browser "put a site": ok
```
Before the last one-line test addition, on the same source: server, contract/test and parent/test 196 passed (22 files); every control-browser job ok; mended-browser W, J and L ok. The other mended-browser checks and the whole extension suite were not run.

## Broken on purpose
Each of these made a test fail: no transaction; no check that something still waits; a repeat judged by today's half only, or by tomorrow's only; `tomorrow` not checked for help sites; `tomorrow` allowed with from tomorrow; noted against the wrong rules; the 2 MB limit; the page not sending `tomorrow`.

## Risks
- A new field on a call: freeze the contract with it. An older server would ignore `tomorrow` and save only today's (the old loss). The page and server ship together, so only a rollback with a page left open.
- Saving for every child is still one call per child. A failure part way leaves one child changed and another not; neither loses tomorrow's limits.

## Clashes (dry run of every two-*.patch on top of this one)
- None. NP19 clashed until it was reworked on 23 December; it applies now.
- NC1 and NC5 were run joined with this (before the last one-line test addition): server/test/control and the extension's home.test.ts, 78 passed.
- Every other patch applies on this as it does on the base.
