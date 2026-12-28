# RT17: the home server down for a week

**Built, for the "two" base: one server fix (Fix 1) and two changes to words.** Checked by a second agent: the patch is right and unchanged, but two things these notes said were wrong and are corrected below. `redteam/17.md` asks for no INSTALL.md change. Patch: `two-RT17.patch`, `patch -p1` in the package root.

## What was wrong

| Where | When | Before | Now |
|---|---|---|---|
| `server/src/laptops.ts` | Server rebuilt, laptop joined again for the same child | A new random id, so the laptop **threw away every waiting picture, and in 0.2 the limits** | The same laptop and child get the same id on any server. Another child gets another |
| `extension/src/sign.ts` | Home has forgotten the laptop | "Pictures are not working. It is not your fault." Untrue: they are still taken and kept | "Pictures are on, but home has forgotten this laptop. A grown-up can click here." Real failures are still said first |
| `parent/src/child-page.ts` | Home does not answer | "Your grown-ups can see them." Untrue for new pictures | "Your grown-ups cannot see new ones just now. If something is wrong, please tell one." |

**The joined 0.1 (`leftajar/`) already has all three changes** (READ, 23 December: `placeOf` in `server/src/laptops.ts`, `forgotten` in `sign.ts`, the `problem` line in `child-page.ts`). Fix 1 helps only laptops that join after it, so **a child's first laptop must join that server or a later one.** When 0.2 is put on top of it:

- Keep the 0.1 side of those files. What this patch still adds is one 0.2 test, "home's disk died", in `extension/test/enforce/home.test.ts`.
- **Keep `refile` too.** `leftajar/` has it beside Fix 1, as a second guard for a laptop whose id does change. An earlier form of these notes said not to have both. That was wrong.

**Why it is needed in this base.** It has neither cure, and `refile` alone would leave 0.2's limits wiped, because 0.2 forgets them when the id changes. No queue row owns that.

## Proof (PROVEN by running, with stand-in browsers; nothing on a Chromebook or a real server)

**Before:** the new tests on the untouched base, plus a temporary test of the real worker against the real server and database, rebuilt empty.

```
× home's disk died: joined again for the same child, the limits stay and what was played still arrives
    expected [] to deeply equal [ 1 ]
× keeps pictures when the server forgets it, and sends them after joining again
    Received: "Pictures are not working. It is not your fault."
× a server rebuilt with an empty database gives a laptop its old place, and another child a different one
× rebuilt server, joined again as juniper
    same id false, waiting: 20, oldOnJuniper: 0
      Tests  4 failed | 47 passed (51)
FAIL  the child's page when home is out of reach
      waiting for getByText('Your grown-ups cannot see new ones just now. ...')
```

**After:**

| Run | Result |
|---|---|
| `vitest run server/test extension/test parent/test contract/test` | 34 files, 343 passed. Two of these were the temporary test: all 20 pictures arrived for the same child, none for another |
| `parent/test/browser.ts`, `parent/test/control-browser.ts child`, `extension/scripts/browser.ts` | All passed |
| `typecheck.mjs contract server extension parent proof` | All ok |

**Again by the second agent, on a fresh clone without the temporary test:** 33 files, 341 passed. All three browser scripts and every type check passed. With the three source files put back to the base and the new tests kept: 3 failed, 46 passed, and the child's page check in `parent/test/browser.ts` failed. So each change has a test that needs it.

**Broken on purpose:** "forgotten" put before "failing", and the child left out of the id. 4 failed, 45 passed (run again): two new tests and two old tests with another child. Put back.

## The rest of 17.md

| Item | Answer |
|---|---|
| Fix 2, slow server clock | S1, queued |
| Fix 3, a watcher | T23.4. No code |
| Fix 4, "No word" | T14.1 |
| Fix 4, the cover's words | **In the queue after all:** T15.1's patch (`tune/15.md`) changes that line. `one-RT17.md` did not say so |
| Fix 5, more room | T1.1 |
| Fix 6, the card for parents | T7.5 |
| Fix 6, the rebuild page | Words for a parent, not code. Corrected text is in `one-RT17.md` |
| Missed A, warn about another child's code | T12.4 and TU5. Both saved patches have the sentence |
| Missed B and D | Accept |
| NE5, NC1 | Queued. `two-NE5.patch` and `two-NC1.patch` exist and this patch goes on after each |

## Risks

- **0.2, after a rebuild (by reading):** the laptop keeps its limits but the new server has none. The parent page says "No limits", a yes to more time is refused, and the parents cannot see their own list of sites, until limits are saved again. The answer is a step on the rebuild page: photograph "Your limits", then set them the same day. **Ship NE5 and NC1 with 0.2**, or an old question stays stuck and the first new limits may be ignored.
- **NC1 does not close that trap completely (PROVEN with a temporary test, both patches on).** The rebuilt server numbers its first limits 1. A laptop that still holds its own number 1 sees the same number and keeps the old ones, and nobody is told. It happens only if a parent saves limits **before** that laptop has joined again and been heard from. Saved after, they were taken. A laptop holding 2 took them either way. Before this patch the laptop's old limits were wiped, so the new ones always arrived. Keeping the old ones is still the better of the two. **No code:** the rebuild page must say "join each laptop first, wait until it has been heard from, then save the limits. If you saved them earlier, save them once more." `redteam/17.md` says NC1 removes the trap. Not when the numbers are equal.
- It rests on the same `childId` in `household.json`. Keep a second copy of that file. A changed one deletes, as today.
- The id is now guessable from the install id. It is not a secret: the token is.
- Lower on the child's page the general rule "Your grown-ups can see the pictures" still shows. T13.1 rewrites that list.
- Whether ChromeOS shows the longer sign whole is a GUESS. Look once in the VM.

## What it may clash with

It goes on alone, and after each of NC1, NE5, NE10, NE15, NE17, NP9, RT4, RT5, RT8, RT13, RT14, RT16, RT18, RT20, RT22, RT24, T3.3, T9.2, T12.6, T13.2, T15.1, T17.2, T17.3, TU6 and TU12: with the three below, every saved `two-` patch on 23 December that touches the same files. Tests were run only on the join with NC1 (all passed, apart from the temporary test of the trap above). Three need one line by hand:

| After | Line | Write |
|---|---|---|
| `two-RT21` | the title in `sign.ts` | `!data.joined ? signs.new : failing(state) ? signs.bad : data.refused ? signs.forgotten : signs.on` |
| `two-RT3`, `two-RT9` | the `INSERT` in `join()`, `laptops.ts` | pass `placeOf(input.installId, child.childId)` where they have `randomUUID()`, keep their other lines |

T12.2 and T13.1 rewrite the top of the child's page: keep the same `problem` condition there.
