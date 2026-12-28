# TU4: tests U49, U50, U51

23 December 2026. Base: `factory/two/base`. Patch: `two-TU4.patch`, `patch -p1`. **Checked by a second agent the same day, who strengthened the test and tried the join.** Both clones are deleted.
PROVEN means run here, with stand-ins for Chrome and home. Nothing was run in a browser, the VM or on a laptop.

## What was wrong

The base does none of the three behaviours, but other patches already mend them, with tests. So there is no second cure here.
One clause had no test: **U49, "homework opens"**. That is all this patch adds: `extension/test/enforce/refused-look.test.ts`, two tests. No source changes. No new fault found in the code.

**TU4 alone does not close U49 to U51. Apply RT21, RT16, RT4 and RT18 as well.**

| Row | Clause | Tested by |
|---|---|---|
| U49 | Fun loses a minute or less over 30 minutes | RT21, `counting.test.ts` |
| U49 | Homework opens | **TU4**, `refused-look.test.ts` |
| U49 | The parent page says so | RT21, `home.test.ts`, `orders.test.ts`, `time.test.ts` |
| U50 | In touch, but silent about limits: alarm. Both 20 minutes ago: nothing | RT16, `time.test.ts` (it now uses 11 minutes for the alarm, which is stricter than 20) |
| U51 | "On one laptop, not on every one yet", then "Not on the laptop yet" | RT4, `time.test.ts` |
| U51 | Old limits line shows, then goes | RT18, `old-limits.test.ts` |

The built words differ from TEST-PLAN's shorthand. U49: "Limits are not working properly on ...". U50: "... is in touch, but says nothing about limits. It may not be counting or stopping anything."

## What the second agent changed

The first test looked for a cover on the homework page by reading what our worker had sent it. While Chrome refuses the look, the worker sends nothing, so **that line could never fail**. A page really learns its orders by asking as it loads. The test now asks, and wants an answer with no cover and no time to stop.
Shown by making the page wait for a look before it is answered: **the first version still passed (2 passed), the new one fails (2 failed, `Error: Not allowed`).**

## Proof (PROVEN, on a fresh clone)

The new tests pass on the base as it stands: `2 passed`. They guard behaviour that is already right, so they were proved by breaking the code:

| Broken on purpose | Result |
|---|---|
| A failed look shuts every page | 2 failed |
| The page waits for a look before it is answered | 2 failed |
| The lasting rules (the floor in `network.ts`) shut homework | 1 failed, the restart one. In the other the running rules still cover it |

`typecheck -- extension`: both ok. All extension tests: `12 files, 147 passed`.

**The join was tried:** RT21, RT16, RT4, RT18, then this one, as they stood on 23 December.
`extension/test/enforce`, `parent/test` and `orders.test.ts`: `13 files, 156 passed`. All type checks ok but one, below.
That first run found **one type error, in RT4's own test**: in `parent/test/time.test.ts`, `used: held().used` may be null. Write `used: { day, funSeconds: 0, trustSeconds: 0 }`. With that, parent's type checks are ok and its two unit files pass (20). RT4 alone on the base gives the same error, so it is not from the join. I have not edited that patch.

## How to join the four

Pieces are refused in `cards.ts`, `time.test.ts`, `parent-page.ts` (footer), `browser.ts`, INSTALL.md and `extension/README.md`. None disagrees in meaning. In `cards.ts`:

- The alarm line starts `${tooOld(child)}${failing(child)}${silentOnLimits(child)}`.
- Take RT4's `unheard` function, and drop `rulesUnheard` and the old `const unheard`. Put `${oldLimits(child)}` just **after** RT4's line: its test reads the first one.
- Keep all four small functions.

In `time.test.ts` keep every new test. RT21's needs `lastHeardAt: at` on its laptop.

## Risks

- **Not run on the join:** the browser tests, the whole server and release suites. INSTALL.md, `extension/README.md` and the footer check in `browser.ts` were not joined.
- With RT4 and RT18 together one card shows two lines when limits have not arrived. Both are true, and the second names the laptop. Look at it once in a browser.

## Clashes

None: one new file, a name no other patch uses.
