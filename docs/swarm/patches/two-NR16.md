# NR16: the two-week look ahead was tested for only 36 hours

Tests only. Two new rows in the table of `rules/test/worked.test.ts`. No product code changed.

## What was wrong

`opensAt()` looks `daysAhead = 14` days forward (`rules/src/outlook.ts`). The property test walks at most 36 hours, and no worked example looked further. PROVEN: with `daysAhead = 2` all 152 old rules tests pass.

## The test

1. No fun on school days, Monday 7 December 17:00: expect Saturday 12 December 08:00 (the case in FIX-QUEUE).
2. Fun in the holidays only, same moment: expect Monday 21 December 08:00, exactly 14 days ahead. Saturdays count as weekends even in the holidays.

The first row alone would let any value from 5 to 13 pass. The second does not.

## What the check changed

The first version was right, but it was a separate 13-line test with its own helper. The table already checks `opens`, so two rows do the same job. They also check the reason shown (no time left).

## Proof (fresh clone of the base)

- `daysAhead = 2`: 2 failed, 96 passed. Both new rows: "expected null to be ...".
- `daysAhead = 13`: 1 failed, 97 passed. The second row.
- `daysAhead = 14` (restored), all of `rules/test`: 154 passed, 3 files.
- `npm run typecheck`: every project ok, exit 0.

## Risks

- The dates lean on the example rules' calendar (autumn term ends 18 December 2026). Changing that calendar would move them.
- A window longer than 14 still passes. That is deliberate: the need is "far enough".

## Clashes

None found. NR16, then NR1, NR4, NR13 and TU2 (which touch the same file) apply with no rejects, and `worked.test.ts` passes 99 of 99.

NR6 also touches this file, further down. It was not joined in this check. The first builder found that one hunk of NR6 in `rules/src/case.ts` is rejected after NR1 and NR4. That is not an NR16 fault: whoever joins them should merge it by hand.
