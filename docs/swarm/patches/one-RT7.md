# RT7: a child who needs help and is afraid of being seen

22 December 2026. From `redteam/7.md`. Patch: `one-RT7.patch` (3 files: `contract/src/private.ts`, its test, `INSTALL.md`). Apply with `patch -p1` in `leftajar/`.

## What was wrong

| # | Gap | Change | Sure? |
|---|---|---|---|
| 1 | Childline's Report Remove can send an older child to Yoti to prove their age. That page can hold an identity card, and we would picture and name it ("Missed", row 6) | `yoti.com` joins the sign-in sites | We had no rule for it: PROVEN. That Yoti can be used: DOCUMENTED [1]. The exact address, and that it opens as its own page: GUESS |
| 2 | Chrome can copy browsing history to the Google account, help pages too (patch D) | `INSTALL.md` step 4: try `SyncTypesListDisabled`, and leave history deletable | The policy, its values and ChromeOS from version 79: DOCUMENTED [2]. **The console offering it: GUESS** |
| 3 | Nobody tells the child that the button is the private way, or that gaps will not be asked about (end of patch C) | `INSTALL.md` step 7: words to say aloud | Words only. **It holds a promise that every parent must agree to** |

### Patch D is weaker than redteam/7.md thought

It calls this "one cheap setting". I read Google's list of settings [3]:

- The choice of types to leave out is described for Windows, Mac and Linux only.
- For ChromeOS, the setting **Chrome Sync (ChromeOS)** describes allowing sync, and a list of data to **delete when the browser closes**. Ticking the wrong list would delete a child's data.
- The Custom Configurations page does not support ChromeOS [4].

So it is a paragraph marked Unproven, not a table row. It says what success looks like, what not to tick, and to go on without it if it is not there. If it cannot be set, the history stays a known gap (`ACCEPTED-GAPS.md`, G23). Do not hold a release for it.

## Proof

Before, with only the test added:

```
× proving an age with Yoti is left out like a sign-in: the page can hold an identity card
AssertionError: expected true to be false
> 47|   expect(mayPicture('https://age.yoti.com/', [])).toBe(false);
Tests  1 failed | 18 passed (19)
```

After, with `contract.test.ts`, `wire.test.ts` and the extension's `worker.test.ts`:

```
Test Files  3 passed (3)
     Tests  51 passed (51)
contract/tsconfig.json: ok
contract/tsconfig.tools.json: ok
```

- The same test holds two guards: `notyoti.com` is still pictured, and so is an ordinary page with a Yoti check in a frame. The first failure stopped the test before them, so they were not seen passing on the old code.
- The patch went on to a fresh clone of the base, and the result was the same as my copy.
- `INSTALL.md` has no test, and I did not invent one. Its proof is `TEST-PLAN.md` RB10, on a pretend account. Nobody has followed these steps in the real console.
- Not run: the server, parent and release tests, and any browser.

## Already done, or somebody else's

| From redteam/7.md | Where it stands |
|---|---|
| A, searches that name a help service. Copies through a translator or archive | In the base already (C1, C2) |
| B, one set of words for gaps | Needs a yes from a parent. Not built |
| C, the notice, and the Childline button at the top with Chrome's History mentioned | T13.1 and T12.2. **Not in the base yet.** I left `words.ts` and `child-page.ts` alone |
| The button going when home forgets the laptop. The sign being wrong after a password box | T12.4, E6 |
| E, F, "dont tell your", the line in `our-page.ts` | 0.2 and 0.3, not this job |
| A parent opens the real Childline once | `TEST-PLAN.md` RB7 |
| Clearing help pages from Chrome's History, worry words, long-gap alerts | Refused there. Not built |

## Risks

- All of yoti.com is left out, its public pages too. No loss.
- A parent may tick the wrong list under Chrome Sync. The text warns them.
- Leaving out open tabs means tabs from another computer will not show on the laptop.

## May clash with

- `docs/future/help-sites/PLAN.md`, step 1: it makes the same `yoti.com` edit, letter for letter, and adds five more names. **If that patch goes in, drop my line in `private.ts` and keep the rest.** Its `iwf.org.uk` matters more than Yoti: that is where the picture itself is handed over. It is not in `redteam/7.md`, so I did not add it.
- `INSTALL.md`, steps 4 and 7: the `redteam/15.md` patch, T18.2, T17.1 and T23.3. If T18.2 goes in, make this setting once, on `Leftajar`, and add the words in step 7 to row 5 of its card.

- The other patches in this folder at the time, tried in a dry run on top of mine. RT1, RT2, RT3 and RT6 each have one piece of `INSTALL.md` refused, and RT4 has two. Each goes on by hand: mine only adds lines. C5, C6, RT5, RT8 and RT10 go on cleanly. RT1 and RT3 also add tests that read `INSTALL.md`: I have not run them against this text.

## Sources, read 22 December 2026. The Google pages gave no date I could see

1. Childline, Report Remove, by search summary only: https://www.childline.org.uk/info-advice/bullying-abuse-safety/online-mobile-safety/report-remove/
2. Chromium: https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SyncTypesListDisabled.yaml
3. Google, Set Chrome policies for users or browsers: https://support.google.com/chrome/a/answer/2657289?hl=en
4. Google, Custom Configurations page: https://support.google.com/chrome/a/answer/14749672?hl=en
