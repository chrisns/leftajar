# RT15 for 0.2 and 0.3. A parent sets it up at 22:00, following INSTALL.md

23 December 2026. **Built. Words and tests, no product code.** Patch: `two-RT15.patch`, with `patch -p1`.
PROVEN: run here. READ: follows from our code or files. DOCUMENTED: a vendor page. GUESS: neither.

**A second reader tried to break it and changed step 8b in four places and item 5 in one**, marked "Second reader" below. The rest stood.

The base had none of `redteam/15.md`. Neither queue has these items, except as listed under "Left out". `one-RT15.patch` did it for 0.1: three of its ten parts did not fit here, and some of its words are untrue for this base. This is the same work redone, plus what 15.md asks for 0.2 alone.

## What was wrong, and what changed

| `15.md` | Was | Now | Mark |
|---|---|---|---|
| **4** | No step sets or proves a limit | **Step 8b, "See a limit work"**: 15 minutes, the warnings, the shut game, homework open, a hotspot, 5 minutes more. No real child until all are seen | PROVEN in tests with a made-up Chrome. Not on a Chromebook |
| "The same evening with 0.2" | Nothing said when to update the server or move a child | Never in the evening once a real child uses it, and why: the old server will not start on a newer database | READ, `server/src/db.ts` |
| "Still tests for 0.1.0" | The guide looked for 0.1.0, then 0.1.1 | 0.3.0, then 0.3.1. It releases with `npm run release -- 0.3.0` | PROVEN, below |
| 1, A | "Follow `deploy/README.md`" | `/health` first. If it says `ok`, run nothing in `deploy/` | READ |
| 2, B | "The first release fixes it for good" | One name, home only, and what the tool refuses | READ here. Run for 0.1 in `one-RT15.md` |
| 3, D | "Leave it overnight" | Sign out whenever you walk away. For a late update, sign out and in | Sleep times DOCUMENTED. Signing in making Chrome look: seen with a plain test extension only |
| 5 | A mobile-data check that must fail | The check is on the home Wi-Fi | READ |
| 6, 7, 8, 10, E | Two days, tests that look broken, a strange name, no sign-in name, one file backed up | One or two sentences each, as in 0.1 | READ |
| 9 | "Always use the installation URL" | The choice by its name, in the 0.1 base's words | DOCUMENTED |
| Backing out | "Within hours, or at once with Reload policies" | Sign out stops it at once. Plain Block only turns it off | DOCUMENTED |

**The version number is a find of mine.** After any 0.1 release, plain `npm run release` adds one to the old number, so 0.3's code would go out as, say, 0.1.8. Saying the number works whether or not there has been a release. PROVEN with `nextVersion`.

**Three changes to the judged step 8b**

- Limits are saved before the game is listed. The list of sites refuses until a child has limits.
- It does not depend on NP1, which is not in this base. The parent reads which kind of day the page says today is, and sets that one. If it is wrong, the test still works, and a real child's limits should start tomorrow.
- The fun shutting times are left alone unless one is close. Setting them early can be refused: "Fun closes before it opens".

**Second reader: step 8b as first built could not be finished as written**

- **It left out the last tap.** Choosing "5 min" only picks the amount. Nothing is sent until **Give 5 min**. READ, `sheets/give.ts`. The test now checks that button too.
- **It asked for a Google document.** An account on Cloud Identity Free may not be able to make one (`docs/platform/21.md`: not settled). The parent would have been stuck at "do not go on". It now uses `bbc.co.uk/bitesize`, listed as Homework, which also tries the parent's own list.
- **The hotspot could prove nothing.** Some phones pass on the home Wi-Fi through their hotspot (GUESS), so home would still answer. The phone's Wi-Fi is now turned off first, and both go back on it after.
- **Saving the two sites** is now said.
- **"If the server is older"** gave no way to tell. Now: build it from the same code as the release.

## Proof

`release/test/install-evening.test.ts` checks that the words, buttons and headings the guide promises are in our code, and that nobody is sent to `deploy/` or told to leave a laptop on overnight. `extension/test/enforce/install-step.test.ts` does step 8b against the real rules and the real server, with a made-up Chrome, starting from the first limits the parent page offers.

Before, both new tests on the untouched base:

```
AssertionError: INSTALL.md says "Set up Leftajar": expected false to be true
AssertionError: step 8b says Set limits: expected false to be true
AssertionError: the first release says its number: expected undefined to be defined
AssertionError: Family address: expected false to be true
AssertionError: keeps away from deploy/: expected false to be true
AssertionError: expected '' to contain '"Today\'s fun time is used up"'
 Test Files  2 failed (2)
      Tests  6 failed (6)
```

The last one fails because the guide lacks the step. The product already did all of it. So I also broke the product in a throwaway copy, making a laptop forget its limits when it cannot reach home:

```
Expected: "chrome-extension://fake/not-open.html#https://cloudgame.example/game/race"
Received: "https://cloudgame.example/game/race"
      Tests  1 failed (1)
```

That break was run by the first builder, before Bitesize replaced the document. It was not repeated.

Run again by the second reader on a fresh clone with the corrected patch. With the base guide put back: 6 failed, the same six messages. With the new guide, the two new files, then `vitest run release/test extension/test/enforce`, then the types:

```
      Tests  6 passed (6)
 Test Files  9 passed (9)
      Tests  120 passed (120)
release: ok   extension: ok
```

The patch applies to a fresh clone, and the result is identical to mine.

**Not done:** nobody has followed the guide. Nothing was tried on a Chromebook, a real hotspot, a real server or in Google Admin. The other extension tests and the whole suite were not run. The second reader opened two Google pages again, through a page summariser, on 23 December 2026. [Removing and blocking](https://support.google.com/chrome/a/answer/6177447) and [sleep times](https://support.google.com/chromebook/answer/2587994) agree with the guide. The other DOCUMENTED marks rest on the links in `redteam/15.md` and `one-RT15.md`.

## Left out on purpose

- **Built by others:** lock on sleep (RT4), the ordered steps for a real child (C5), NP1, costs and address changes (T6.3, T6.4), the card for a child's laptop (T18.2), other sites' pop-ups (T17.1), a quiet laptop (T23.3).
- **Not in 15.md:** the 0.1 base's better licence, pin and "Choose your setup" steps. They come when 0.2 is joined to the finished 0.1.
- **Before any release:** finish the fix list for that version (Missed C).

## Risks

- The guide names 0.3.0 in five places and 0.3.1 in two. If the first release of this code has another number, change them together: a test checks that they agree. It is not compared with `extension/package.json`, because a release changes that file before it runs the tests and would then refuse itself.
- If a button in step 8b is renamed, a test fails and the guide must follow.
- If the homework-by-context work changes what a listed game or a listed homework site does, step 8b must be read again. It uses only those two.

## Clashes

Apply this before the other INSTALL.md patches, as the patch queue says. I tried the INSTALL.md part of each one that existed on 23 December, on top of mine:

| Patch | Result | Do |
|---|---|---|
| RT3, RT5 | Goes on | |
| RT6 | Goes on | Its "The day the limits start" is for a real child, and step 8b is for the pretend one. Keep both |
| RT8 | 2 of 3 parts refused | Add its new lines after my items 5 and 6. Step 7 must say laptop **and phone** |
| RT9 | 1 of 5 | Add its item 7 after my item 6 |
| RT1, RT10, RT13, RT16, RT4 | 1, 2, 1, 2 and 1 parts refused | Each goes on the bare base, so these are clashes with mine: neighbouring lines in the "You see" table, "Backing out" item 1, the table under "Afterwards" and the unproven list. Keep both, by hand |
| RT12, RT21 | 3 and 1 parts refused (tried by the second reader) | The same: each goes on the bare base. Keep both, by hand |
| `one-RT15` | Same places | When 0.2 is joined to 0.1, keep this one's version numbers, step 8b and step 9 item 3. Whether an update waits for a quiet minute depends on which `update.ts` is kept: here it does |
| C12 | Changes "STILL TO DO" | If the line goes, my test fails on purpose. Take it out of step 9 and the test |

Clones deleted.
