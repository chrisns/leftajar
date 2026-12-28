# T18.2. One card for a child's laptop

**Built. Words in `INSTALL.md` and one small test. No product code.** Patch: `one-T18_2.patch`. Apply in `leftajar/` with `patch -p1`. **It is the full cure for FIX-QUEUE C5: put it in instead of `one-C5.patch`.**
PROVEN: run or read here. DOCUMENTED: a vendor page, linked in `tune/18.md`. GUESS: neither.

The patch in `tune/18.md` was made from an older guide: 3 of its 8 parts are refused by the base. This is that patch redone by hand.

## What was wrong

| Was | Now |
|---|---|
| A real child's set-up was a list that sent the parent back through the whole guide (3,222 words) | A card: the day before, eight rows with the child, and what to do if it goes wrong. The part used beside the child is 509 words |
| Shared settings were set on `Trial` only, so each child's unit needed them typed again and could quietly differ from the one tested | Set once on `Leftajar`. Each unit should say **Inherited** (DOCUMENTED, not tried) |
| The package needs ChromeOS 140. The guide never said so. An older laptop shows the policy and no extension, with nothing to explain it | An update check in step 5, and a row in step 6 |
| The list restarted the server without sending it the new household file (C5) | `./secret.sh`, then restart. The child gets a new `childId`, and no made-up child is renamed |

The card differs from `tune/18.md` where the base or later work was better: **Choose your setup** and **Limit who can sign-in** are named as in step 5, server jobs point to the server's README and never to `deploy/`, **Join another laptop** is given too, and a wrong name means sign out at once.

## Proof

`release/test/install-card.test.ts` checks that:

1. the ChromeOS version in the guide is the one in `manifest.json`
2. shared settings go on `Leftajar`
3. words the card promises are in the product's code
4. the day-before jobs are all there, in order, with no `deploy/`

It cannot show that the steps work. Before, on the base guide (`npx vitest run release/test/install-card.test.ts --maxWorkers=1`):

```
AssertionError: step 5: expected '## 5. Add the pretend child to a la…' to contain 'version 140 or newer'
AssertionError: expected '### The settings around it…' to contain 'choose `Leftajar` on the left, not `T…'
AssertionError: the card says "Set up Leftajar": expected false to be true
AssertionError: -1,-1,-1,-1,-1,-1,-1: expected false to be true
Tests  4 failed (4)
```

**After: not run yet.**

The patch applies to a fresh clone, and the result is identical to mine.

**Not done:** nobody has followed the card. Nothing was tried in Google Admin, on a Chromebook or on a server in use. The whole suite was not run.

## Risks

- **Ten minutes is a GUESS.** `tune/18.md` puts it at 8 to 20. The guide says nobody has timed it.
- **Two things could sink the card, and only a parent can try them:** whether a managed account can be added to a laptop that a Family Link child owns (M6.1), and whether settings on `Leftajar` arrive together with the extension's own row on the child's unit. Both are in the guide's unproven list.
- Once a real child is joined, a change on `Leftajar` reaches them at once. The guide says to try it on `Trial` first with **Override**.
- It depends on three headings in the server's README: "Put a release of the extension on it", "Change the household or the passphrase" and "Look at it".

## Clashes

**Order: RT15, T6.3, then this.** That stack goes on with nothing refused. Each other patch was also tried alone on the base with this one after it:

| Patch | Where | Do |
|---|---|---|
| **C5, C6** | The real-child list | Leave out C5, and C6's change to `INSTALL.md`. This replaces both |
| **RT2, RT3, RT5, RT6** | They set **Allow/block mode** with `Trial` chosen. That would never reach a child | Change to `Leftajar` when joining. The new test fails on purpose until it is. In RT2 the top table and the card also need placing by hand |
| RT1, RT20 | Step 5, item 1 | Keep both |
| RT13 | Just above the real-child paragraph | Keep both |
| RT16 | The unproven list | Keep both |
| RT15 | None refused | Its "Allow two sittings" says much the same as the new table. Drop all of it but the 24 hours and the best place to stop |
| T17.1 and other new rows in the settings table | None | They go in once, and are shared |

E14, R2, RT4, RT7 to RT12, RT18, RT21, RT22 and RT24: nothing refused. The 0.2 copy, `leftajar-next/trial/INSTALL.md`, needs the same change by hand.
