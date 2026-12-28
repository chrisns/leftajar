# T12.4. A laptop that home has forgotten still leads to Childline

**Built.** `one-T12_4.patch`: `extension/src/setup.ts` (5 lines in, 2 out) and one new check in `extension/scripts/browser.ts`. From `tune/12.md` Change 4 and test D, with the warning from `redteam/17.md`, missed A.

## What was wrong

When a parent removes a laptop, or the server is rebuilt, clicking the Leftajar sign opens the joining page. That page had no way to the child's pictures or to Childline. It also said "Pictures start when the laptop joins", though they were still being taken, and did not say plainly that a code for another child deletes what is waiting.

## What it does now

- For the child, first: "Home has forgotten this laptop. It is not your fault. It still takes pictures. Please get a grown-up." Then one button, "My pictures and Childline". The Childline link is on the page it opens.
- For a grown-up: join again with a new code for that child, by name. A code for another child deletes the waiting pictures.
- "Pictures start when the laptop joins" now shows only on a laptop that has never joined.

**One change from the plan.** The words depend on the laptop still knowing whose it is, not only on "refused". If that part of its memory cannot be read, no pictures are taken, and the button would only lead back here.

**"Check first: the joining code has changed."** Checked. `join()` in the base keeps waiting pictures for the same child, even with a new laptop id, and deletes them for another. So the new words are true (by reading, and `one-E9.md` ran it).

## Proof, by running

Real extension in Chromium 151. Before and after are a short script: join, then only the new check.

Before, new test on old code. It got past "home refuses it", then:

```
FAIL  a laptop that home has forgotten still leads to Childline: TimeoutError: locator.waitFor: Timeout 5000ms exceeded.
  - waiting for getByText('Home has forgotten this laptop. It is not your fault.') to be visible
1 FAILED
```

After:

```
PASS  a laptop that home has forgotten still leads to Childline
All passed
```

The check also finds a picture taken **after** home forgot the laptop, so "It still takes pictures" is proved.

| Also run | Result |
|---|---|
| Type check, `extension` | ok, both settings files |
| `vitest run extension` | 72 passed |
| Whole `extension/scripts/browser.ts`, first time | **Failed.** Nine older checks failed, then it crashed before reaching the new one |
| The same, second time, same code | All passed, new check included |

**About the failed run.** The checks that failed got "not-in-use" in place of a picture. The base gives that when the computer is locked, or when nobody is there and nothing seems to be playing. The test computer was heavily loaded just after. My change touches only the joining page, so I think it was the test computer. **That is a GUESS:** I did not run the untouched base beside it. The browser script depends on the state of the computer it runs on, so run it again before believing a failure like this.

## Risks

- **Not covered: Chrome slow to give the managed settings.** The joining page shows only "One moment" until they arrive, and `address.ts` records a case where they never did. A forgotten laptop then has no button. `one-E15.patch` cures this for joined laptops only, and its test expects a forgotten one to wait for the form. Once E15 is in, a few lines could show the child's card and button above "One moment". Not done here, because it changes the same line as E15.
- The test cannot press the toolbar sign, so it opens the page that the sign opens.
- No child has read the words.

## Clashes

- Applies to a fresh clone of the base, and the result is the same as my copy.
- Tried after each of E3, E15, E16, E17, P13, RT17, RT23 and T12_3, one at a time. All went on with nothing refused. Not run together, and not tried with all of them on.
- **RT17** changes the sign to "home has forgotten this laptop". Take both: without it the sign says pictures are not working, and this page says they are.
- **T12.2** moves the Childline link on the child's page. The link keeps its name, so the check should still pass.
- `leftajar-next/trial` needs the same change, in `setup.ts` and its own `browser.ts`. Not done: I may not edit there.
