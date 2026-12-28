# NC21. The column taken_back_by is written and never read

**Result: already cured in the base. Keep the column. The patch only strengthens a test.**

## What was wrong

The item is out of date. In the `two` base the column is read:

- `server/src/control/orders.ts` 115 to 120, `takenBackUnheard`, sends it as `by` in `takenBack`.
- `server/src/control/control.ts` 51 to 54 puts that in the child's row.
- `parent/src/cards.ts` 75 to 78 shows the name under "taken back", until every laptop has been in touch.

Dropping the column, as the item asks, would now break that. So would "NC21 may still drop the unused column" in `redteam/24.md`, which was written of an older version. The stored sample `0.2.0-server.mjs` needs no rebuild.

There was one real hole. In the only test, Alex both gave the minutes and took them back. The server could return the giver's name in place of the taker's and nothing failed.

## The change

`server/test/control/mended.test.ts`: Alex gives, Sam takes back, and both names are checked. No product code changes.

## Proof (PROVEN by running)

The break: `by: row.taken_back_by` changed to `by: row.by_parent` in `orders.ts`.

Old test, with the break. It does not notice:

    Test Files  1 passed (1)
         Tests  8 passed (8)

New test, with the break:

    × an order taken back is said to be on the laptop still, until the laptop has been in touch
    -     "by": "Sam",
    +     "by": "Alex",
         Tests  1 failed | 7 passed (8)

New test, code put back (same as the base, byte for byte):

    Test Files  1 passed (1)
         Tests  8 passed (8)

Type check: all 15 projects ok, exit 0.

**Not run:** the rest of the server tests. Only this one test file changes and nothing imports it.

The page's line with the name was read, not run in a browser.

## Risks and clashes

- No risk to the product: test only.
- The patch applies to a fresh clone of the base. NE1, NE4, NE6 and RT6 touch the same test file: a dry run on top of each one alone also applied. All four together were not tried.
- Anyone still planning to drop the column must not, while `takenBack` names who did it.
