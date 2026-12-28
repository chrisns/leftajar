# NP8: tomorrow's button minutes and site rule shown as today's

## What was wrong
The base already had most of the cure: today's free minutes and rule for other sites are shown as today's, with "From tomorrow:" lines where they differ. One fault was left. When only those two things changed, the line above still read "Tomorrow, Wednesday 23 December is a holiday, and the same." It had only compared the fun and homework hours.

## Change
`parent/src/cards.ts`, one line: "and the same." is now "with the same hours." That is what it compares, so it is true whatever else changes, including a change to the site lists alone. The parent and the child read the same line.

One test added to `parent/test/time.test.ts`. It takes the sentences from `say.ts`, so rewording those will not break it.

The checker replaced the first version, which compared the two other sentences as well. That was bigger, still said "the same" when only the site lists changed, and changed the lines that RT13 changes.

## Proof (all run 23 December 2026)
| Code | `time.test.ts` |
|---|---|
| Base | 1 failed, 13 passed: got "and the same." |
| Finding put back: tomorrow's sentences said as today's | 1 failed: "5 min a day" where 30 was expected |
| "From tomorrow:" lines removed | 1 failed: line missing |
| Mended | 14 passed |

On a fresh clone with the saved patch: parent tests 47 passed in 4 files, both parent type checks ok, `mended-browser.ts "P tom"` ok, all 38 jobs of `control-browser.ts` ok.

The browser job "P tomorrow's free minutes said as today's" is a weak guard. It still passes with the finding put back, as long as a "From tomorrow:" line is there too. The new unit test is the real guard.

## Risks
Words only. A change to the site lists alone, saved for tomorrow, is still not mentioned here. It is no longer denied either.

## May clash with
Tried with `patch --dry-run` on top of this one:
- RT4, RT16 and RT21: `parent/test/time.test.ts` only, the imports and the end of the file. Keep both sides.
- RT13, NP4, NP20, RT10, RT15, RT18, RT24, T13_2, T14_2, T15_1, TU5, TU9: no clash. RT13's notes expect one in `cards.ts`; that is gone.
