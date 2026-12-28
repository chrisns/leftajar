# RT8: a stranger who gets the public address

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-RT8.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run here. READ: follows from the code. DOCUMENTED: see the links in `redteam/8.md`.

## What was wrong

**1. A refused upload blocked the connection for whoever used it next (change I).** The server answered "no" without reading the body, and left it sitting in the connection. The next call on that connection got no answer. PROVEN, and no longer the GUESS that `redteam/8.md` row 9 calls it. It fails at 300,000 bytes and up. 100,000 and below were fine. A family picture message is about that size, so it does not need a stranger: **a laptop you have just removed can do it too**, by sending one waiting minute. That Traefik would hand such a connection to a parent's phone is still a GUESS. The cure is one line, copied from 0.2.

**2. INSTALL.md left out what the red team tells the parents.** Neither queue has an item for these.

## What was done with each recommendation

| `8.md` | Done |
|---|---|
| A. The family server is never public | INSTALL.md, "Before you start" 7. Step 7 no longer suggests it may be reachable from outside. The two-name plan was already in the base |
| B. Test from outside, and from guest Wi-Fi if there is one | INSTALL.md, "Before you start" 7. Added a run at home that must say `ok`, so a mistyped command cannot pass as safe |
| C. Made-up passphrase and a name for each parent | INSTALL.md, "Before you start" 5 |
| Row 4. Protect the domain name | INSTALL.md, "Before you start" 8 |
| Step 2. Bookmark the https address at home | INSTALL.md, step 7 |
| Row 7. Locked out may be somebody else | INSTALL.md, end of the new section |
| E. A known passphrase or a lost phone | New section in INSTALL.md. `8.md` asked for it in the server's README: **copy it there.** Step 5 of the recipe is 0.2 only, so left out |
| F. Correct the comment in `sign-in.ts` | **Not needed.** The base now counts each typed name apart, so the limit no longer shows which names exist |
| I. Clear refused uploads | `server/src/http.ts`, with a test |
| D, H, "sign out everyone" | Struck out by the judge. Not built |
| G. Show when each laptop joined | **Not here.** `8.md` lists it under "Before 0.2 reaches a child". It is in neither queue, so somebody must add it. Until then `admin.mjs record` shows when each one joined |

## Proof

New file `server/test/http.test.ts`, using one real kept-open connection, against both servers, at 30 kB, 300 kB, 1 MB and 4 MB.

Before (`npx vitest run server/test/http.test.ts --maxWorkers=1`):

```
 × a body refused unread does not hold up the next call on the same connection 2143ms
AssertionError: after /api/signIn, 300000 bytes: expected 'no answer' to be 'HTTP/1.1 200 OK'
      Tests  1 failed | 1 passed (2)
```

After:

```
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

The second test, uploads cut off half way (`8.md` test D, in small), passed before the change as well. It is there because the change touches how a body is read.

- Type check: `server/tsconfig.json: ok`, `server/tsconfig.tools.json: ok`.
- All server tests: `6 passed (6)`, `41 passed (41)`. That run was before the second test was added. The new file was run again after.
- The patch applies to a fresh clone, and the result is the same as the working copy.

INSTALL.md is words only. **Nobody has followed the new steps.** The outside check was not run: it needs a parent, a computer and a phone's hotspot.

## Risks

- The server now reads a refused body to its end and throws it away, up to Node's own time limit for a request. It uses line, not memory. READ.
- "Never put it through a tunnel" is the present choice (G45) and what `8.md` and `deploy/README.md` advise. If that changes, "Before you start" 7 changes.
- Test C through a real Traefik is still to do.

## May clash with

- **Patches one-RT1 and one-RT3:** one hunk each in INSTALL.md step 7, beside the lines changed here. Keep both sets of words.
- **one-RT10 and one-RT2** also have one hunk each that needs joining by hand in INSTALL.md (near step 7, and "Keep the old account"). C5, C6, RT4 and RT6 went on cleanly in a trial over this patch. Later patches were not tried.
- **C7** changes how `admin.mjs` is run. The new section points to `deploy/README.md`, so it follows.
- **`tune/5b.md` C and `tune/8b.md`** touch `http.ts` nearby. No clash of purpose.
- **0.2** already has the same two lines in `http.ts`. Keep one copy.
