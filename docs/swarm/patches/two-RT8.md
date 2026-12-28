# RT8: a stranger who gets the public address

22 December 2026. Base: `factory/two/base` (0.2 and 0.3). Patch: `two-RT8.patch`, applied inside the copy with `patch -p1`.
PROVEN: run here. READ: follows from the code. DOCUMENTED: see the dated links in `redteam/8.md`.

## What was wrong

**1. A laptop joined by an intruder looked like any other (change G).** It keeps working after the passphrase is changed, and nothing on the parent page showed when a laptop had joined. Now each laptop there has a line "First joined". It is always shown, and it is not an alarm. Joining again keeps the first date, so an old laptop never looks new.

**2. The cure for refused uploads (change I) was in the base with no test.** Taking it out broke nothing. `server/test/http.test.ts` now guards it. The test is the one from `one-RT8.patch`, unchanged.

**3. INSTALL.md left out what `8.md` tells the parents.**

## Each recommendation

| `8.md` | Here |
|---|---|
| A. The family server is never public | INSTALL.md, "Before you start" 7, and step 7 |
| B. Try it from outside, and from guest Wi-Fi if there is one | "Before you start" 7 |
| C. A made-up passphrase and a name for each parent | "Before you start" 5 |
| Row 4. Protect the domain name | "Before you start" 8. It also says what an impostor could do in 0.2 |
| E, with its fifth step for 0.2 | INSTALL.md, new section "If a passphrase may be known, or a parent's phone is lost" |
| Row 7. Locked out may be somebody else | End of that section |
| G. When each laptop joined | Contract, server and parent page |
| I. Refused uploads | Already in the base. Test added |
| F. Correct the comment in `sign-in.ts` | **Not done.** It is FIX-QUEUE S8. 0.1 has the real cure (each typed name counted apart). This base does not have it yet, so its comment is still wrong until 0.1's `sign-in.ts` arrives |
| D, H, "sign out everyone", sign-ins shown on the page | Struck out by the judge. Not built |

## Proof

**Before.** The new tests, with no change made and the line for I taken out (`npx vitest run server/test/access.test.ts server/test/http.test.ts --maxWorkers=1`):

```
-     "2026-12-08T17:00:00.000Z",
+     undefined,
 FAIL  server/test/http.test.ts > a body refused unread does not hold up the next call on the same connection
AssertionError: after /api/signIn, 300000 bytes: expected 'no answer' to be 'HTTP/1.1 200 OK'
      Tests  3 failed | 9 passed (12)
```

The page, before (`node parent/test/browser.ts`; every other check passed):

```
FAIL  each laptop says when it first joined
      -   'Friday 18 December at 20:15',
      +   null
```

**After.** All tests of server, contract, parent, extension and proof:

```
 Test Files  34 passed (34)
      Tests  341 passed (341)
```

- Type check: contract, server and parent, both settings files each: `ok`.
- The page in a real browser: `All passed`, the new check included.
- The patch applies to a fresh clone and gives the same files as the working copy.

**One existing test was changed, not only added to.** `migration.test.ts` compared the old and new overview word for word, and failed on the new field. It now expects the date each laptop joined, taken from 0.1's own rows, and nothing else different.

"Uploads cut off half way" in `http.test.ts` passed before as well. It guards the reading of a body.

INSTALL.md is words only. **Nobody has followed the new steps**, and the `kubectl` lines were not run. The check from outside needs a parent, a computer and a phone's hotspot.

## Risks

- `joinedAt` is optional. Laptops never read `overview`, so no old version can break. READ.
- The date shows only to parents. It helps only if somebody looks: there is no notice.
- A laptop removed and joined again shows its first date, not the latest. `admin.mjs record` has every join.
- "Never put it through a tunnel" is firm advice, and **a parent decides.** If one chooses otherwise, change "Before you start" 7 and step 7.
- "Before you start" 6 already says to try the update address on mobile data. With a name that works only at home, that must fail. Not from `8.md`, so left alone.

## May clash with

- **one-RT8**: the same `http.test.ts`, and mostly the same words in INSTALL.md. Where they differ, keep these: they give the commands in full and add the 0.2 step.
- **Anything that edits `laptopLine` in `parent-page.ts`**: M2, S2, P1/T9.1, T14.1, RT9, RT16, RT20. This adds one line after "Last picture" and one name to the line above it.
- **Anything that compares the overview exactly**: `access.test.ts` "the overview says when each laptop was last heard from", and `migration.test.ts`.
- **INSTALL.md** step 7 and the end of "Afterwards": C5, RT1, RT2, RT3, RT10.
