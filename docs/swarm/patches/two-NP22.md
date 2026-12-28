# NP22: a job name claimed a child page it never opens

Tests only. One line in `parent/test/control-browser.ts` (the job at line 217). Product code unchanged.

## What was wrong
The job was called "answer both asks, and the child reads the answers". It only works the parent page and then reads the pretend household's records. No child page is opened. The base still had this name.

## Change
Renamed to "answer both asks, and both answers are saved". "answer both asks" still selects it by name.

The child reading a yes is covered elsewhere (both read, not run here): `proof/scripts/evening.ts`, step "the child asks for more, the parent says yes on the phone, and the child reads who did", which is for time only; and `extension/scripts/enforce-browser.ts`, "My time: the child asks from it, with a reason, and reads the answer there".

## Proof
A rename has no failing test. Instead, before renaming, I printed the pages open at the end of the job (temporary line, since removed):

```
PROBE pages open: [ '/' ]
ok    answer both asks, and the child reads the answers
Every job done.
```

Only the parent page is open, and it passes under a name that says the child read the answers.

After:

```
ok    answer both asks, and both answers are saved
Every job done.
control exit 0
parent/tsconfig.json: ok
parent/tsconfig.tools.json: ok
typecheck exit 0
 Test Files  4 passed (4)
      Tests  46 passed (46)
vitest exit 0
```
(the whole of control-browser.ts, `npm run typecheck -- parent`, `npx vitest run parent`)

## Risks
None to the product. Anyone filtering on "reads the answers" would now match nothing (and see NP23).

## May clash with
Nothing. The 26 other `two-` patches that edit `control-browser.ts` were each dry-run on the base with and without this one: their changes to that file apply both ways, and none touches line 217. NP23 edits the end of the same file.

## Second check (break it)
- Fresh clone: the patch applies, and one line is all that differs from the base. The whole of `control-browser.ts` passes (38 jobs, exit 0), as does the parent type check.
- Is the new name true? By reading: the job ends by checking the saved time answer ("yes") and the saved site answer (by Alex). BREAK RUN PENDING.
- The patch is unchanged. Only these notes were corrected (the clash list was incomplete).
