# NP21: "the last numbers stay" was only checked before home went away

Built, then checked by a second agent. Tests only: `parent/test/control-browser.ts`, 9 lines added. The base did not have it.

## What was wrong

The job read "1 h 37 min", took home down, then waited only for "Cannot reach home". It never looked at the numbers again. No job failed the time read (`control`) by itself.

## What changed

- The old job now counts "1 h 37 min" in Juniper's card after the alarm.
- New job: only `control` fails, once. It expects "Time left could not be read just now.", the number still there, and no "Cannot reach home".

Product code is unchanged.

The check took out one line (`home.loses` is empty). The message on the page already proves that the read failed.

No race was found by reading. With home down the page never asks for `control`, and the pretend household's clock is fixed, so the number cannot tick.

## Proof

PROVEN, run on a fresh clone of the base with this patch, 23 December. `node parent/test/control-browser.ts 'last numbers stay'`.

Break 1: the card drops the time when home is gone (`nowCard`).
Break 2: the card drops the time when only the time read failed (`time()` in control.ts).

    OLD TEST, BREAK 1   ok    home goes away
    OLD TEST, BREAK 2   ok    home goes away
    NEW TEST, BREAK 1   FAIL  home goes away (0 !== 1)
                        ok    only the time cannot be read
    NEW TEST, BREAK 2   ok    home goes away
                        FAIL  only the time cannot be read (0 !== 1)
    PUT BACK            ok    both jobs, five runs out of five

Each check catches its own break and the old test catches neither. The builder's other break (a failed read forgets the children) was caught too, before the one line was taken out.

- Whole of `control-browser.ts`: every job done, no failures.
- `node scripts/typecheck.mjs parent`: both configs ok.

## Risks

Small. The new job depends on the message text and on the pretend household's `loses` list.

## May clash with

About 25 other two-*.patch files touch `parent/test/control-browser.ts`. Each one's part for that file was tried on top of this one and applied. NP3 also adds a job right after this one: keep both. The joined result was not run.
