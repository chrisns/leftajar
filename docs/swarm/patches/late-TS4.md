# TS4. TEST-PLAN rows B2, B3 and B7 as permanent tests

23 December 2026, against the base. Rewritten on a second check, which replaced most of the first patch. **Tests only. No product fault found, no product code changed.**

| Row | Result |
|---|---|
| B2 | Built. Home away from the start was tested already. Two lines added to the child's "home goes and comes back" check in `parent/test/browser.ts` cover a day already on screen: the sentence appears when home goes, and is gone when it is back |
| B3 | Built. One new check in `extension/scripts/browser.ts` (about 2 minutes), and one unit test in `extension/test/worker.test.ts` for the page that keeps changing its address |
| B7 | **Not built.** The base has no cover: it is 0.2 code, in `leftajar-next/trial`, which this job may not edit. `trial/extension/scripts/enforce-browser.ts` already checks that a page which removes the cover gets it back. Developer tools and paused scripts are not tested |

## What was wrong with the first patch

1. **It broke `npm test`.** It added a script to `npm run browser` but not to `proof/scripts/all.ts`, so "npm run prove leaves out nothing that opens a browser" in `release/test/release.test.ts` failed. Only the extension and parent tests had been run.
2. **It was too big.** A new 153 line script and 7 more minutes in every release. The same proof is now one check of about 35 lines in the script that already exists, so `package.json` and `all.ts` are left alone.
3. **Its restless page check never tested a restless page.** It accepted either answer, and the page was pictured all 3 times, so the "page kept changing" path was never the final answer.
4. **Its reason for that was wrong.** It said `redteam/11.md` step 3 is mistaken. It is not. See below.

## The page that keeps changing its address

Measured in Playwright Chromium (PROVEN): a picture can fit between two changes of address, so whether such a page is pictured is a matter of luck. The guard is sound: a picture is kept only if the address is the same before and after.

Which answer it gets is luck, so a real browser cannot test it steadily. The unit test makes the address change during every picture: that window is not pictured, its record equals a help site's in the same place, and the window beside it is pictured each minute.

Known and left alone: if that page is the window in use, ten minutes of it makes the "pictures failing" alarm go off. An existing test asks for that.

## B3 in the browser

Nine windows beside an ordinary document, for three minutes, each a kind of page that is meant to be left out or that Chrome cannot look inside. Each minute only the document is pictured, and the nine others have records of one shape. No host is sent or kept. The check first makes sure the stuck pages really are stuck. "Same words" means same record: it carries no words, and the pages draw them from it.

## Proof

On a fresh clone with the patch applied:

- `extension/scripts/browser.ts`: All passed, 29 checks, 14 minutes, exit 0. The new check took 1 minute 45. See the next section for the runs that did not pass.
- `parent/test/browser.ts`: All passed
- `worker.test.ts` and `release.test.ts`: 145 passed
- Type check: all ok. The rest of the unit tests were not run: nothing they load changed.

Broken on purpose, each in its own copy:

| Break | What failed |
|---|---|
| Password, sign-in address and help frame rules taken out | B3 check, naming all six pages as pictured |
| No four second limit on looking inside a page | B3 check: no minute arrives |
| A changing address loses the minute and not the window | The new unit test only (69 others passed) |
| `problem ?` made `problem && !day ?` in `child-page.ts` | The child's "home goes and comes back" only |

## Runs that did not pass

The test computer was very busy. The final patch was run four times:

1. All 29 passed, but the run was stopped at a 25 minute limit.
2. Very heavy load: the new check and six others failed ("a minute arrives" and the like), then the script stopped because its port was still in use.
3. Heavy load: one existing check failed, "pictures arrive a minute apart", which comes before the new one. The new one passed.
4. All passed, exit 0.

So run it with the computer left alone, as the README says. An earlier version left the main window small, which broke "and the child can still see it". That is mended: the window is put back to full size.

## Risks and clashes

- The page that never stops uses a whole core for about a minute and a half. It was gone once its tab closed.
- `proof/scripts/all.ts` gives each script 20 minutes. This one took 14 on a busy computer.
- The wait for a minute in `extension/scripts/browser.ts` went from 25 to 45 seconds, because two stuck pages use about 12. It is only how long the script waits before it calls that a failure.
- Applies cleanly after `late-T12_2`, `late-T14_1` and `late-TS3`. The four were not run together.
