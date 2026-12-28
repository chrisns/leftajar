# NP9: a parent's own answer taken for the other's

Patch: `two-NP9.patch` (against factory/two/base). Clones deleted.

## What was wrong
The page told "my answer" from "the other parent's" only by a name it kept in the browser.
- Sign out removed that name before knowing sign-out had worked. After a failed one, the parent was still signed in with no name.
- Someone signed in since 0.1 never had a name stored.

The sheet then read their own "school" as the other parent's and said "Nothing moves", while the server did move the minutes. The base still had this.

## Change
- `contract/src/views.ts`: optional `you` in the overview.
- `server/src/handlers.ts`: fills it with the caller's name.
- `parent/src/parent-page.ts`: uses `overview.you`, falling back to the stored name (older server). Removes the name only once sign-out has worked.

## Proof
New tests: `control-browser.ts` "after a sign out that failed" (server says no name), `mended-browser.ts` W (real server, nothing stored), `access.test.ts` "which parent is signed in". All run 23 December.

Before (base source, new tests):

    FAIL  after a sign out that failed, one's own answer is still one's own
          so the page must have said so
           Alex said school, and the kinder answer stands. Nothing moves unless Alex changes it. | It was own interest
    FAIL  W a page that kept no name, and one's own answer changed
    AssertionError: expected [ undefined, undefined ] to deeply equal [ 'Alex', 'Sam' ]

After:

    ok    after a sign out that failed, one's own answer is still one's own
           No minutes move. Following an interest is fine. | Free minutes left for the buttons: 30 min now, 20 min after.
    ok    W a page that kept no name, and one's own answer changed

Each half alone: putting the early removal back fails the first test only; ignoring `you` fails W only.

Also: `vitest run server/test contract/test parent/test` 22 files, 194 tests passed. Type check ok in every package. control-browser.ts, mended-browser.ts, browser.ts and with-server.ts whole, all passed. The patch applies to a fresh clone of base and gives identical files.

`migration.test.ts` needed one expected field added (`you: 'Alex'`): the overview now says more than 0.1's did.

## Risks
Small. An old page ignores the extra field; a new page with an old server behaves as before.

## Clashes
Every other two-*.patch touching these files was tried (dry run) on top of this one, 23 December. Four have a failing hunk, all easy:
- **two-RT8** and **two-RT20**, `migration.test.ts`, same line. All three together: keep RT20's `seen` and `delete` lines and RT8's `children`, then `expect(seen).toEqual({ ...old.before, overview: { ...old.before.overview, you: 'Alex', children } })`.
- **two-RT9** and **two-T9_2**, `parent-page.ts`, next to the sign-out case. Take their new lines and keep this patch's `sign-out` line (both carry the old one). **Taking theirs brings half the fault back**; the first new test catches it.

two-NP6 also adds a check called "W" to `mended-browser.ts`. Harmless: asking for W runs both.

The rest apply textually. Combined behaviour was not run.

## Second look
Judged by another agent, on a fresh clone. The patch stands unchanged. Red, green and each half alone were repeated with the same results. The first notes missed two of the four clashes.

The stored name could go altogether, now that the server says it. Left in: RT9 and T9_2 carry its lines too, and it only matters if the server is put back to an older version.
