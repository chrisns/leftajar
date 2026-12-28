# R9. `npm run prove` fails falsely across midnight: already done, no patch

**Short answer.** The base already has the fix the queue asks for. I changed nothing, so there is no `one-R9.patch`. No row in the tuning queue closes this item (T22.1 says "R9 stays"). `leftajar/` has the same line.

## What was wrong

Pictures queued before midnight belong to yesterday, and the check asks the server for today only. A run across midnight would fail with nothing broken.

## How the base cures it

`proof/scripts/prove.ts`, lines 30 and 31. It takes the time in London and stops before anything is built or opened if it is later than 23:40. The time is read after `npm run check` has finished, so a slow check does not eat into the 20 minutes.

## Proof (PROVEN by running, in the clone)

I ran the real script with a shifted clock, stopped at its first line of work ("Building the servers"). Then again with the guard's line taken out.

| Clock (UTC) | London | Base | Guard removed |
|---|---|---|---|
| 22 Dec 00:00:30 | 00:00 | starts | starts |
| 22 Dec 12:00 | 12:00 | starts | starts |
| 22 Dec 23:39:30 | 23:39 | starts | starts |
| 22 Dec 23:40:30 | 23:40 | starts | starts |
| 22 Dec 23:41 | 23:41 | **refuses** | starts |
| 22 Dec 23:59:30 | 23:59 | **refuses** | starts |
| 22 Jun 22:39:30 | 23:39 | starts | starts |
| 22 Jun 22:41 | 23:41 | **refuses** | starts |
| 22 Jun 22:59:30 | 23:59 | **refuses** | starts |
| 22 Jun 23:41 | 00:41 next day | starts | starts |

Real output when it refuses:

```
Error: It is nearly midnight, and this looks at one day. Run it again after midnight.
```

Type check: `proof/tsconfig.tools.json: ok`. `proof` has no unit tests. I did not do the full ten-minute run, nor let one cross midnight. I kept no test: the queue says none is worth writing, and I agree.

## What is left

- The last start allowed is 23:40:59, which leaves 19 minutes. The script says it takes about ten (its own words, not timed by me). A run that crawled close to every time limit could still cross midnight. Not worth more code.
- The guard is in `prove.ts` only. I did not check the other browser scripts across midnight.

## May clash with

Nothing to merge here. M2, P14, RT12 and RT21 also change `prove.ts`. None of them removes the guard. P14 runs `prove.ts` first among the browser scripts because of it: keep that order.
