# TU1. Permanent tests for U1, U2 and U3, and two mends

22 December 2026. Patch: `one-TU1.patch`, applied in the package root with `patch -p1`.
PROVEN: run here, on the pretend Chrome. Nothing was tried in a real browser, the VM or on a Chromebook.

## The easiest way to merge

Two other patches carry the same mends, with the same lines. **Put each mend in once:**

1. Apply `one-RT11.patch` (U2) and `one-RT21.patch` (U3).
2. From this patch take only the two new files: `contract/test/addresses.test.ts` and `extension/test/left-out.test.ts`.

PROVEN: with RT11, RT21 and these two files, contract and extension give 135 passed. If RT11 or RT21 is left out, use this patch whole.

## What each row found

| Row | On the base | Now |
|---|---|---|
| **U1** a search for help | **Already right.** The plan's "fails today" is out of date | Tests only |
| **U2** a very long address | **Real fault.** Cut just after `/.` or `/..` (or `%2e` for a dot), it read differently the second time. The document beside it was lost too, every minute | One line in `contract/src/address.ts`: the cut address is read once more |
| **U3** Chrome will not let us look inside | **Real fault.** Ordinary pages were "Not pictured" for ever and nobody was told | The alarm that already exists comes on after 30 such minutes, and one picture clears it |

## A parent should agree to U3 first

`redteam/21.md` asks for this. After the alarm, a parent learns that Chrome refused **some** ordinary page, never which. A help site, bank, sign-in, password box or new tab neither adds to the count nor clears it. If the answer is no, take `|| data.blindMinutes >= blindAfter` out of `send.ts` and the two U3 tests that expect the alarm. It has not been agreed.

## Proof

**Before** (31 new tests on the base): 10 failed, 21 passed. All of U1 passed.

```
× still pictures the document beside a very long address cut just after "/."     (also "/..", "/%2e%2e")
  AssertionError: expected [] to have a length of 1 but got +0
× a very long address cut just after "/." reads the same the second time          (also "/..", "/%2e", "/%2e%2e", "/%2E.")
× says pictures are not working after 30 minutes of an ordinary page it cannot look inside, not 29...
  -   "!", "Pictures are not working. It is not your fault.", true
  +   "", "Pictures are on. Click to see them.", false
× says it at the very last minute of 20 refused, 60 on a help site and 10 refused
```

`/%2` and a plain 3,000 character path were never at fault, so those tests passed before too.
With the U2 mend alone: 2 failed, 29 passed, both U3.

**After:** all of contract and extension, and the server's picture and access tests: 146 passed. All 11 type checks ok. The other server, parent and release tests were not run.

**The tests can fail.** Each fault was put in, then taken out:

| Fault | Result |
|---|---|
| Search check off | 12 fail: all ten search sites, and the whole-laptop test twice |
| Any address with `?q=childline` counts | 4 fail, the game among them |
| "samaritan" caught as well as "samaritans" | 10 fail |
| Yahoo's row broken | 1 fails |
| Help sites count towards the alarm | 2 fail |
| Alarm at 29, or at 31 | 2 fail each time |
| A picture does not clear the count | 1 fails |
| A help site clears the count | 1 fails |

The patch goes on to a fresh clone of the base and gives identical files.

## One existing test changed

"Cannot be told apart" compares all that is saved, so it noticed the new count. That one number (`blindMinutes`, never sent) is taken out of the comparison. The rest is as strict as before. `21.md` said this would be needed.

## Risks

- For a cut just after `/..`, the parent sees the address of the folder above. Very rare.
- False alarms for U3: half an hour on the Chrome Web Store, on "No internet" pages, or in one game too busy to answer, with nothing else pictured. The next picture clears it.
- It cannot see a loss of only some pages: one good picture clears the count.
- U1 covers only the search sites we list. Startpage, for one, is still pictured (see `one-C1.md`).

## Clashes

Tried after each of the other 92 patches there. The rest fit.

| Patch | Where | Do |
|---|---|---|
| **RT11, RT21** | The same mends | As above |
| E2, E6 | `extension/src/page.ts` | Join by hand. `one-RT21.md` gives the lines for E6 |
| E10, M1, TU3 | One line of `extension/README.md` | Keep both |

**0.2:** `leftajar-next/trial` needs both mends as well. Not checked here.
