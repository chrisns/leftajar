# NP10: yesterday's gifts under "Changed today"

**Already done in the base. No patch.** PROVEN.

## What was wrong
The server sends an order for 24 hours after it ends, so the page could list yesterday's gift as today's, with Take back.

## How the base handles it
`parent/src/cards.ts`, `drawOrders`, line 72, keeps a row only if `playDay(order.at, timeZone) === child.control.day`.
The test is check "A yesterday under Changed today" in `parent/test/mended-browser.ts`: a gift and a stop at 17:05 on Monday, page opened at 17:20 on Tuesday.

A gift takes the day it was pressed, and the server refuses a correction for a day that is over ("That day is over"), so no order placed today can be for an earlier day.

## Proof
Run with `node parent/test/mended-browser.ts 'A '`.

Untouched base:

    section:  | take-back buttons: 0
    ok    A yesterday under Changed today

With the day filter removed, in a throwaway clone:

    section: Changed today | Juniper: 30 min more fun tomorrow | on the laptop | Sam, 17:05 | Take back | Juniper: Fun stopped until the end of today | ... | take-back buttons: 1
    FAIL  A yesterday under Changed today
           nothing was changed today

No type check or wider tests: no code changed.

## Left alone
The filter goes by when an order was pressed, not the day it is for. By reading (GUESS, not run), minutes taken off yesterday "for tomorrow" are therefore not listed today, the day they count. A correction has no Take back. This is not NP10.

## Clashes
None. The clone `factory/two/NP10` is the same as the base under `parent/`.
