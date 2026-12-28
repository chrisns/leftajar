# NE25: "once, and they are not charged" is now checked

Tests only. One new test (20 lines) in `extension/test/enforce/shutting.test.ts`. No product code changed.

## What was wrong

The test "another laptop used it all: two minutes to finish, once, and they are not charged" never looks at the count, and stops as soon as the cover lands.

One correction to the queue item: a second grace given straight away already fails that old test. What passed unseen was (a) charging for the two minutes and (b) a second grace given later.

## The new test

"the two minutes to finish are not charged, and are not given again". When the grace is given, and then each minute for five minutes after the cover, it checks three things: covered or not, number of notices, and seconds counted. Seconds are those sent home plus those still waiting, because `laptop.counted` alone drops once they are sent. It expects one notice and 90 seconds throughout: the 60 and 30 before the grace.

It is a separate test so that it does not clash with T16_1 and RT13, which both edit the old one.

## Put right in review

- The first version quoted "About 2 min until fun closes." in full. T16_1 adds "Save now." to that line, so the first version **failed once T16_1 was joined** (proved below). It now looks only for "About 2 min".
- It counted only fun seconds. Charging the two minutes to a button's free time would have passed (from reading it, not run). It now counts every kind.
- The stand-in for home is simpler.

## Proof (fresh clone of the base, after `patch -p1`)

Whole file: `Tests  15 passed (15)`.

Code broken in `extension/src/enforce/worker.ts`, old test and new test run together, then put back:

| Break | Old test | New test |
| --- | --- | --- |
| `again`: drop `had - now > graceMs` | fails | fails, 0 min after: uncovered, 2 notices |
| `later`: grant again at the next look after the cover | fails | fails, 0 min after: uncovered, 2 notices |
| `muchlater`: contrived, grace again 17:05 to 17:07 | passes | fails, 2 min after: uncovered, 2 notices |
| `charge`: count fun while a grace is held | passes | fails, 0 min after: seconds |
| `trust`: count a button's free time while a grace is held | passes | fails, 0 min after: seconds |

After putting back, `diff -r` of `extension/src` against the base is silent. `npm run typecheck`: every project ok, exit 0. `npx vitest run extension/test --maxWorkers=1`: `Tests  146 passed (146)`.

Joined with T16_1 and RT13, whole file: `Tests  18 passed (18)`. The same join with the first version of this patch: `1 failed | 17 passed`.

## Risks

None to the product.

## May clash with

Other patches that change `shutting.test.ts`, dry-run one at a time on top of this one, that file only (NO means it does not fit):

- ok NE11
- ok NE14
- ok NE16
- ok NE26
- ok NE3
- ok NE7
- ok NR10
- ok NR4
- ok RT13
- ok RT2
- ok RT23
- ok T13_2
- ok T16_1
- ok T16_2

Only the join with T16_1 and RT13 was run.
