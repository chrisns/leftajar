# TU7. TEST-PLAN.md rows U58, U59, U60

23 December 2026. Patch: `two-TU7.patch`. **It goes on top of `two-RT11.patch`, not the bare base.** From the package root:

```
patch -p1 < two-RT11.patch
patch -p1 < two-TU7.patch
```

Checked again on 23 December against a later RT11, which had changed since the first version. See "Second look".

RT11 already holds the cure for the cover (U58), made-up events (U59) and the named tab (U60), so it is used once and not copied. The bare base has none of those three.

## What was wrong

| Row | Found | Done |
|---|---|---|
| U58 | RT11 mends it, but only a browser script proved it, which the test run does not include | `test/enforce/cover-strikes.test.ts` |
| U59, events | The same | `test/enforce/made-up-events.test.ts` |
| U59, address changes | **Real fault, still there after RT11.** The sign looked once for every change, running our script in every frame each time. `redteam/11.md` fix 10 | Mended in `src/worker.ts`: one look at a time for each tab, then one more 500 ms later if it changed. `test/sign-flood.test.ts` |
| U60 | Covered for a tab behind and for a bank. Not for a sign-in address, or for sound in front with homework beside it | Two cases added to `test/enforce/resisting.test.ts` |

## Second look: three gaps closed

The mend in `src/worker.ts` is unchanged. The tests had gaps:

- **U58 stopped short.** The count was tested, and so was the worker moving the tab, but nothing in the test run joined them. With RT11's `insist` unplugged from the cover, every test here still passed. `made-up-events.test.ts` now checks that a lost cover asks the worker to move the tab, once.
- **The half-second pause was not tested.** Without it, a page that never stops changing would be looked at without a rest. `sign-flood.test.ts` now fails if the pause goes.
- **No browser had run the mended worker.** One now has.

## Where the row and the code differ

- **U60:** the row says "Only Another tab" for `/login/` and a bank. A page that is never pictured uses no time here, so nothing at all is said (as `two-RT11.md` notes). The tests hold that: not named, and nothing said.
- **U59:** the judge in `11.md` said to measure (test 13) before fix 10. Nobody has. I mended it because the row asks for two looks and the change is small. To leave it out, drop the `src/worker.ts` hunk and `sign-flood.test.ts`.
- The limits' own `lookSoon` already runs one at a time, so it is not changed and has no new test.

## Proof

Node only, with hand-written stand-ins for Chrome and the page. `browser.ts` was then run once in Playwright's Chromium 151, not a Chromebook. It does not flood a page with address changes, so that part is proved in Node only.

Before (base plus RT11, new tests):

```
× looks twice, not fifty times, at 50 changes of address at once, and the sign is right for the last page
  AssertionError: expected "setIcon" to be called 2 times, but got 50 times
      Tests  1 failed | 4 passed (5)      (the three new files)
```

The other tests pass there, so each was checked by breaking the code, one break at a time. Every break failed:

| Break | Test that failed |
|---|---|
| 11 or 13 strikes instead of 12 | cover: twelfth and not eleventh |
| No reset on a whole cover, or on lifting | cover: starts the count again |
| Counts in a hidden window | cover: never counted |
| `visibilitychange`, `pageshow` or `blur` trusts a made-up event | made-up events |
| More than one "here" waiting | made-up events |
| The lost cover not joined to `insist` | made-up events |
| No coalescing (50 looks), no second look, no pause, or the tab never let go | sign flood |
| Homework beside sounding fun told of "Another tab" (RT11's own tests miss this one) | resisting: fun in front |
| Sign-in page and bank made to use fun (from the first version, not run again) | resisting: never named |

After:

```
extension/test:  Test Files 16 passed (16), Tests 159 passed (159)
typecheck:       all packages ok
browser.ts:      All passed (20 checks)
```

RT11 plus this patch applies to a fresh clone and gives the same files.

## Risks

- A tab that keeps changing its address may show the previous page's sign for up to half a second. While it keeps changing, it is looked at about twice a second.
- The stand-ins for the curtain and the page know only what the code touches today. A change to how `curtain.ts` builds its cover may need the stand-in changed too.
- If a never-pictured page is ever made to use fun time, note that `anotherTab()` names any address it is given. The "never named" test would fail, as it should.

## Clashes

Needs `two-RT11.patch`. Tried on RT11 plus each of the 16 other `two-*` patches that change the same files (NE3, NE7, NE11, RT3, RT4, RT7, RT16, RT19, RT20, RT21, T13_2, T16_1, T17_2, T17_3, T20_2, TS3): every hunk of this one fits. NE3, T13_2, T16_1, T17_2 and T17_3 clash with RT11 itself, as its notes say. Only the fit was tried, not their tests together.

Clones deleted.
