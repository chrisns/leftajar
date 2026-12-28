# RT15. A parent sets it up late at night, following INSTALL.md

22 December 2026. **Built. Words and one small test, no product code.** Patch: `one-RT15.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run here, or in the VM reports. READ: follows from our code. DOCUMENTED: a vendor page, below. GUESS: neither.

The patch at the end of `redteam/15.md` was made from an older guide. Four of its nine parts no longer fit (`one-C5.md`), and some of its words are now untrue. So this is redone by hand against the base.

## What was wrong, and what changed

| `15.md` | Was | Now | Mark |
|---|---|---|---|
| 1, and Missed A | Item 5 said "Follow `deploy/README.md`". On a server that is already running that could replace the picture key, move both servers and change DNS | Look at `/health` first. If it says `ok`, run nothing in `deploy/`. Commands come from the server's README | READ |
| 2, and Missed B | "The first release fixes it for good" | One name, home only. The tool refuses another until `history.json` is changed too | PROVEN, below |
| 3, D | "Leave it overnight" | Sign out whenever you walk away. If an update is put off, sign out and in | Sleep times DOCUMENTED [1]. Signing in making Chrome look: PROVEN in the VM with a plain test extension only |
| 5 | A check on mobile data that must fail | The check is on the home Wi-Fi | READ |
| 6 | Nothing said it takes two days | Two sittings, stopping after step 4 | Google's 24 hours DOCUMENTED [2][3]. "Two hours" is a GUESS, from `tune/18.md` |
| 7 | Three tests and midnight look like failure | "No word", "Not in use" and "No pictures yet today" are said beforehand | READ: `minute.ts`, `day-view.ts`, `parent-page.ts` |
| 8 | A stranger's name appears on a child's laptop | Ask them to save and sign out, and tell them why | |
| 10 | No sign-in name or passphrase, phone left on mobile data | Points to "Sign in", and says both must be on the home Wi-Fi | READ |
| E | Only the signing key was backed up | The other files in the folder too | READ |
| Backing out | "Within hours, or at once with Reload policies" | Sign out stops it at once. Removal is at the next sign-in. Plain Block only turns it off | DOCUMENTED [4] |
| Small ones | A password box, the set-up tab, "STILL TO DO" | One sentence each | READ. Whether the box exists is not known |

One change is mine: the sign-out rule is in step 5, where the danger starts, not only in step 9. `never-ship.txt` no longer asks for the family address, because it is the same name and the tool checks that already (`check-package.ts`).

**Left out on purpose**

- Already in the base: the exact Update URL choice (hole 9), and which menu names were checked.
- Built by others: lock on sleep (RT4), the steps for a real child (C5), "update ChromeOS first" (T18.2).
- **0.2 only:** step 8b, "see a limit work", and "never update the server or move a real child in the evening". Nobody has built these here. They must go in the 0.2 guide, after NP1.
- **Before releasing:** do not make release 0.1.0 until the "Before 0.1 ships" list is done (Missed C). The guide does not say this, because it will be untrue by the time anybody follows it.

## Proof

`release/test/install-evening.test.ts` checks that the words the guide promises are in the product's code, that the family and update addresses are the one in `settings.json`, and that nobody is sent to `deploy/` or told to leave a laptop on overnight. It cannot show that the steps work.

Before, with the base guide:

```
AssertionError: INSTALL.md says "Set up Leftajar": expected false to be true
AssertionError: Family address: expected false to be true
AssertionError: keeps away from deploy/: expected false to be true
Tests  3 failed (3)
```

After, `npx vitest run release/test --maxWorkers=1`, then `npm run typecheck -- release`:

```
Test Files  2 passed (2)
     Tests  47 passed (47)
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
```

**Moving the address (test 6b in `15.md`):** a throwaway test with a throwaway key released 0.1.0, changed `baseAddress` in `settings.json` and saw the refusal, changed `history.json` too, restaged, and released again. `update.xml` had the new address and the next version was 0.1.1. `1 passed`. It is not in the patch: T6.2 brings the same test.

The patch applies to a fresh clone, and the result is identical to mine.

**Not done:** nobody has followed the guide. Nothing was tried on a server in use, in Google Admin or on a Chromebook. The whole suite was not run.

## Risks

- **The server's README, "Change the address", still leaves out `history.json`.** Item 1 points there, so **put T6.4 in with this.**
- "Sign out and in" for a late update is unproven with Leftajar, and marked so. If it fails, the parent stops for the day.
- The guide depends on three headings in the server's README: "Put a release of the extension on it", "Sign in" and "Change the address".

## Clashes

The tuning queue puts this first in `INSTALL.md`, so **apply it before the others.** I tried it after each other INSTALL patch that existed at the time.

| Patch | Where they meet | Do |
|---|---|---|
| RT1, RT6 | The step 8 table | Keep both. RT6 also meets the list at the end |
| RT8, RT9, RT12 | "Before you start" | Keep both, on top of my items 5 and 6 |
| RT8, RT10 | First line of step 7 | Must say laptop **and phone** |
| RT13 | "Backing out", item 1 | Join by hand |
| C5, C6, RT2, RT3, RT4, RT5, RT7, RT11, RT20 | None | |
| **T6.3** | Item 1 only. Its costs and Docs test fit | Keep my item 1, and add its two sentences about name levels and a tunnel |
| **T18.2** | Three of its eight parts are refused, the same as on the base | Its table of times and my "two sittings" say much the same: keep its table, and my sentence about stopping after step 4 |
| C12, T22.1 | They change when "STILL TO DO" is printed | If the line goes, my test fails on purpose. Take the sentence out of step 9 and the row out of the test |
| M2 | The parent page's words about a late update | They agree |

The 0.2 guide (`leftajar-next/trial/INSTALL.md`) needs the same changes. Not tried there.

## Sources, opened 22 December 2026 through a page summariser

1. Sleep times, undated: https://support.google.com/chromebook/answer/2587994
2. New users, updated 17 December 2026: https://knowledge.workspace.google.com/admin/users/add-an-account-for-a-new-user
3. Policy changes, undated: https://support.google.com/chrome/a/answer/2657289
4. Removing and blocking extensions, undated: https://support.google.com/chrome/a/answer/6177447
