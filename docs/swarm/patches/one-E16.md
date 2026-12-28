# E16. The rules for a shown password and one-time codes could be deleted with every check green: built

Patch: `one-E16.patch`, against the base. Tests only: `extension/scripts/rig.ts` and `extension/scripts/browser.ts`. The product code was right and is not changed. The base had no such test. No row in TUNE-QUEUE.md closes this item.

**Taking E3 as well? Then do not apply this patch.** Use E3 and add the four rows under "May clash with".

## What was wrong

`lookInside` in `page.ts` leaves a page out for a box of `type=password`, and also for:

- `autocomplete` holding "password" or "one-time-code"
- a text box whose name or id holds "password", "passwd" or "passcode"

Every box in the rig was `type=password`, and the unit tests use a ready-made flag. So nothing tested those two rules.

## What changed

Eight one-box pages in `rig.ts`, and one check in `browser.ts` that opens each and reads the sign.

- **Left out:** name `password`, id `newPasswd`, name `passcode`, and autocomplete `current-password`, `new-password` and `one-time-code`.
- **Still pictured:** an ordinary search box, and a password box made invisible.

## Proof (PROVEN by running, Chromium 151, made-up pages)

**Both rules deleted.** Extension unit tests: 72 passed, so they do not notice. The whole of `browser.ts`: every old check passed and only the new one failed:

```
FAIL  a readable password or one-time code keeps the page out, and an ordinary box does not: Error: found ["name password would be pictured","id newPasswd would be pictured","name passcode would be pictured","autocomplete current-password would be pictured","autocomplete new-password would be pictured","autocomplete one-time-code would be pictured"], wanted []
1 FAILED
```

**One part broken at a time** (the new check run alone):

| Broken | The new check says |
|---|---|
| The name and id rule deleted | name password, id newPasswd, name passcode would be pictured |
| `one-time-code` dropped | autocomplete one-time-code would be pictured |
| `password` dropped from the autocomplete rule | autocomplete current-password, new-password would be pictured |
| `passcode` dropped | name passcode would be pictured |
| The id no longer read | id newPasswd would be pictured |
| `checkVisibility` dropped | a password box made invisible would be left out |

**Code put back** (`page.ts` is byte for byte the base):

```
PASS  a readable password or one-time code keeps the page out, and an ordinary box does not: 8 boxes
All passed
```

- That is the whole of `browser.ts`. Extension type check: ok. Extension tests: 72 passed.
- The patch applies to a fresh clone of the base and gives the tested files.

## Risks

- None to the laptops: tests only.
- **The check runs only with `npm run browser`,** which a release always runs. `npm test` alone still would not notice.
- It reads the sign, not a real picture. Both ask the same `lookAt`. If they are ever split, this check covers the sign only.
- The two "still pictured" pages wait one second for the sign. If the sign were later than that, they could pass wrongly. The six that matter cannot: the sign must have said "No pictures of this page."
- `browser.ts` takes about 10 seconds longer.

## May clash with

- **E3: yes, on purpose.** It has the same list and nearly the same check, with 17 boxes, and lacks four of mine. Take E3 and put these rows in its `boxes`, just before `['name compass'`:

```ts
  ['id newPasswd', '<input id="newPasswd">', true], ['name passcode', '<input name="passcode">', true], ['autocomplete new-password', '<input autocomplete="new-password">', true],
  ['a password box made invisible', '<input name="password" style="visibility:hidden">', false],
```

  Tried on a clone with `one-E3.patch` as it stood on 22 December. E3's box check passed with 21 boxes. I did not repeat the breakages there, or run the rest of `browser.ts` with E3.
- If both patches are applied anyway, use `git apply`, which refuses the whole patch. Plain `patch` puts in half of it.
- **E6** changes when the sign says "No pictures of this page", but only for a page too slow to answer. Not tested together.
- **E17** (a framed password box) will probably add pages near the same lines. It is not covered here.
