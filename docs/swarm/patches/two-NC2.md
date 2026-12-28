# NC2. A stored ask for a site that later joins the help list

22 December 2026. Built. Server only: `server/src/control/asks.ts`, `server/src/control/clean-up.ts`, and one new test in `server/test/control/asks.test.ts`. The base did not have it.

## What was wrong
The reply to `control` is checked on its way out, and an ask may never name a help site. An ask stored before its site joined the list broke that rule, so the whole reply failed: orders, asks and flags, for every child, until the ask was a week old.

## The change
- `asksToShow` leaves such an ask out.
- `answerAsk` refuses it as "No such question", the same words as for one that has expired. It does not say why.
- Clean-up deletes it, at start and every hour. A new list comes with a new version, so the row normally goes as the server restarts. The other two are the safety net.
- An answer already given is still told to the child for its week. It names no site.

## Proof (PROVEN, run here)
The test stores two asks for a help site (one waiting, one answered) as an older version would have, beside an ordinary ask for time.

Before the change:
```
ApiError: Something went wrong          (the control call)
"path": ["children", 0, "asks", 0, "ask", "url"]
"message": "Send the output of reportableUrl(), and never a help site"
Tests  1 failed | 6 passed (7)
```
After: `Tests  7 passed (7)`.

Each part taken out alone makes the test fail:

| Taken out | Result |
|---|---|
| Leaving it out of the list | the control call fails as above |
| The refusal | `promise resolved "{ askId: 'ask-2', says: 'no' ...}" instead of rejecting` |
| The delete | `expected [ 'ask-1', 'ask-2', 'ask-3' ] to deeply equal [ 'ask-1' ]` |

All server tests: 13 files, 99 passed. Type check of `server`: both settings files ok. The patch applies to a fresh clone with `patch -p1` and gives the same tree. No browser or laptop was used.

## Risks
- A waiting ask vanishes from the parents' page with no answer. The site is open anyway, so nothing is lost.
- Clean-up now opens every stored ask, a handful at most. An ask that cannot be unsealed would stop clean-up, and so the start. Before, it broke the control call instead. This needs a damaged row: the key itself is checked first.
- An answer kept by 0.2 holds the whole answer, address too, for up to seven days. Not touched here.

## Clashes
- **two-NC4.patch**: tried. Two hunks need joining by hand, no conflict of meaning. In `clean-up.ts` keep `cleanAsks(core, oldest)` first, then NC4's new line for `ask_answers`. In `asks.test.ts` merge the imports and keep both tests.
- **NC3** (when built) changes `sayYes` in the same file. This patch now hands it the opened ask.
- **tune/15.md** changes the same lines of `asksToShow`. Keep `!isForHelp(ask)` in the filter.

## Seen on the way, not mended
The same thing can happen to saved **rules**. If a parent has a rule for a site that later joins the help list, `whatIsWrongWith` finds fault with the stored rules, so a laptop refuses that version when it next fetches it, and a new save is refused until the parent removes the rule. The page says why, so it is less bad than NC2. PROVEN by reading (`contract/src/rules.ts` 104, `extension/src/enforce/link.ts` 185, `server/src/control/rules.ts` 77), not run. I did not find it in FIX-QUEUE.md or must-fix.md.
