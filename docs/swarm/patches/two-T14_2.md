# T14.2: errors name the day and the box, and a refusal says who answered first

Base: `factory/two/base`. Patch: `two-T14_2.patch`, `patch -p1`. It applies to a fresh clone (dry run). The base had none of it. It does not say it closes a FIX-QUEUE item.

## Scope

`tune/14.md` section 5 is one patch for two rows. This builds only the 0.2 and 0.3 half (section 1, rows 9 to 13). Rows 1 to 8 are **not** here (panel, sign out, open panel, "All together", "No word" and the rest). They are T14.1 and P8/P9, and another agent appears to have them. **This trial tree still needs them, by merge or by hand.**

## What was wrong

- A refusal said "This has been answered already" and hid who and what. The same words covered "There are no rules yet".
- A bad time said "One of the times", and "Fun closes before it opens" named no day, night or time.
- When the second step of a job was refused, nothing said the first had gone through, and it could say "Nothing was added".
- "Too old" for an older Leftajar. "Half a day" for half a day's fun. A lost press did not say that trying again is safe.
- Guesses of "own interest", "changed part way" and "cannot tell" were shown.

## Differences from 14.md's patch

1. **A fault in it, mended.** The one-tap "Give 15" runs two steps, and the first only reads (`control.ts` `give`). As written, a refusal of the only write would claim "Part of this went through". `sender.start(steps, true)` now says the first step only looks. New test.
2. **A second one.** After a part success its words kept "Nothing was added." or "Nothing was changed.", which was untrue. The sender now drops that sentence. New test.
3. The claims message, the sender's new words, the household mock and one `mended-browser.ts` line have tests or updates that 14.md lacked.

## Proof (PROVEN, run on stand-ins and Chromium, not ChromeOS)

Before (new and changed tests, source untouched):

```
 × a claim a parent has answered is not asked again. "Not sure" leaves it
 × fun that would shut before it opens: says which day, which night and both times
     Expected: "On school days fun opens at 20:00, but before a school day it shuts at 19:00"
     Received: "Fun closes before it opens"
 × only a parent moves minutes ...  Received: "Never more than half of a day"
 × a refusal part of the way says that part went through, and never that nothing did
 × a lost reply says that trying again is safe
      Tests  5 failed | 52 passed (57)
control-browser.ts:
FAIL  say no with a word, and lose politely to the other parent
FAIL  change limits, keep them through a closed sheet and another parent's save
FAIL  a laptop too old to obey is never called waiting
mended-browser.ts:
FAIL  Z two parents say yes and no at once in a sheet
```

The test "a first step that only looks" passes on the old code, as it should: it guards the new warning.

After:

```
typecheck contract, find, parent, server: all ok
vitest contract find parent server/test/control: 21 files, 210 passed
control-browser.ts: 38 ok, "Every job done."
mended-browser.ts: 26 ok, "All passed"
```

Not run: `parent/test/browser.ts`, the extension tests, `evening.ts`, `prove.ts`. The `guess` change in `session.ts` and `told.ts` has no new test of its own.

## Risks

- A refusal now shows the server's own sentence. Any new server conflict text reaches a parent as written.
- "It should update by itself" rests on self-updating working.
- "Trying again is safe" rests on ids or last-save checks, as 14.md section 2 read them. I did not check again.
- The guess change is display only. `find/src/suggest.ts` still works out "own interest". **NF26** in FIX-QUEUE would remove that, and is the fuller cure.

## Clashes (dry runs of this patch after each saved patch alone, not run together)

| After | What fails | By hand |
|---|---|---|
| NP4 | one hunk, `control.ts` | Keep NP4's `give` line and add `, true` after its step list. **Do not miss it:** without it "Give 15" can claim a part success |
| NP19 | `control-household.ts` | Make its "Already answered" read `${asked.answer.by} has already said ${asked.answer.says}` |
| RT13, TU6 | one hunk, `limits.ts` | They remove the "take minutes" buttons. Drop my "half a day's fun" line there |
| RT16 | one hunk, `cards.ts` | Keep theirs, and put the "older Leftajar" sentence in |

Clean after: NC7, NE5, NF1, NF7, NF8, NF12, NP6, NP8, NP11, NP12, NR1, NR8, RT6, RT10, RT14, RT18, T16_1, T19_1, TU5. Trap from the patch queue: `patch -N` can skip a whole file as "previously applied", so read any such piece.
