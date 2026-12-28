# two-TU8: TEST-PLAN.md U61, U62, U63 as permanent tests

23 December 2026. Base: `factory/two/base`. PROVEN means run here. A second agent checked this the same day, mended the patch and saved it again.

**Join `two-RT23`, `two-RT9` and `two-RT10` first, then this.** One test here fails without RT23, and should: it shows the fault RT23 mends. This patch holds only the tests those three lack. It changes no product code.

| Row | Where it is now |
|---|---|
| U61, paused floating video | A real fault, mended in `two-RT23`. **This patch** adds `extension/test/enforce/paused-box.test.ts`, the only unit test that runs the extension's real `lookInside`, where the fault was |
| U62, give back twelve false hours | The button, and never under "Not pictured": `two-RT10` (`silent-gap.test.ts`). The real server giving back 720 minutes: **this patch** (`minutes.test.ts`) |
| U63, cut off a laptop, sign out everywhere | `two-RT9` (`access.test.ts`, `orders.test.ts`). Read against the row part by part: nothing missing. The base has neither feature. There is no `two-RT9.md`; see `one-RT9.md` |

## What was wrong

- **U61 (real fault).** A paused video in a floating box used fun time with nobody there.
- **U62.** No server fault. The page had no button under a silent gap (RT10 adds it).
- **How many presses without it** (U62 asks): the largest amount on the Give sheet is 60 minutes (`give.ts`), so **12 presses** for twelve hours. A call to the server takes 240 at most (`routes.ts`), so 3 there.

## What the second check changed

- The U62 test only looked for an order saying 720. It now also checks the fun left: 60 minutes, then 0, then 60 again. Cutting corrections to 240 minutes in `pot.ts` would have passed before.
- A line about the limit on Give was dropped. It passed on any error and was not U62.
- With that line went the clash on the import. The test also moved, away from where NC18 and TU6 add theirs.
- The U61 test was only a throwaway file. Without it, RT23's mend could be undone in `look.ts` and `npm test` would stay green. PROVEN, last row below. Only the six-minute browser script would notice, and neither `npm test` nor `npm run prove` runs it.

## Proof

The patch alone on a fresh clone of the base, with the U61 fault still there:

~~~
× a video paused or ended in its little box uses fun time only while somebody is there
AssertionError: expected { fun: 600 } to deeply equal {}
      Tests  1 failed | 10 passed (11)
~~~

Fresh clone with RT9, RT10, RT23 and this (all of `extension/test/enforce`, and the server and parent files named above):

~~~
 Test Files  12 passed (12)
      Tests  130 passed (130)
npm run typecheck: all ok
~~~

On the joined copy, each line broken by itself, then put back:

| Broken | What fails |
|---|---|
| `claims.ts`: give-back capped at 60 minutes | U62 test only, of 9 in the file |
| `pot.ts`: a correction counts for 240 minutes at most | U62 test only, of 9 |
| `counted.ts`: only 500 minutes read | U62 test only, of 9 |
| `look.ts`: any floating video is "floating" again | U61 test only, of 83 in `extension/test/enforce` |

(Those four ran before a last change to how the pretend video is typed. What it does is the same.)

## Joining

- `minutes.test.ts`: goes on after each of NC7, NC8, NC18, NR18 and TU6, one at a time. `paused-box.test.ts` is a new file.
- RT10 after RT9: two pieces of `INSTALL.md` refused, by hand. Nothing else.
- **`two-RT23.patch`, as saved on 23 December, is refused by `git apply`** ("patch fragment without header"): a line end is missing between its files. `patch -p1` takes it, and gives the same files as its builder's clone. Use `patch`, or save it again. Not mended here: it is another job's file.

## Risks

- The U61 test gives `lookInside` a very small pretend page. If `lookInside` comes to ask the page for more, the test must be given it. A video inside a closed part of a page is only in RT23's browser script.
- The browser script was not run here. Nothing was tried on a Chromebook.
