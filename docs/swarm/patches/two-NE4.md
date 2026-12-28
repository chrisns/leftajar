# NE4. One alert box stops all enforcement while an update waits

22 December 2026. Base: `factory/two/base`. Patch: `two-NE4.patch` (from the top of the tree, `patch -p1`).

## The fault is already mended in the base

`quiet()` in `extension/src/enforce/worker.ts` (line 337) asks the pages outside the queue, with a limit of 2 seconds each. No product code is changed here.

It differs from FIX-QUEUE in one way: a page that does not answer counts as **holding words**, so the update waits. FIX-QUEUE said to count it as "not typing". I kept the base's choice: it loses nobody's work, and `applyUpdate` in `src/update.ts` stops waiting after a day.

## What was wrong: its test failed on good code

"one page showing an alert does not hold up the rest while an update waits" in `mended.test.ts` failed every time it was run (4 of 4). The mended code was not at fault. The test moved the clock on two minutes before the switch to the game had been seen, so those minutes were counted as homework and fun never ran out:

```
counted: {"school":60}   strip: "1 min of fun left"   cover: null
```

## The change (that test only)

- After switching to the game, wait 50 ms so that it is seen in front.
- Check that the stuck page really was asked. This is needed: my first repair put the game in front too early. `quiet()` then says no without asking any page, and the test passed even with the fault put back.

## Proof

"Fault put back" means `quiet()` asks inside the queue with no limit, as FIX-QUEUE describes.

| | Code as it is | Fault put back |
|---|---|---|
| Old test | **fails** | not run |
| New test | passes | **fails**: `expected null to be truthy`, line 205 (no cover) |

FIX-QUEUE's own scenario, a parent's stop, run once and not kept. Time until the game is covered:

| | Code as it is | Fault put back |
|---|---|---|
| Alert up, `quiet()` asked | 5.9 s | **never** (stopped at 20 s) |
| Alert up, `quiet()` not asked | 6.0 s | 6.0 s |
| No alert, asked or not | 0.02 s | 0.02 s |

```
npx vitest run extension --maxWorkers=1
Test Files  11 passed (11)
     Tests  145 passed (145)
npm run typecheck: every package ok
```

PROVEN with the fake Chrome only. That a real alert stops a page answering us is a GUESS here: it was not run in a browser. TEST-PLAN B4 (d) is the place to see it.

## Not mended

- **A stop takes about 6 seconds while any page is stuck**, not the 5 that FIX-QUEUE asked for. `quiet()` is not the cause: it is the same without it. Each look waits for the stuck page (2 s to look inside, then 2 s for each try at telling it), and the next look waits behind that. It is limited, but one look after another can add up. A separate and smaller fault. If it is worth mending, look at `tell()` in `deliver.ts`.
- **A page Chrome has frozen may count as holding words** (GUESS). `quiet()` also asks tabs that Chrome has put to sleep. If one never answers, an update could wait up to a day. Check on the Chromebook before changing anything.

## Risks

None to the product: only a test changed. It takes 6 real seconds, as before.

## May clash with

NE1, RT6 and RT6-full also add tests to `mended.test.ts`, in other places. Not tried together.
