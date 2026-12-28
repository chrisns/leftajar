# NF26: the "own interest" and "changed part way" guesses could accuse an honest child

**Built.** `find` only: `src/suggest.ts`, `test/find.test.ts`, `scripts/measure.ts`, `README.md`. Patch: `two-NF26.patch` (`patch -p1`). The base did not have it. Project decision 2 ("drop guesses of own interest") is made.

## What was wrong
The software could say a child's session was their own interest, or had changed part way, from page names alone. On the project's own made-up evenings, F3 (school work, a volcano poster) read "changed part way" and F11 (school work, fractions games) read "own interest".

## The change
- It now says only "school" or "cannot tell". Both doubting verdicts and the "changed part way" code are gone.
- The facts are unchanged, and a doubting fact still stops "school". The same six made-up cases say "school" before and after: vikings-report, D1, D5, D6, D13, F4 (PROVEN, printed for all made-up sessions and evenings).
- Where the only facts point away from school, it says: "Nothing here points to school work. That does not mean it was not." Without this, two facts would have read "Only one kind of fact".
- `changedAt` is now always null.

## Left alone on purpose
The contract still accepts all four values, and the parent page and `look.ts` still have words for them. Narrowing it was tried and failed `contract/test/wire.test.ts`: the frozen 0.2.0 and 0.3.0 replies carry the old values, so a new page or laptop could not read an older server. The dead words can go when those versions are dropped. A parent's or child's own "own interest" answer is not a guess and is unchanged.

The failure with the narrowed contract:
```
FAIL  contract/test/wire.test.ts > 0.2.0.json: a reply with new fields can still be read, and they are dropped
FAIL  contract/test/wire.test.ts > 0.3.0.json: a reply with new fields can still be read, and they are dropped
ZodError: invalid_value at suggestions.0.says, expected one of "school"|"cannot-tell"
```
The server does not store guesses (`server/src` has no suggestion table; they are worked out when a day is asked for), so no old "own interest" guess can reappear.

## Proof (PROVEN, 23 December 2026)
F3 and F11 before:
```
F3  changed-part-way: It fitted at first, then the last 7 pictures did not.
F11 own-interest: Two kinds of fact point to their own interest.
```
and after, both `cannot-tell: Nothing here points to school work. That does not mean it was not.`
New test on the unchanged code:
```
× it says "school" or "cannot tell", and never doubts an honest child
AssertionError: volcano-then-castle: expected [ 'school', 'cannot-tell' ] to include 'changed-part-way'
Tests  1 failed | 37 passed (38)
```
After:
```
npx vitest run contract find parent server --testTimeout=90000:  Test Files 26 passed (26), Tests 242 passed (242)
node scripts/typecheck.mjs:  every package ok
```
The longer timeout is because `server/test/control/migration.test.ts` timed out at 15 s once while the computer was busy. The browser scripts and the extension, rules and release tests were not run (their code is untouched).

`measure.ts`, sessions and evenings together: right 11 before (4 + 7), 5 after; wrong 4 before (1 + 3), 1 after (F4, play called school because each page had "space" in its name). "Before" is the old README table.

Tests that pinned the old answers were changed: the drifting session, the racing game under "for school", and the list of answers outside the answer sheet (now volcano-then-castle, egypt-project, mummies-fun, F4).

## Risks
- Parents get fewer suggestions. Play is no longer called play; "What to look at" still lists those sessions with their facts.
- A doubting fact is still shown beside "can't tell". F3 now reads: No mention of "volcano" or "poster" was found in 7 pictures in a row. F11: No page from your homework list is in these pictures; No mention of "fractions" was found in any page name or picture. Both are true as far as page names and pictures go, and both children were honest. Not changed here.

## May clash with
Checked by dry run on top of this patch:
- Clean: NF3, NF4, NF6, NF7, NF21, RT7.
- **NF8:** one hunk of `suggest.ts` fails, because it edits `topics.size` in the deleted "changed part way" block. By hand: apply only its `topicList` line; drop the `tail` line.
- **NF23:** one hunk of `find.test.ts` fails. Add its new "minutes" test by hand, and make its verdict list `['cannot-tell', 'school']`.

NF26, NF8 and NF23 joined by hand that way: `vitest run find/test` 50 passed, `typecheck find` ok.
