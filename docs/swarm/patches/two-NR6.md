# NR6: moving tonight's closing time opened fun at once

**Status:** built, then checked and corrected by a second agent. Base: factory/two/base. Apply with `patch -p1`.

## What was wrong

A fun-until order begins when it is sent. `rules/src/case.ts` read "inside that span" as "fun is open" and "laptop is open",
so it skipped the opening times too. A parent who picked "Move it to 18:45" in the morning opened games before school.

## The change

Three lines in `hoursAt`. fun-until now stands in for the closing time only, for both fun and the laptop. Opening times always apply.
This is decision 4 in `FIX-QUEUE.md`, now settled: "Fun until" moves only the end.
It still holds the laptop open past its own closing time, as `tune/19.md` and `tune/19b.md` need.
`parent/src/fun.ts` and `give.ts` need no change: `funNow()` already asks `decide()`. One README line updated.

One old worked case asserted the old behaviour ("pressed at ten on a day at home, opens it now"). Three replace it:

1. Sent at 08:00: fun shut at 08:10, opens at 15:30.
2. The same order still keeps fun open at 19:30, until 20:00.
3. A laptop with opening hours is not opened early.

## What the check changed

- Case 2 used to ask only whether fun was open at 15:30. That passes with the order ignored altogether. It now proves that the morning order still moves the end.
- One comment shortened. The product lines are as first built.
- The notes named the wrong source for the decision and missed the clashes below.

## Proof (PROVEN, fresh clone)

- New tests, old code: cases 1 and 3 fail, 96 pass. (Case 2 passes on both: it guards the end.)
- New code: `worked.test.ts` 98 passed.
- Laptop closing not moved: 1 fails. Fun closing not moved: 7 fail, case 2 among them. Laptop opened early: case 3 fails.
- Type check ok for every package. `rules parent/test extension/test/enforce server/test/control`: 22 files, 354 tests passed.
- `node parent/test/control-browser.ts`: every job done, among them "more fun than fits ... can move the closing time".
- Parent page, throwaway test, morning order until 21:00 on a holiday: "not yet" at 07:10, open at 08:00 and 20:30, shut at 21:00.

Not run: the extension's browser scripts. Nothing was tried on a Chromebook.

## Risks

- "Fun until 20:00" pressed before fun opens no longer starts fun early. No button offers that on purpose. If parents want it, add a plain "start now".
- Server, page and laptop each carry these rules. A laptop not yet updated still opens early.

## Clashes

- **NR1 (certain).** It deletes `laptopOpens`, so the `case.ts` hunk here is rejected. By hand, after NR1: change only the last line of `hoursAt` to
  `return plan.funOpens <= clock && (clock < plan.funCloses || longer) ? 'open' : 'fun-closed';`
  and leave out case 3, which has no meaning without an opening time.
  Tried in the order NR13, NR4, NR16, NR1, NR6 with that merge: `rules`, `time.test.ts` and `orders.test.ts` pass (204 tests), type check ok.
- **NR4, NR13, NR16:** no clash. `two-NR16.md` blames NR4 for the rejected hunk, but it is NR1.
- **TU2** edits `worked.test.ts` too. It applies cleanly after this one (NR1 left out). Tests not run together.
- **NR7** (a shorter fun-until) is in the server only and suits this.
