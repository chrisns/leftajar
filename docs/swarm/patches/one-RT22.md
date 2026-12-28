# RT22: Google changing or closing the free account

22 December 2026. From `redteam/22.md`, using its judged section where the two differ. Base: the frozen 0.1 tree. Patch: `one-RT22.patch`, applied inside `leftajar/` with `patch -p1`. Neither queue had these items.
PROVEN: run here. READ: follows from the code. DOCUMENTED and GUESS: as marked in `22.md`. I did not open Google's pages again.

## What was wrong

| | Before | Now |
|---|---|---|
| **Patch A**, `extension/src/address.ts` | If Google's settings arrived without our server address, or with a blank one, the laptop stopped sending. It already knew the last address it used. PROVEN | It uses that address. A setting that is there still wins |
| INSTALL.md, before a real child | Nothing on a second administrator, extra Google services, the birthday question, an outside copy of homework, or the order for moving a child to another unit | New section, "Before a real child has an account", ahead of the steps for a real child |
| INSTALL.md, after | Nothing for a shut account | New section, "If Google shuts an account, or Leftajar vanishes from a laptop", after "Backing out". It is also listed as unproven |

I changed the judge's words in three places: files are moved only if the account is suspended, unsent pictures are "perhaps" still inside (they are not if Leftajar was removed), and Google is asked through a paid subscription, if a family has one.

## Proof

**Before,** with the tests written and nothing changed (`npx vitest run ... --maxWorkers=1`):

```
   × goes on sending when the managed address is missing 9ms
   × goes on sending when the managed address is blank 5ms
+     "what": "Sending: No server address. Check the managed settings.",
   × the account is made safe before a real child has one 3ms
   × if Google shuts an account the homework is moved the same day, and nothing makes it worse 1ms
      Tests  4 failed | 29 passed (33)
```

**After,** all tests of both packages, then their types:

```
 Test Files  7 passed (7)
      Tests  120 passed (120)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
```

The patch goes on to a fresh clone and gives the same files. The last wording change came after the full run, and only the INSTALL.md test was run again: 2 passed.

## Risks

- **A test of words proves only that the words are there.** Nobody has followed these steps in Google's console.
- **Moving files out of an account Google itself suspended is a GUESS.** `TEST-PLAN.md` RF2 tries it with a suspension of our own.
- **Clearing the server address no longer stops sending.** INSTALL.md never offered that: removing the row does. The token goes only to an address it was already sent to.
- A **mistyped** address still wins, and the laptop is quiet until it is put right.
- That Chrome drops the setting while keeping the extension is read from its source (`22.md` [15]). The test uses our stand-in for Chrome, not a laptop. `22.md` test 3(a) is the real one.

## For a parent

- **YouTube.** Google says to turn it on only for people who meet the minimum age, so the text says off. We have not checked whether it still plays signed out. The tuning queue B5 also asks about YouTube: answer both together.
- **Three questions for Google** are in `22.md`. A parent sends them. `ACCEPTED-GAPS.md` D11 asks what you do if no clear answer comes.

## May clash with

Tried one at a time on top of this patch, without saving: every other saved patch then in the folder that touches INSTALL.md, `address.ts` or `worker.test.ts` (C5, C6, E6, E12, M1, RT1 to RT16 where they do, RT18, RT20). **None was refused.** Several together were not tried.

These overlap in meaning, so somebody should read the result:

- **RT13** also makes both parents super administrators. Keep the fuller words here, and keep its "each of you, alone, takes Leftajar off the pretend child".
- **RT8** also asks for the domain to renew by itself. Harmless twice.
- **RT1** sets YouTube's restricted mode. Keep it: it is a browser setting, and this one is about the account.
- **`tune/18a.md` (T18.2)** adds a card for each later laptop. Point it at "Before a real child has an account".

**`leftajar-next/trial`** needs the same line in `address.ts`, the same test and the same two sections.

## Left out, on purpose

- **Patch B,** the line for a silent laptop. The judge struck it. T9.1 and T9.2 have it.
- **"Save the settings page".** The judge calls it optional, as step 4 lists the values.
- **The tests with a pretend account** are in `TEST-PLAN.md` (RF rows).

## Sources, from `22.md`, opened there on 22 December 2026

- DOCUMENTED: underage suspension, 30 days, and suspensions that cannot be undone. Updated 17 December 2026: https://knowledge.workspace.google.com/admin/users/restore-a-suspended-user
- DOCUMENTED: moving Drive files as an administrator. No date: https://support.google.com/a/answer/1247799?hl=en
- DOCUMENTED: extra services and the minimum age. No date: https://support.google.com/a/answer/181865?hl=en
- DOCUMENTED: the free edition has only a community forum. No date: https://docs.cloud.google.com/identity/docs/editions
