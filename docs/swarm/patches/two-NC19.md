# NC19. The out-of-date check ignores changes to 0.1's body limits

**Result: already closed by the merge. No code changed, so there is no patch file.**

## What was wrong
`leftajar-next/control/` holds its own copy of 0.1's `family.ts`. The test `control/test/copies.test.ts` (line 7) should complain when 0.1 changes and the copy does not. Its list of excused lines includes any line starting `const bodyLimits: `, so a changed limit passes unseen.

Shown on 23 December by running that test's own pattern over the real files, changing the text in memory only:

```
lines altered 1
as is: complaints 0
sendGaps limit changed: complaints 0
another line changed: complaints 1
```

So the fault is PROVEN in `leftajar-next/control/`. The limits themselves agree today: 0.1, the `control/` copy, `trial/` and the base all have `sendGaps` at 200,000 and the default at 20,000.

## Why the base does not have it
- The base has one `family.ts` and one `http.ts`, both in `server/src/`. There is no second copy to go out of date. PROVEN by `find`.
- There is no `copies.test.ts` in the base, and nothing in it reads 0.1's source. PROVEN by `grep`.
- `server/src/family.ts` line 117 holds 0.1's limits and adds the new ones from `addedBodyLimits` in `contract/src/routes.ts`.

FIX-QUEUE.md itself says this is not worth doing once `control/` goes.

## Not run
No project test or type check. I tried `server/test/pictures.test.ts` once as an extra check on the size limits; it did not get to start, so nothing ran. Nothing changed, so nothing depends on it.

## What is left
- The weak check stays in `leftajar-next/control/` until NC20 deletes that folder. I did not edit it.
- The base has no check against 0.1. If a limit in `leftajar/` changes before the merge is accepted, somebody must carry it over by hand.

## Clashes
None. The clone `factory/two/NC19` is identical to the base.
