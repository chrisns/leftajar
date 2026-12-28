# NE20. "Pictures still arrive beside us" passed on the wrong minute

**Built, then checked by a second agent, who left the patch as it was. Test only: no product code changed.** Patch: `two-NE20.patch` (from `factory/two/base`, `patch -p1`). The base did not have it.

## What was wrong

FIX-QUEUE says the list is never cleared. In the base that is partly out of date: the check already noted the time first. What it still lacked:

- it counted any `sendMinute` request, whether or not home took it;
- it used the time of arrival, so a minute already on its way counted;
- nothing tied the picture to a page;
- there was no check at all with a page covered.

So with no picture ever taken of a covered page, the whole run passed.

## The change (`extension/scripts/enforce-browser.ts`)

- Keep only minutes home accepted, with the time the picture was begun and the addresses pictured.
- `newPicture(url)`: waits up to 75 s for a picture of that page begun after the check started.
- Used twice: with a half-typed fun page covered and fun stopped (new check), and with fun open.
- The header now says about seven minutes (the new check waits for the next minute).

## Proof

All with Chromium 151.0.7922.34, 23 December. PROVEN.

**Before** (base test; `page.ts` broken so only a covered page is never pictured):

```
PASS  half-typed words are covered, kept and shown; homework is untouched
PASS  0.1 still takes its pictures beside us
All passed
== END rc 0
```

**After, same kind of break** (new test; `page.ts` broken for a covered page and for the game's address):

```
FAIL  a covered page is still pictured, with fun stopped: Error: Never happened: a new picture of https://hamsters.example/care
FAIL  0.1 still takes its pictures beside us, with fun open: Error: Never happened: a new picture of https://cloudgame.example/game/race
FAIL  nothing went wrong at home, and no help page was ever sent: Error: found [true,false], wanted [true,true]
3 FAILED
== END rc 1
```

The third failure follows from the break: that check wants the game's address in something sent home.

The break was one line in `extension/src/page.ts`:

```
if (document.querySelector('leftajar-cover') || location.host.startsWith('cloudgame.')) password = true;
```

**After, product put right:** both new checks pass, `All passed`, rc 0.

**Type check:** every package ok, rc 0. **Extension tests:** 11 files, 145 tests passed.

**Patch:** applies to a fresh clone and gives the same file as the clone.

## Second check, fresh clones, 23 December. PROVEN

| Clone | Test | Result |
|---|---|---|
| Nothing broken | new | All passed. Type check rc 0 |
| `page.ts`: a covered page is never pictured | new | 1 failed: the covered check only |
| Server refuses every minute with the game in it | base | **All passed**, so the old check was blind to this |
| The same | new | 1 failed: "with fun open" only |

The server break was one line in `sendMinute` in `server/src/handlers.ts`, answering `bad-request`. The laptop then drops the minute.

**On a busy computer this script is not steady.** With five copies at once (load 50 to 78), the first try of both server-break runs was no use: the base one never found its worker, and the new one also failed counting checks and never pictured the game. The table gives the second try, on a quieter computer. A failure at high load should be run again before it is believed.

## Not shown, so do not read more into it

- For fun open, the base check does fail when no minute is sent at all (seen: `FAIL 0.1 still takes its pictures beside us: Error: Never happened: a minute at home` with the two-way break). "Taken by home" is shown by the second check above. "Begun afterwards" and "of this page" are by reading only.
- The test looks at which page home was told was pictured, not at what is in the picture.

## Risks

- About one minute more on a run that is already long.
- If a minute fails once for an ordinary reason (a busy computer), 75 s allows only one try. The old check had the same limit.

## Clashes

NE19, RT7, NE23, NE24, RT11, NR1, RT23 and T20_2 were put on a clone of the base in that order, then this patch: no failed hunks from any of them. (T17_2 did not go on after the others, in files this patch does not touch, so it was left out and not tried with this one.) The joined script was run once, on a busy computer: both picture checks passed, and three others failed (paused little box 25 s for about 10, a shorts address, the asking words on the cover). Those three were not looked into; none is a check this patch changes. The joined script needs a clean run on a quiet computer. The run gets longer by up to a minute, which adds to any other patch that lengthens it. Two README files still say about six minutes. They were left alone.
