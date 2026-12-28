# T9.1: already built in the base

23 December 2026. **No patch. Nothing changed.** The base holds the whole of `tune/9.md` section 3, plus the later per-child reading (rest of P3) and the midnight case (rest of P5).

## Where it is

| T9.1 part | In the base |
|---|---|
| Alarm within 20 seconds, 40 at worst | `parent/src/entry-parent.ts`: every call ends after 20 s. The overview and then the days give the 40 |
| True ages on waking | `parent/src/parent-page.ts`: ages counted by `Date.now()`, page redrawn on `visibilitychange`, "Checking" after 1 s once 90 s old |
| Faults above the picture | `nowCard`: the alarm sits under the name. Words are the `redteam/20.md` ones |
| P1, P7 (parent page), words of P3 and P5 | "Pictures not loaded yet", the alarm names the day, strips keep their place |

## Proof (PROVEN, in a headless browser with a pretend household, clone `factory/late/T9_1`)

As found: `npm run typecheck` all ok; `node parent/test/browser.ts` "All passed"; `parent/test/pages.test.ts` 36 of 36.

Each behaviour broken in turn, then put back:

| Broken | Result |
|---|---|
| Time limit on calls removed | FAIL "the phone slept, and now home never answers" and "home never answers an open page, then does": no "Cannot reach home" |
| Ages counted by `performance.now()` | FAIL "the phone slept...": "just now" shown 3 times, 0 expected |
| No redraw on waking | FAIL the same check, 3 !== 0 |
| Fault moved under the picture | FAIL "the card says what is wrong, above the picture": "the fault is under the picture" |
| Unread day called empty | FAIL "a day not read yet...": "says there are none", 2 !== 0 |

Afterwards the checks named above passed again and the clone matched the base (`diff -rq`, leaving out node_modules, dist and shots).

## Still open (not code for this item)

- Nobody has tried it on a parent's phone. `tune/9.md` section 6, hand test 1 (open at home, lock, leave Wi-Fi range, wait ten minutes, open).
- By reading only (GUESS): a phone woken more often than every 20 s keeps replacing the call in flight, so the red alarm waits. "Checking" and the true age still show, so nothing false is said.
- `tune/9.md` section 5 also asks for `redteam/7.md` patch A (a help search must not be the picture on this card). Not checked here.
- 0.2 has its own row, T9.2.

## Clashes

None: no file changed.
