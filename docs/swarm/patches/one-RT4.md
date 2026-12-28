# RT4: another child on a child's laptop

22 December 2026. Base: the frozen 0.1 tree. Patch: `one-RT4.patch`, applied inside `leftajar/` with `patch -p1`.
PROVEN: run or read here. DOCUMENTED: vendor page or source, linked below. GUESS: needs a laptop.

## What was wrong

Leftajar knows the account, not the child. The base told nobody that. INSTALL.md had none of the settings or steps `redteam/4.md` asks for, and neither queue has an item for them.

| `4.md` text change | Done | Where |
|---|---|---|
| 1. Two settings: lock on sleep, no second managed account | Built | INSTALL.md, step 4 |
| 2. Join each child on each laptop, and check the name | Built | INSTALL.md, step 7 |
| 3. A new line in the list read to the child | **Not put in the list.** `tune/13.md` (T13.1) limits it to 160 words, says it is full, and says to tell the child aloud instead. INSTALL.md step 7 now gives the words to say | INSTALL.md, step 7 |
| 4. "Not who was sitting there" under the parent's pictures | Built, with a test | `parent-page.ts`, `browser.ts` |
| 5. The old accounts, before limits are relied on | Built | INSTALL.md, "For a real child" |
| 6. "On one laptop, not on every one yet" | Not here: 0.2 only, that file is not in 0.1 | |

Also not here: the "hello" from a laptop that has not joined. `4.md` says to build the one in `redteam/3.md` Fix 1, once, before 0.2 is relied on.

Four changes to the red team's words:

- "Remove it with `node admin.mjs remove-laptop`" now points to the full command in `deploy/README.md`. The short one does not run by itself (see C7).
- A wrong name now says **sign out at once**, because each further minute goes to another child's record, and that child can see it.
- Limiting sign-in is offered only where a grown-up owns the laptop. The judge says a child who owns it may be able to undo it.
- A child who was taken off a laptop and comes back must join again, and the old entry must be removed (row 10).

## Proof

Test added to `parent/test/browser.ts`, before the change:

```
FAIL  both children on the first screen, then the whole day
      locator.waitFor: Timeout 6000ms exceeded.
      - waiting for getByText('They show what was open on a child\'s account, not who was sitting there.') to be visible
1 FAILED
```

After, the same command (`node parent/test/browser.ts`). It includes the contrast, size and cut-off checks on a small phone and with very big text:

```
ok    both children on the first screen, then the whole day
All passed            (30 checks)
```

`npx vitest run parent --maxWorkers=1`: 19 passed. `node scripts/typecheck.mjs`: every package ok. The patch goes on to a fresh clone and gives the same files. The whole suite was not run.

**No automatic test covers INSTALL.md.** Nobody has followed the new steps.

Checked again on the vendor's pages today:

- `ChromeOsLockOnIdleSuspend` true locks on sleep or a shut lid, unset leaves it to the user, and a laptop with an outside screen does not lock when shut. DOCUMENTED [1].
- The secondary account setting and its exact choice exist. DOCUMENTED [2]. It is held by Google's servers and left the laptop's own policy list in version 122, so `chrome://policy` will not show it. DOCUMENTED [3].
- Google's page names "Lock screen on sleep" only in passing. The menu name and the choice "Lock" are a GUESS, and INSTALL.md says to go by the policy name.

## Risks

- The secondary account setting may do nothing, or may shut out a school account. INSTALL.md marks it unproven and gives a test. It also ends lasting single sign-on to Android for that account [2].
- A laptop that locks needs the child to have a PIN or password they can type. `one-RT6.patch` turns PINs on, and says a managed account has none until then. **Put it in with this one,** or the child needs the account password after every lock.
- "Nothing on your phone tells you" becomes untrue once the "hello" is built. Change it then.
- INSTALL.md is longer.

## What it may clash with

- **Any other INSTALL.md patch.** On dry runs over the base, the first patch in `tune/6.md`, `8.md`, `9.md` and `10.md` goes on just as well with this one in. `redteam/15.md`, `tune/13.md`, `14.md` and `18.md` have pieces that the base itself already refuses. This patch adds no refusals.
- `one-C5.patch`, tried after this one: goes on. `one-RT6.patch`: 1 piece of 5 is refused, the rows at the end of the same table. Keep both sets of rows. Where the two write about the old Family Link account, **keep RT6's words**: they leave a parent the choice (D5). From this patch keep only the sentence about an old **homework** account, if a child has one.
- **The lock row** is also asked for in `redteam/1.md` and `9.md`. Add it once.
- **`tune/18.md`** moves these settings to `Leftajar`, so both new rows go in that table once. Its card has its own row for a wrong name: keep both the same.
- **`redteam/18.md`** and the drafts `14a.md` and `14b.md` change the same footer line. Keep all the sentences wanted.
- **`redteam/15.md`** moves where server commands are run from. If it goes in, point step 7 at "Look at it" in the server's README. Running `apply` from `deploy/` on a server already in use would do harm. The one command named here does not.
- `leftajar-next/trial` needs the same footer line and INSTALL.md text.

## Sources

Opened 22 December 2026. None shows a date.

1. https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/ChromeOsLockOnIdleSuspend.yaml
2. https://support.google.com/chrome/a/answer/2657289?hl=en-GB
3. https://raw.githubusercontent.com/chromium/chromium/main/components/policy/resources/templates/policy_definitions/Miscellaneous/SecondaryGoogleAccountUsage.yaml
