# RT13: a parent who is too controlling

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-RT13.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run here. READ: follows from the code. DOCUMENTED: a vendor page, listed below.

**Only words and one test. No product code changed.** The code fixes in `redteam/13.md` (1 to 4) are for 0.2, and the judge left nothing in 0.1's code that must change.

## What was wrong in 0.1's INSTALL.md

| From `13.md` | Missing | Now |
|---|---|---|
| Step 12 | Google's own `URLBlocklist` can shut Childline. 0.2's INSTALL.md says how to stop that, 0.1's did not. Neither said to look | Step 4: help sites go in `URLAllowlist`, and open Childline on each laptop after every policy change |
| Step 13, Fix 7 rule 8 | "Either parent may switch the pictures off" is true only for a parent with an administrator account who has done it once | "For a real child": both are super administrators, and each has tried it alone on the pretend child |
| Step 13 | Turning the server off does not stop pictures. Laptops go on, and send up to seven days later | "Backing out", 1. It also says a real child's row is on that child's own unit |
| Fix 6 | Told first, then watched: "add it to the release checklist as a step that blocks" | "Afterwards", above the release commands |

## Proof

New file `release/test/install-parents.test.ts`. It also checks that the files INSTALL.md points to exist and hold the lists, and that the site we send a parent to look at is one Leftajar never pictures.

Before (`npx vitest run release/test/install-parents.test.ts --maxWorkers=1`, the test on an untouched base):

```
   × a help site stays open whatever Google's own blocking says, and somebody looks 4ms
   × either parent can stop the pictures alone 0ms
   × a child is told before a version that watches more 0ms
      Tests  3 failed (3)
```

After, with the package's existing tests, then the type check:

```
 Test Files  2 passed (2)
      Tests  47 passed (47)
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
```

The patch goes on to a fresh clone and gives the same files as the working copy.

**A test of words proves only that the words are there.** Nobody has followed these steps in Google's console or on a laptop.

## Left out, on purpose

- **`keptDays` at most 14, not 30.** `13.md` calls it optional and the present rule "enough". The rule belongs on the page for parents: tell the child, then wait the **old** number of days before changing it.
- **Saying when the pictures are usually looked at, and reading the record together once a month.** Things to say and do, not install steps. `T23.3` covers how often to look.
- **Fixes 1 to 4** are 0.2. **The unkind words list** is 0.3. **Fix 7** is a page for parents to agree.

## For a parent

- Two super administrators means either can change anything in a family's Google organisation, the other's account included. `13.md` and `redteam/22.md` both ask for it. If you do not want it, take out that paragraph and know that only one of you can stop the pictures.

## Sources, opened 22 December 2026

- DOCUMENTED: `URLAllowlist` takes precedence over `URLBlocklist`, up to 1,000 entries. Undated: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/URLAllowlist.yaml
- DOCUMENTED: the menus for making a super admin. Updated 17 December 2026: https://knowledge.workspace.google.com/admin/users/make-a-user-an-admin?hl=en
- READ: seven days on the laptop, `room` in `extension/src/shelf.ts`.

## May clash with

Tried on INSTALL.md after each patch that touches it, one at a time.

- **RT1: one piece is refused,** the `URLAllowlist` paragraph in step 4, because RT1 rewrites the paragraph after it. Put it in by hand just before RT1's "No real child without the adult-site filter". Keep both: RT1 opens Childline once because of the filter, this one after every change.
- RT2 to RT8, RT10, RT11 and RT12 took all four pieces. C6 too.
- **C5: one piece is refused,** the "make both parents a super administrator" paragraph, because C5 rewrites step 1 just below it. Put it in by hand above that step.
- Several together were not tried.
- **RT22** (not built when this was written) will also ask for two super administrators, with 2-step verification and paper codes. Its words are fuller. Keep one, before "For a real child", and keep "each of you, alone, takes Leftajar off" from here.
- **0.2's INSTALL.md** already has the `URLAllowlist` paragraph, with homework sites as well. Keep 0.2's list and add the last three sentences from here.
- **The server's own update notes** need the "Does the new version watch anything more?" paragraph too.
