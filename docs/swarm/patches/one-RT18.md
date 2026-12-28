# RT18: a laptop offline for a fortnight, then back

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-RT18.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run here, with a stand-in for Chrome and for the server. DOCUMENTED: vendor page, linked below. GUESS: needs a laptop.

## What was wrong

1. **A heavy week away did not fit on the laptop.** Four hours a day with two windows is 3,360 pictures. The room was 3,000 pictures or 300 million characters. PROVEN.
2. **The page did not say when the 7 days begin.** They begin when a picture is taken, not when it arrives home.
3. **INSTALL.md said nothing about trips,** nor about two Google settings that can lock a child out where there is no internet.

A fortnight away breaks nothing by itself. The new test passed before any change.

## What was done with each 0.1 recommendation

| `18.md` | Done |
|---|---|
| Both `room` numbers | Built: 4,000 pictures, 600 million characters. README too. **This takes in T1.1:** do not apply T1.1 as well. T1.1 alone still loses 180 of these minutes |
| The words left in Patch 1 | Built, in the footer of the parent page |
| "Before a trip" | Built, in INSTALL.md after "Afterwards" |
| Leave the two Google sign-in settings empty | Built, INSTALL.md step 4 |
| `tune/5b.md` part A | **Not here. It is T5.1** in the tuning queue, with a better patch in `tune/5.md`. Still wanted before a real trip |
| `19.md` J1 and Fix 3 | Not here: they belong to `19.md` |
| "Quiet for 5 days" | Struck out by the judge. Not built |
| Patch 2, Missed 3, `14.md` patch A | 0.2 only |
| Tests 1 and 8 | Built |

Changes to the red team's words for INSTALL.md:

- The 0.2 sentences are left out: this is the 0.1 guide. **Put them back when 0.2 is merged.**
- "Older ones may sit on the laptop until it is home" is left out. Today the laptop drops them each minute, offline too. **If `19.md` Fix 3 goes in, add it back.**
- "20 minutes" is now a guide. The thing to wait for is "Still to arrive" going away.

## Proof

Before (`npx vitest run extension/test/parts.test.ts extension/test/worker.test.ts --maxWorkers=1`). The number is minutes lost out of 1,680, two pictures each:

```
× has room for a week away: four hours a day, two windows, ...
AssertionError: expected { small: 180, usual: 594 } to deeply equal { small: +0, usual: +0 }
     Tests  1 failed | 35 passed (36)
```

and `node parent/test/browser.ts`:

```
FAIL  both children on the first screen, then the whole day
      - waiting for getByText('Pictures are kept for 7 days from when they were taken, then deleted. ...
1 FAILED
```

After: all extension tests 74 passed, parent 19 passed, the browser script "All passed" (30 checks, with the small phone and very big text). Type check of `extension` and `parent`: ok.

Each number is needed. Put back one at a time:

```
3,000 pictures:          { small: 180, usual: 180 }
300 million characters:  { small: 0, usual: 594 }
```

The fortnight test: 14 days, two hours a day, lid shut between, the worker stopped every minute on two of the days. At home again it sends between 840 and 860 minutes, oldest first, from 7 different days, and is still joined. The shelf is empty but for the newest. With the age rule broken on purpose it fails: `expected 1692 to be less than 860`.

The patch goes on to a fresh clone and gives the same files. The whole suite was not run.

**Not proven:** the real database with 600 million characters, a real Chromebook left offline, and how long catching up takes. Nobody has followed the new INSTALL.md steps, and no test covers them.

The two Google settings: a number of days forces an online sign-in once it has passed, and empty means never on a schedule. DOCUMENTED, opened 22 December 2026, the page shows no date: https://support.google.com/chrome/a/answer/2657289?hl=en-GB

## Risks

- A laptop can now hold up to about 600 MB of waiting pictures for each child, not 300, and each child's account on the laptop adds as much again. INSTALL.md asks for well over 2 GB free. `tune/1a.md` would stay at 300 on a laptop with under about 3 GB free.
- Sizes are sums. `redteam/17.md` would measure real pictures first. The tuning queue chose "now, with the next build, but no release just for it".
- Above roughly 180,000 characters a picture (about 130 KB), a week this heavy still loses its oldest. Accepted.
- Past about 7 hours a day for a week, the server's 2,880 minutes a day still makes the rest wait. Accepted by the judge.

## What it may clash with

Dry runs of every other `one-*.patch` present at the time, on top of this one. All go on except one piece in each file named here. All are words side by side: keep both.

- **one-RT4:** the same footer line, its check in `browser.ts`, and INSTALL.md. The footer should read: "Pictures are kept for 7 days from when they were taken, then deleted. After a trip, look at the oldest day first. The children can see the same ones. They show what was open on a child's account, not who was sitting there."
- **one-RT2** and **one-RT11:** one piece each in INSTALL.md.
- **one-M1:** one piece in `extension/README.md`.
- **T1.1:** the same line in `shelf.ts`. Keep this one.
- **T18.2** moves the shared settings to `Leftajar`. The two sign-in settings go with them.
- `leftajar-next/trial` needs the same `room` line (`shelf.ts` 39) and footer. Not touched here.
