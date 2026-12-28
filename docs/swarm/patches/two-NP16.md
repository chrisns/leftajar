# NP16: a child's claim about another laptop is filed against this one

## What was wrong
The old page (`leftajar-next/`, not touched) offered "What was it?" under every laptop's strips. A claim does not say which laptop, so the server files it under the laptop that sends it.

The base already has the cure: `parent/src/child-now.ts` offers the button only when `deviceId === controls.deviceId`. No source changed. What was missing was a test: no child page check had a day with two laptops.

## The change
One check in `parent/test/control-browser.ts`. Juniper's day gets a second laptop with a strip at 07:00. The strip must show what was counted and no button. Every "Say what this was" button on the page must belong to `juniper-laptop`.

## Proof
Run: `node parent/test/control-browser.ts 'two laptops can only'`

Before (guard `deviceId === controls.deviceId &&` taken out):

```
FAIL  a child with two laptops can only speak of this laptop's time
      Expected values to be strictly equal:

      1 !== 0

1 failed.
```

After (guard put back):

```
ok    a child with two laptops can only speak of this laptop's time
Every job done.
```

Also, with the guard back:

- `npm run typecheck -- parent`: `parent/tsconfig.json: ok`, `parent/tsconfig.tools.json: ok`
- `npx vitest run parent/test`: 4 files, 46 tests passed
- `node parent/test/control-browser.ts` (all of it): `Every job done.`

The patch applies to a fresh clone with `patch -p1`.

## Risks
- Test only, so no change in behaviour.
- The page's guard is the only thing that stops this. The server cannot tell which laptop a claim was about. Fine while a child's page speaks of one laptop only. A "speak of the other laptop" feature would need the laptop in the claim.
- It is a browser check, so plain `npm test` does not run it.

## May clash with
Other patches that edit `parent/test/control-browser.ts`: NE5, NP2, NP3, NP4, NP6, NP9, NP11, NP17, NP19, RT10, RT13. NE5, NP2 and RT13 also edit `child-now.ts`. After joining, check the guard is still there and run this check.
