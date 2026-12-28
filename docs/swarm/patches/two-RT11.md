# RT11. A malicious web page: what 0.2 needed

23 December 2026. Source: `redteam/11.md`, its judged section. Patch: `two-RT11.patch`, from the wave two base. Apply in the package root with `patch -p1`. No item in FIX-QUEUE.md or the patch queue covers these changes (T11.1 to T11.4 are a different `11.md`, about chat).

## What was wrong, and what changed

| From `11.md` | Where | Now |
|---|---|---|
| Fix 3: a page could tear the cover down for ever, or refuse to be moved by its own window | `page/curtain.ts`, `page/main.ts`, `worker.ts`, `messages.ts` | After 12 looks in a row (3 s) that find the cover gone, or if a page will not go, the worker moves the tab. It judges the address the tab has at that moment, so help sites and open pages are left alone |
| Fix 5: sound in a tab behind homework spent fun time, and the warning did not say why | `words.ts`, `worker.ts` | The warning on the page in front names the site that is using the time |
| Fix 6: made-up events flooded the worker | `page/main.ts`, `page/typed.ts` | Only real events count, and one "here" waits at a time |
| Fix 2, the `minute.ts` half (the 0.2 copy of the 0.1 change) | `minute.ts` | One address that cannot be sent costs its own window, not the minute |
| Words for parents (steps 5 and 7) | `INSTALL.md`, before "For a real child" | Added |

**Already in the base, so not touched:** Fix 1 (long address), the `link.ts` half of Fix 2, and Fix 7 (`keepToOurselves`). The judge dropped Fixes 4 and 8.

**Differs from the judge's sketch of Fix 5:** a page that is never pictured uses no time in this base, so there is no unnamed "Another tab" message for a bank. It is simply never named. A warning that fun closes by the clock names nobody.

## Second look, 23 December 2026: two faults found and mended

- **Words could be lost on a page that had just been opened again.** If the worker did not answer "leave" within 4 seconds, the page left by itself without asking whether it was still shut. A parent's "taken back" in those seconds lost the child's typed words. Now the page goes only if its cover is still up.
- **A page could stay by changing its own address.** The worker gave up if the address had changed at all since the message. Now it judges the present address.

The code that picks the tab to name was also made shorter. Its behaviour is the same.

The first version of this patch, with the new tests:

```
× a shut page cannot stay by changing its own address all the time        (1 failed | 7 passed)
FAIL  a page opened again while our worker was too busy to answer stays: found [false,""], wanted [false,"My kart is red"]
```

## Proof

The browser runs used Playwright's Chromium 151, not a Chromebook.

**Before, the new tests on the base:**

```
× a page that fights its cover, or will not go, is moved by the worker, and only while it is shut
× fun running down behind homework: the warning says where
× a page the camera would leave out is never named, for the warning may be in a picture
× loses one window and not the minute when an address cannot be used, and says so without naming it
      Tests  4 failed | 4 passed (8)

resist-browser.ts
FAIL  made-up events do not reach our worker: 4000 messages from 4000 made-up events
FAIL  a listed game that refuses to be left goes all the same: Never happened: it goes
FAIL  a page that keeps tearing its cover down is left ...: Never happened: it goes
3 FAILED
```

(That is the first version's run. The "changing its own address" test came later.) The other four unit tests are guards and pass on the base. Three of them were checked by breaking the new code in a copy, and each then failed: no one-by-one retry of claims, leaving without looking at the tab again, leaving without asking whether it is shut. Halving the patience to 6 looks failed the browser checks too.

**After:**

```
extension tests:        13 files, 154 passed
typecheck:              all ok
resist-browser.ts:      all passed (0 messages from 4000; fighting page left after 3.2 s)
mended-browser.ts:      all passed
enforce-browser.ts:     all passed (includes "a page that tears the cover down gets it back")
```

The patch applies to a fresh clone and gives the same files. Server and parent packages are not touched and were not run.

## Left out

- **Fix 10** (one look at a time for a page that keeps changing its address). The judge says measure first (test 13), and nobody has. It still needs an owner.
- **The 0.1 parts of `INSTALL.md`** (Safe Browsing rows, location and camera choices, words for the children) are in `one-RT11.patch`, against the 0.1 text. **The wave two `INSTALL.md` does not have them. Whoever joins the two must carry them over.**
- `11.md` tests 4, 6, 8 and 14 in the ChromeOS VM are still to do.

## Risks

- A shut page that fights the cover now loses half-typed words. `11.md` asks that a parent agrees to this. It is in `INSTALL.md`.
- A page that redraws its whole document every few hundred milliseconds by accident would be left too. None is known. A hidden or tiny window is not counted.
- The warning names a site on the child's screen, so it may appear in a picture. Only sites that can be pictured are named.

## Clashes

Each other `two-*.patch` that shares a file was applied to the base alone, then this one tried on top (23 December). They were not tested together.

- **`page/main.ts`:** `two-NE3` and `two-T17_3`, one hunk each. Keep both.
- **`worker.ts`:** `two-NE3` and `two-T17_2` two hunks each, `two-NP13` and `two-T13_2` one each. With T17.2, keep its `due.why !== 'stopped'` guard and add our words to the text it says.
- **`words.ts`:** `two-T16_1`. Keep both.
- **`INSTALL.md`:** `two-RT13` and `two-RT24`. Keep all the words.
- The rest were not refused.

Clones deleted.
