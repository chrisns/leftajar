# NP1. First limits started "today" treated a school day as a holiday

## What was wrong

`firstRules()` (`parent/src/saving.ts`) set `calendar.knownUntil` to today. With no term dates, `dayType` (`contract/src/rules.ts`)
calls a weekday "school" only **after** `knownUntil`, so today itself was a holiday: 120 minutes from 08:00 instead of 60 from 15:30 (the product's defaults).
It only happened with Start: Today, and lasted one day. The sheet also opened on "Holidays" on a weekday. It now opens on "School days".

## The change

`knownUntil: addDays(day, -1)`, plus one comment and one test in `parent/test/judge.test.ts`. The base did not have it.
T19.1 only says to do NP1 first.

## Proof (23 December)

Before (old `saving.ts`, new test):

```
x first limits that start today take a weekday for a school day, today as well
AssertionError: expected [ 'holiday', 'school', 'school', ...(4) ] to deeply equal [ 'school', 'school', 'school', ...(4) ]
Tests  1 failed | 12 passed (13)
```

After:

```
npx vitest run parent/test     Test Files 4 passed (4), Tests 47 passed (47)
node scripts/typecheck.mjs parent     parent/tsconfig.json: ok, parent/tsconfig.tools.json: ok
node parent/test/control-browser.ts limits
ok    change limits, keep them through a closed sheet and another parent's save
ok    put a site on the homework list for both, today, without bringing tomorrow's limits forward
ok    no limits yet: nothing is timed, and the first ones can be set
ok    the child's page before any limits is 0.1's
Every job done.
```

Checked by a second agent: the comment was shortened, then every step above was run again on a fresh clone with this patch, with the same results.
The only caller of `firstRules` is `sheets/limits.ts`, which passes today whichever start is picked, so Start: Tomorrow is unchanged.
No browser job saves first limits with Start: Today. The unit test covers the rules that would be saved.

## Risks

- Rules already saved keep their old `knownUntil`. The fault only lasted the first day, so there is nothing to mend.
- A day off typed in for today still wins (tested).

## Not done, on purpose

FIX-QUEUE calls it better to delete `terms`, `knownUntil` and `chosen`, which no screen can set. That changes the saved shape
across packages, so it is a separate decision, to take before the first real save of 0.2.

## May clash with

T19.1 **will** clash and must be joined by hand. Its `saving.ts` hunk still has `knownUntil: day` as context (keep
`addDays(day, -1)`), and its `judge.test.ts` hunk rewrites the lines just above the new test. Anything else that edits
`firstRules` or those imports may clash too.

Tried by dry run, each alone on top of NP1: NP15, NP25, NP6, NR1, NR8, RT15 and RT6 all apply. T19.1 is the only refusal among the `two-` patches that touch these files.
The test's second `@leftajar/contract` import is on its own line on purpose: NR8, RT6 and T19.1 all change the first one.

## Also

The browser check rebuilt `parent/dist` and rewrote `parent/shots` in the clone. Neither is in the patch.
