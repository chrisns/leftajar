# RT22: Google changing or closing the free account (tree two)

23 December 2026. From `redteam/22.md`, its judged section where the two differ. Base: `factory/two/base`. Patch: `two-RT22.patch`, apply with `patch -p1` from the tree root.
This carries `one-RT22` to the later tree, with one line added for 0.2. PROVEN: run here. READ: follows from the code. DOCUMENTED and GUESS: as in `22.md`. I did not open Google's pages again.

## What was wrong

The base had none of it.

| | Before | Now |
|---|---|---|
| `extension/src/address.ts` | Settings arriving without our server address, or with a blank one, stopped all sending, though the laptop knew the last address it used. PROVEN | It uses that address. A setting that is there still wins |
| INSTALL.md, before a real child | Nothing on two administrators, extra Google services, the birthday question, an outside homework copy, or the order for moving a child between units | New section "Before a real child has an account" |
| INSTALL.md, after | Nothing for a shut account | New section "If Google shuts an account, or Leftajar vanishes from a laptop", also listed as unproven. It says there are **no limits** until mended (0.2 fails open, READ), and what to do if neither parent can get into the console |

## Proof

**Before,** tests added, nothing else changed (`npx vitest run extension/test/worker.test.ts release/test/install-google.test.ts --maxWorkers=1`):

```
   × goes on sending when the managed address is missing 12ms
   × goes on sending when the managed address is blank 5ms
+     "what": "Sending: No server address. Check the managed settings.",
   × the account is made safe before a real child has one 4ms
   × if Google shuts an account the homework is moved the same day, and nothing makes it worse 1ms
      Tests  4 failed | 29 passed (33)
```

The "no limits" line was added after the sections. Its check failed first (`1 failed | 1 passed (2)`), then the line went in.

**After,** all extension and release tests, then types:

```
 Test Files  13 passed (13)
      Tests  185 passed (185)
extension/tsconfig.json: ok
extension/tsconfig.tools.json: ok
release/tsconfig.json: ok
release/tsconfig.tools.json: ok
```

**Second look, 23 December 2026.** Run again on a fresh clone with the corrected patch: the same 4 tests fail on the old code, all 185 pass with the patch, and every type check in the tree passes. With `??` in place of `||` the "is blank" test fails, so both tests earn their place. An earlier run of the 185, on a busy computer, had 1 failure whose name was not kept. The next full run of the same files had none.

What the second look changed: a line for when neither parent can get into the console, the wording of one code comment, and the risks and clashes below.

## Not built, on purpose

- **The line for a silent laptop** ("Its limits may not be working"): already T9.2 in the patch queue. The judge struck patch B in favour of it.
- **Saving the settings page:** the judge calls it optional.
- **The pretend-account tests** are already in `TEST-PLAN.md`. The questions for Google are for a parent to send.

## Risks

- A test of words proves only that the words are there. Nobody has followed these steps in Google's console.
- Moving files out of an account Google itself suspended is a GUESS.
- Clearing the server address no longer stops sending. Removing the Leftajar row does, as INSTALL.md says. The token goes only where it has already been sent, with one exception: a laptop joined again to a different server, whose settings vanish in the seconds before its first call. The base has the same sliver when Chrome is slow to answer. READ.
- A laptop joined by typing an address, then moved by the setting, goes back to the typed one if the setting vanishes, as it does in the base. Putting the last used address first would be worse: after joining somewhere new it could stay with the old server for good. Laptops set up by INSTALL.md never have a typed address. READ.
- A mistyped address still wins, and the laptop is quiet until it is corrected.
- That Chrome drops the setting but keeps the extension is read from its source (`22.md` [15]). Only our stand-in for Chrome was tested.
- YouTube is told to be off. B5 in the patch queue also asks about YouTube: answer the two together.

## May clash with

Dry run, one at a time on top of this patch: RT1, RT3, RT4, RT5, RT6, RT8 to RT18, RT20 and RT21 (those that touch the same files) reported no refused or fuzzed piece. Only the fit was tried, not their tests, and not several together.

In meaning:

- **RT13** also makes both parents super administrators. Keep one paragraph, and keep its "each of you, alone, takes Leftajar off".
- **RT13 and RT24** rewrite the "For a real child" line, which this patch leaves alone. It says to put the account in `Child 1` and then set the policies there. Merger: swap those two, so the unit is ready first (`22.md`, missed 3).
- **RT8** also asks for automatic domain renewal. Harmless twice.
- **RT3 and RT4** add settings to `address.ts` (`childId`, `mustJoin`). If Google's answer drops our settings those go too. This patch keeps only the address alive.
