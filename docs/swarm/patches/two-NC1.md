# NC1: rules saved after a restore are now taken by a laptop that was away

**Built.** Server only, one small function. No change to the contract, the extension or the database. The base did not have it.

## What was wrong

A laptop fetches rules only when told a number higher than its own. After the server was put back from an old copy, a laptop holding 9 was told 2, kept its old limits, and nothing said so.

## The change

`versionToTell()` in `server/src/control/rules.ts`, used twice in `check-in.ts`. If a laptop reports more than our newest (and less than the existing limit of 1,000,000,000), the server answers with a higher number. The laptop then fetches, and holds our rules under their real number.

**This differs from the queue's fix.** That one gives the stored rules a new number. I did not, because:
- a parent with the page open would be told "Somebody has changed the rules" when nobody had;
- sealed rules would have to be opened during a check-in, where a fault in them must never stop an order;
- a faulty laptop could push the numbers up. Now it cannot.

## Proof, by running

Before, two new tests against the old code (one drives the extension's own code against the real server):

```
× after a restored backup, rules saved before a laptop is back are still taken by it
  AssertionError: expected 2 to be greater than 9
× a laptop that was away while home was put back from an old copy takes the rules saved since
  AssertionError: expected [ [ 9, 30 ] ] to deeply equal [ [ 1, 5 ] ]
Tests  2 failed | 17 passed (19)
```

After:

```
rules.test.ts and home.test.ts:         Tests   19 passed (19)
server/test and extension/test/enforce: Tests  179 passed (179)
server and extension, both settings files: ok
```

A third new test passed before and after. It guards the edges: a number past belief, and a server with no rules, change nothing. No real browser or Chromebook was used.

## Not cured: the same number twice

READ, not run. If the server is restored to 5, and the laptop holds a lost 6, the parent's next save is also 6. The laptop says 6, the server says 6, and nothing is fetched. The next save cures it. The same happens if several saves catch up with the laptop's number while it is away.

- With one lost save, this is the likelier case. A number alone cannot show it.
- It matters little today: `deploy/README.md` says the database is not to be backed up, so there is no old copy to restore.
- **If that changes,** add one step to the restore page: when every laptop has been heard from, save the limits once more. That is above anything they hold.

## Risks

- **The server's rules win even if nobody has saved since the restore.** The laptop goes back to the older limits. Those are the ones the parents' page shows, so the two agree, but they may be looser or tighter than last week's.
- A server with no rules at all still leaves the laptop's old ones in force, as before.
- A laptop that always reports too high a number would ask about every two seconds. It would need a fault we have not seen.

## May clash with

- **NC9** and anything else in `check-in.ts`: three lines there changed (the import, `settled`, `reply`).
- Tests were added in the middle of `rules.test.ts` and `home.test.ts` (extension). Keep both sides.
- Anyone using `newestVersion` from `rules.ts`: it is still exported.
