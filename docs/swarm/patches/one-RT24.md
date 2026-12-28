# one-RT24: two parents acting at the same moment

22 December 2026. From `redteam/24.md`, the judged version. PROVEN means run here with a made-up family. **Nothing was tried on a real laptop, in the VM or with two real phones.**

**0.1 has one small fault here: two parents each make a join code for the same child.** Only Fix 6 of 24.md is for 0.1, and it is words only. Neither queue has it, and the base did not have it.

## What was wrong, and what changed

A child has one live code. The second one ends the first, and nobody was told. The parent with the dead code was told to make another, which killed the good one, so the two could go round in a circle. Nothing was ever joined wrongly.

| Where | Before | Now |
|---|---|---|
| Parent page, under the code | "It works once, until 16:52." | Adds "Making another code for Juniper, on any phone, ends this one." |
| Laptop, when a code fails | "That code did not work. Make a new one on the parent page." | "That code did not work. If somebody has made a newer one, use that. If not, make a new one on the parent page." |
| INSTALL.md, step 7 | Nothing | "One parent makes the codes. Join one laptop at a time. A child has one code that works. A newer one, made on either parent's phone, ends it." |

The server is not changed. It had no test for this, so I added one: the older code is refused, the newer one still works after that, and another child's code is not touched.

## Left out, and why

| Item in 24.md | Where it is |
|---|---|
| "Give each parent their own name and passphrase" in INSTALL.md | Already in `one-RT8.patch`. If RT8 is dropped, this line needs a home |
| "One person at a time" in Google Admin | INSTALL.md is already written for the one parent who runs it. 24.md did not check what Google does |
| Fixes 1 to 3 | 0.2, in T15.1 |
| Fix 4 | 0.2, NP6 |
| Fix 5 | T9.3, with the child's button |
| Fix 7, the cover's words, "minutes kept" | 0.2. **I found no row in either queue that names `redteam/24.md` for these,** though `TEST-PLAN.md` U67 tests Fix 7. Somebody should check before 0.2 |
| Fix 9 | 0.3. The same: no row names it |
| Fix 8, several live codes | Dropped by 24.md itself |

## Proof

**Before,** new tests on the old words:

~~~
× refuses to join badly, twice, or for a web page
    Expected: "That code did not work. If somebody has made a newer one, use that. If not, make a new one on the parent page."
    Received: "That code did not work. Make a new one on the parent page."

FAIL  join a laptop
      waiting for getByText('Making another code for Juniper, on any phone, ends this one.') to be visible
1 FAILED
~~~

**The new server test passed on the old code,** as it should. In a throwaway copy I made the server keep the older code (`INSERT OR IGNORE`):

~~~
FAIL  two parents making codes at once: ...
AssertionError: promise resolved "{ …(7) }" instead of rejecting        (the older code joined a laptop)
Tests  2 failed | 10 passed (12)
~~~

The second failure is an older test, on codes that are too old. That fault breaks it too.

**After:**

~~~
vitest run extension parent server             11 files, 132 tests passed
vitest run access.test.ts worker.test.ts       41 passed (again, after renaming the new test)
node parent/test/browser.ts                    All passed (30 jobs, contrast and cut-off words included)
npm run typecheck                              all 11 projects ok, exit 0
~~~

I looked at the picture of the code box on a phone: it fits, with one more line of words.

The patch goes on a fresh clone with `patch -p1` and gives the same files. Not run: `parent/test/with-server.ts`, `extension/scripts/browser.ts`, and the tests in `contract/`, `release/` and `proof/`.

## Risks

- **None to data.** Only words change.
- The laptop says the same for a mistyped code as for a dead one. It cannot tell them apart, and the advice is right for both.
- With two or more children, each child's code still works, so one child's code can still go into another's laptop. `redteam/4.md` has that.

## What it may clash with

I put this on after each saved patch that touches the same files, one at a time. The results were not tested together.

| Patch | Clash | Do |
|---|---|---|
| `one-RT8` | One piece of INSTALL.md, the start of step 7 | Keep both: RT8's sentence about the home Wi-Fi, then this paragraph, then RT8's item 1 |
| The others there at the time | None | |

`leftajar-next/trial` needs the same three changes. I did not check its files.
