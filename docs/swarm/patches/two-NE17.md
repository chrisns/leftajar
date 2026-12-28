# NE17. The note that homework claims were refused is wiped in the same talk

**Built, small gain.** Patch: `two-NE17.patch` (from `factory/two/base`, apply with `patch -p1`). A second agent replaced the first version of this patch.

## What was wrong

When home will not take what the child said about homework, the laptop lets it go and leaves a note for a grown-up on its own page. The check-in that ends the same talk then cleared every note. PROVEN, below. "A question could not be sent" was wiped the same way (by reading, not run).

How long it was lost for (by reading `worker.ts` 226 to 243): on an idle laptop, at once. On one in use, home may hold that check-in for 25 seconds, so the note was seen for up to 25 seconds.

## Change

- `extension/src/enforce/link.ts`: `sendClaims` and `sendAsks` give back the note they made, and the last check-in of that talk leaves it there in place of clearing everything.
- `extension/test/enforce/home.test.ts`: one new test. The note is there after its talk, still there after a minute away from home, and gone once a talk goes well.

## Why not the cure in FIX-QUEUE.md (clear at the start of the talk)

That was the first patch. It passes the queue's test, but:

- The next talk starts a second after a held check-in ends, so on a laptop in use the note gained about one second (by reading). Now it lasts until the next good check-in: about 50 seconds in use, half a minute when idle.
- Notes went whenever a talk began, even with home out of reach. PROVEN: the new test fails on that version.
- A lasting fault ("Chrome would not take the list of sites") would be missing from what is saved for most of each held check-in (by reading). Our page reads that when the worker does not answer, and NE7's browser check waits for a note there.

## Proof

New test, `home.test.ts`:

| `link.ts` | Result |
| --- | --- |
| As it was | fails: note is null after its own talk |
| First patch | fails: note is null after a minute away |
| Never cleared | fails: note still there after a good talk |
| This patch | passes |

All of `extension/test`: 146 passed. On a fresh clone with the patch applied: `extension/test/enforce` 79 passed, every type check ok. Not tried in a browser or on a Chromebook.

## What is left

- The next good check-in still clears the note, and only Leftajar's own page shows it. The parents' page says nothing.
- If a grown-up should reliably see it, use the dated `problems` list ("Notes for a grown-up" on the setup page), where refused minutes already go. Not built: rare, and more than the item asks.
- If the note is made outside a talk (`keep-claim` on the My time page) while a check-in is held open, that check-in still wipes it.

## May clash with

Tried by applying each patch first, then this one. Tests were not run together.

- Goes on cleanly after NC1, NE5, NE10, NR12, RT13, RT17, RT18, RT24, T13_2, T17_2, T17_3 and TU6.
- **Needs a hand** after NE15 (`sendClaims` and `sendAsks` in `link.ts`: keep its lines, and add the `trouble` ones), and after RT21 and T15_1 (only the import line at the top of `home.test.ts`).
