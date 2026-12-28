# T17.4: the number that lets the phones ring (server part only)

23 December 2026. Patch: `two-T17_4.patch` (`patch -p1` on `factory/two/base`; applies to a fresh clone and gives the same files).

## Scope

The row is "one ring, for that button only, then the button itself". This patch is the server half of the ring. **The child's button is not built.** The queue puts T9.3 (the parents' card) first, and `tune/17.md` section 6, `11b.md` section 5 and `redteam/24.md` fix 5 all say a child must not get the button before a parent can see what they told. The card is not in the base. `two-T9_3.patch` appeared while this was being done.

## What was wrong

A child's "tell them" could reach no phone. Nothing outside the parents' page could learn that one was waiting.

## What changed

| File | Change |
|---|---|
| `server/src/control/flags.ts` | `howManyTold`: flags a child raised that no parent has opened |
| `server/src/family.ts` | `GET /waiting` with `Authorization: Bearer <key>` answers `{"waiting":n}`. Anything else gets 404. A key under 40 characters stops the server |
| `server/src/family-main.ts` | Reads `LEFTAJAR_WAITING_KEY`. Empty or unset means the address does not exist |
| `deploy/family.yaml`, `family.env.example` | The optional secret |
| `server/test/control/ring.test.ts` (new), `helpers.ts` | Three tests, and a way to pass the key |

Questions about time and sites never move the number. The server still calls nobody (`egress: []` stays). The reply holds no child, choice or time.

## Proof

Before (test only, base code):

```
× the number counts what children told us, and nothing else
  expected [ 404, null ] to deeply equal [ 200, 'private, no-store' ]
× only the key opens it, and without a key there is nothing there
  expected 404 to be 200
× a key short enough to guess stops the server
  promise resolved instead of rejecting
Tests  3 failed (3)
```

The 404 cases pass on the base whatever happens, so they were proved by breaking the new code:

```
no key check            expected 200 to be 404            1 failed
any method allowed      expected 200 to be 404            1 failed
opened ones counted     expected '{"waiting":2}' to be '{"waiting":1}'   1 failed
who === 'child' removed                                   3 passed
```

The last one survives as expected: `flagPicture` saves a parent's own mark as already seen. The test pins the behaviour (a parent's mark never moves the number), not that filter alone.

After:

```
server/tsconfig.json: ok
server/tsconfig.tools.json: ok
vitest server/test: Test Files 14 passed (14), Tests 101 passed (101)
base + two-T9_3 + this patch: ring.test.ts and notes.test.ts, 13 passed (13); server type check ok
```

## Joins and clashes

- **T9.3.** Both patches apply together. "Opened" still means "by either parent", because T9.3 keeps `flags.seen_at` as the first look.
- `two-TU11`, `two-RT16`: dry run clean with this on top. Tests not run together.
- `one-C11` has a test that the settings in `family.yaml` are exactly those the server reads. By reading, this patch satisfies it (both sides added). Not run.

## Left for others

1. **The child's button** (`tune/11b.md` section 5), only in the same release as T9.3.
2. **A home automation system,** if a household has one, could read the number and ring a phone. Not built and UNTESTED. See `tune/15a.md` and `tune/17b.md`; I did not check their platform claims again.
3. **If a child can open that system,** the number would give a child away: do not use this way.

## Risks

- Limits to accept (`17.md` section 6, `17b.md` section 5): a second flag within the same 15 seconds as an opening does not ring; a broken link is silent; it may ring twice after a restart.
- The one line in `family-main.ts` is type checked only.
- The key is made with `node admin.mjs new-key`, whose help still says "picture key". It must be a new value, never the picture key.
- No phone has rung. `tune/17.md` section 7 row 5 is still to do.
