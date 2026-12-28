# RT17: the home server down for a week

**Built: two changes to words, with tests.** Everything else in `redteam/17.md` is already in the base, belongs to another queue row, is for 0.2, or goes in a folder I may not edit. It asks for no INSTALL.md change.

## What was wrong

| Where | When | It said | Now |
|---|---|---|---|
| The sign on the laptop, `extension/src/sign.ts` | Home has forgotten the laptop (after a rebuild, or a parent removed it) | "Pictures are not working. It is not your fault." Untrue: they are still taken and kept | "Pictures are on, but home has forgotten this laptop. A grown-up can click here." |
| Top of the child's page, `parent/src/child-page.ts` | Home does not answer | "Your grown-ups can see them. These are the same ones." Untrue for new pictures. A child being hurt might wait for us to notice | "Your grown-ups cannot see new ones just now. If something is wrong, please tell one." |

- The **!** stays on the sign in both cases, and clicking it opens the joining page, as before.
- If pictures really are failing, or cannot be saved, that is said first, even when home has forgotten the laptop too.
- When home answers, the page goes back to its old words by itself.

## Proof, all by running

**Before,** new tests against the old words:

```
× keeps pictures when the server forgets it, and sends them after joining again
× sends what was waiting when it joins again as a new laptop for the same child
Expected: "Pictures are on, but home has forgotten this laptop. A grown-up can click here."
Received: "Pictures are not working. It is not your fault."
      Tests  2 failed | 48 passed (50)

FAIL  the child's page when home is out of reach
      waiting for getByText('Your grown-ups cannot see new ones just now. ...') to be visible
1 FAILED
```

**After:**

| Run | Result |
|---|---|
| `vitest run extension/test parent/test` | 92 passed |
| `node parent/test/browser.ts` | All passed, contrast and cut-off words included |
| `node extension/scripts/browser.ts`, the real extension in Chromium 151 | 21 checks, all passed. The new line shows with the server gone |
| `typecheck.mjs` | Every package ok |

**Broken on purpose:** with "forgotten" put before "failing", the new test "says pictures are failing first, even when the server has forgotten it too" failed, 1 of 50. Put back.

After those runs I moved the new sentence one line down in its list, so that the patch fits after `one-RT14`. I then ran the two laptop test files (50 passed) and the types for `extension` and `parent` again, not the browsers.

## The rest of 17.md

| Item | Answer |
|---|---|
| Fix 1, same place on any server | Hole 1 is **E9**, already cured in the base another way. See `one-E9.md`. Not mended twice |
| Fix 2, slow server clock | **S1**, already in the base |
| Fix 3, a watcher | **T23.4**. No code of ours here |
| Fix 4, "No word" | **T14.1** |
| Fix 4, the cover | 0.2 |
| Fix 5, more room | **T1.1** |
| Fix 6, the card for parents | **T7.5** |
| Fix 6, the rebuild page | **Not in any queue.** Corrected text below, for the server's README |
| Missed A, warn that another child's code deletes | **T12.4**. The patch in `tune/12.md` Change 4 has the sentence. (`one-E9.md` says nobody owns it. That is wrong) |
| Missed B and D | Accept |
| Missed C, NE5, NC1 | 0.2 |

## To decide

1. **0.2 still loses the limits when a laptop joins a rebuilt server** (by reading, also in `one-E9.md`). The base's cure keeps the pictures, but the laptop's id still changes and 0.2 forgets limits when it does. Either 0.2 keeps them when the child is the same, or Fix 1 goes in as well. Fix 1 helps only laptops that join after it, so **choose before a child's laptop joins.**
2. `TEST-PLAN.md` line 50 and U15 expect "same laptop id". With the base, the test should be that the pictures arrive.

## Risks

- **Low.** Words only. Nothing about what is taken, kept or sent has changed.
- Lower down, the child's page still lists "Your grown-ups can see the pictures. So can you, all of them." as a general rule. Read beside the new line it is a little at odds. T13.1 rewrites that list.
- If home is only slow, the new line can show for a few seconds until it answers.
- Whether ChromeOS shows the longer sign whole is a GUESS. Look once in the VM.

## What it may clash with

It went on with no refusal after each of these alone, the 30 saved patches at the time that touch the same files: E2, E3, E6, E10, E12, E14, E17, M1, M2, P1 to P6, P8 to P10, P13, RT2, RT4, RT5, RT9, RT11, RT14, RT16, RT18, RT20, RT22, S1. Tests were not run on the joined copies.

- **`one-RT14` and `one-RT20`** change the "not working" sentence. Theirs stays for real failures. This one is separate.
- **T12.2 and T13.1** rewrite the top of the child's page. In T12.2's greeting, put the same condition in place of "Your grown-ups can see the pictures. So can you.":

  ```ts
  ${problem ? 'Your grown-ups cannot see new ones just now. If something is wrong, please tell one.' : 'Your grown-ups can see the pictures. So can you.'}
  ```

  The test looks for the old greeting, "Your grown-ups can see them.", twice. Change that then.
- **`leftajar-next/trial`** needs both changes too.
- The browser test redraws `parent/shots/`. Those pictures are left out of the patch.

## Text for the server's README

Not applied, not tried. It is Fix 6, corrected for what the base does now.

```md
## Rebuild after a dead disk

You have 7 days from the failure before pictures start to go. In a heavy week, fewer than 3.
Until you finish: do not remove the extension, remove a child from a laptop, or powerwash one.

1. Clock first: run timedatectl on the machine. It must be right and say it is synchronised.
2. Folders, secret, image and apply, as above. Use the SAME household.json. Never invent new childIds.
3. Put the extension's release back, and check that update.xml shows a version.
4. Join one laptop. Read the child's name beside the code twice: a code for another child deletes the waiting pictures.
   When "Still to arrive" starts to go down, join the next. Do not wait for it to finish: the next laptop may be filling up.
5. Look at the oldest day first. It may be gone by the evening.

With limits (0.2): before step 4, open the child's own page on each laptop and photograph "Your limits".
Once each laptop has been heard from, set the limits and your own list of sites again, the same day.
```

To say to a child, beside the T7.5 card:

> "The computer at home that keeps your pictures is broken. Your laptop is still taking them and keeping them. We cannot see them until it is mended. So if anything horrible happens, please come and tell us. Do not wait for us to notice."
